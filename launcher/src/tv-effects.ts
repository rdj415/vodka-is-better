import { t } from './i18n'
import { tvMusic } from './tv-music'

type Tone = 'enter' | 'focus' | 'select' | 'back' | 'confirm' | 'on' | 'off' | 'error'
const preference = 'vodka.tvSound'
const media = '/afterglow/'

/** One sound bank per open dialog. No polling, requests or audio on the desktop. */
export function tvEffects(dialog: HTMLDialogElement) {
  const button = dialog.querySelector<HTMLButtonElement>('[data-tv="sound"]')!
  const clips = new Map<Tone, HTMLAudioElement>()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const stage = dialog.querySelector<HTMLElement>('.tv-stage')!
  const video = dialog.querySelector('video')!
  const events = new AbortController()
  const { signal } = events
  let enabled = true
  let focusAfter = 0
  let redrawing = false
  let current = ''
  try { enabled = localStorage.getItem(preference) !== '0' } catch { /* Session only. */ }

  const score = tvMusic(dialog, [
    { name: 'Shimmer', artist: 'HoliznaCC0', src: media + 'shimmer.ogg' },
    { name: 'Stay Quiet', artist: 'Monplaisir', src: media + 'stay-quiet.ogg' },
  ], enabled)

  function soundIcon(): void {
    button.setAttribute('aria-pressed', String(!enabled))
    button.setAttribute('aria-label', t('Mute all'))
    button.title = t('Mute all') + ' · ' + (enabled ? t('Off') : t('On')) + ' (M)'
    const waves = enabled ? 'M15 8q4 4 0 8M18 5q7 7 0 14' : 'M16 9l6 6M22 9l-6 6'
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z${waves}"/></svg>`
  }
  function play(tone: Tone): void {
    if (!enabled || signal.aborted || dialog.dataset.phase === 'playing' || document.hidden || !document.hasFocus()) return
    const now = performance.now()
    if (tone === 'focus' && (redrawing || now < focusAfter)) return
    focusAfter = now + (tone === 'focus' ? 135 : 95)
    try {
      const clip = clips.get(tone) ?? new Audio(media + tone + '.wav')
      clips.set(tone, clip)
      clip.volume = tone === 'focus' ? .32 : tone === 'enter' ? .37 : .44
      if (!clip.paused || clip.ended) clip.currentTime = 0
      void clip.play().catch(() => {}) // A webview may require a keyboard or pointer gesture first.
    } catch { /* Playback is optional. */ }
  }
  function silence(): void {
    clips.forEach(clip => { clip.pause(); clip.currentTime = 0 })
  }
  function toggle(): void {
    enabled = !enabled
    score.master(enabled)
    if (!enabled) silence()
    try { localStorage.setItem(preference, enabled ? '1' : '0') } catch { /* Session only. */ }
    soundIcon()
    if (enabled) play('on')
  }

  function playback(): void {
    if (!dialog.open || dialog.dataset.phase === 'playing' || motion.matches || document.hidden || !document.hasFocus()) {
      video.pause()
      if (motion.matches) video.hidden = true
      return
    }
    if (!video.hasAttribute('src')) video.src = media + 'coast.mp4'
    video.muted = true
    video.hidden = false
    void video.play().catch(() => { if (video.error) video.hidden = true })
  }

  // Redrawing status and restoring focus should never replay an entrance or a sound.
  function present(page: string, selected?: HTMLButtonElement): void {
    redrawing = true
    selected?.focus()
    redrawing = false
    if (page === current) return
    const home = page === 'home'
    const initial = !current
    current = page
    stage.dataset.view = page
    score.mix()
    if (motion.matches || !stage.animate) return
    const items = home ? '.tv-hero h1, .tv-status, .tv-hero .tv-actions, .tv-tiles' : '.tv-panel'
    const sign = document.dir === 'rtl' ? -1 : 1
    stage.querySelectorAll<HTMLElement>(items).forEach((el, i) => {
      const x = home ? 0 : (page === 'confirm' ? 19 : -23) * sign
      const y = home ? (initial ? 23 : 12) : 5
      el.animate([{ opacity: 0, translate: `${x}px ${y}px` }, { opacity: 1, translate: '0px 0px' }],
        { duration: initial ? 480 : 265, delay: i * (initial ? 52 : 24), easing: 'cubic-bezier(.18,.87,.27,1)', fill: 'backwards' })
    })
  }
  soundIcon()
  dialog.addEventListener('keydown', event => {
    if ((event.code !== 'KeyM' && event.key.toLowerCase() !== 'm') || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    if (!event.repeat) toggle()
  }, { signal })
  dialog.addEventListener('pointerdown', () => { focusAfter = performance.now() + 150 }, { capture: true, signal })
  dialog.addEventListener('focusin', event => {
    if ((event.target as HTMLElement).dataset.tv !== 'restore') play('focus')
  }, { signal })
  motion.addEventListener('change', () => {
    if (motion.matches) stage.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
    playback()
  }, { signal })
  document.addEventListener('visibilitychange', playback, { signal })
  window.addEventListener('focus', playback, { signal })
  window.addEventListener('blur', () => { video.pause(); silence() }, { signal })
  function sync(): void {
    if (dialog.dataset.phase === 'playing') silence()
    playback()
    score.sync()
  }
  function dispose(): void {
    events.abort()
    score.dispose()
    silence()
    video.pause()
    video.removeAttribute('src')
    video.load()
    clips.clear()
  }
  playback()
  play('enter')
  return { present, play, toggle, score, dispose, sync }
}
