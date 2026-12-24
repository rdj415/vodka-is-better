import { asTvPad } from './gamepad-input'
import { t } from './i18n'
import { TvInput, type TvCommand, type TvShortcut } from './tv-input'
import { esc } from './ui'

type Prompts = 'keyboard' | 'playstation' | 'xbox' | 'generic'

// The launcher samples devices once and hands the whole frame to the open dialog.
export const tvGamepadFrames = new WeakMap<HTMLDialogElement, (pads: (Gamepad | null)[], now: number) => void>()

function tvPrompts(family: Prompts, media: boolean): string {
  const keys = family === 'keyboard' ? ['← ↑ ↓ →', 'Enter', 'Esc', 'N', 'T']
    : family === 'playstation' ? ['✜', '×', '○', '□', '△']
    : family === 'xbox' ? ['✜', 'A', 'B', 'X', 'Y'] : ['✜', '1', '2', '3', '4']
  const labels = [t('Navigate'), t('Select'), t('Back')]
  if (media) labels.push(t('Music'), t('Scenery'))
  return labels.map((label, index) =>
    `<span><kbd dir="ltr">${keys[index]}</kbd>${esc(label)}</span>`).join('')
}

export function wireTvControls(
  dialog: HTMLDialogElement, back: () => void, refresh: () => void, shortcut: (command: TvShortcut) => void,
): void {
  const pad = new TvInput()
  const hints = dialog.querySelector<HTMLElement>('.tv-hints')!
  let family: Prompts | undefined
  let shortcuts = false
  function prompt(next: Prompts): void {
    const media = dialog.classList.contains('tv-cinematic') && dialog.dataset.phase === 'idle'
    if (family === next && media === shortcuts) return
    shortcuts = media
    family = next
    hints.innerHTML = tvPrompts(next, media)
    hints.classList.toggle('tv-pad', next !== 'keyboard')
    hints.classList.toggle('tv-ps', next === 'playstation')
  }
  prompt('keyboard')

  function activeDialog(): boolean {
    return dialog.open && !document.hidden && document.hasFocus() && dialog.contains(document.activeElement) &&
      !document.querySelector('dialog[open]:not(.tv-mode)')
  }

  function navigate(command: TvCommand): void {
    if (command === 'music' || command === 'vista' || command === 'next') return shortcut(command)
    if (command === 'back' || dialog.classList.contains('tv-ambient')) return back()
    const rows = [...dialog.querySelectorAll('[data-tv-row]')]
      .map(row => [...row.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')])
      .filter(row => row.length)
      // Centered controls may have different heights. Only split non-overlapping rows.
      .flatMap(row => row.length > 1 && row[1].offsetTop >= row[0].offsetTop + row[0].offsetHeight
        ? row.map(button => [button]) : [row])
    const active = document.activeElement
    let y = rows.findIndex(row => row.some(b => b === active))
    if (y < 0) return rows[0]?.[0].focus()
    let x = rows[y].findIndex(b => b === active)
    if (command === 'accept') return rows[y][x].click()
    if (command === 'up' || command === 'down') y += command === 'down' ? 1 : -1
    else x += (command === 'right') !== (document.dir === 'rtl') ? 1 : -1
    const row = rows[y]
    row?.[Math.min(x, row.length - 1)]?.focus()
  }

  dialog.oncancel = event => {
    event.preventDefault()
    back()
  }
  let wakeKey: string | undefined
  dialog.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || !activeDialog()) return
    prompt('keyboard')
    const key = event.code && event.code !== 'Unidentified' ? event.code : event.key.toLowerCase()
    const action = key === 'KeyN' || key === 'n' ? 'music' : key === 'KeyT' || key === 't' ? 'vista'
      : key === 'KeyL' || key === 'l' ? 'next' : undefined
    if (action) {
      event.preventDefault()
      if (!event.repeat) shortcut(action)
      return
    }
    const keys: Record<string, TvCommand> = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'back',
    }
    const command = keys[event.key]
    if (event.repeat && ['Enter', ' ', 'Escape'].includes(event.key)) return event.preventDefault()
    if (dialog.classList.contains('tv-ambient') && ['Enter', ' '].includes(event.key)) {
      event.preventDefault()
      return back()
    }
    if (!Object.hasOwn(keys, event.key)) return // Keep native Tab, Space and Enter behavior.
    event.preventDefault()
    if (event.repeat && (event.key === wakeKey || dialog.querySelector('[data-tv=confirm]'))) return
    wakeKey = dialog.classList.contains('tv-ambient') ? event.key : undefined
    navigate(command)
  }

  // Re-arm from neutral after a focus or device change.
  const reset = () => pad.reset()
  const events = new AbortController()
  for (const name of ['blur', 'gamepaddisconnected', 'gamepadconnected', 'visibilitychange']) {
    window.addEventListener(name, reset, { capture: name === 'visibilitychange', signal: events.signal })
  }
  // A desktop navigator can send several commands for the same sample.
  // Don't accept a new selection, or hit the underlying Play/Stop button,
  // in the same dispatch that moved focus or closed this dialog.
  let moving = false
  dialog.addEventListener('focusin', event => {
    // A held stick or D-pad must not move Back onto the new confirmation.
    if ((event.target as HTMLElement).dataset?.tv === 'back' && dialog.querySelector('[data-tv=confirm]')) reset()
    moving = true
    queueMicrotask(() => { moving = false })
  })
  dialog.addEventListener('click', event => {
    if (moving && !event.isTrusted) event.stopImmediatePropagation()
  }, true)
  document.getElementById('topbar-launch')?.addEventListener('click', event => {
    if (!event.isTrusted) event.stopImmediatePropagation()
  }, { capture: true, signal: events.signal })

  let nextUpdate = 0
  let nextPulse = 0
  function tick(now: number): void {
    if (!dialog.open) return
    requestAnimationFrame(tick)
    if (document.hidden || !document.hasFocus() || document.querySelector('dialog[open]:not(.tv-mode)')) return reset()
    if (now >= nextUpdate) {
      nextUpdate = now + 500
      refresh()
      prompt(family ?? 'keyboard')
    }
  }
  requestAnimationFrame(tick)

  tvGamepadFrames.set(dialog, (pads, now) => {
    if (!activeDialog()) return reset()
    const devices = pads.map(asTvPad)
    if (family !== 'keyboard' && !devices.some(p => p?.connected && p.mapping === 'standard')) prompt('keyboard')
    const input = pad.poll(devices, now)
    if (input) {
      prompt(input.family)
      const before = document.activeElement
      const ambient = dialog.classList.contains('tv-ambient')
      navigate(input.command)
      // Wait for neutral after waking so a held direction cannot select Confirm.
      if (ambient && !dialog.classList.contains('tv-ambient')) return reset()
      // Only a successful move can pulse the controller that made it.
      if (input.family === 'playstation' && input.moveIndex !== undefined && !ambient &&
          before !== document.activeElement && now >= nextPulse && activeDialog() &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        nextPulse = now + 145
        try {
          const motor = pads.find(p => p?.index === input.moveIndex)?.vibrationActuator
          if (motor && 'effects' in motor && Array.isArray(motor.effects) && !motor.effects.includes('dual-rumble')) return
          void motor?.playEffect?.('dual-rumble', {
            duration: 22, weakMagnitude: .16, strongMagnitude: 0,
          }).catch(() => {})
        } catch { /* Optional, e.g. unsupported Bluetooth driver. */ }
      }
    }
  })
  dialog.addEventListener('close', () => {
    tvGamepadFrames.delete(dialog)
    events.abort()
    dialog.remove()
  }, { once: true })
}
