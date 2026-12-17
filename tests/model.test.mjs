import assert from 'node:assert/strict'
import { test } from 'node:test'
import { escape, nextEvent, participants } from '../src/model.ts'

test('Two contributions by one browser are one participant, equal names in different browsers are two', () => {
  assert.equal(participants([{ user_id: 'a', display_name: 'Kim' }, { user_id: 'a', display_name: 'Kim' }]), 1)
  assert.equal(participants([{ user_id: 'a', display_name: 'Kim' }, { user_id: 'b', display_name: 'Kim' }]), 2)
})
test('Default event selection prefers the next event and does not silently replace invalid deep links', () => {
  const rows = [{ id: 'old', date: '2026-12-01' }, { id: 'christmas', date: '2026-12-23' }]
  assert.equal(nextEvent(rows, null, '2026-12-17').id, 'christmas')
  assert.equal(nextEvent(rows, 'old', '2026-12-17').id, 'old')
  assert.equal(nextEvent(rows, 'missing', '2026-12-17'), undefined)
})
test('Names and user input are escaped before rendering', () => {
  assert.equal(escape('<img src=x onerror="x">&\''), '&lt;img src=x onerror=&quot;x&quot;&gt;&amp;&#39;')
})
