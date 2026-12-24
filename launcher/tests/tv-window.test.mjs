import assert from 'node:assert/strict'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
import { launcherScript, modules } from './launcher-source.mjs'

const source = modules.find(file => file.fileName === 'tv-window.ts').statements
  .filter(node => !ts.isImportDeclaration(node))
  .map(node => node.getText().replace(/^export /, '')).join('\n')
const script = launcherScript(source + '\n;({ createTvWindow, returnToTv, settled: () => windowQueue })')

function fixture(initial = false) {
  const calls = []
  let fullscreen = initial
  const win = {
    async isFullscreen() { return fullscreen },
    async setFullscreen(on) { calls.push(on); fullscreen = on },
    async setFocus() { calls.push('focus') },
  }
  const env = {
    getCurrentWindow: () => win,
    document: { querySelector: () => null },
  }
  return { ...runInNewContext(script, env), env, win, calls }
}

test('TV restores windowed mode only when it entered fullscreen', async () => {
  for (const initial of [false, true]) {
    const app = fixture(initial)
    const tv = app.createTvWindow()
    tv.fullscreen(true)
    tv.fullscreen(true)
    await app.settled()
    assert.deepEqual(app.calls, initial ? [] : [true])
    tv.fullscreen(false)
    tv.fullscreen(false)
    await app.settled()
    assert.deepEqual(app.calls, initial ? [] : [true, false])
  }
})

test('TV waits for an in-flight transition and ignores an old dialog closing after reopen', async () => {
  const app = fixture()
  const first = app.createTvWindow()
  const next = app.createTvWindow()
  const started = Promise.withResolvers()
  const finish = Promise.withResolvers()
  app.win.setFullscreen = async on => {
    app.calls.push(on)
    if (on) {
      started.resolve()
      await finish.promise
    }
  }
  first.fullscreen(true)
  await started.promise
  next.fullscreen(true)
  first.fullscreen(false)
  finish.resolve()
  await app.settled()
  assert.deepEqual(app.calls, [true])
  next.fullscreen(false)
  await app.settled()
  assert.deepEqual(app.calls, [true, false])
})

test('closing during a fullscreen query skips entry, and unsupported APIs do not poison a later session', async () => {
  const app = fixture()
  const tv = app.createTvWindow()
  const started = Promise.withResolvers()
  const finish = Promise.withResolvers()
  app.win.isFullscreen = () => { started.resolve(); return finish.promise }
  tv.fullscreen(true)
  await started.promise
  tv.fullscreen(false)
  finish.resolve(false)
  await app.settled()
  app.win.isFullscreen = async () => { throw new Error('denied') }
  tv.fullscreen(true)
  await app.settled()
  tv.fullscreen(false)
  await app.settled()
  assert.deepEqual(app.calls, [])
  app.win.isFullscreen = async () => false
  tv.fullscreen(true)
  await app.settled()
  assert.deepEqual(app.calls, [true])
})

test('game exit only requests focus for an open TV dialog and tolerates a browser preview', () => {
  const app = fixture()
  app.returnToTv()
  assert.deepEqual(app.calls, [])
  app.env.document.querySelector = selector => selector === 'dialog.tv-mode[open]' ? {} : null
  app.returnToTv()
  assert.deepEqual(app.calls, ['focus'])
  app.env.getCurrentWindow = () => { throw new Error('no webview') }
  app.returnToTv()
})
