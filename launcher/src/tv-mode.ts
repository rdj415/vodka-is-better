import { icons } from './controls'
import { getLanguage, t } from './i18n'
import { tvEffects } from './tv-effects'
import { wireTvControls } from './tv-controls'
import { esc } from './ui'

export interface TvSnapshot {
  phase: 'idle' | 'preparing' | 'playing'
  status: string
  /** Everything is in order. Only then the status dot is green. */
  ready: boolean
  message?: { text: string; detail: string; error: boolean }
  progress?: { run: number; pct: number | null; eta: string; playAfter: boolean; stopping: boolean }
  graphics: string
  files: boolean
  shaderIssue: boolean
  shaders: boolean
  profiles: { name: string; label: string }[]
  active: string
  canSwitch: boolean
  canPlay: boolean
  canPrepare: boolean
}

interface TvBridge {
  snapshot(): TvSnapshot
  play(prepare: boolean): void
  stop(run: number): void
  dismiss(message: NonNullable<TvSnapshot['message']>): void
  switchProfile(name: string): Promise<boolean>
  system(): void
  fullscreen(on: boolean): void
}

type Request =
  | { action: 'play' | 'prepare' | 'profile' | 'stop'; name: string; from: string; run?: number }
  | { action: 'exit'; phase: TvSnapshot['phase']; run?: number; message?: TvSnapshot['message'] }

const preference = 'vodka.openInTvMode'

export function tvPreferred(): boolean {
  try {
    return localStorage.getItem(preference) === '1'
  } catch {
    return false
  }
}

function tvRequestAllowed(request: Request, s: TvSnapshot): boolean {
  // Never leave an old exit prompt over a new game, preparation or error.
  if (request.action === 'exit') {
    return request.phase === s.phase && request.run === s.progress?.run &&
      request.message?.text === s.message?.text && request.message?.detail === s.message?.detail &&
      request.message?.error === s.message?.error
  }
  if (s.active !== request.from) return false
  if (request.action === 'stop') return s.phase === 'preparing' && !!s.progress?.run &&
    s.progress.run === request.run && !s.progress.stopping
  if (s.phase !== 'idle' || s.message?.error) return false
  if (request.action === 'profile') {
    return s.canSwitch && request.name !== s.active && s.profiles.some(p => p.name === request.name)
  }
  return request.action === 'play' ? s.canPlay : s.canPrepare
}

function tvButton(id: string, text: string, icon = '', enabled = true): string {
  return `<button type="button" data-tv="${id}"${enabled ? '' : ' disabled'}>${icon}${esc(text)}</button>`
}

function tvMessageBox(message: NonNullable<TvSnapshot['message']>): string {
  return `<div class="tv-message${message.error ? ' error' : ''}">
    <div role="${message.error ? 'alert' : 'status'}"><b>${esc(message.text)}</b>${message.detail ? `<p>${esc(message.detail)}</p>` : ''}</div>
    <div class="tv-actions" data-tv-row>${message.error ? tvButton('details', t('Show details')) : ''}${tvButton('dismiss', t('Dismiss'))}</div>
  </div>`
}

function tvProgress(s: TvSnapshot): string {
  const { playAfter, stopping, run } = s.progress!
  return `<h2>${esc(t('Preparing shaders'))}</h2>
    <div class="tv-percent" data-tv-text="pct"></div>
    <div class="tv-progress-track" role="progressbar" aria-label="${esc(t('Shader preparation progress'))}"><i></i></div>
    <p class="tv-eta"><span data-tv-text="eta"></span>${playAfter ? `<span>${icons.play}${esc(t('Play when done'))}</span>` : ''}</p>
    <div class="tv-actions" data-tv-row>${tvButton('stop', stopping ? t('Canceling…') : t('Cancel'), icons.stop, !!run && !stopping)}</div>`
}

function tvPlaying(s: TvSnapshot): string {
  const profile = s.profiles.find(p => p.name === s.active)
  return `<h2>${esc(t('Game running'))}</h2>
    <p>${esc(t('Settings profile'))} · <bdi>${esc(profile?.label)}</bdi></p><p>${esc(s.graphics)}</p>`
}

function tvHome(s: TvSnapshot, cinematic: boolean): string {
  const profile = s.profiles.find(p => p.name === s.active)
  const auto = tvPreferred()
  const monitor = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="2" y="3" width="20" height="15" rx="3"/><path d="M8 21h8M10 8l5 3-5 3z"/></svg>'
  return `<div class="tv-hero">
    <h1 dir="ltr" aria-label="VODKA">
      ${cinematic ? `<svg viewBox="0 0 648 102" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
        <path d="M0 2h25l37 74 37-74h25l-51 98H51Z"/>
        <path d="M178 0h19c34 0 54 18 54 51s-20 51-54 51h-19c-34 0-54-18-54-51s20-51 54-51Zm1 20c-21 0-32 10-32 31s11 31 32 31h17c21 0 32-10 32-31s-11-31-32-31Z"/>
        <path d="M270 2h59c36 0 56 18 56 49s-20 49-56 49h-59Zm23 20v58h35c23 0 33-10 33-29s-10-29-33-29Z"/>
        <path d="M404 2h23v38h15l43-38h31l-54 47 56 51h-33l-43-40h-15v40h-23Z"/>
        <path d="M519 100 573 2h21l54 98h-26l-10-19h-57l-10 19Zm46-38h37l-18.5-35Z"/>
      </svg>` : 'VODKA'}
    </h1>
    ${s.message ? tvMessageBox(s.message) : `<div class="tv-status" role="status" data-ready="${s.ready}"><span data-tv-text="status">${esc(s.status)}</span></div>`}
    <div class="tv-actions" data-tv-row>
      ${tvButton('play', t('Play'), icons.play, s.canPlay && !s.message?.error)}
      ${tvButton('prepare', t('Prepare & play'), icons.shaders, s.canPrepare && !s.message?.error)}
    </div>
  </div>
  <div class="tv-tiles" data-tv-row>
    <button type="button" data-tv="profiles"${s.message?.error ? ' disabled' : ''}>${cinematic ? '<img class="tv-prop" src="/afterglow/profile.png" alt="">' : icons.settings}
      <span>${esc(t('Settings profile'))}</span><b dir="auto">${esc(profile?.label)}</b></button>
    <button type="button" data-tv="system"${s.message?.error ? ' disabled' : ''}>${cinematic ? '<img class="tv-prop" src="/afterglow/system.png" alt="">' : icons.setup}
      <span>${esc(t('System'))}</span><b>${esc(s.files && !s.shaderIssue ? t('Shaders') + ' · ' + (s.shaders ? t('Ready') : t('Not checked')) : t('Check setup'))}</b></button>
    <button type="button" data-tv="remember" aria-pressed="${auto}">${cinematic ? '<img class="tv-prop" src="/afterglow/screen.png" alt="">' : monitor}
      <span>${esc(t('Open at startup'))}</span><b><i aria-hidden="true"></i>${esc(auto ? t('On') : t('Off'))}</b></button>
  </div>`
}

function tvProfiles(s: TvSnapshot): string {
  const rows = s.profiles.map(({ name, label }, index) =>
    `<div data-tv-row><button type="button" data-tv="profile-${index}" data-name="${esc(name)}"
      ${name === s.active ? 'aria-current="true"' : s.canSwitch ? '' : 'disabled'}>
      <bdi>${esc(label)}</bdi>${name === s.active ? icons.check : icons.arrowRight}</button></div>`).join('')
  return `<h2>${esc(t('Settings profile'))}</h2>
    <p>${esc(s.canSwitch ? t('Choose the settings to use next time you play.') : s.status)}</p>
    <div class="tv-list">${rows}</div><div class="tv-actions" data-tv-row>${tvButton('back', t('Back'))}</div>`
}

function tvSystem(s: TvSnapshot): string {
  return `<h2>${esc(t('System'))}</h2>
    <p>${esc(s.status)}</p>
    <dl>
      <dt>${esc(t('Game folder'))}</dt><dd>${esc(s.files ? t('Ready') : t('Check setup'))}</dd>
      <dt>${esc(t('Shaders'))}</dt><dd>${esc(s.shaderIssue ? t('Check setup') : s.shaders ? t('Ready') : t('Not checked'))}</dd>
      <dt>${esc(t('Graphics'))}</dt><dd>${esc(s.graphics)}</dd>
    </dl>
    <div class="tv-actions" data-tv-row>${tvButton('back', t('Back'))}${tvButton('setup', t('Open System'), icons.setup)}</div>`
}

function tvConfirm(request: Request, s: TvSnapshot): string {
  if (request.action === 'exit') {
    return `<h2>${esc(t('Exit Big Screen Mode?'))}</h2>
      <div class="tv-actions" data-tv-row>${tvButton('back', t('Back'))}${tvButton('confirm', t('Exit to launcher'), icons.close)}</div>`
  }
  if (request.action === 'stop') {
    return `<h2>${esc(t('Cancel shader preparation?'))}</h2>
      <div class="tv-actions" data-tv-row>${tvButton('back', t('Back'))}${tvButton('confirm', t('Stop'), icons.stop)}</div>`
  }
  const change = request.action === 'profile'
  const title = change ? t('Switch profile?') : request.action === 'prepare'
    ? t('Prepare shaders and start the game?') : t('Start the game?')
  const label = change ? t('Apply') : request.action === 'prepare' ? t('Prepare & play')
    : s.shaders ? t('Play') : t('Play now (may stutter)')
  const profile = s.profiles.find(p => p.name === request.name)
  return `<h2>${esc(title)}</h2>
    <p>${esc(t('Settings profile'))} · <bdi>${esc(profile?.label)}</bdi></p>
    ${change ? '' : `<p>${esc(s.graphics)}</p>`}
    <div class="tv-actions" data-tv-row>${tvButton('back', t('Back'))}${tvButton('confirm', label, change ? icons.check : icons.play)}</div>`
}

const stylePreference = 'vodka.bigScreenStyle'
const classicOnly = import.meta.env.VODKA_CLASSIC_ONLY

function cinematicPreferred(): boolean {
  try {
    return localStorage.getItem(stylePreference) === 'cinematic'
  } catch {
    return false
  }
}

function tvHeader(cinematic: boolean): string {
  const style = cinematic ? t('Cinematic') : t('Classic')
  const label = esc(t('Appearance') + ' · ' + style)
  return `<div class="tv-top" data-tv-row>
      <span><img src="/brand/H5-mini.svg" alt="">${esc(t('Big Screen Mode'))}</span>
      <time></time>
      ${classicOnly ? '' : `<button type="button" data-tv="style" aria-label="${label}" title="${label}">${icons.palette}${esc(style)}</button>`}
      ${cinematic ? `
      <button type="button" class="tv-audio" data-tv="sound" aria-keyshortcuts="M"></button>
      <button type="button" class="tv-track" data-tv="music" aria-keyshortcuts="N">
        <i class="tv-meter" aria-hidden="true"><i></i><i></i><i></i><i></i></i><span dir="auto"></span>
      </button>
      <button type="button" class="tv-audio" data-tv="next" aria-keyshortcuts="L">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M5 5.7a.8.8 0 0 1 1.24-.67l9.47 6.3a.8.8 0 0 1 0 1.34l-9.47 6.3A.8.8 0 0 1 5 18.3zM17.5 5h2.3v14h-2.3z"/></svg>
      </button>
      <button type="button" class="tv-audio" data-tv="vista" aria-keyshortcuts="T"
        title="${esc(t('Scenery'))} (T)" aria-label="${esc(t('Scenery'))}">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-4 3 2 5-6 6 7"/></svg>
      </button>` : ''}
      ${tvButton('exit', t('Exit to launcher'), icons.close)}
    </div>`
}

function tvScenery(): string {
  return `<button class="tv-landscape" data-tv="restore" type="button" hidden aria-label="${esc(t('Back'))}">
      <span class="tv-clock"><time></time><span class="tv-date"></span>
        <span class="tv-now" dir="ltr"><i class="tv-meter" aria-hidden="true"><i></i><i></i><i></i><i></i></i><span></span></span>
      </span>
      <span class="tv-return">${icons.close} ${esc(t('Back'))}</span>
    </button>`
}

export function openTvMode(bridge: TvBridge): void {
  if (document.querySelector('dialog[open]')) return
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-label', t('Big Screen Mode'))
  dialog.innerHTML = `<div class="tv-stage">
    <div class="tv-content"></div>
    <div class="tv-foot"><div class="tv-hints"></div><span class="tv-alert" role="alert"></span></div>
  </div>`
  const stage = dialog.querySelector<HTMLElement>('.tv-stage')!
  const content = dialog.querySelector<HTMLElement>('.tv-content')!
  const alert = dialog.querySelector<HTMLElement>('.tv-alert')!
  const format = new Intl.DateTimeFormat(getLanguage(), { hour: '2-digit', minute: '2-digit' })
  const calendar = new Intl.DateTimeFormat(getLanguage(), { weekday: 'long', month: 'long', day: 'numeric' })
  let cinematic = !classicOnly && cinematicPreferred()
  let fx: ReturnType<typeof tvEffects> | undefined
  let panorama: HTMLButtonElement | null = null
  let clock: HTMLTimeElement
  let focusBeforeView: string | undefined
  let screen: 'home' | 'profiles' | 'system' = 'home'
  let request: Request | undefined
  let saving = false
  let last = ''
  let lastActionAt = -Infinity
  let displayed: TvSnapshot
  let backedAt = -Infinity
  let chosen = 'play'
  let placing = false

  function applyStyle(): void {
    fx?.dispose()
    fx = undefined
    panorama?.remove()
    panorama = null
    stage.querySelector('.tv-top')?.remove()
    stage.querySelector('.tv-vista')?.remove()
    dialog.classList.toggle('tv-classic', !cinematic)
    dialog.classList.toggle('tv-cinematic', cinematic)
    stage.insertAdjacentHTML('afterbegin', tvHeader(cinematic))
    clock = stage.querySelector('time')!
    if (cinematic) {
      stage.insertAdjacentHTML('afterbegin', '<div class="tv-vista" aria-hidden="true"><video muted playsinline loop disablepictureinpicture preload="none" hidden></video></div>')
      stage.insertAdjacentHTML('beforeend', tvScenery())
      panorama = stage.querySelector<HTMLButtonElement>('.tv-landscape')!
      fx = tvEffects(dialog)
    }
  }

  // Preview each profile's light without writing graphics settings.
  function grade(index: number): void {
    dialog.dataset.light = ['lilac', 'sunset', 'lagoon', 'amber'][Math.max(0, index) % 4]
  }
  dialog.addEventListener('focusin', event => {
    const key = (event.target as HTMLElement).dataset.tv
    if (key && !placing && content.classList.contains('tv-home')) chosen = key
    if (key?.startsWith('profile-')) grade(Number(key.slice(8)))
  })

  function selectButton(...ids: (string | undefined)[]): HTMLButtonElement | undefined {
    const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('button[data-tv]:not(:disabled):not([hidden])')]
    return ids.map(id => buttons.find(b => b.dataset.tv === id)).find(Boolean) ??
      buttons.find(b => content.contains(b)) ?? buttons[0]
  }

  function setText(name: string, text: string): void {
    const host = content.querySelector(`[data-tv-text="${name}"]`)
    if (host && host.textContent !== text) host.textContent = text
  }

  function draw(focus?: string): void {
    const time = format.format(new Date())
    if (clock.textContent !== time) clock.textContent = time
    if (saving) return
    const s = bridge.snapshot()
    if (panorama && !panorama.hidden) {
      if (s.phase === 'idle' && !s.message?.error) {
        panorama.querySelector('time')!.textContent = time
        panorama.querySelector('.tv-date')!.textContent = calendar.format(new Date())
        return
      }
      showScenery(false)
    }
    if (s.phase !== 'idle' || s.message?.error) screen = 'home'
    if (dialog.dataset.phase !== s.phase) {
      dialog.dataset.phase = s.phase
      fx?.sync()
    }
    if (s.phase === 'playing') chosen = 'play'
    if (request && !tvRequestAllowed(request, s)) {
      request = undefined
      if (screen !== 'home') focus = 'back'
    }
    const home = !request && screen === 'home' && s.phase === 'idle'
    // Texts that change all the time are filled in below. Redrawing would drop a mouse press on a button.
    const { status, progress, ...fixed } = s
    const key = JSON.stringify([fixed, progress?.run, progress?.playAfter, progress?.stopping, request, screen, tvPreferred()])
    if (key !== last || focus || !dialog.contains(document.activeElement)) {
      last = key
      displayed = s
      const current = (document.activeElement as HTMLElement | null)?.dataset.tv
      dialog.dataset.screen = home ? 'home' : 'panel'
      dialog.classList.toggle('tv-has-message', home && !!s.message)
      content.classList.toggle('tv-home', home)
      content.innerHTML = home ? tvHome(s, cinematic) : `<div class="tv-panel">${request ? tvConfirm(request, s)
        : s.phase === 'preparing' ? tvProgress(s) : s.phase === 'playing' ? tvPlaying(s)
        : screen === 'profiles' ? tvProfiles(s) : tvSystem(s)}</div>`
      if (home && focus) chosen = focus
      const fallback = s.message ? 'dismiss' : s.canPlay ? 'play' : 'system'
      const selected = home
        ? selectButton(s.message && !focus ? 'dismiss' : chosen, fallback)
        : selectButton(focus ?? current, request ? 'back' : s.phase === 'preparing' ? 'stop' : 'back', 'exit')
      const lit = request?.action === 'profile' ? request.name : s.active
      grade(s.profiles.findIndex(p => p.name === lit))
      if (selected?.dataset.tv?.startsWith('profile-')) grade(Number(selected.dataset.tv.slice(8)))
      placing = true
      if (fx) fx.present(request ? 'confirm' : s.phase === 'idle' ? screen : s.phase, selected)
      else selected?.focus()
      placing = false
    }
    // A download counts up in this text. Announce its start and end only.
    content.querySelector('.tv-status')?.setAttribute('aria-live', status.includes('%') ? 'off' : 'polite')
    setText('status', status)
    if (progress) {
      setText('pct', progress.pct == null ? '…' : progress.pct + '%')
      setText('eta', progress.eta)
      const track = content.querySelector<HTMLElement>('.tv-progress-track')
      if (track) {
        track.classList.toggle('indeterminate', progress.pct == null)
        if (progress.pct == null) track.removeAttribute('aria-valuenow')
        else track.setAttribute('aria-valuenow', String(progress.pct))
        track.querySelector('i')!.style.width = (progress.pct ?? 30) + '%'
      }
    }
  }

  function showScenery(on: boolean): void {
    if (!panorama) return
    if (on) focusBeforeView = (document.activeElement as HTMLElement)?.dataset.tv
    for (const el of stage.querySelectorAll<HTMLElement>('.tv-top, .tv-content, .tv-foot')) el.inert = on
    dialog.classList.toggle('tv-ambient', on)
    panorama.hidden = !on
    if (on) panorama.focus({ preventScroll: true })
    fx?.score.mix()
    fx?.play(on ? 'select' : 'back')
  }

  function shortcut(action: 'music' | 'vista' | 'next'): void {
    if (!fx || !panorama || saving || !dialog.open || dialog.dataset.phase !== 'idle') return
    if (action === 'music') return fx.score.toggle()
    if (action === 'next') return fx.score.next()
    const entering = panorama.hidden
    showScenery(entering)
    // Never return to an armed launch confirmation after a break.
    draw(entering ? undefined : request ? 'back' : focusBeforeView ?? 'play')
  }

  function back(): void {
    if (saving || performance.now() - backedAt < 240) return
    backedAt = performance.now()
    if (panorama && !panorama.hidden) return shortcut('vista')
    fx?.play('back')
    if (request) {
      const action = request.action
      request = undefined
      draw(action === 'exit' ? undefined : action === 'profile' ? 'back' : action)
    } else if (screen !== 'home') {
      const previous = screen
      screen = 'home'
      draw(previous)
    } else {
      // Repeated Back/Esc can only open or cancel the question. Leave the
      // explicit header button as a direct route to the desktop launcher.
      const { phase, progress, message } = displayed
      request = { action: 'exit', phase, run: progress?.run, message }
      draw('back')
    }
  }

  dialog.onclick = async event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-tv]')
    if (!button || button.disabled || !dialog.open || saving || !dialog.contains(button)) return
    const id = button.dataset.tv
    if (panorama && !panorama.hidden) {
      if (id === 'restore') back()
      return
    }
    // Debounce actual presses, never background progress updates or a return from Play.
    if (event.detail > 1) return
    if (id === 'confirm' || id === 'stop' || id === 'play' || id === 'prepare') {
      const now = performance.now()
      if (now - lastActionAt < 360) return
      lastActionAt = now
    }
    if (id === 'vista' || id === 'music' || id === 'next') return shortcut(id)
    const s = bridge.snapshot()
    alert.textContent = ''
    switch (id) {
      case 'exit':
      case 'details':
        fx?.play('back')
        return dialog.close()
      case 'style': {
        if (classicOnly) return
        cinematic = !cinematic
        try {
          localStorage.setItem(stylePreference, cinematic ? 'cinematic' : 'classic')
        } catch { alert.textContent = t('Save failed') }
        applyStyle()
        return draw('style')
      }
      case 'sound': return fx?.toggle()
      case 'back': return back()
      case 'dismiss':
        if (displayed.message) bridge.dismiss(displayed.message)
        return draw(bridge.snapshot().message ? 'dismiss' : 'play')
      case 'stop':
        if (s.phase !== 'preparing' || !s.progress?.run || s.progress.run !== displayed.progress?.run || s.progress.stopping) return draw()
        request = { action: 'stop', name: s.active, from: s.active, run: s.progress.run }
        return draw('back')
      case 'profiles':
      case 'system':
        fx?.play('select')
        screen = id
        return draw(id === 'system' ? 'back' : 'profile-' + s.profiles.findIndex(p => p.name === s.active))
      case 'setup':
        fx?.play('select')
        dialog.close()
        return bridge.system()
      case 'remember':
        try {
          const off = tvPreferred()
          localStorage.setItem(preference, off ? '0' : '1')
          fx?.play(off ? 'off' : 'on')
        } catch {
          fx?.play('error')
          alert.textContent = t('Could not save the startup preference.')
        }
        return draw(id)
      case 'confirm': {
        if (!request || !tvRequestAllowed(request, s)) {
          fx?.play('error')
          return draw('back')
        }
        if (request.action === 'exit') return dialog.close()
        const { action, name, run } = request
        request = undefined
        if (action !== 'profile') {
          fx?.play('confirm')
          if (action === 'stop') bridge.stop(run!)
          else {
            chosen = action
            bridge.play(action === 'prepare')
          }
          return draw()
        }
        saving = true
        content.inert = true
        let switched = false
        try {
          switched = await bridge.switchProfile(name)
          fx?.play(switched ? 'confirm' : 'error')
        } finally {
          saving = false
          content.inert = false
        }
        screen = 'home'
        draw('profiles')
        if (!switched && !bridge.snapshot().message) alert.textContent = t('Save failed')
        return
      }
      default: {
        const name = button.dataset.name
        if (name === s.active) return back()
        if (id !== 'play' && id !== 'prepare' && !name) return
        const action = id === 'play' || id === 'prepare' ? id : 'profile'
        const next: Request = { action, from: s.active, name: name ?? s.active }
        if (!tvRequestAllowed(next, s)) return draw()
        fx?.play('select')
        request = next
        return draw('back')
      }
    }
  }

  dialog.classList.add('tv-mode')
  dialog.dataset.phase = bridge.snapshot().phase
  document.body.append(dialog)
  dialog.showModal()
  bridge.fullscreen(true)
  dialog.addEventListener('close', () => {
    fx?.dispose()
    bridge.fullscreen(false)
  }, { once: true })
  applyStyle()
  draw()
  wireTvControls(dialog, back, draw, shortcut)
}
