import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'
import { config } from './config'
import type { Contribution, ContributionInput, Event, EventInput, Store } from './model'

export const supabase = createClient(config.supabaseUrl, config.publishableKey, {
  auth: { flowType: 'pkce', detectSessionInUrl: true },
})

export function check(error: { message: string; code?: string } | null): void {
  if (!error) return
  if (error.code === 'PGRST205' || error.code === '42883') {
    throw new Error('Die Datenbank ist noch nicht eingerichtet. Bitte zuerst die SQL-Datei aus dem Repository in Supabase ausführen.')
  }
  if (error.code === '42703' || error.code === 'PGRST204') {
    throw new Error('Das Datenbankschema ist nicht aktuell. Bitte die ausstehenden SQL-Migrationen aus dem Repository in Supabase ausführen.')
  }
  if (error.code === '42501') throw new Error('Dafür fehlt die Berechtigung. Bitte den Einladungslink öffnen oder als Admin anmelden.')
  throw new Error(error.message)
}

export class SupabaseStore implements Store {
  userId: string
  admin = false

  constructor(session: Session) { this.userId = session.user.id }

  async initialize(invite: string | null): Promise<boolean> {
    if (invite) {
      const { error } = await supabase.rpc('join_board', { invite })
      check(error)
    }
    const { data: admin, error: adminError } = await supabase.rpc('is_admin')
    check(adminError)
    this.admin = admin === true
    const { data, error } = await supabase.rpc('has_access')
    check(error)
    return data === true
  }

  async events(): Promise<Event[]> {
    const { data, error } = await supabase.from('events').select('id,title,date,time,location,description,theme,occasion').order('date').order('id')
    check(error)
    return data ?? []
  }

  async contributions(eventId: string): Promise<Contribution[]> {
    const { data, error } = await supabase.from('contributions')
      .select('id,event_id,user_id,display_name,category,title,quantity,note,icon').eq('event_id', eventId).order('created_at')
    check(error)
    return data ?? []
  }

  async saveEvent(input: EventInput, id?: string): Promise<string> {
    const query = id ? supabase.from('events').update(input).eq('id', id) : supabase.from('events').insert(input)
    const { data, error } = await query.select('id').single()
    check(error)
    if (!data) throw new Error('Das Event konnte nicht gespeichert werden.')
    return data.id
  }

  async saveContribution(input: ContributionInput, id?: string): Promise<void> {
    const query = id
      ? supabase.from('contributions').update(input).eq('id', id)
      : supabase.from('contributions').insert({ ...input, user_id: this.userId })
    const { data, error } = await query.select('id').single()
    check(error)
    if (!data) throw new Error('Der Beitrag konnte nicht gespeichert werden.')
  }

  async removeContribution(id: string): Promise<void> {
    const { data, error } = await supabase.from('contributions').delete().eq('id', id).select('id').single()
    check(error)
    if (!data) throw new Error('Der Beitrag wurde nicht gefunden oder gehört zu einer anderen Sitzung.')
  }

  async invite(): Promise<string> {
    const { data, error } = await supabase.from('invitations').select('token').eq('id', 1).single()
    check(error)
    if (!data) throw new Error('Einladungslink nicht gefunden.')
    return data.token
  }
}
