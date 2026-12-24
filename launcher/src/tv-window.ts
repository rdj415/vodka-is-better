import { getCurrentWindow } from '@tauri-apps/api/window'

// A dialog's close event may arrive after the next dialog opens. Serialize
// native changes across instances and only undo a transition we made.
let windowQueue = Promise.resolve()
let requests = 0
let entered = false

async function syncFullscreen(): Promise<void> {
  if (requests > 0) {
    if (entered) return
    const win = getCurrentWindow()
    if (await win.isFullscreen() !== false || !requests) return
    await win.setFullscreen(true)
    entered = true
  } else if (entered) {
    await getCurrentWindow().setFullscreen(false)
    entered = false
  }
}

export function createTvWindow(): { fullscreen(on: boolean): void } {
  let active = false
  return {
    fullscreen(on) {
      if (active === on) return
      active = on
      requests += on ? 1 : -1
      windowQueue = windowQueue.then(syncFullscreen).catch(() => {
        // The modal still fills the webview if the window manager declines.
      })
    },
  }
}

// The native runner already restores a window minimized by the launcher.
// Only bring the launcher forward if the player left Big Screen Mode open.
export function returnToTv(): void {
  if (!document.querySelector('dialog.tv-mode[open]')) return
  try {
    void getCurrentWindow().setFocus().catch(() => {})
  } catch { /* No native window in a browser preview. */ }
}
