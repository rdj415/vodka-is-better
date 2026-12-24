import assert from 'node:assert/strict'
import test from 'node:test'
import { Script } from 'node:vm'
import ts from 'typescript'
import { launcherScript, statements } from './launcher-source.mjs'

const names = ['tvMessage', 'shownCrash', 'tvSnapshot', 'showTvLauncher', 'profileEditBlocked', 'isBusyProcess', 'profileLabel',
  'pathsReady', 'firstRunReady', 'statusText', 'activityText', 'shaderFolderIssue', 'tvRequestAllowed', 'tvConfirm', 'tvButton']
const handlers = statements.filter(node => ts.isFunctionDeclaration(node) && names.includes(node.name?.text))
assert.equal(handlers.length, names.length)
const paths = statements.find(node => ts.isVariableStatement(node) &&
  node.declarationList.declarations[0].name.getText() === 'requiredPaths')
const script = new Script(launcherScript([paths, ...handlers]
  .map(node => node.getText().replace(/^export /, '')).join('\n')))

function fixture(overrides = {}) {
  const calls = []
  const app = {
    dismissed: undefined,
    createTvWindow: () => ({ fullscreen(on) { calls.push(['fullscreen', on]) } }),
    shaderProgress: () => ({ pct: 50, eta: 'soon' }), playWhenDone: () => false,
    backendText: text => text, refineFailureNotice: ({ message }) => ({ text: message }),
    setNotice() { app.notice = undefined }, updateChrome() {},
    calls, setupChecks: [], ready: true, settingsLoaded: true, boot: { platform: {} }, telemetry: {},
    config: { activeProfile: 'Default' }, profileNames: () => ['Default', 'Cinema'],
    pathStates: Object.fromEntries(['larpExe', 'gameDir', 'dataDir', 'cacheDir'].map(k => [k, { state: 'ok' }])),
    requiredSetupFailure: () => false, firstRunPlayHint: () => 'setup', gameFileWarning: () => '',
    graphicsPresets: () => [], matchesPreset() {}, graphicsSummary: () => '1080p', shadersReady: () => false,
    t: key => 'translated-' + key, listSeparator: () => ', ',
    openTvMode(options) { app.tv = options },
    async editProfile({ kind, name }) {
      calls.push([kind, name])
      await Promise.resolve()
      app.config.activeProfile = name
    },
    ...overrides,
  }
  script.runInNewContext(app)
  app.showTvLauncher(async (...args) => { calls.push(args) }, async run => { calls.push(['cancel', run]) }, () => calls.push(['system']))
  return app
}

test('TV stays closed during update, binding capture, palette editing and import', () => {
  for (const busy of [{ updateInstalling: true }, { capturingBind: 'horn' }, { paletteOpen: true },
    { boot: { platform: { importPath: 'pending' } } }]) {
    assert.equal(fixture(busy).tv, undefined)
  }
})

test('TV rechecks launcher locks and removes the ready status even after opening', () => {
  const { status } = fixture().tv.snapshot()
  for (const busy of [{ process: { kind: 'play', active: true } }, { process: { kind: 'shaders', active: true } },
    { starting: true }, { stopping: true }, { editingProfile: true }, { setupBusy: 'install' }, { modsBusy: true },
    { runtimeBusy: true }, { runtimeAuto: { active: true } }, { runtimeAuto: { canceling: true } },
    { pendingPaths: new Set([1]) }, { pairingBusy: true }, { coreMismatch: true }, { settingsLoaded: false }, { updateInstalling: true }]) {
    const app = fixture()
    Object.assign(app, busy)
    const current = app.tv.snapshot()
    assert.deepEqual([current.canSwitch, current.canPlay, current.canPrepare], [false, false, false], JSON.stringify(busy))
    assert.notEqual(current.status, status)
    assert.deepEqual(app.calls, [])
  }
})

test('Play and Prepare require setup and valid paths, independently of profile switching', () => {
  const app = fixture()
  const { snapshot } = app.tv
  const flags = ({ files, canPlay, canPrepare, canSwitch }) => [files, canPlay, canPrepare, canSwitch]
  assert.deepEqual(flags(snapshot()), [true, true, true, true])
  assert.equal(snapshot().shaders, false)
  app.shadersReady = () => true
  assert.equal(snapshot().shaders, true)
  app.ready = false
  assert.deepEqual(flags(snapshot()), [false, false, false, true])
  app.ready = true
  app.setupChecks = [{ id: 'gamefiles', status: 'bad' }]
  assert.deepEqual(flags(snapshot()), [false, false, false, true])
  assert.notEqual(snapshot().status, app.t('Ready to play'))
  app.setupChecks = []
  app.pathStates.dataDir.state = 'error'
  assert.deepEqual(flags(snapshot()), [false, false, false, true])
  app.pathsReady = kind => kind === 'play'
  assert.deepEqual(flags(snapshot()), [true, true, false, true])
})

test('dismissing the outdated shader folder warning cannot unblock TV launch until the folder is fixed', () => {
  const check = { id: 'shader-folder', status: 'bad' }
  const app = fixture({ setupChecks: [check], shadersReady: () => true, notice: { text: 'Old shader pack', error: true } })
  app.tv.dismiss(app.tv.snapshot().message)
  const blocked = app.tv.snapshot()
  assert.equal(blocked.message, undefined)
  assert.equal(blocked.files, true)
  assert.equal(blocked.canSwitch, true)
  assert.equal(blocked.status, app.t('Check setup'))
  assert.equal(blocked.ready, false)
  assert.equal(blocked.shaderIssue, true)
  assert.equal(blocked.shaders, false)
  for (const action of ['play', 'prepare']) {
    assert.equal(app.tvRequestAllowed({ action, from: 'Default' }, blocked), false)
  }
  check.status = 'ok'
  const fixed = app.tv.snapshot()
  assert.equal(fixed.shaderIssue, false)
  assert.ok(fixed.ready && fixed.shaders && fixed.canPlay && fixed.canPrepare)
  assert.deepEqual(app.calls, [])
})

test('pending PC checks invalidate Play and Prepare until they finish', () => {
  const app = fixture()
  for (const action of ['play', 'prepare']) {
    const request = { action, from: 'Default' }
    assert.ok(app.tvRequestAllowed(request, app.tv.snapshot()))
    app.setupLoading = true
    const s = app.tv.snapshot()
    assert.equal(s.files, false)
    assert.equal(app.tvRequestAllowed(request, s), false)
    assert.notEqual(s.status, app.t('Ready to play'))
    app.setupLoading = false
  }
})

test('a failed settings save blocks profile switching and launching until recovery', () => {
  const app = fixture()
  const check = action => app.tvRequestAllowed({ action, name: 'Cinema', from: 'Default' }, app.tv.snapshot())
  app.saveError = { message: 'Save failed' }
  for (const action of ['profile', 'play', 'prepare']) assert.equal(check(action), false)
  app.saveError = undefined
  assert.ok(check('profile') && check('play') && check('prepare'))
  assert.deepEqual(app.calls, [])
})

test('TV sends Play or prepare-then-play directly and cannot stop a game or an unidentified preparation', () => {
  const { tv, calls } = fixture()
  tv.play(false)
  tv.play(true)
  tv.system()
  assert.deepEqual(calls, [['play'], ['shaders', true], ['system']])
  for (const kind of ['play', 'shaders']) {
    const active = fixture({ process: { active: true, kind } })
    assert.equal(active.tv.snapshot().canPlay, false)
    assert.equal(active.tv.snapshot().canPrepare, false)
    active.tv.stop(0)
    active.tv.stop(1)
    assert.equal(active.tv.cancel, undefined)
    assert.deepEqual(active.calls, [])
  }
})

test('TV selects the profile by its stored name and reports the committed selection only', async () => {
  const app = fixture()
  const { snapshot, switchProfile } = app.tv
  assert.notEqual(snapshot().profiles[0].label, snapshot().profiles[0].name)
  assert.equal(await switchProfile('Cinema'), true)
  assert.deepEqual(app.calls, [['select', 'Cinema']])
  assert.equal(snapshot().active, 'Cinema')
  app.editProfile = async () => {}
  assert.equal(await switchProfile('Default'), false)
  assert.equal(snapshot().active, 'Cinema')
})

test('TV confirmation expires if readiness, the source profile or the target changes', () => {
  const app = fixture()
  const check = action => app.tvRequestAllowed({ action, name: 'Cinema', from: 'Default' }, app.tv.snapshot())
  assert.ok(check('play') && check('prepare') && check('profile'))
  app.profileNames = () => ['Default']
  assert.equal(check('profile'), false)
  app.config.activeProfile = 'Other'
  assert.equal(check('play'), false)
  app.config.activeProfile = 'Default'
  app.process = { active: true }
  assert.equal(check('prepare'), false)
  assert.equal(check('play'), false)
})

test('one controller sample cannot move and confirm or dismiss TV and click desktop Play', async () => {
  const functions = statements.filter(node => ts.isFunctionDeclaration(node) &&
    ['wireTvControls', 'tvPrompts'].includes(node.name?.text))
  const launch = new EventTarget()
  const dialog = Object.assign(new EventTarget(), {
    classList: { contains: () => false }, dataset: {},
    querySelector: () => ({ classList: { toggle() {} } }), remove() {},
  })
  const context = {
    window: new EventTarget(), document: { getElementById: () => launch }, AbortController, queueMicrotask,
    tvGamepadFrames: new WeakMap(), TvInput: class {}, requestAnimationFrame() {}, t: s => s, esc: s => s,
  }
  new Script(launcherScript(functions.map(node => node.getText().replace(/^export /, '')).join('\n'))).runInNewContext(context)
  context.wireTvControls(dialog, () => {}, () => {})
  const clicks = []
  dialog.addEventListener('click', () => clicks.push('confirm'))
  launch.addEventListener('click', () => clicks.push('desktop'))
  dialog.dispatchEvent(new Event('focusin'))
  dialog.dispatchEvent(new Event('click'))
  await Promise.resolve()
  assert.deepEqual(clicks, [])
  dialog.dispatchEvent(new Event('click'))
  launch.dispatchEvent(new Event('click'))
  assert.deepEqual(clicks, ['confirm'])
  dialog.dispatchEvent(new Event('close'))
  launch.dispatchEvent(new Event('click'))
  assert.deepEqual(clicks, ['confirm', 'desktop'])
})

test('leaving TV offers Back first and makes the launcher the explicit destination', () => {
  const app = fixture({ icons: { close: '' }, esc: text => text })
  const html = app.tvConfirm({ action: 'exit', phase: 'idle' }, app.tv.snapshot())
  assert.match(html, /translated-Exit Big Screen Mode\?/)
  assert.match(html, /data-tv="back">translated-Back.*data-tv="confirm">translated-Exit to launcher/)
  assert.deepEqual(app.calls, [])
})

test('an exit question expires on a new process, another preparation or an incoming failure', () => {
  const app = fixture()
  const leave = { action: 'exit', phase: 'idle' }
  const allowed = request => app.tvRequestAllowed(request, app.tv.snapshot())
  assert.equal(allowed(leave), true)
  app.process = { active: true, kind: 'shaders', preparationId: 7 }
  const during = { action: 'exit', phase: 'preparing', run: 7 }
  assert.equal(allowed(leave), false)
  assert.equal(allowed(during), true)
  app.process.preparationId = 8
  assert.equal(allowed(during), false)
  app.process = { active: true, kind: 'play' }
  assert.equal(allowed(leave), false)
  app.process.active = false
  app.notice = { error: true, text: 'Write failed' }
  assert.equal(allowed(leave), false)
  assert.equal(allowed({ ...leave, message: app.tv.snapshot().message }), true)
})

test('a cancel confirmation only applies to the preparation it came from', () => {
  const app = fixture({ process: { active: true, kind: 'shaders', preparationId: 7 }, playWhenDone: () => true })
  const { snapshot, stop } = app.tv
  const request = { action: 'stop', from: 'Default', run: 7 }
  const allowed = () => app.tvRequestAllowed(request, snapshot())
  const { phase, progress } = snapshot()
  assert.deepEqual([phase, progress.pct, progress.eta, progress.playAfter], ['preparing', 50, 'soon', true])
  assert.ok(allowed())
  stop(7)
  for (const change of [{ preparationId: 8 }, { kind: 'play' }, { active: false }, { preparationId: 0 }]) {
    app.process = { active: true, kind: 'shaders', preparationId: 7, ...change }
    assert.equal(allowed(), false)
    stop(7)
  }
  app.process.preparationId = 7
  app.stopping = true
  assert.equal(allowed(), false)
  stop(7)
  assert.deepEqual(app.calls, [['cancel', 7]])
})

test('dismissing a notice cannot hide a separate crash or enable a stale launch', () => {
  const app = fixture({ notice: { text: 'Write failed', error: true },
    process: { active: false, kind: 'play', crash: { likelyCause: 'GPU', nextSteps: ['Try again'] } } })
  const { snapshot, dismiss } = app.tv
  assert.equal(snapshot().message.text, 'Write failed')
  assert.equal(snapshot().ready, false)
  assert.equal(app.tvRequestAllowed({ action: 'play', from: 'Default' }, snapshot()), false)
  const old = snapshot().message
  app.notice = { text: 'New failure', error: true }
  dismiss(old)
  assert.equal(snapshot().message.text, 'New failure')
  dismiss(snapshot().message)
  assert.match(snapshot().message.detail, /GPU.*\n.*Try again/)
  dismiss(snapshot().message)
  assert.equal(snapshot().message, undefined)
  assert.equal(snapshot().ready, true)
})

test('only the dismissed first-run failure stays hidden', () => {
  const process = { kind: 'shaders', active: false, failed: true, message: 'Not enough space' }
  const app = fixture({ firstRunPending: true, process })
  assert.equal(app.tv.snapshot().message.text, process.message)
  app.tv.dismiss(app.tv.snapshot().message)
  assert.equal(app.tv.snapshot().message, undefined)
  app.process = { ...process }
  assert.equal(app.tv.snapshot().message.text, process.message)
})

test('Big Screen always opens the cinematic layout, including after a classic preference', () => {
  const functions = ['openTvMode', 'tvButton', 'tvHeader', 'tvScenery', 'tvHome', 'tvPreferred']
  const nodes = statements.filter(node => ts.isFunctionDeclaration(node) && functions.includes(node.name?.text))
  const script = new Script(launcherScript(nodes.map(node => node.getText().replace(/^export /, '')).join('\n')))
  for (const previous of [null, 'classic', 'cinematic']) {
    const classes = new Set()
    const content = { classList: { toggle() {} }, querySelector: () => null }
    const stage = { querySelector: selector => selector === 'time' ? {} : { hidden: true } }
    const dialog = {
      dataset: {}, classList: { add: (...names) => names.forEach(name => classes.add(name)), toggle() {} },
      setAttribute() {}, addEventListener() {}, showModal() {}, querySelectorAll: () => [],
      querySelector: selector => ({ '.tv-stage': stage, '.tv-content': content })[selector],
    }
    const context = {
      document: { querySelector: () => null, createElement: () => dialog, body: { append() {} } },
      localStorage: { getItem: key => key === 'vodka.bigScreenStyle' ? previous : null },
      icons: {}, t: key => key, esc: text => text, getLanguage: () => 'en',
      tvEffects: () => ({ present() {} }), wireTvControls() {},
    }
    script.runInNewContext(context)
    context.openTvMode({ fullscreen() {}, snapshot: () => ({ phase: 'idle', profiles: [], status: 'Ready' }) })
    assert.ok(classes.has('tv-cinematic'))
    assert.match(dialog.innerHTML, /class="tv-vista"/)
    assert.match(dialog.innerHTML, /data-tv="vista"/)
    assert.doesNotMatch(dialog.innerHTML, /data-tv="style"/)
    assert.match(content.innerHTML, /afterglow\/profile\.png/)
    assert.match(content.innerHTML, /data-tv="play"/)
  }
})
