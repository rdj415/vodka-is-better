import { t } from './i18n'

// Background track and one-shot sounds have separate lifetimes. Keep the
// decoder position on pause, but release the media when the launcher closes.
type Song = { name: string; artist: string; src: string }
export function tvMusic(dialog: HTMLDialogElement, songs: readonly Song[], master: boolean) {
  const button = dialog.querySelector<HTMLButtonElement>('[data-tv=music]')!
  const label = button.querySelector('span')!
  const credits = dialog.querySelector<HTMLElement>('.tv-now span')!
  const skip = dialog.querySelector<HTMLButtonElement>('[data-tv=next]')!
  let selected = 0
  let loaded = -1
  try {
    const saved = localStorage.getItem('vodka.bigScreenTrack')
    selected = Math.max(0, songs.findIndex(song => song.name === saved))
  } catch { /* Session only. */ }
  const track = document.createElement('audio')
  track.hidden = true
  track.loop = true
  track.volume = 0
  track.preload = 'none'
  dialog.append(track)
  const listeners = new AbortController()
  const { signal } = listeners
  let enabled = true
  try { enabled = localStorage.getItem('vodka.bigScreenMusic') !== '0' } catch { /* Session only. */ }
  let blocked = false
  let failed = false
  let pending = false
  let frame = 0
  let generation = 0
  const allowed = () => !signal.aborted && dialog.dataset.phase !== 'playing' && enabled && master && dialog.open && document.hasFocus() && !document.hidden && !failed

  function update(): void {
    const playing = allowed() && !blocked && !track.paused
    const song = songs[selected]
    const fullName = song.name + ' · ' + song.artist
    credits.textContent = fullName
    skip.title = t('Next track') + ' · ' + songs[(selected + 1) % songs.length].name + ' (L)'
    skip.setAttribute('aria-label', skip.title)
    const caption = failed ? t('Music unavailable') : !master ? t('Mute all')
      : blocked && enabled ? t('Play music') : song.name
    const state = failed ? 'error' : playing ? 'playing' : enabled && master ? 'ready' : 'off'
    dialog.dataset.music = state
    label.textContent = caption
    button.title = t('Music') + ' · ' + fullName + ' · ' + (playing ? t('On') : t('Off')) + ' (N)'
    button.setAttribute('aria-label', button.title)
    button.setAttribute('aria-pressed', String(playing))
    button.setAttribute('aria-disabled', String(!master || failed))
  }

  function stop(): void {
    generation++
    pending = false
    cancelAnimationFrame(frame)
    track.pause()
    track.volume = 0
    update()
  }

  // The dialog, not the system mixer, owns this volume.
  function mix(): void {
    cancelAnimationFrame(frame)
    if (track.paused || pending) return
    const from = track.volume
    const quiet = !dialog.classList.contains('tv-ambient') &&
      dialog.querySelector<HTMLElement>('.tv-stage')!.dataset.view !== 'home'
    const switching = loaded !== selected
    const to = !enabled || switching ? 0 : quiet ? .003 : .005
    const duration = switching ? 200 : to === 0 ? 320 : from === 0 ? 1450 : 510
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration))
      track.volume = from + (to - from) * t * t * (3 - 2 * t)
      if (t < 1) frame = requestAnimationFrame(step)
      else if (!enabled) stop()
      else if (switching) void resume()
    }
    frame = requestAnimationFrame(step)
  }

  async function resume(): Promise<void> {
    if (!allowed()) return stop()
    if (loaded !== selected) {
      stop()
      loaded = selected
      track.src = songs[loaded].src
    }
    if (pending) return
    if (!track.paused) { update(); return mix() }
    pending = true
    const ticket = ++generation
    try {
      await track.play()
      if (ticket !== generation) return
      if (!allowed()) return stop()
      blocked = false
      pending = false
      mix()
    } catch (error) {
      if (ticket !== generation) return
      failed = !!track.error || (error instanceof DOMException && error.name === 'NotSupportedError')
      blocked = !failed
    } finally {
      if (ticket === generation) {
        pending = false
        update()
      }
    }
  }

  function next(): void {
    selected = (selected + 1) % songs.length
    try { localStorage.setItem('vodka.bigScreenTrack', songs[selected].name) } catch { /* Session only. */ }
    failed = blocked = false
    // Keep an explicit mute, even if the player changes tracks during a fade.
    if (!enabled || !master) return stop()
    if (pending || track.paused) void resume()
    else mix()
    update()
  }

  function toggle(): void {
    if (!master || failed) return
    enabled = !enabled || blocked
    blocked = false
    try { localStorage.setItem('vodka.bigScreenMusic', enabled ? '1' : '0') } catch { /* Session only. */ }
    if (enabled) void resume()
    else if (pending || track.paused) stop()
    else mix()
    update()
  }

  // A standalone browser can reject autoplay. Retry only after an interaction.
  function unlock(event: Event): void {
    if (!blocked || !enabled || !master || !event.isTrusted) return
    if ((event.target as Element).closest('[data-tv=music],[data-tv=sound],[data-tv=next],[data-tv=exit]')) return
    if (event instanceof KeyboardEvent && (event.repeat || ['KeyM','KeyN','KeyL','Escape'].includes(event.code))) return
    void resume()
  }
  dialog.addEventListener('keydown', unlock, { signal })
  dialog.addEventListener('click', unlock, { signal })
  window.addEventListener('blur', stop, { signal })
  window.addEventListener('focus', resume, { signal })
  document.addEventListener('visibilitychange', resume, { signal })
  track.addEventListener('error', () => { failed = true; stop() }, { signal })
  function dispose(): void {
    listeners.abort()
    stop()
    track.removeAttribute('src')
    track.load()
    track.remove()
  }
  update()
  void resume()
  return { toggle, mix, next, dispose, sync: () => void resume(), master(on: boolean) { master = on; void resume(); update() } }
}
