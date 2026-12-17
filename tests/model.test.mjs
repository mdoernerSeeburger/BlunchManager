import assert from 'node:assert/strict'
import { test } from 'node:test'
import { berlinDate, calendarEvent, escape, eventExpired, foodIcon, formatQuantity, groupContributions, nextEvent, participants, similarContributions, splitQuantity } from '../src/model.ts'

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

test('Events expire after the calendar day in Berlin, including daylight saving time', () => {
  assert.equal(berlinDate(new Date('2026-12-23T22:59:00Z')), '2026-12-23')
  assert.equal(berlinDate(new Date('2026-12-23T23:00:00Z')), '2026-12-24')
  assert.equal(berlinDate(new Date('2027-06-23T22:00:00Z')), '2027-06-24')
  assert.equal(eventExpired('2026-12-23', '2026-12-23'), false)
  assert.equal(eventExpired('2026-12-23', '2026-12-24'), true)
  assert.equal(eventExpired('2026-12-24', '2026-12-23'), false)
})

test('Outlook calendar event lasts four hours across midnight and escapes event text', () => {
  const event = { id: '123', title: 'Blunch, juhu; ja', date: '2026-12-31', time: '22:30:00', duration_hours: 4,
    location: 'Büro', description: 'Erste Zeile\nZweite Zeile' }
  const result = calendarEvent(event, new Date('2026-12-17T12:00:00Z'))
  assert.match(result, /DTSTART:20261231T223000\r\nDTEND:20270101T023000/)
  assert.match(result, /DTSTAMP:20261217T120000Z/)
  assert.ok(result.includes('SUMMARY:Blunch\\, juhu\\; ja\r\n'))
  assert.ok(result.includes('DESCRIPTION:Erste Zeile\\nZweite Zeile\r\n'))
  assert.ok(result.includes('TRANSP:OPAQUE\r\n'))
  assert.throws(() => calendarEvent({ ...event, time: null }), /Uhrzeit/)
  assert.throws(() => calendarEvent({ ...event, date: '2026-02-30' }), /Datum/)
  assert.match(calendarEvent({ ...event, duration_hours: 2 }), /DTEND:20270101T003000/)
  assert.throws(() => calendarEvent({ ...event, duration_hours: 0 }), /Stundenzahl/)
  assert.throws(() => calendarEvent({ ...event, duration_hours: 1.5 }), /Stundenzahl/)
  assert.throws(() => calendarEvent({ ...event, duration_hours: 2147483647 }), /Kalenderbereich/)
})

test('Calendar properties fold long UTF-8 lines without breaking characters', () => {
  const result = calendarEvent({ id: '123', title: 'Ä'.repeat(60), date: '2026-12-23', time: '10:00', duration_hours: 4,
    location: '', description: '' }, new Date('2026-12-17T12:00:00Z'))
  assert.ok(result.split('\r\n').every(line => Buffer.byteLength(line, 'utf8') <= 75))
  assert.ok(result.replace(/\r\n /g, '').includes(`SUMMARY:${'Ä'.repeat(60)}`))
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

test('Quantities support custom units and preserve legacy free-text amounts', () => {
  assert.deepEqual(splitQuantity('1 Ring'), { amount: '1', unit: 'Ring' })
  assert.deepEqual(splitQuantity('1,5 Liter'), { amount: '1,5', unit: 'Liter' })
  assert.deepEqual(splitQuantity('für 6 Personen'), { amount: 'für 6 Personen', unit: '' })
  assert.equal(formatQuantity('1', 'Ring'), '1 Ring')
  assert.equal(formatQuantity('für 6 Personen', ''), 'für 6 Personen')
  assert.throws(() => formatQuantity('1', 'x'.repeat(40)), /40 Zeichen/)
  assert.throws(() => formatQuantity('  ', 'Ring'), /Menge/)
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
  assert.deepEqual(groupContributions(rows, 'category').map(group => group.label), ['Süß', 'Herzhaft', 'Getränke'])
  const kinds = groupContributions(rows, 'kind')
  assert.equal(kinds.length, 1)
  assert.equal(kinds[0].label, 'Snacks & Knabberzeug')
  assert.deepEqual(kinds[0].items.map(item => item.id), ['1', '2', '3'])
  assert.deepEqual(groupContributions(rows, 'none')[0].items, rows)
  for (const grouping of ['category', 'person', 'kind', 'none']) assert.deepEqual(groupContributions([], grouping), [])
})
