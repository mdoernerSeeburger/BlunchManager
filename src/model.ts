export const templates = [
  { id: 'winter', name: 'Weihnachtlich', title: 'WeihnachtsBlunch', occasion: 'Brunch', color: '#a93532', deep: '#164b3d',
    description: 'Lieblingstasse mitbringen, Plätzchen teilen und gemeinsam das Jahr ausklingen lassen.',
    examples: {
      Süß: { suggestion: 'Zimtschnecken', amount: '12 Stück' },
      Salzig: { suggestion: 'Laugenbrezeln', amount: '10 Stück' },
      Getränke: { suggestion: 'Apfelpunsch', amount: '3 Liter' },
      Snacks: { suggestion: 'Gewürznüsse', amount: '1 Schüssel' },
    } },
  { id: 'summer', name: 'Sommerlich', title: 'SommerBlunch', occasion: 'Lunch', color: '#b84525', deep: '#106b70',
    description: 'Leichte Snacks, frisches Obst und kühle Drinks. Ein bisschen Sommerpause mit dem Team.',
    examples: {
      Süß: { suggestion: 'Wassermelone', amount: 'für 6 Personen' },
      Salzig: { suggestion: 'Couscoussalat', amount: '1 Schüssel' },
      Getränke: { suggestion: 'Zitronenlimonade', amount: '2 Liter' },
      Snacks: { suggestion: 'Tortilla-Chips', amount: '2 Tüten' },
    } },
  { id: 'festive', name: 'Festlich', title: 'Feierabendrunde', occasion: 'Get-together', color: '#794782', deep: '#4b315e',
    description: 'Auf uns! Kleine Köstlichkeiten, gute Gespräche und etwas zum Anstoßen.',
    examples: {
      Süß: { suggestion: 'Mini-Muffins', amount: '24 Stück' },
      Salzig: { suggestion: 'Fingerfood', amount: '20 Stück' },
      Getränke: { suggestion: 'Alkoholfreier Sekt', amount: '3 Flaschen' },
      Snacks: { suggestion: 'Cracker', amount: '2 Packungen' },
    } },
  { id: 'grill', name: 'Grill & Chill', title: 'Grill & Chill', occasion: 'Grillen', color: '#bf4b29', deep: '#42382c',
    description: 'Grillgut, vegane Alternativen, Salate und Dips – zusammen wird es ein richtig gutes Buffet.',
    examples: {
      Süß: { suggestion: 'Obstspieße', amount: '12 Stück' },
      Salzig: { suggestion: 'Grillgemüse', amount: 'für 4 Personen' },
      Getränke: { suggestion: 'Mineralwasser', amount: '6 Flaschen' },
      Snacks: { suggestion: 'Salzstangen', amount: '2 Packungen' },
    } },
  { id: 'pizza', name: 'Pizza-Party', title: 'Pizza-Party', occasion: 'Pizza-Abend', color: '#bc4130', deep: '#793d2b',
    description: 'Teig, Lieblingsbelag oder fertige Pizza? Alles ist willkommen. Nachtisch nicht vergessen!',
    examples: {
      Süß: { suggestion: 'Tiramisu', amount: '8 Portionen' },
      Salzig: { suggestion: 'Pizzateig', amount: '4 Portionen' },
      Getränke: { suggestion: 'Orangenlimonade', amount: '2 Liter' },
      Snacks: { suggestion: 'Nachos', amount: '2 Tüten' },
    } },
  { id: 'pool', name: 'Poolparty', title: 'Poolparty', occasion: 'Poolparty', color: '#087b96', deep: '#075a73',
    description: 'Badezeug einpacken! Dazu Fingerfood, Obst und kalte Drinks für einen entspannten Nachmittag.',
    examples: {
      Süß: { suggestion: 'Obstsalat', amount: '1 Schüssel' },
      Salzig: { suggestion: 'Wraps', amount: '12 Stück' },
      Getränke: { suggestion: 'Eistee', amount: '2 Liter' },
      Snacks: { suggestion: 'Popcorn', amount: '1 große Schüssel' },
    } },
] as const

export type Theme = typeof templates[number]['id']
export const categories = ['Süß', 'Salzig', 'Getränke', 'Snacks'] as const
export type Category = typeof categories[number]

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
    ?? (category === 'Getränke' ? 'glass' : category === 'Süß' ? 'cake' : category === 'Snacks' ? 'snack' : 'bowl')
}

export interface Event {
  id: string
  title: string
  date: string
  time: string | null
  location: string
  description: string
  theme: Theme
  occasion: string
}
export type EventInput = Omit<Event, 'id'>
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
export type ContributionInput = Omit<Contribution, 'id' | 'user_id'>

export interface Store {
  userId: string
  admin: boolean
  events(): Promise<Event[]>
  contributions(eventId: string): Promise<Contribution[]>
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
