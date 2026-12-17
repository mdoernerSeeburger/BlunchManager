import type { Contribution, ContributionInput, Event, EventInput, EventParticipant, GiftExchangeParticipant, Profile, Store } from './model'
import { templates } from './model'

export class DemoStore implements Store {
  userId = 'demo-you'
  userName = 'Alex'
  admin = true
  private rows: Event[] = templates.map((theme, i) => ({
    id: `demo-${theme.id}`, title: theme.title, theme: theme.id, description: theme.description,
    occasion: theme.occasion, date: i === 0 ? '2026-12-23' : `2027-0${i + 2}-18`,
    time: null, duration_hours: 4, location: 'Ort folgt', modules: i === 0 ? ['schrottwichteln'] : [],
  }))
  private items: Contribution[] = [
    { id: 'demo-1', event_id: 'demo-winter', user_id: 'demo-lea', display_name: 'Lea', category: 'Süß', title: 'Zimtschnecken', quantity: '12 Stück', note: '', icon: null },
    { id: 'demo-2', event_id: 'demo-winter', user_id: 'demo-noah', display_name: 'Noah', category: 'Salzig', title: 'Käseplatte', quantity: 'für 6', note: 'Vegetarisch', icon: null },
    { id: 'demo-3', event_id: 'demo-winter', user_id: 'demo-kim', display_name: 'Kim', category: 'Getränke', title: 'Apfelpunsch', quantity: '3 Liter', note: 'Alkoholfrei', icon: null },
    { id: 'demo-4', event_id: 'demo-winter', user_id: 'demo-lea', display_name: 'Lea', category: 'Salzig', title: 'Laugenbrezeln', quantity: '10 Stück', note: '', icon: null },
  ]
  private giftExchange: GiftExchangeParticipant[] = []
  private visits = [
    { event_id: 'demo-winter', user_id: 'demo-lea', display_name: 'Lea' },
    { event_id: 'demo-winter', user_id: 'demo-noah', display_name: 'Noah' },
    { event_id: 'demo-winter', user_id: 'demo-kim', display_name: 'Kim' },
  ]

  async events() { return this.rows.toSorted((a, b) => a.date.localeCompare(b.date)) }
  async contributions(id: string) { return this.items.filter(item => item.event_id === id) }
  async visitedEventIds() { return this.visits.filter(item => item.user_id === this.userId).map(item => item.event_id) }
  async visitEvent(eventId: string): Promise<EventParticipant[]> {
    if (!this.rows.some(event => event.id === eventId)) throw new Error('Event nicht gefunden.')
    if (!this.visits.some(item => item.event_id === eventId && item.user_id === this.userId)) {
      this.visits.push({ event_id: eventId, user_id: this.userId, display_name: this.userName })
    }
    return this.visits.filter(item => item.event_id === eventId)
      .sort((a, b) => a.display_name.localeCompare(b.display_name, 'de'))
  }
  async profile(): Promise<Profile> {
    return { user_id: this.userId, display_name: this.userName, created_at: new Date().toISOString() }
  }
  async profiles(): Promise<Profile[]> {
    const names = new Map<string, string>()
    for (const item of this.items) names.set(item.user_id, item.display_name)
    for (const item of this.giftExchange) names.set(item.user_id, item.display_name)
    names.set(this.userId, this.userName)
    return [...names].map(([user_id, display_name]) => ({
      user_id, display_name, created_at: new Date().toISOString(),
    })).sort((a, b) => a.display_name.localeCompare(b.display_name, 'de'))
  }
  async saveProfile(userId: string, displayName: string) {
    if (!this.admin && userId !== this.userId) throw new Error('Nur die Orga kann fremde Namen ändern.')
    if (userId === this.userId) this.userName = displayName
    this.items = this.items.map(item => item.user_id === userId ? { ...item, display_name: displayName } : item)
    this.giftExchange = this.giftExchange.map(item => item.user_id === userId ? { ...item, display_name: displayName } : item)
    this.visits = this.visits.map(item => item.user_id === userId ? { ...item, display_name: displayName } : item)
  }
  async giftExchangeParticipants(id: string) {
    return this.giftExchange.filter(item => item.event_id === id)
  }
  async giftExchangeParticipantCount(id: string) {
    return this.giftExchange.filter(item => item.event_id === id).length
  }
  async setGiftExchangeParticipation(eventId: string, participates: boolean) {
    if (!this.rows.find(event => event.id === eventId)?.modules.includes('schrottwichteln')) {
      throw new Error('Das Schrottwichteln ist für dieses Event nicht aktiviert.')
    }
    this.giftExchange = this.giftExchange.filter(item => item.event_id !== eventId || item.user_id !== this.userId)
    if (participates) {
      this.giftExchange.push({ event_id: eventId, user_id: this.userId, display_name: this.userName, joined_at: new Date().toISOString() })
    }
  }
  async saveEvent(input: EventInput, id?: string) {
    if (!this.admin) throw new Error('Nur Admins dürfen Events ändern.')
    const key = id ?? crypto.randomUUID()
    this.rows = [...this.rows.filter(item => item.id !== key), { ...input, id: key }]
    return key
  }
  async saveContribution(input: ContributionInput, id?: string) {
    if (id && !this.items.some(item => item.id === id && item.user_id === this.userId)) throw new Error('Kein eigener Beitrag.')
    this.items = [...this.items.filter(item => item.id !== id), {
      ...input, display_name: this.userName, id: id ?? crypto.randomUUID(), user_id: this.userId,
    }]
  }
  async removeContribution(id: string) {
    if (!this.items.some(item => item.id === id && (this.admin || item.user_id === this.userId))) throw new Error('Kein eigener Beitrag.')
    this.items = this.items.filter(item => item.id !== id)
  }
}
