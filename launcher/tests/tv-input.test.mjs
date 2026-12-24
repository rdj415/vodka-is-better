import assert from 'node:assert/strict'
import test from 'node:test'
import { Script } from 'node:vm'
import { asTvPad } from '../src/gamepad-input.ts'
import { TvInput } from '../src/tv-input.ts'
import { launcherScript, statements } from './launcher-source.mjs'

function pad(pressed = [], axes = [0, 0], index = 0, id = 'Xbox Wireless Controller') {
  const buttons = Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i) }))
  return { id, index, mapping: 'standard', axes, buttons }
}

test('opening TV, resetting or reconnecting requires a neutral sample from each pad', () => {
  const input = new TvInput()
  for (const disconnect of [() => {}, () => input.reset(), () => input.poll([null], 0)]) {
    disconnect()
    assert.equal(input.poll([pad([0])], 1), undefined)
    assert.equal(input.poll([pad([], [0, -1])], 2), undefined)
    assert.equal(input.poll([pad([1])], 3), undefined)
    assert.equal(input.poll([pad()], 4), undefined)
    assert.deepEqual(input.poll([pad([0])], 5), { command: 'accept', family: 'xbox' })
    input.poll([pad()], 6)
  }
})

test('unmapped pads cannot send commands or leave their slot armed for a replacement', () => {
  const input = new TvInput()
  input.poll([pad()], 0)
  assert.equal(input.poll([{ ...pad([0]), mapping: '' }], 1), undefined)
  assert.equal(input.poll([pad([0])], 2), undefined)
  input.poll([pad()], 3)
  const other = buttons => pad(buttons, [], 0, 'USB controller')
  assert.equal(input.poll([other([1])], 4), undefined)
  input.poll([other([])], 5)
  assert.deepEqual(input.poll([other([1])], 6), { command: 'back', family: 'generic' })
})

test('the D-pad and dominant left-stick axis repeat after a delay, with no catch-up burst', () => {
  const input = new TvInput()
  const read = (sample, now) => input.poll([sample], now)?.command
  read(pad(), 0)
  assert.equal(read(pad([], [0.35, -0.3, 1, 1]), 1), undefined)
  const up = pad([], [0.6, -0.9])
  assert.equal(read(up, 2), 'up')
  assert.equal(read(up, 390), undefined)
  assert.equal(read(up, 405), 'up')
  assert.equal(read(up, 480), undefined)
  assert.equal(read(up, 520), 'up')
  assert.equal(read(up, 3000), 'up')
  assert.equal(read(up, 3001), undefined)
  assert.equal(read(pad([], [-0.9, 0.6]), 3002), 'left')
  assert.equal(read(pad([15], [-0.9, 0.6]), 3003), 'right')
  assert.equal(read(pad([15]), 3100), undefined)
  assert.equal(read(pad([15]), 3410), 'right')
  assert.equal(read(pad([13]), 3411), 'down')
  read(pad(), 3412)
  assert.equal(read(pad([13]), 3413), 'down')
})

test('face buttons act once per press and releasing Back never confirms a chord', () => {
  const input = new TvInput()
  input.poll([pad()], 0)
  assert.equal(input.poll([pad([0, 1])], 1)?.command, 'back')
  assert.equal(input.poll([pad([0, 1])], 1000), undefined)
  assert.equal(input.poll([pad([0])], 1001), undefined)
  input.poll([pad()], 1002)
  assert.equal(input.poll([pad([0])], 1003)?.command, 'accept')
  assert.equal(input.poll([pad([0])], 2000), undefined)
})

test('two pads cannot queue a second click or confirm a simultaneous move', () => {
  const input = new TvInput()
  const ps = (...buttons) => pad(buttons, [], 2, 'DualSense Wireless Controller')
  const read = (first, second, now) => input.poll([first, null, second], now)
  read(pad(), ps(0), 0)
  assert.equal(read(pad([0]), ps(0), 1)?.family, 'xbox')
  read(pad(), ps(), 2)
  assert.deepEqual(read(pad([0]), ps(1), 3), { command: 'back', family: 'playstation' })
  assert.equal(read(pad([0]), ps(), 4), undefined)
  read(pad(), ps(), 5)
  assert.equal(read(pad([0]), ps(14), 6)?.command, 'left')
  assert.equal(read(pad([0]), ps(), 7), undefined)
  read(pad(), ps(), 8)
  assert.equal(read(pad([0]), ps(0), 9)?.command, 'accept')
  assert.equal(read(pad(), ps(0), 10), undefined)
})

test('DualSense and Xbox shortcuts wait for neutral and activate once per press', () => {
  for (const id of ['DualSense Edge Wireless Controller', 'Wireless Controller (Vendor: 054c Product: 0ce6)', 'Xbox']) {
    const input = new TvInput()
    const family = id === 'Xbox' ? 'xbox' : 'playstation'
    const read = (...buttons) => input.poll([pad(buttons, [], 0, id)], 100)
    assert.equal(read(2), undefined)
    read()
    assert.deepEqual(read(2), { command: 'music', family })
    assert.equal(read(2), undefined)
    assert.equal(read(2, 0), undefined)
    assert.equal(read(0), undefined)
    read()
    assert.equal(read(2, 3), undefined)
    assert.equal(read(3), undefined)
    read()
    assert.deepEqual(read(3), { command: 'vista', family })
    assert.deepEqual(read(1, 3), { command: 'back', family })
    assert.equal(read(3), undefined)
    read()
    assert.equal(input.poll([{ ...pad([], [], 0, id), connected: false }], 101), undefined)
    assert.equal(read(3), undefined)
  }
})

test('movement consumes simultaneous shortcuts and keeps the originating controller index', () => {
  const input = new TvInput()
  const ps = (...buttons) => pad(buttons, [], 2, 'PS5')
  input.poll([pad(), null, ps()], 0)
  assert.deepEqual(input.poll([pad([3]), null, ps(13)], 1), { command: 'down', family: 'playstation', moveIndex: 2 })
  assert.equal(input.poll([pad([3]), null, ps()], 2), undefined)
  assert.equal(input.poll([pad(), null, ps(3, 0)], 3), undefined)
  assert.equal(input.poll([pad(), null, ps(0)], 4), undefined)
})

test('shortcuts respect the active dialog and ambient input cannot activate the underlying selection', () => {
  const calls = []
  const hints = { classList: { toggle() {} } }
  const document = {
    getElementById: () => null, hasFocus: () => true, querySelector: () => null,
  }
  const buttons = [0, 1].map(i => ({
    focus() { document.activeElement = buttons[i] },
    click() { calls.push('click') }, offsetTop: 0, offsetHeight: 20,
  }))
  buttons[0].focus()
  const dialog = Object.assign(new EventTarget(), {
    open: true, contains: () => true, dataset: { phase: 'idle' }, classList: { contains: name => name === 'tv-cinematic' },
    querySelector: selector => selector === '.tv-hints' ? hints : null,
    querySelectorAll: () => [{ querySelectorAll: () => buttons }],
  })
  const tvGamepadFrames = new WeakMap()
  const motor = { playEffect: async type => calls.push(type) }
  const context = {
    window: new EventTarget(), document, AbortController, queueMicrotask, TvInput, t: s => s, esc: s => s,
    requestAnimationFrame: f => { context.tick = f }, matchMedia: () => ({ matches: false }),
    tvGamepadFrames, asTvPad,
  }
  const source = statements.filter(node => ['wireTvControls', 'tvPrompts'].includes(node.name?.text))
  new Script(launcherScript(source.map(node => node.getText().replace(/^export /, '')).join('\n'))).runInNewContext(context)
  assert.doesNotMatch(context.tvPrompts('keyboard', false), /Music|Scenery/)
  assert.match(context.tvPrompts('keyboard', true), /Music.*Scenery/)
  let panorama = false
  context.wireTvControls(dialog, () => { panorama = false; calls.push('back') }, () => {}, c => calls.push(c))
  const key = (key, code, repeat = false) => dialog.onkeydown({ key, code, repeat, preventDefault() {} })
  key('т', 'KeyN')
  key('т', 'KeyN', true)
  key('t')
  document.hidden = true
  key('n')
  document.hidden = false
  document.querySelector = () => ({})
  key('t')
  document.querySelector = () => null
  assert.deepEqual(calls, ['music', 'vista'])
  const sample = (now, ...buttons) => {
    context.tick(now)
    tvGamepadFrames.get(dialog)([{ ...pad(buttons, [], 0, 'DualSense'), connected: true, vibrationActuator: motor }], now)
  }
  sample(0)
  sample(100, 15)
  assert.match(hints.innerHTML, /×.*○.*□.*△/)
  sample(120, 14) // Too soon to repeat feedback.
  sample(400, 14) // Left edge of row.
  context.matchMedia = () => ({ matches: true })
  sample(500, 15)
  assert.deepEqual(calls.splice(2), ['dual-rumble'])
  dialog.classList.contains = name => name === 'tv-ambient'
  sample(600, 0)
  sample(700, 14)
  sample(800, 2)
  key('Enter')
  key(' ')
  assert.deepEqual(calls.slice(2), ['back', 'back', 'music', 'back', 'back'])

  // A held wake direction must not move Back onto the confirmation.
  dialog.classList.contains = name => panorama && name === 'tv-ambient'
  buttons[0].focus()
  sample(900)
  panorama = true
  sample(950, 15)
  assert.equal(panorama, false)
  sample(1570, 15)
  assert.equal(document.activeElement, buttons[0])
  sample(1590)
  sample(1660, 15)
  assert.equal(document.activeElement, buttons[1])
  buttons[0].focus()
  panorama = true
  key('ArrowRight')
  assert.equal(panorama, false)
  key('ArrowRight', undefined, true)
  assert.equal(document.activeElement, buttons[0])
  key('ArrowRight')
  assert.equal(document.activeElement, buttons[1])

  // Open the exit question while Right is still down. Only a fresh
  // direction may move focus from the safe default onto Exit.
  buttons[0].focus()
  buttons[0].dataset = { tv: 'back' }
  dialog.querySelector = selector => selector === '[data-tv=confirm]' ? buttons[1] : null
  dialog.dispatchEvent(Object.defineProperty(new Event('focusin'), 'target', { value: buttons[0] }))
  sample(2250, 15)
  assert.equal(document.activeElement, buttons[0])
  key('ArrowRight', undefined, true)
  assert.equal(document.activeElement, buttons[0])
  sample(2280)
  sample(2310, 15)
  assert.equal(document.activeElement, buttons[1])
})

test('track changes never repeat or trigger a simultaneous confirmation', () => {
  for (const id of ['DualSense', 'Xbox']) {
    const input = new TvInput()
    const sample = (...keys) => input.poll([pad(keys, [], 0, id)], 1)?.command
    assert.equal(sample(5), undefined)
    sample()
    assert.equal(sample(5), 'next')
    assert.equal(sample(5), undefined)
    assert.equal(sample(5, 0), undefined)
    assert.equal(sample(0), undefined)
    sample()
    assert.equal(sample(0, 5), undefined)
    assert.equal(sample(5), undefined)
    sample()
    assert.equal(sample(5, 1), 'back')
  }
})
