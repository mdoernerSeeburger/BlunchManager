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
