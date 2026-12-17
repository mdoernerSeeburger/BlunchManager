import assert from 'node:assert/strict'
import { test } from 'node:test'
import { escape, foodIcon, groupContributions, nextEvent, participants, similarContributions } from '../src/model.ts'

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

test('Similar contribution titles warn on normalized duplicates and small typos', () => {
  const rows = [
    { id: '1', title: 'Kartoffelsalat', display_name: 'Kim' },
    { id: '2', title: 'Zimtschnecken', display_name: 'Lea' },
    { id: '3', title: 'Kaffee', display_name: 'Noah' },
  ]
  assert.deepEqual(similarContributions(rows, 'Kartoffel-Salat').map(item => item.id), ['1'])
  assert.deepEqual(similarContributions(rows, 'Zimtschneken').map(item => item.id), ['2'])
  assert.deepEqual(similarContributions(rows, 'Kaffee', '3'), [])
  assert.deepEqual(similarContributions(rows, 'Tee'), [])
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

test('Snack names are recognized as icons without a separate contribution category', () => {
  for (const title of ['Chips', 'Gewürznüsse', 'Nuesse', 'Salzstangen', 'Popcorn', 'Nachos']) {
    assert.equal(foodIcon(title, 'Salzig'), 'snack', title)
  }
  assert.equal(foodIcon('Überraschung', 'Salzig', 'snack'), 'snack')
  assert.equal(foodIcon('Chips', 'Salzig', 'bread'), 'bread')
  assert.equal(foodIcon('Nacho-Dip', 'Salzig'), 'dip')
  assert.equal(foodIcon('Nusskuchen', 'Süß'), 'cake')
})

const contribution = (id, fields = {}) => ({
  id, event_id: 'event', user_id: 'alice', display_name: 'Kim', category: 'Salzig',
  title: 'Chips', quantity: '2 Tüten', note: '', icon: null, ...fields,
})

test('Person grouping uses browser identity rather than names and keeps all contributions', () => {
  const rows = [
    contribution('1'),
    contribution('2', { user_id: 'bob' }),
    contribution('3', { display_name: 'Neuer Name' }),
  ]
  const before = structuredClone(rows)
  const groups = groupContributions(rows, 'person')
  assert.equal(groups.length, 2)
  assert.deepEqual(groups.find(group => group.id === 'alice').items.map(item => item.id), ['1', '3'])
  assert.deepEqual(groups.find(group => group.id === 'bob').items.map(item => item.id), ['2'])
  assert.deepEqual(rows, before)
})

test('Category grouping keeps category order while kind grouping respects automatic and manual icons', () => {
  const rows = [
    contribution('1'),
    contribution('2', { category: 'Getränke', title: 'Nachos' }),
    contribution('3', { category: 'Süß', title: 'Kuchen', icon: 'snack' }),
  ]
  assert.deepEqual(groupContributions(rows, 'category').map(group => group.id), ['Süß', 'Salzig', 'Getränke'])
  const kinds = groupContributions(rows, 'kind')
  assert.equal(kinds.length, 1)
  assert.equal(kinds[0].label, 'Snacks & Knabberzeug')
  assert.deepEqual(kinds[0].items.map(item => item.id), ['1', '2', '3'])
  assert.deepEqual(groupContributions(rows, 'none')[0].items, rows)
  for (const grouping of ['category', 'person', 'kind', 'none']) assert.deepEqual(groupContributions([], grouping), [])
})
