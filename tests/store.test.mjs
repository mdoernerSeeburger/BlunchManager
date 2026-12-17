import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'

test('Editing a contribution sends only editable columns while creating retains the event', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { SupabaseStore, supabase } = await server.ssrLoadModule('/src/store.ts')
    const calls = []
    supabase.from = table => ({
      update: payload => {
        calls.push({ table, operation: 'update', payload })
        return { eq: () => ({ select: () => ({ single: async () => ({ data: { id: 'item' }, error: null }) }) }) }
      },
      insert: payload => {
        calls.push({ table, operation: 'insert', payload })
        return { select: () => ({ single: async () => ({ data: { id: 'item' }, error: null }) }) }
      },
    })

    const store = new SupabaseStore({ user: { id: 'alice' } })
    const input = { event_id: 'event', category: 'Salzig', title: 'Hefezopf', quantity: '1 Ring', note: '', icon: null }
    await store.saveContribution(input, 'item')
    await store.saveContribution(input)
    assert.deepEqual(calls[0], { table: 'contributions', operation: 'update',
      payload: { category: 'Salzig', title: 'Hefezopf', quantity: '1 Ring', note: '', icon: null } })
    assert.deepEqual(calls[1], { table: 'contributions', operation: 'insert', payload: { ...input, user_id: 'alice' } })
  } finally {
    await server.close()
  }
})

test('Gift draw uses an exact event-specific count and surfaces missing counts', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { SupabaseStore, supabase } = await server.ssrLoadModule('/src/store.ts')
    let response = { count: 1201, error: null }
    const calls = []
    supabase.from = table => ({
      select: (columns, options) => {
        calls.push({ table, columns, options })
        return { eq: async (column, value) => {
          calls.push({ column, value })
          return response
        } }
      },
    })
    const store = new SupabaseStore({ user: { id: 'alice' } })
    assert.equal(await store.giftExchangeParticipantCount('event'), 1201)
    assert.deepEqual(calls, [
      { table: 'gift_exchange_participants', columns: 'user_id', options: { count: 'exact', head: true } },
      { column: 'event_id', value: 'event' },
    ])
    response = { count: null, error: null }
    await assert.rejects(store.giftExchangeParticipantCount('event'), /nicht ermittelt/)
    response = { count: null, error: { message: 'Datenbankfehler' } }
    await assert.rejects(store.giftExchangeParticipantCount('event'), /Datenbankfehler/)
  } finally {
    await server.close()
  }
})
