export const templates = [
  { id: 'winter', name: 'Weihnachtlich', title: 'WeihnachtsBlunch', occasion: 'Brunch', color: '#a93532', deep: '#164b3d',
    description: 'Lieblingstasse mitbringen, Plätzchen teilen und gemeinsam das Jahr ausklingen lassen.',
    examples: {
      Süß: { suggestion: 'Zimtschnecken', amount: '12 Stück' },
      Salzig: { suggestion: 'Laugenbrezeln', amount: '10 Stück' },
      Getränke: { suggestion: 'Apfelpunsch', amount: '3 Liter' },
    } },
  { id: 'summer', name: 'Sommerlich', title: 'SommerBlunch', occasion: 'Lunch', color: '#b84525', deep: '#106b70',
    description: 'Leichte Snacks, frisches Obst und kühle Drinks. Ein bisschen Sommerpause mit dem Team.',
    examples: {
      Süß: { suggestion: 'Wassermelone', amount: 'für 6 Personen' },
      Salzig: { suggestion: 'Couscoussalat', amount: '1 Schüssel' },
      Getränke: { suggestion: 'Zitronenlimonade', amount: '2 Liter' },
    } },
  { id: 'festive', name: 'Festlich', title: 'Feierabendrunde', occasion: 'Get-together', color: '#794782', deep: '#4b315e',
    description: 'Auf uns! Kleine Köstlichkeiten, gute Gespräche und etwas zum Anstoßen.',
    examples: {
      Süß: { suggestion: 'Mini-Muffins', amount: '24 Stück' },
      Salzig: { suggestion: 'Fingerfood', amount: '20 Stück' },
      Getränke: { suggestion: 'Alkoholfreier Sekt', amount: '3 Flaschen' },
    } },
  { id: 'grill', name: 'Grill & Chill', title: 'Grill & Chill', occasion: 'Grillen', color: '#bf4b29', deep: '#42382c',
    description: 'Grillgut, vegane Alternativen, Salate und Dips – zusammen wird es ein richtig gutes Buffet.',
    examples: {
      Süß: { suggestion: 'Obstspieße', amount: '12 Stück' },
      Salzig: { suggestion: 'Grillgemüse', amount: 'für 4 Personen' },
      Getränke: { suggestion: 'Mineralwasser', amount: '6 Flaschen' },
    } },
  { id: 'pizza', name: 'Pizza-Party', title: 'Pizza-Party', occasion: 'Pizza-Abend', color: '#bc4130', deep: '#793d2b',
    description: 'Teig, Lieblingsbelag oder fertige Pizza? Alles ist willkommen. Nachtisch nicht vergessen!',
    examples: {
      Süß: { suggestion: 'Tiramisu', amount: '8 Portionen' },
      Salzig: { suggestion: 'Pizzateig', amount: '4 Portionen' },
      Getränke: { suggestion: 'Orangenlimonade', amount: '2 Liter' },
    } },
  { id: 'pool', name: 'Poolparty', title: 'Poolparty', occasion: 'Poolparty', color: '#087b96', deep: '#075a73',
    description: 'Badezeug einpacken! Dazu Fingerfood, Obst und kalte Drinks für einen entspannten Nachmittag.',
    examples: {
      Süß: { suggestion: 'Obstsalat', amount: '1 Schüssel' },
      Salzig: { suggestion: 'Wraps', amount: '12 Stück' },
      Getränke: { suggestion: 'Eistee', amount: '2 Liter' },
    } },
] as const

export type Theme = typeof templates[number]['id']
export const categories = ['Süß', 'Salzig', 'Getränke'] as const
export type Category = typeof categories[number]
export function categoryLabel(category: Category): string {
  return category === 'Salzig' ? 'Herzhaft' : category
}
export const eventModules = [{ id: 'schrottwichteln', label: 'Schrottwichteln' }] as const
export type EventModule = typeof eventModules[number]['id']

export const foodIcons = [
  { id: 'fish', label: 'Fisch' },
  { id: 'meat', label: 'Fleisch' },
  { id: 'bread', label: 'Brot & Gebäck' },
  { id: 'vegetables', label: 'Gemüse & Salat' },
  { id: 'dip', label: 'Dips & Aufstriche' },
  { id: 'cheese', label: 'Käse' },
  { id: 'fruit', label: 'Obst' },
  { id: 'cake', label: 'Süßes & Dessert' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'glass', label: 'Getränke' },
  { id: 'coffee', label: 'Kaffee & Tee' },
  { id: 'snack', label: 'Snacks & Knabberzeug' },
  { id: 'bowl', label: 'Sonstiges' },
] as const
export type FoodIcon = typeof foodIcons[number]['id']

const foodRules: readonly (readonly [FoodIcon, RegExp])[] = [
  ['dip', /dip|humm?us|houmous|tzatziki|tsatsiki|zaziki|guacamole|aufstrich|pesto|salsa|aioli|sauce|sosse/],
  ['glass', /wasser(?!melone)|saft|saefte|limonade|limo\b|punsch|bowle|sekt|(?<!sch)wein(?!traub)|bier|prosecco|cocktail|smoothie|eistee|cola|drink/],
  ['coffee', /kaffee|coffee|cappuccino|espresso|latte ?macchiato|caffe ?latte|kakao|trinkschokolade|heisse schokolade|schokolade zum trinken|(?:^|[^a-z])(?:tee|latte)(?:$|[^a-z])|krautertee|fruchtetee|gruntee|schwarztee/],
  ['cake', /kuchen|torte|muffin|cookie|keks|platzchen|plaetzchen|zimtschnecke|tiramisu|pudding|dessert|schoko|brownie|waffel|pancake|croissant|eiscreme|eistorte|speiseeis|(?:^|[^a-z])eis(?:$|[^a-z])/],
  ['snack', /chips|nachos|cracker|popcorn|nuss|nusse|nuesse|salzstange|knabber|snack|studentenfutter/],
  ['pizza', /pizza|pizzateig|pizzabelag|flammkuchen/],
  ['vegetables', /vegan|vegetar|fleischlos|tofu|seitan/],
  ['fish', /fisch|lachs|thunfisch|tuna|hering|matjes|forelle|garnele|shrimp|krabbe|sushi|makrele|kabeljau/],
  ['meat', /fleisch|wurst|wurstchen|wuerstchen|schinken|salami|speck|bacon|frikadelle|bulette|hack|hahnchen|haehnchen|huhn|chicken|pute|steak|rind|schwein|schnitzel/],
  ['cheese', /k(?:a|ae)se|cheese|mozzarella|feta|gouda|brie|camembert/],
  ['fruit', /obst|frucht|fruchte|melone|beere|traube|apfel|banane|ananas|mango|birne|kiwi|orange|mandarine/],
  ['vegetables', /gem(?:u|ue)se|salat|tomate|gurke|paprika|karotte|mohre|moehre|brokkoli|zucchini|aubergine|oliven|couscous|falafel/],
  ['bread', /brot|br(?:o|oe)tchen|baguette|brezel|pretzel|laugen|semmel|ciabatta|focaccia|toast|wrap|sandwich/],
]

export function foodIcon(title: string, category: Category, override: FoodIcon | null = null): FoodIcon {
  if (override) return override
  const normalized = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss')
  return foodRules.find(([, pattern]) => pattern.test(normalized))?.[0]
    ?? (category === 'Getränke' ? 'glass' : category === 'Süß' ? 'cake' : 'bowl')
}

export interface Event {
  id: string
  title: string
  date: string
  time: string | null
  duration_hours: number
  location: string
  description: string
  theme: Theme
  occasion: string
  modules: EventModule[]
}
export type EventInput = Omit<Event, 'id'>

export function calendarEvent(event: Event, createdAt = new Date()): string {
  if (!Number.isInteger(event.duration_hours) || event.duration_hours < 1 || event.duration_hours > 2147483647) {
    throw new Error('Die Termindauer muss eine positive ganze Stundenzahl sein.')
  }
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(event.date)
  const time = event.time && /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(event.time)
  if (!date || !time) throw new Error('Für den Kalendertermin sind ein gültiges Datum und eine Uhrzeit erforderlich.')
  const [year, month, day] = date.slice(1).map(Number)
  const [hour, minute, second] = [Number(time[1]), Number(time[2]), Number(time[3] ?? 0)]
  const start = new Date(`${event.date}T${time[1]}:${time[2]}:${time[3] ?? '00'}Z`)
  if (Number.isNaN(start.getTime()) || start.getUTCFullYear() !== year || start.getUTCMonth() + 1 !== month
    || start.getUTCDate() !== day || start.getUTCHours() !== hour || start.getUTCMinutes() !== minute
    || start.getUTCSeconds() !== second) {
    throw new Error('Für den Kalendertermin sind ein gültiges Datum und eine Uhrzeit erforderlich.')
  }
  const end = new Date(start.getTime() + event.duration_hours * 60 * 60 * 1000)
  if (Number.isNaN(end.getTime()) || end.getUTCFullYear() > 9999) {
    throw new Error('Die Termindauer liegt außerhalb des unterstützten Kalenderbereichs.')
  }
  const format = (value: Date) => value.toISOString().slice(0, 19).replace(/[-:]/g, '')
  const text = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,').replace(/;/g, '\\;')
  const fold = (line: string) => {
    let result = ''
    let bytes = 0
    for (const char of line) {
      const size = new TextEncoder().encode(char).length
      if (bytes + size > 75) { result += '\r\n '; bytes = 1 }
      result += char
      bytes += size
    }
    return result
  }
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//blunch//Mitbringplaner//DE',
    'BEGIN:VEVENT', `UID:${encodeURIComponent(event.id)}@blunch`, `DTSTAMP:${format(createdAt)}Z`,
    `DTSTART:${format(start)}`, `DTEND:${format(end)}`,
    `SUMMARY:${text(event.title)}`, `LOCATION:${text(event.location)}`,
    `DESCRIPTION:${text(event.description)}`, 'TRANSP:OPAQUE', 'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n'
}

export interface GiftExchangeParticipant {
  event_id: string
  user_id: string
  display_name: string
  joined_at: string
}
export interface EventParticipant {
  user_id: string
  display_name: string
}
export interface Profile {
  user_id: string
  display_name: string
  created_at: string
}
export interface Contribution {
  id: string
  event_id: string
  user_id: string
  display_name: string
  category: Category
  title: string
  quantity: string
  note: string
  icon: FoodIcon | null
}
export type ContributionInput = Omit<Contribution, 'id' | 'user_id' | 'display_name'>

export function splitQuantity(quantity: string): { amount: string; unit: string } {
  const match = /^(\d+(?:[.,]\d+)?)\s+(\S.*)$/.exec(quantity)
  return match ? { amount: match[1], unit: match[2] } : { amount: quantity, unit: '' }
}

export function formatQuantity(amount: string, unit: string): string {
  const quantity = [amount.trim(), unit.trim()].filter(Boolean).join(' ')
  if (!amount.trim()) throw new Error('Bitte eine Menge eingeben.')
  if (quantity.length > 40) throw new Error('Menge und Einheit dürfen zusammen höchstens 40 Zeichen lang sein.')
  return quantity
}

export const groupings = [
  { id: 'none', label: 'Keine Gruppierung' },
  { id: 'category', label: 'Kategorie' },
  { id: 'person', label: 'Person' },
  { id: 'kind', label: 'Art des Mitbringsels' },
] as const
export type Grouping = typeof groupings[number]['id']

export function groupContributions(entries: Contribution[], grouping: Grouping): { id: string; label: string; items: Contribution[] }[] {
  if (grouping === 'none') return entries.length ? [{ id: 'all', label: 'Alle Beiträge', items: entries }] : []
  if (grouping === 'person') {
    const groups = new Map<string, { id: string; label: string; items: Contribution[] }>()
    for (const entry of entries) {
      let group = groups.get(entry.user_id)
      if (!group) {
        group = { id: entry.user_id, label: entry.display_name, items: [] }
        groups.set(entry.user_id, group)
      }
      group.items.push(entry)
    }
    return [...groups.values()].sort((a, b) => a.label.localeCompare(b.label, 'de'))
  }
  const options = grouping === 'category' ? categories.map(category => ({ id: category, label: categoryLabel(category) })) : foodIcons
  return options.map(option => ({
    id: option.id, label: option.label,
    items: entries.filter(entry => (grouping === 'category' ? entry.category : foodIcon(entry.title, entry.category, entry.icon)) === option.id),
  })).filter(group => group.items.length)
}

export interface Store {
  userId: string
  admin: boolean
  events(): Promise<Event[]>
  contributions(eventId: string): Promise<Contribution[]>
  visitedEventIds(): Promise<string[]>
  visitEvent(eventId: string): Promise<EventParticipant[]>
  profile(): Promise<Profile | null>
  profiles(): Promise<Profile[]>
  saveProfile(userId: string, displayName: string): Promise<void>
  giftExchangeParticipants(eventId: string): Promise<GiftExchangeParticipant[]>
  giftExchangeParticipantCount(eventId: string): Promise<number>
  setGiftExchangeParticipation(eventId: string, participates: boolean): Promise<void>
  saveEvent(input: EventInput, id?: string): Promise<string>
  saveContribution(input: ContributionInput, id?: string): Promise<void>
  removeContribution(id: string): Promise<void>
}

export function template(id: string) {
  const found = templates.find(item => item.id === id)
  if (!found) throw new Error('Unbekanntes Layout.')
  return found
}

export function dateLabel(date: string): string {
  return new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(`${date}T12:00:00`))
}

export function berlinDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)!.value
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function eventExpired(date: string, today: string): boolean {
  return date < today
}

export function escape(value: string): string {
  return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export function nextEvent(events: Event[], selected: string | null, today: string): Event | undefined {
  return selected ? events.find(event => event.id === selected)
    : events.find(event => event.date >= today) ?? events.at(-1)
}

export function participants(contributions: Contribution[]): number {
  return new Set(contributions.map(item => item.user_id)).size
}

function normalizedTitle(title: string): string {
  return title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '')
}

function editDistance(left: string, right: string): number {
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let i = 1; i <= left.length; i++) {
    const current = [i]
    for (let j = 1; j <= right.length; j++) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + Number(left[i - 1] !== right[j - 1]),
      )
    }
    previous = current
  }
  return previous[right.length]
}

export function similarContributions(entries: Contribution[], title: string, excludeId?: string): Contribution[] {
  const normalized = normalizedTitle(title)
  if (normalized.length < 5) return []
  return entries.filter(entry => {
    if (entry.id === excludeId) return false
    const candidate = normalizedTitle(entry.title)
    if (candidate.length < 5) return false
    if (candidate === normalized || candidate.includes(normalized) || normalized.includes(candidate)) return true
    const length = Math.max(candidate.length, normalized.length)
    return length >= 6 && 1 - editDistance(candidate, normalized) / length >= 0.82
  })
}
