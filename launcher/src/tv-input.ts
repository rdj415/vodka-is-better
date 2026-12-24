type Direction = 'up' | 'down' | 'left' | 'right'
export type TvShortcut = 'music' | 'vista' | 'next'
export type TvCommand = Direction | 'accept' | 'back' | TvShortcut
export type TvPad = {
  id: string
  index: number
  connected?: boolean
  mapping: string
  axes: readonly number[]
  buttons: readonly { pressed: boolean }[]
}

const STICK_THRESHOLD = 0.55
const FIRST_REPEAT_MS = 400
const REPEAT_MS = 110

function family(id: string): 'xbox' | 'playstation' | 'generic' {
  if (/xbox|xinput|045e/i.test(id)) return 'xbox'
  if (/playstation|dualsense|dualshock|sony|054c|\bps[45]\b|^wireless controller$/i.test(id)) return 'playstation'
  return 'generic'
}

function usable(pad: TvPad | null): pad is TvPad {
  return !!pad && pad.connected !== false && pad.mapping === 'standard'
}

function direction({ buttons, axes }: TvPad): Direction | undefined {
  if (buttons[12]?.pressed) return 'up'
  if (buttons[13]?.pressed) return 'down'
  if (buttons[14]?.pressed) return 'left'
  if (buttons[15]?.pressed) return 'right'
  const [x = 0, y = 0] = axes
  if (Math.max(Math.abs(x), Math.abs(y)) < STICK_THRESHOLD) return
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right'
  return y < 0 ? 'up' : 'down'
}

type PadState = {
  id: string
  faceHeld: boolean
  back: boolean
  direction?: Direction
  repeatAt: number
}

type TvEvent = { command: TvCommand; family: ReturnType<typeof family>; moveIndex?: number }

export class TvInput {
  private readonly armed = new Map<number, PadState>()

  reset(): void {
    this.armed.clear()
  }

  poll(pads: ReadonlyArray<TvPad | null>, now: number): TvEvent | undefined {
    for (const index of this.armed.keys()) {
      if (!pads.some(pad => usable(pad) && pad.index === index)) this.armed.delete(index)
    }

    // Sample every pad even when another pad wins this frame. A losing press
    // must not turn into a delayed click on whatever just received focus.
    let face: TvEvent | undefined
    let move: TvEvent | undefined
    let moving = false
    for (const pad of pads) {
      if (!usable(pad)) continue
      const dir = direction(pad)
      const state = this.armed.get(pad.index)
      if (state?.id !== pad.id) {
        this.armed.delete(pad.index)
        if (!dir && !pad.buttons.some(button => button.pressed)) {
          this.armed.set(pad.index, { id: pad.id, faceHeld: false, back: false, repeatAt: 0 })
        }
        continue
      }

      const accept = !!pad.buttons[0]?.pressed
      const back = !!pad.buttons[1]?.pressed
      const music = !!pad.buttons[2]?.pressed
      const vista = !!pad.buttons[3]?.pressed
      const next = !!pad.buttons[5]?.pressed
      // Only Back can interrupt a shortcut chord. Releasing one button
      // never activates another, even after changing screens.
      if (back && !state.back) face = { command: 'back', family: family(pad.id) }
      if (!state.faceHeld && !back && Number(accept) + Number(music) + Number(vista) + Number(next) === 1) {
        face ??= { command: accept ? 'accept' : music ? 'music' : vista ? 'vista' : 'next', family: family(pad.id) }
      }
      state.faceHeld = accept || back || music || vista || next
      state.back = back
      if (dir) {
        moving = true
        const changed = dir !== state.direction
        if (changed || now >= state.repeatAt) {
          state.repeatAt = now + (changed ? FIRST_REPEAT_MS : REPEAT_MS)
          move ??= { command: dir, family: family(pad.id), moveIndex: pad.index }
        }
      }
      state.direction = dir
    }
    if (face?.command === 'back') return face
    return moving ? move : face
  }
}
