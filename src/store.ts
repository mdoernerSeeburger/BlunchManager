import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'
import { config } from './config'
import type { Contribution, ContributionInput, Event, EventInput, EventParticipant, GiftExchangeParticipant, Profile, Store } from './model'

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
    const { data, error } = await supabase.from('events').select('id,title,date,time,duration_hours,location,description,theme,occasion,modules').order('date').order('id')
    check(error)
    return data ?? []
  }

  async contributions(eventId: string): Promise<Contribution[]> {
    const { data, error } = await supabase.from('contributions')
      .select('id,event_id,user_id,display_name,category,title,quantity,note,icon').eq('event_id', eventId).order('created_at')
    check(error)
    return data ?? []
  }

  async visitedEventIds(): Promise<string[]> {
    const { data, error } = await supabase.from('event_visits').select('event_id').eq('user_id', this.userId)
    check(error)
    if (!data) throw new Error('Deine Events konnten nicht geladen werden.')
    return data.map(item => item.event_id)
  }

  async visitEvent(eventId: string): Promise<EventParticipant[]> {
    const { data, error } = await supabase.rpc('visit_event', { target_event: eventId })
    check(error)
    if (!data) throw new Error('Die Teilnehmenden konnten nicht geladen werden.')
    return data
  }

  async profile(): Promise<Profile | null> {
    const { data, error } = await supabase.from('profiles')
      .select('user_id,display_name,created_at').eq('user_id', this.userId).maybeSingle()
    check(error)
    return data
  }

  async profiles(): Promise<Profile[]> {
    const { data, error } = await supabase.from('profiles')
      .select('user_id,display_name,created_at').order('display_name')
    check(error)
    return data ?? []
  }

  async saveProfile(userId: string, displayName: string): Promise<void> {
    if (!this.admin) {
      if (userId !== this.userId) throw new Error('Nur die Orga kann fremde Namen ändern.')
      const { error } = await supabase.from('profiles').insert({ user_id: userId, display_name: displayName })
      check(error)
      return
    }

    const { data, error } = await supabase.from('profiles').update({ display_name: displayName })
      .eq('user_id', userId).select('user_id').maybeSingle()
    check(error)
    if (data) return
    const { error: insertError } = await supabase.from('profiles').insert({ user_id: userId, display_name: displayName })
    check(insertError)
  }

  async giftExchangeParticipants(eventId: string): Promise<GiftExchangeParticipant[]> {
    const { data, error } = await supabase.from('gift_exchange_participants')
      .select('event_id,user_id,display_name,joined_at').eq('event_id', eventId).order('joined_at')
    check(error)
    return data ?? []
  }

  async giftExchangeParticipantCount(eventId: string): Promise<number> {
    const { count, error } = await supabase.from('gift_exchange_participants')
      .select('user_id', { count: 'exact', head: true }).eq('event_id', eventId)
    check(error)
    if (count === null) throw new Error('Die Anzahl der Wichtelteilnehmenden konnte nicht ermittelt werden.')
    return count
  }

  async setGiftExchangeParticipation(eventId: string, participates: boolean): Promise<void> {
    if (participates) {
      const participants = supabase.from('gift_exchange_participants')
      const { data: existing, error: selectError } = await participants.select('user_id')
        .eq('event_id', eventId).eq('user_id', this.userId).maybeSingle()
      check(selectError)
      if (existing) return
      const { error } = await participants.insert({ event_id: eventId, user_id: this.userId })
      if (error?.code === '23505') return
      check(error)
    } else {
      const { error } = await supabase.from('gift_exchange_participants').delete()
        .eq('event_id', eventId).eq('user_id', this.userId)
      check(error)
    }
  }

  async saveEvent(input: EventInput, id?: string): Promise<string> {
    const query = id ? supabase.from('events').update(input).eq('id', id) : supabase.from('events').insert(input)
    const { data, error } = await query.select('id').single()
    check(error)
    if (!data) throw new Error('Das Event konnte nicht gespeichert werden.')
    return data.id
  }

  async saveContribution(input: ContributionInput, id?: string): Promise<void> {
    const { event_id, ...editable } = input
    const query = id
      ? supabase.from('contributions').update(editable).eq('id', id)
      : supabase.from('contributions').insert({ ...editable, event_id, user_id: this.userId })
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
