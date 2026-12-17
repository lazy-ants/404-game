const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

// Игра подключается обычными <script>, поэтому модуль выполняется в песочнице.
function setup() {
  const window = new EventTarget();
  const document = Object.assign(new EventTarget(), { hidden: false });
  const calls = [];
  vm.runInNewContext(readFileSync(join(__dirname, '../src/input.js'), 'utf8'), { window, document, Game: (window.Game = {}) });
  new window.Game.Input(new EventTarget(), {
    onDuckEnd: () => calls.push('duckEnd'),
    onLeave: () => calls.push('leave'),
  });
  return { window, document, calls };
}

test('losing window focus releases duck and reports leaving', () => {
  const { window, calls } = setup();
  window.dispatchEvent(new Event('blur'));
  assert.deepEqual(calls, ['duckEnd', 'leave']);
});

test('only hiding the tab counts, not showing it again', () => {
  const { document, calls } = setup();
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(calls, ['duckEnd', 'leave']);
});
