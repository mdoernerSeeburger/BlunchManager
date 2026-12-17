import assert from 'node:assert/strict'
import { test } from 'node:test'
import { escape, foodIcon, nextEvent, participants } from '../src/model.ts'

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

test('Food detection handles German spellings, compounds and specific dishes before ingredients', () => {
  for (const [title, expected] of [
    ['Räucherlachs', 'fish'], ['Hähnchenspieße', 'meat'], ['Würstchen', 'meat'],
    ['Brötchen', 'bread'], ['Broetchen', 'bread'], ['Grillgemüse', 'vegetables'],
    ['Grillgemuese', 'vegetables'], ['Kräuter-Dip', 'dip'], ['Lachsdip', 'dip'],
    ['Käsekuchen', 'cake'], ['Käseplatte', 'cheese'], ['Obstsalat', 'fruit'],
    ['Apfelpunsch', 'glass'], ['Eistee', 'glass'], ['Kaffee', 'coffee'],
    ['Fleischsalat', 'meat'], ['Vegane Würstchen', 'vegetables'], ['Pizza', 'pizza'],
    ['Schweinefilet', 'meat'], ['Weintrauben', 'fruit'], ['Wassermelone', 'fruit'],
    ['Latte Macchiato', 'coffee'], ['Glühwein', 'glass'],
  ]) assert.equal(foodIcon(title, 'Salzig'), expected, title)
})

test('Unknown names use the category, while a manual icon survives title changes until cleared', () => {
  assert.equal(foodIcon('Überraschung', 'Salzig'), 'bowl')
  assert.equal(foodIcon('', 'Süß'), 'cake')
  assert.equal(foodIcon('Überraschung', 'Getränke'), 'glass')
  assert.equal(foodIcon('Lachs', 'Salzig', 'vegetables'), 'vegetables')
  assert.equal(foodIcon('Brot', 'Salzig', 'vegetables'), 'vegetables')
  assert.equal(foodIcon('Brot', 'Salzig', null), 'bread')
})

test('Snack names are recognized across categories and unknown snacks use the snack icon', () => {
  for (const title of ['Chips', 'Gewürznüsse', 'Nuesse', 'Salzstangen', 'Popcorn', 'Nachos']) {
    assert.equal(foodIcon(title, 'Salzig'), 'snack', title)
  }
  assert.equal(foodIcon('Überraschung', 'Snacks'), 'snack')
  assert.equal(foodIcon('Chips', 'Snacks', 'bread'), 'bread')
  assert.equal(foodIcon('Nacho-Dip', 'Snacks'), 'dip')
  assert.equal(foodIcon('Nusskuchen', 'Snacks'), 'cake')
})
