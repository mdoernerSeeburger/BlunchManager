import { berlinDate, calendarEvent, categories, categoryLabel, dateLabel, escape as e, eventExpired, eventModules, foodIcon, foodIcons, formatQuantity, groupContributions, groupings, participants, similarContributions, splitQuantity, template, templates } from './model'
import type { Category, Contribution, Event, EventInput, GiftExchangeParticipant, Profile, Store } from './model'
import { icon, table } from './illustration'
import { DemoStore } from './demo'
import { check, supabase, SupabaseStore } from './store'

const baseUrl = () => `${location.origin}${import.meta.env.BASE_URL}`
const hash = () => new URLSearchParams(location.hash.slice(1))
const initials = (name: string) => e(name.split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase())
const errorText = (error: unknown) => error instanceof Error ? error.message : String(error)
const brand = `<a class="brand" href="${baseUrl()}" aria-label="blunch – Business Lunch">
  <span class="brand-mark">${icon('bowl')}</span><span class="brand-copy">
    <span class="brand-wordmark">blunch<span class="brand-dot">.</span></span>
    <span class="brand-explainer">Business Lunch</span>
  </span></a>`
const selected = (a: string, b?: string) => a === b ? 'selected' : ''
const quantityUnits = ['Stück', 'Portionen', 'Liter', 'Flaschen', 'Packungen', 'Schüsseln', 'Bleche', 'kg', 'g', 'Personen']
const customUnit = '__custom__'
const snowfall = `<div class="snowfall" aria-hidden="true">${Array.from({ length: 24 }, (_, i) =>
  `<span style="left:${(i * 37 + 3) % 100}%;font-size:${10 + i % 4 * 3}px;--drift:${i % 2 ? 35 : -35}px;animation-duration:${10 + i % 7}s;animation-delay:-${i * 3 % 16}s">${['❄', '❅', '❆'][i % 3]}</span>`
).join('')}</div>`

function value(data: FormData, key: string, required = true): string {
  const result = String(data.get(key) ?? '').trim()
  if (required && !result) throw new Error('Bitte alle Pflichtfelder ausfüllen.')
  return result
}

export class App {
  private root: HTMLElement
  private store: Store | null = null
  private demo: DemoStore | null = null
  private name = localStorage.getItem('blunch.name') ?? ''
  private hasProfile = false
  private currentContributions: Contribution[] = []
  private revision = 0
  private notice = ''
  private invite = hash().get('invite')
  private view = localStorage.getItem('blunch.view') === 'list' ? 'list' : 'cards'
  private grouping = groupings.find(option => option.id === localStorage.getItem('blunch.grouping'))?.id ?? 'category'

  constructor(root: HTMLElement) { this.root = root }

  start(): void {
    if (new URLSearchParams(location.search).get('demo') === '1') {
      this.demo = new DemoStore()
      this.name ||= 'Alex'
      this.demo.userName = this.name
      this.hasProfile = true
    }
    if (!hash().get('event')) {
      this.landing()
    } else if (this.demo) {
      this.store = this.demo
      this.refresh()
    } else {
      this.boot().catch(error => this.landing(errorText(error)))
    }
    window.addEventListener('hashchange', () => {
      if (!hash().get('event')) {
        this.invite = hash().get('invite')
        this.landing()
      } else if (hash().get('invite') !== this.invite || !this.store) {
        this.invite = hash().get('invite')
        if (this.demo) { this.store = this.demo; this.refresh() }
        else this.boot().catch(error => this.landing(errorText(error)))
      } else if (this.store) this.refresh()
    })
    window.addEventListener('focus', () => {
      if (this.store && !this.root.querySelector('dialog[open]')) this.refresh()
    })
  }

  private async boot(): Promise<void> {
    this.root.innerHTML = '<div class="loading" role="status">Die Tischrunde wird gedeckt …</div>'
    const callbackError = new URLSearchParams(location.search).get('error_description') ?? hash().get('error_description')
    if (callbackError) throw new Error(callbackError)
    const { data: { session }, error } = await supabase.auth.getSession()
    check(error)
    if (!session) { this.landing(); return }
    const store = new SupabaseStore(session)
    const access = await store.initialize(this.invite)
    if (!access) { this.landing('Noch kein Zugriff: Bitte den Einladungslink öffnen oder die Adminfreigabe in Supabase prüfen.'); return }
    const profile = await store.profile()
    this.hasProfile = profile !== null
    if (profile) {
      this.name = profile.display_name
      localStorage.setItem('blunch.name', this.name)
    }
    this.store = store
    await this.load()
    if (!profile) this.rename(true)
  }

  private landing(error = ''): void {
    this.store = null
    this.revision++
    this.root.innerHTML = `<div class="shell landing">
      <header>${brand}<button class="outline admin-open">${icon('lock')} Orga-Zugang</button></header>
      <main>
        <section class="hero landing-hero">${table('winter')}<div class="hero-content">
          <div class="eyebrow">Gute Gesellschaft. Gutes Essen.</div>
          <h1>Alle an<br>einem Tisch.</h1>
          <p>Weniger „Wer bringt was?“<br>Mehr Zeit füreinander.</p>
        </div></section>
        <section class="welcome">
          <div><span class="kicker">Eure nächste Tischrunde wartet</span><h2>Du bist dabei?</h2>
          <p>Ein Name genügt. Trag ein, was du mitbringst –<br>den Rest macht ihr gemeinsam.</p>
          <div class="mini-categories">${categories.map(category => `<span>${categoryLabel(category)}</span>`).join('')}</div></div>
          <div class="join-card">
            ${this.invite && hash().get('event') ? `<form class="join-form"><label>Wie heißt du?<input name="name" autocomplete="given-name" maxlength="50" required placeholder="Dein Name" value="${e(this.name)}"></label>
              <p class="fine">Beim ersten Beitritt legst du deinen Namen fest. Danach kann ihn nur die Orga ändern. Beim Öffnen eines Events erscheinst du automatisch in dessen Namensliste.</p>
              <button class="primary" type="submit">Zur Tischrunde ${icon('arrow')}</button>
              <p class="fine">Kein Passwort, keine E-Mail. Eigene Beiträge werden diesem Browser zugeordnet.</p></form>`
              : `<h3>Dein Platz ist reserviert.</h3><p>Öffne den Event-Einladungslink aus eurem Teams-Chat. So bleibt eure Mitbringliste unter euch.</p>`}
            <p class="error" role="alert">${e(error)}</p>
          </div>
        </section>
        ${!hash().get('event') ? '<section class="saved-events" aria-label="Deine Events"></section>' : ''}
        <div class="landing-footer"><span>Für Brunch, Lunch & alles dazwischen.</span></div>
      </main><dialog></dialog></div>`
    if (!hash().get('event')) void this.loadVisitedEvents()
    this.root.querySelectorAll<HTMLButtonElement>('.admin-open').forEach(button => { button.onclick = () => this.adminLogin() })
    const form = this.root.querySelector<HTMLFormElement>('.join-form')
    if (form) form.onsubmit = event => {
      event.preventDefault()
      this.runForm(form, async () => {
        if (!this.invite || !/^[a-f0-9]{64}$/.test(this.invite)) throw new Error('Dieser Einladungslink ist ungültig.')
        const name = value(new FormData(form), 'name')
        const { data, error: sessionError } = await supabase.auth.getSession()
        check(sessionError)
        if (!data.session) {
          const { error } = await supabase.auth.signInAnonymously()
          if (error?.message.toLowerCase().includes('anonymous')) {
            throw new Error('Bitte zuerst Anonymous Sign-ins unter Supabase → Authentication → Sign In / Providers aktivieren.')
          }
          check(error)
        }
        localStorage.setItem('blunch.name', name)
        this.name = name
        await this.boot()
      })
    }
  }

  private async loadVisitedEvents(): Promise<void> {
    const target = this.root.querySelector<HTMLElement>('.saved-events')
    if (!target) return
    try {
      let store: Store
      if (this.demo) {
        store = this.demo
      } else {
        const { data: { session }, error } = await supabase.auth.getSession()
        check(error)
        if (!session) return
        const current = new SupabaseStore(session)
        if (!await current.initialize(null)) return
        store = current
      }
      const [events, visited] = await Promise.all([store.events(), store.visitedEventIds()])
      if (!target.isConnected || !visited.length) return
      const today = berlinDate()
      const matching = events.filter(event => visited.includes(event.id))
      if (!matching.length) return
      target.innerHTML = `<h2>Deine Events</h2><ul>${matching.map(event => {
        const expired = eventExpired(event.date, today)
        const label = `${e(event.title)} · ${dateLabel(event.date)}${expired ? ' · Abgelaufen' : ''}`
        return expired && !store.admin
          ? `<li><span class="saved-event expired" aria-disabled="true">${label}</span></li>`
          : `<li><a class="saved-event${expired ? ' expired' : ''}" href="#event=${encodeURIComponent(event.id)}">${label}</a></li>`
      }).join('')}</ul>`
    } catch (failure) {
      if (target.isConnected) target.innerHTML = `<p class="error" role="alert">Deine Events konnten nicht geladen werden: ${e(errorText(failure))}</p>`
    }
  }

  private adminLogin(): void {
    this.form('Das Eventstudio', `<div class="dialog-intro">Nur für die Orga. Die Kollegen brauchen keine Anmeldung.</div>
      <label>Orga-E-Mail<input name="email" type="email" autocomplete="email" required placeholder="name@firma.de"></label>
      <label>Orga-Passwort<input name="password" type="password" autocomplete="current-password" required></label>
      <p class="fine">Das Orga-Konto wird einmalig in Supabase eingerichtet und dort als Admin freigeschaltet. Kennwörter stehen nicht im Frontend.</p>`,
      'Eventstudio öffnen', async data => {
        const { error } = await supabase.auth.signInWithPassword({
          email: value(data, 'email'), password: String(data.get('password') ?? ''),
        })
        check(error)
        await this.boot()
      })
  }

  private async runForm(form: HTMLFormElement, action: () => Promise<void>): Promise<void> {
    const buttons = form.querySelectorAll<HTMLButtonElement>('button')
    if (form.getAttribute('aria-busy') === 'true') return
    form.setAttribute('aria-busy', 'true')
    buttons.forEach(button => { button.disabled = true })
    const error = form.querySelector<HTMLElement>('.error') ?? form.parentElement!.querySelector<HTMLElement>('.error')!
    error.textContent = ''
    try { await action() }
    catch (failure) {
      if (form.isConnected) error.textContent = errorText(failure)
      else this.landing(errorText(failure))
    }
    finally {
      form.removeAttribute('aria-busy')
      buttons.forEach(button => { button.disabled = false })
    }
  }

  private form(title: string, fields: string, submit: string, action: (data: FormData) => Promise<string | void>, wide = false): HTMLDialogElement {
    const dialog = this.root.querySelector<HTMLDialogElement>('dialog')!
    dialog.className = wide ? 'wide' : ''
    dialog.setAttribute('aria-label', title)
    dialog.innerHTML = `<form><div class="dialog-head"><h2>${title}</h2><button type="button" class="icon-button close" aria-label="Schließen">${icon('close')}</button></div>
      ${fields}<div class="error" role="alert"></div><div class="form-actions"><button type="button" class="text-button cancel">Abbrechen</button><button type="submit" class="primary">${submit}</button></div></form>`
    const form = dialog.querySelector('form')!
    dialog.querySelectorAll<HTMLButtonElement>('.close,.cancel').forEach(button => { button.onclick = () => dialog.close() })
    dialog.oncancel = event => { if (form.getAttribute('aria-busy') === 'true') event.preventDefault() }
    form.onsubmit = event => {
      event.preventDefault()
      void this.runForm(form, async () => {
        const note = await action(new FormData(form))
        if (note) {
          form.innerHTML = `<h2>Fast geschafft.</h2><p role="status">${e(note)}</p><button class="primary" type="button">Verstanden</button>`
          form.querySelector('button')!.onclick = () => dialog.close()
        } else dialog.close()
      })
    }
    dialog.showModal()
    return dialog
  }

  private rename(initial = false): void {
    if (!initial && !this.store?.admin && this.hasProfile) {
      this.form('Dein Name', '<p>Dein Name ist fest mit deinem Browser-Konto verknüpft und kann nur von der Orga geändert werden. Bitte wende dich an das Orga-Team.</p>',
        'Verstanden', async () => {})
      return
    }
    const dialog = this.form('Schön, dass du dabei bist.', `<label>Dein Name<input name="name" required maxlength="50" autocomplete="given-name" placeholder="Wie heißt du?" value="${e(this.name)}"></label>
      <p class="fine">${initial
        ? 'Beim ersten Beitritt legst du deinen Namen fest. Danach kann ihn nur die Orga ändern. Beim Öffnen eines Events erscheinst du automatisch in dessen Namensliste.'
        : 'Änderungen an deinem Namen werden für deine Beiträge und Zusagen übernommen.'}</p>`, 'Speichern', async data => {
      const name = value(data, 'name')
      await this.store!.saveProfile(this.store!.userId, name)
      this.name = name
      this.hasProfile = true
      if (!this.demo) localStorage.setItem('blunch.name', this.name)
      else this.demo.userName = name
      this.notice = 'Dein Name wird für deine Beiträge und Zusagen verwendet.'
      this.refresh()
    })
    if (initial) {
      dialog.querySelectorAll('.close,.cancel').forEach(button => button.remove())
      dialog.oncancel = event => event.preventDefault()
    }
  }

  private manageNames(): void {
    let profiles: Awaited<ReturnType<Store['profiles']>> = []
    const dialog = this.form('Teilnehmernamen verwalten', `<p class="dialog-intro">Teilnehmende können ihren Namen nach dem ersten Beitritt nicht selbst ändern.</p>
      <div class="name-manager" role="status">Teilnehmernamen werden geladen …</div>`, 'Namen speichern', async data => {
      if (!profiles.length) throw new Error('Es wurden keine Teilnehmernamen geladen.')
      for (const profile of profiles) {
        const name = value(data, `profile-${profile.user_id}`)
        if (name !== profile.display_name) await this.store!.saveProfile(profile.user_id, name)
      }
      const ownProfile = await this.store!.profile()
      if (ownProfile) {
        this.name = ownProfile.display_name
        localStorage.setItem('blunch.name', this.name)
      }
      this.notice = 'Teilnehmernamen aktualisiert.'
      this.refresh()
    })
    const submit = dialog.querySelector<HTMLButtonElement>('[type=submit]')!
    submit.disabled = true
    this.store!.profiles().then(result => {
      profiles = result
      const list = dialog.querySelector<HTMLElement>('.name-manager')
      if (!list) return
      list.removeAttribute('role')
      list.innerHTML = profiles.length ? profiles.map(profile => `<label class="name-field">
        <span>${e(profile.display_name)}<small>ID ${e(profile.user_id.slice(0, 8))}</small></span>
        <input name="profile-${e(profile.user_id)}" maxlength="50" required value="${e(profile.display_name)}"></label>`).join('')
        : '<p>Es gibt noch keine gespeicherten Teilnehmernamen.</p>'
      submit.disabled = false
    }).catch(error => {
      const list = dialog.querySelector<HTMLElement>('.name-manager')
      if (list) list.textContent = `Namen konnten nicht geladen werden: ${errorText(error)}`
    })
  }

  private refresh(): void {
    this.load().catch(error => {
      const notice = this.root.querySelector<HTMLElement>('.notice')
      if (notice) { notice.classList.add('error-notice'); notice.textContent = `Aktualisieren fehlgeschlagen: ${errorText(error)}` }
      else this.landing(errorText(error))
    })
  }

  private async load(): Promise<void> {
    const store = this.store
    if (!store) return
    const version = ++this.revision
    const events = await store.events()
    const eventId = hash().get('event')
    const chosenEvent = eventId ? events.find(item => item.id === eventId) : undefined
    const today = berlinDate()
    const expired = !!chosenEvent && eventExpired(chosenEvent.date, today) && !store.admin
    const event = expired ? undefined : chosenEvent
    const [entries, giftExchange, profiles] = event ? await Promise.all([
      store.contributions(event.id),
      event.modules.includes('schrottwichteln') ? store.giftExchangeParticipants(event.id) : Promise.resolve([]),
      store.profiles(),
      this.hasProfile ? store.visitEvent(event.id) : Promise.resolve(),
    ]) : [[], [], []]
    if (version !== this.revision) return
    this.currentContributions = entries
    const style = template(event?.theme ?? 'winter')
    this.root.innerHTML = `<div class="shell" style="--deep:${style.deep};--accent:${style.color}">
      ${event?.theme === 'winter' ? snowfall : ''}
      ${this.demo ? `<aside class="demo-banner"><span>Design-Demo · Beispieldaten · Änderungen nur bis zum Neuladen</span><label>Rolle <select aria-label="Demo-Rolle"><option ${store.admin ? 'selected' : ''}>Orga</option><option ${!store.admin ? 'selected' : ''}>Team</option></select></label><a href="${baseUrl()}">Zur echten Tischrunde ${icon('arrow')}</a></aside>` : ''}
      <header>${brand}
        <nav><label class="event-switch">${icon('calendar')} Events ${icon('down')}<select aria-label="Event wechseln">
          ${!event ? '<option disabled selected>Event wählen</option>' : ''}
          ${events.map(item => `<option value="${e(item.id)}" ${selected(item.id, event?.id)} ${!store.admin && eventExpired(item.date, today) ? 'disabled' : ''}>${e(item.title)} · ${dateLabel(item.date)}${eventExpired(item.date, today) ? ' · Abgelaufen' : ''}</option>`).join('')}</select></label>
          ${store.admin ? `<button class="outline create">${icon('plus')} Neues Event</button>
            <button class="outline manage-names">${icon('users')} Namen verwalten</button>` : ''}
          <button class="profile" aria-label="Namen ändern" title="${e(this.name || 'Name eingeben')}"><span class="avatar">${initials(this.name || '?')}</span><span>${e(this.name || 'Dein Name')}</span></button>
          ${store.admin && !this.demo ? `<button class="icon-button logout" title="Orga abmelden" aria-label="Orga abmelden">${icon('logout')}</button>` : ''}</nav>
      </header><main>
      ${event ? this.eventView(event, entries, giftExchange, profiles) : `<section class="empty"><span class="kicker">Eine neue Runde?</span><h1>${expired ? 'Dieses Event ist abgelaufen.' : !events.length ? 'Noch kein Event angelegt.' : eventId ? 'Event nicht gefunden.' : 'Event auswählen.'}</h1><p>${expired ? 'Abgelaufene Events können nur von der Orga geöffnet werden.' : !events.length ? 'Die Orga kann das erste Event über „Neues Event“ anlegen.' : eventId ? 'Wähle oben ein anderes Event.' : 'Wähle oben ein Event aus oder lege ein neues an.'}</p></section>`}
      <div class="notice${this.notice ? ' visible' : ''}" role="status">${e(this.notice)}</div>
      ${event ? `<div class="contribution-display">${this.list(entries)}</div>` : ''}
      ${store.admin ? `<section class="eventstudio"><div><span class="kicker">${icon('lock')} Nur für die Orga</span><h2>Platz für die nächste Runde.</h2><p>Sechs fertige Looks. Ein paar Details. Fertig ist euer Event.</p></div><button class="outline create">${icon('plus')} Event anlegen</button></section>` : ''}
      <footer><span>Für Brunch, Lunch & alles dazwischen.</span><span>${this.demo ? 'Keine echten Daten' : 'Geteilt über euren Einladungslink · keine verifizierten Namen'}</span></footer>
      </main><dialog></dialog></div>`
    this.notice = ''
    this.root.querySelector<HTMLSelectElement>('.event-switch select')!.onchange = ev => this.select((ev.target as HTMLSelectElement).value)
    this.root.querySelectorAll<HTMLButtonElement>('.create').forEach(button => { button.onclick = () => this.eventForm() })
    this.root.querySelector<HTMLButtonElement>('.profile')!.onclick = () => this.rename()
    this.root.querySelector<HTMLButtonElement>('.manage-names')?.addEventListener('click', () => this.manageNames())
    const role = this.root.querySelector<HTMLSelectElement>('[aria-label="Demo-Rolle"]')
    if (role && this.demo) role.onchange = () => { this.demo!.admin = role.selectedIndex === 0; this.refresh() }
    const logout = this.root.querySelector<HTMLButtonElement>('.logout')
    if (logout) logout.onclick = () => {
      this.form('Orga abmelden?', '<p>Die Bearbeitung deiner bisherigen Beiträge bleibt an diese Sitzung gebunden. Nach dem Abmelden brauchst du erneut den Einladungslink.</p>', 'Abmelden', async () => {
        const { error } = await supabase.auth.signOut({ scope: 'local' })
        check(error)
        this.store = null
        this.landing()
      })
    }
    if (!event) return
    this.root.querySelector<HTMLButtonElement>('.refresh')!.onclick = () => this.refresh()
    this.root.querySelector<HTMLButtonElement>('.share')?.addEventListener('click', () => this.share(event))
    this.root.querySelector<HTMLButtonElement>('.calendar-download')?.addEventListener('click', () => {
      try {
        const url = URL.createObjectURL(new Blob([calendarEvent(event)], { type: 'text/calendar;charset=utf-8' }))
        const link = document.createElement('a')
        link.href = url
        link.download = 'blunch-termin.ics'
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 60_000)
      } catch (error) {
        const notice = this.root.querySelector<HTMLElement>('.notice')!
        notice.classList.add('error-notice')
        notice.textContent = `Kalendertermin konnte nicht erstellt werden: ${errorText(error)}`
      }
    })
    this.root.querySelector<HTMLButtonElement>('.edit-event')?.addEventListener('click', () => this.eventForm(event))
    this.bindContributions(event, entries, giftExchange)
  }

  private bindContributions(event: Event, entries: Contribution[], giftExchange: GiftExchangeParticipant[]): void {
    const render = () => {
      this.root.querySelector('.contribution-display')!.innerHTML = this.list(entries)
      this.bindContributions(event, entries, giftExchange)
    }
    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => {
      button.onclick = () => {
        this.view = button.dataset.view === 'list' ? 'list' : 'cards'
        localStorage.setItem('blunch.view', this.view)
        render()
        this.root.querySelector<HTMLButtonElement>(`[data-view="${this.view}"]`)!.focus()
      }
    })
    const grouping = this.root.querySelector<HTMLSelectElement>('[name=grouping]')
    if (grouping) grouping.onchange = () => {
      this.grouping = groupings[grouping.selectedIndex]!.id
      localStorage.setItem('blunch.grouping', this.grouping)
      render()
      this.root.querySelector<HTMLSelectElement>('[name=grouping]')!.focus()
    }
    this.root.querySelectorAll<HTMLButtonElement>('[data-add]').forEach(button => {
      button.onclick = () => this.contribute(event, button.dataset.add === 'any' ? undefined : categories[Number(button.dataset.add)]!)
    })
    this.root.querySelectorAll<HTMLButtonElement>('[data-edit]').forEach(button => {
      button.onclick = () => {
        const entry = entries.find(item => item.id === button.dataset.edit)!
        this.contribute(event, undefined, entry)
      }
    })
    this.root.querySelectorAll<HTMLButtonElement>('[data-remove]').forEach(button => {
      button.onclick = () => this.form('Beitrag zurücknehmen?', `<p>„${e(entries.find(item => item.id === button.dataset.remove)!.title)}“ von der Liste entfernen?</p>`,
        'Entfernen', async () => {
          await this.store!.removeContribution(button.dataset.remove!)
          this.notice = 'Beitrag entfernt.'
          this.refresh()
        })
    })
    const giftButton = this.root.querySelector<HTMLButtonElement>('[data-gift-exchange]')
    if (giftButton) giftButton.onclick = () => {
      giftButton.disabled = true
      const joining = giftButton.dataset.joining === 'true'
      this.store!.setGiftExchangeParticipation(event.id, joining).then(async () => {
        this.notice = joining ? 'Du bist beim Schrottwichteln dabei!' : 'Deine Teilnahme am Schrottwichteln wurde zurückgezogen.'
        await this.load()
      }).catch(failure => {
        const status = this.root.querySelector<HTMLElement>('.gift-exchange-error')
        if (status) status.textContent = `Teilnahme konnte nicht gespeichert werden: ${errorText(failure)}`
        giftButton.disabled = false
      })
    }
    const pdfButton = this.root.querySelector<HTMLButtonElement>('.gift-exchange-pdf')
    if (pdfButton) pdfButton.onclick = async () => {
      const status = this.root.querySelector<HTMLElement>('.gift-exchange-error')!
      status.textContent = ''
      pdfButton.disabled = true
      try {
        const count = await this.store!.giftExchangeParticipantCount(event.id)
        const { giftDrawPdf } = await import('./gift-draw')
        const pdf = await giftDrawPdf(count)
        const url = URL.createObjectURL(new Blob([new Uint8Array(pdf).buffer], { type: 'application/pdf' }))
        const link = document.createElement('a')
        link.href = url
        link.download = 'schrottwichteln-ziehung.pdf'
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 60_000)
      } catch (failure) {
        status.textContent = `Druckvorlage konnte nicht erstellt werden: ${errorText(failure)}`
      } finally {
        pdfButton.disabled = false
      }
    }
  }

  private eventView(event: Event, entries: Contribution[], giftExchange: GiftExchangeParticipant[], profiles: Profile[]): string {
    const store = this.store!
    return `<section class="hero">${table(event.theme)}<div class="hero-content">
      <div class="eyebrow">${e(event.occasion)} <span class="eyebrow-line"></span> ${e(template(event.theme).name)}</div>
      <h1>${e(event.title)}</h1>
      <div class="facts"><span>${icon('calendar')}${dateLabel(event.date)}</span>
        <span>${icon('clock')}${event.time ? `${e(event.time.slice(0, 5))} Uhr` : 'Uhrzeit folgt'}</span>
        <span>${icon('pin')}${e(event.location)}</span></div>
      <p>${e(event.description)}</p>
      <div class="hero-actions">
        ${this.demo || this.invite || store.admin ? `<button class="share">${icon('link')} ${this.demo ? 'Demo-Link' : 'Einladungslink'} kopieren</button>` : ''}
        <button class="calendar-download" ${event.time ? '' : 'disabled'}>${icon('calendar')} ${event.time ? 'Outlook-Termin' : 'Outlook-Termin · Uhrzeit fehlt'}</button>
        ${store.admin ? `<button class="edit-event icon-button" aria-label="Event bearbeiten" title="Event bearbeiten">${icon('edit')}</button>` : ''}
      </div>
      <section class="event-participants" aria-labelledby="event-participants-title">
        <h2 id="event-participants-title">Wer ist dabei?</h2>
        <ul>${profiles.map(person => `<li>${e(person.display_name)}</li>`).join('')}</ul>
      </section>
    </div></section>
    ${event.modules.includes('schrottwichteln') ? this.giftExchangeCard(giftExchange) : ''}
    <div class="list-heading"><div><span class="kicker">Kleine Beiträge. Großes Buffet.</span><h2>Wer bringt was mit?</h2>
      <p>${entries.length} ${entries.length === 1 ? 'Beitrag' : 'Beiträge'} · ${participants(entries)} ${participants(entries) === 1 ? 'Person' : 'Personen'}</p></div>
      <div class="list-actions"><button class="icon-button outline refresh" aria-label="Liste aktualisieren" title="Aktuelle Beiträge laden">${icon('refresh')}</button>
      <button class="primary" data-add="any">${icon('plus')} Ich bringe mit</button></div></div>`
  }

  private giftExchangeCard(giftExchange: GiftExchangeParticipant[]): string {
    const joined = giftExchange.some(item => item.user_id === this.store!.userId)
    return `<section class="gift-exchange-card">
      <div class="gift-exchange-intro"><span class="kicker">${icon('gift')} Optional</span>
        <h2>Schrottwichteln</h2>
        <p>Trag dich ein, wenn du mitmachen möchtest. Die Geschenk-Zuordnung wird später ausgelost.</p>
        <h3 class="gift-exchange-rules-title">Geschenkregeln</h3>
        <ul class="gift-exchange-rules">
          <li>Kein echter Müll</li>
          <li>Kein Neukauf, nur was vorhanden ist</li>
          <li>Keine Geschenke der letzten Jahre weiterschenken</li>
          <li>Grenzen wahren (ethisch, moralisch), Pipi-Kaka Humor geht :)</li>
          <li>Verpackung ohne Namen</li>
        </ul>
      </div>
      <div class="gift-exchange-roster">
        <strong>${giftExchange.length} ${giftExchange.length === 1 ? 'Person macht' : 'Personen machen'} mit</strong>
        ${giftExchange.length ? `<ul>${giftExchange.map(item => `<li>${e(item.display_name)}</li>`).join('')}</ul>`
          : '<p>Noch hat sich niemand eingetragen.</p>'}
      </div>
      <div class="gift-exchange-actions">
        <button class="primary gift-exchange-toggle" data-gift-exchange data-joining="${!joined}">
          ${icon(joined ? 'close' : 'plus')}${joined ? 'Teilnahme zurückziehen' : 'Ich mache mit'}
        </button>
        ${this.store!.admin ? `<button class="outline gift-exchange-pdf">PDF-Druckvorlage</button>` : ''}
      </div>
      <p class="gift-exchange-error" role="alert"></p>
    </section>`
  }

  private list(entries: Contribution[]): string {
    const controls = `<div class="view-tools"><div class="view-switch" role="group" aria-label="Darstellung">
      <button data-view="cards" aria-pressed="${this.view === 'cards'}">${icon('cards')} Karten</button>
      <button data-view="list" aria-pressed="${this.view === 'list'}">${icon('list')} Liste</button></div>
      ${this.view === 'list' ? `<label class="grouping-control">Gruppieren nach<select name="grouping">${groupings.map(option => `<option value="${option.id}" ${selected(option.id, this.grouping)}>${option.label}</option>`).join('')}</select></label>` : ''}</div>`
    const content = this.view === 'list' ? this.groupedList(entries) : `<div class="columns">${categories.map((category, i) => {
      const items = entries.filter(item => item.category === category)
      const icons = ['cake', 'bread', 'glass'] as const
      return `<section class="category category-${i}"><h3><span>${icon(icons[i]!)}</span>${categoryLabel(category)}<small>${items.length}</small></h3>
        <div class="category-body">${items.length ? items.map(item => this.contribution(item)).join('') : `<div class="empty-category">${icon(icons[i]!)}<p>Hier ist noch Platz<br>für deine Idee.</p></div>`}
          <button class="add" data-add="${i}" aria-label="Beitrag hinzufügen: ${categoryLabel(category)}">${icon('plus')} Hinzufügen</button></div>
      </section>`
    }).join('')}</div>`
    return `${controls}${content}
    <p class="sync-note">${icon('refresh')} Gemeinsame Liste · Für neue Einträge anderer Personen aktualisieren. Eigene Beiträge bleiben diesem Browser zugeordnet.</p>`
  }

  private contribution(item: Contribution, list = false): string {
    const food = foodIcons.find(option => option.id === foodIcon(item.title, item.category, item.icon))!
    return `<article class="category-${categories.indexOf(item.category)}">
      <div class="item-title"><h4><span class="food-icon" role="img" aria-label="${food.label}">${icon(food.id)}</span>${e(item.title)}</h4><span class="quantity">${e(item.quantity)}</span></div>
      ${list ? `<span class="item-category">${categoryLabel(item.category)}</span>` : ''}
      ${item.note ? `<p class="item-note">${e(item.note)}</p>` : ''}
      <div class="who"><span class="avatar avatar-${item.display_name.charCodeAt(0) % 4}">${initials(item.display_name)}</span>
        <span>${e(item.display_name)}${item.user_id === this.store!.userId ? ' <span class="you">· Du</span>' : ''}</span>
        <div class="item-actions">${item.user_id === this.store!.userId ? `<button class="icon-button" data-edit="${e(item.id)}" aria-label="${e(item.title)} bearbeiten">${icon('edit')}</button>` : ''}
          ${this.store!.admin || item.user_id === this.store!.userId ? `<button class="icon-button remove" data-remove="${e(item.id)}" aria-label="${e(item.title)} entfernen">${icon('trash')}</button>` : ''}</div>
      </div></article>`
  }

  private groupedList(entries: Contribution[]): string {
    const groups = groupContributions(entries, this.grouping)
    if (!groups.length) return '<p class="list-empty">Noch keine Beiträge. Sei mit „Ich bringe mit“ dabei!</p>'
    return `<div class="list-view">${groups.map(group => `<section class="list-group">
      <h3>${e(group.label)}<small>${group.items.length} ${group.items.length === 1 ? 'Beitrag' : 'Beiträge'}</small></h3>
      ${group.items.map(item => this.contribution(item, true)).join('')}
      ${this.grouping === 'category' ? `<button class="add" data-add="${categories.findIndex(category => category === group.id)}" aria-label="Beitrag hinzufügen: ${e(group.label)}">${icon('plus')} Hinzufügen</button>` : ''}
      </section>`).join('')}</div>`
  }

  private select(id: string): void {
    const params = hash()
    params.set('event', id)
    history.replaceState(null, '', `${location.pathname}${location.search}#${params}`)
    this.refresh()
  }

  private share(event: Event): void {
    this.form('Einladung teilen', '<p>Wer diesen Link hat, kann alle Events und Beiträge sehen und mitmachen. Bitte nur im vorgesehenen Team teilen.</p><label>Einladungslink<input name="link" readonly value="Link wird geladen …"></label>', 'Link kopieren', async data => {
      const url = value(data, 'link')
      if (!url.startsWith(location.origin)) throw new Error('Einladungslink noch nicht geladen.')
      try { await navigator.clipboard.writeText(url) }
      catch { throw new Error('Kopieren nicht möglich. Bitte den Link im Feld markieren und manuell kopieren.') }
      this.notice = 'Link kopiert. Ab damit in euren Teams-Chat!'
      this.refresh()
    })
    const input = this.root.querySelector<HTMLInputElement>('[name=link]')!
    const loadLink = async () => {
      const url = new URL(baseUrl())
      if (this.demo) { url.searchParams.set('demo', '1'); url.hash = new URLSearchParams({ event: event.id }).toString() }
      else {
        const invite = this.invite ?? await (this.store as SupabaseStore).invite()
        url.hash = new URLSearchParams({ invite, event: event.id }).toString()
      }
      input.value = url.href
      input.onclick = () => input.select()
    }
    loadLink().catch(error => {
      this.root.querySelector('.error')!.textContent = errorText(error)
      input.value = ''
    })
  }

  private contribute(event: Event, category?: Category, entry?: Contribution): void {
    const style = template(event.theme)
    const activeCategory = entry?.category ?? category ?? categories[0]
    const example = style.examples[activeCategory]
    const initialQuantity = entry ? splitQuantity(entry.quantity) : { amount: '', unit: activeCategory === 'Getränke' ? 'Liter' : 'Stück' }
    const initialUnit = initialQuantity.unit && !quantityUnits.includes(initialQuantity.unit) ? customUnit : initialQuantity.unit
    const hint = (category: Category) => category === 'Getränke' ? 'z. B. alkoholfrei, gekühlt' : 'z. B. vegan, enthält Nüsse'
    const dialog = this.form(entry ? 'Dein Beitrag' : 'Ich bringe mit', `
      <p class="contribution-name">Dein Name: <strong>${e(this.name)}</strong></p>
      <label>Was bringst du mit?<input name="title" maxlength="80" required placeholder="${e(example.suggestion)}" value="${e(entry?.title ?? '')}"></label>
      <p class="duplicate-warning" role="status" aria-live="polite"></p>
      <label>Kategorie${category
        ? `<input readonly value="${e(categoryLabel(category))}"><input type="hidden" name="category" value="${e(category)}">`
        : `<select name="category">${categories.map(item => `<option value="${e(item)}" ${selected(item, activeCategory)}>${categoryLabel(item)}</option>`).join('')}</select>`}</label>
      <div class="form-grid">
        <label>Menge<input name="quantity" maxlength="40" required placeholder="${e(splitQuantity(example.amount).amount)}" value="${e(initialQuantity.amount)}"></label>
        <label>Einheit<select name="unit"><option value="" ${selected('', initialUnit)}>Ohne Einheit</option>
          ${quantityUnits.map(unit => `<option value="${e(unit)}" ${selected(unit, initialUnit)}>${e(unit)}</option>`).join('')}
          <option value="${customUnit}" ${selected(customUnit, initialUnit)}>Eigene Einheit …</option></select></label>
      </div>
      <label class="custom-unit" ${initialUnit === customUnit ? '' : 'hidden'}>Eigene Einheit<input name="custom_unit" maxlength="40" placeholder="z. B. Ring" value="${e(initialUnit === customUnit ? initialQuantity.unit : '')}" ${initialUnit === customUnit ? 'required' : 'disabled'}></label>
      <fieldset class="food-picker"><legend>Symbol <span class="optional">automatisch erkannt oder selbst auswählen</span></legend>
        <label class="food-choice automatic"><input type="radio" name="icon" value="" ${!entry?.icon ? 'checked' : ''}>
          <span>${icon(foodIcon(entry?.title ?? '', activeCategory))}<span>Automatisch</span></span></label>
        ${foodIcons.map(option => `<label class="food-choice"><input type="radio" name="icon" value="${option.id}" ${entry?.icon === option.id ? 'checked' : ''}>
          <span>${icon(option.id)}<span>${option.label}</span></span></label>`).join('')}
      </fieldset>
      <p class="fine icon-preview" role="status" aria-live="polite"></p>
      <label>Hinweis <span class="optional">optional</span><input name="note" maxlength="140" placeholder="${e(hint(activeCategory))}" value="${e(entry?.note ?? '')}"></label>`,
      entry ? 'Änderungen speichern' : 'Bin dabei!', async data => {
        const chosen = value(data, 'category')
        const category = categories.find(item => item === chosen)
        if (!category) throw new Error('Bitte eine gültige Kategorie auswählen.')
        const chosenIcon = value(data, 'icon', false)
        const food = foodIcons.find(option => option.id === chosenIcon)
        if (chosenIcon && !food) throw new Error('Bitte ein gültiges Symbol auswählen.')
        const amount = value(data, 'quantity')
        const chosenUnit = value(data, 'unit', false)
        if (chosenUnit !== '' && chosenUnit !== customUnit && !quantityUnits.includes(chosenUnit)) throw new Error('Bitte eine gültige Einheit auswählen.')
        const unit = chosenUnit === customUnit ? value(data, 'custom_unit') : chosenUnit
        const quantity = entry && amount === initialQuantity.amount && unit === initialQuantity.unit
          ? entry.quantity : formatQuantity(amount, unit)
        await this.store!.saveContribution({
          event_id: event.id, category, title: value(data, 'title'),
          quantity, note: value(data, 'note', false), icon: food?.id ?? null,
        }, entry?.id)
        this.notice = entry ? 'Beitrag aktualisiert.' : 'Du bist dabei. Danke fürs Mitbringen!'
        this.refresh()
      })
    const title = dialog.querySelector<HTMLInputElement>('[name=title]')!
    const duplicateWarning = dialog.querySelector<HTMLElement>('.duplicate-warning')!
    const updateDuplicateWarning = () => {
      const similar = similarContributions(this.currentContributions, title.value, entry?.id).slice(0, 3)
      duplicateWarning.textContent = similar.length
        ? `Mögliche Dopplung im Event: ${similar.map(item => `„${item.title}“ (${categoryLabel(item.category)}, ${item.display_name})`).join('; ')}. Bitte prüfen – du kannst trotzdem speichern.`
        : ''
    }
    const updateIcon = () => {
      const currentCategory = categories.find(item => item === dialog.querySelector<HTMLInputElement | HTMLSelectElement>('[name=category]')!.value)!
      const choice = dialog.querySelector<HTMLInputElement>('[name=icon]:checked')!.value
      const override = foodIcons.find(option => option.id === choice)?.id ?? null
      const automatic = foodIcon(title.value, currentCategory)
      const current = foodIcons.find(option => option.id === foodIcon(title.value, currentCategory, override))!
      dialog.querySelector('.automatic > span')!.innerHTML = `${icon(automatic)}<span>Automatisch</span>`
      dialog.querySelector('.icon-preview')!.innerHTML = `${icon(current.id)} ${override ? 'Selbst gewählt' : 'Automatisch erkannt'}: ${current.label}`
    }
    title.oninput = () => { updateIcon(); updateDuplicateWarning() }
    dialog.querySelectorAll<HTMLInputElement>('[name=icon]').forEach(radio => { radio.onchange = updateIcon })
    updateIcon()
    updateDuplicateWarning()
    const unitInput = dialog.querySelector<HTMLSelectElement>('[name=unit]')!
    const customUnitLabel = dialog.querySelector<HTMLElement>('.custom-unit')!
    const customUnitInput = dialog.querySelector<HTMLInputElement>('[name=custom_unit]')!
    let unitChanged = false
    unitInput.onchange = () => {
      unitChanged = true
      const isCustom = unitInput.value === customUnit
      customUnitLabel.hidden = !isCustom
      customUnitInput.disabled = !isCustom
      customUnitInput.required = isCustom
      if (isCustom) customUnitInput.focus()
    }
    const select = dialog.querySelector<HTMLSelectElement>('select[name=category]')
    if (select) select.onchange = () => {
      const category = categories.find(item => item === select.value)
      if (!category) {
        dialog.querySelector('.error')!.textContent = 'Bitte eine gültige Kategorie auswählen.'
        return
      }
      const example = style.examples[category]
      dialog.querySelector<HTMLInputElement>('[name=title]')!.placeholder = example.suggestion
      dialog.querySelector<HTMLInputElement>('[name=quantity]')!.placeholder = splitQuantity(example.amount).amount
      if (!entry && !unitChanged) unitInput.value = category === 'Getränke' ? 'Liter' : 'Stück'
      dialog.querySelector<HTMLInputElement>('[name=note]')!.placeholder = hint(category)
      updateIcon()
    }
  }

  private eventForm(event?: Event): void {
    const initial = event ? template(event.theme) : templates[0]
    let currentTemplate = initial
    const dialog = this.form(event ? 'Event bearbeiten' : 'Eine neue Tischrunde', `
      <p class="dialog-intro">Such dir einen Look aus. Den Rest macht ihr draus.</p>
      <fieldset class="template-picker"><legend class="sr-only">Layout auswählen</legend>
      ${templates.map(item => `<label class="template-tile" style="--tile:${item.deep}"><input type="radio" name="theme" value="${item.id}" ${selected(item.id, initial.id) ? 'checked' : ''}>
        <div class="template-art">${table(item.id)}</div><span>${item.name}</span></label>`).join('')}</fieldset>
      <label>Eventname<input name="title" required maxlength="80" value="${e(event?.title ?? initial.title)}"></label>
      <div class="form-grid"><label>Datum<input name="date" type="date" required value="${e(event?.date ?? '')}"></label>
      <label>Uhrzeit <span class="optional">optional</span><input name="time" type="time" value="${e(event?.time?.slice(0, 5) ?? '')}"></label></div>
      <label>Dauer in Stunden<input name="duration_hours" type="number" min="1" max="2147483647" step="1" required value="${event?.duration_hours ?? 4}"></label>
      <div class="form-grid"><label>Anlass<input name="occasion" required maxlength="40" value="${e(event?.occasion ?? initial.occasion)}"></label>
      <label>Ort<input name="location" maxlength="100" placeholder="Ort folgt" value="${e(event?.location === 'Ort folgt' ? '' : event?.location ?? '')}"></label></div>
      <label>Nachricht ans Team <span class="optional">optional</span><textarea name="description" rows="3" maxlength="500">${e(event?.description ?? initial.description)}</textarea></label>
      <fieldset class="module-picker"><legend>Optionale Module</legend>
        ${eventModules.map(module => `<label class="module-option"><input type="checkbox" name="module" value="${module.id}" ${event?.modules.includes(module.id) ? 'checked' : ''}>
          <span><strong>${module.label}</strong><small>Teilnahme pro Person speichern; Geschenke später auslosen.</small></span></label>`).join('')}
      </fieldset>`,
      event ? 'Änderungen speichern' : 'Event anlegen', async data => {
        const theme = template(value(data, 'theme')).id
        const durationHours = Number(value(data, 'duration_hours'))
        if (!Number.isInteger(durationHours) || durationHours < 1 || durationHours > 2147483647) {
          throw new Error('Bitte eine positive ganze Stundenzahl für die Dauer eingeben.')
        }
        const input: EventInput = {
          title: value(data, 'title'), date: value(data, 'date'), time: value(data, 'time', false) || null,
          duration_hours: durationHours,
          occasion: value(data, 'occasion'), location: value(data, 'location', false) || 'Ort folgt',
          description: value(data, 'description', false), theme,
          modules: eventModules.filter(module => data.getAll('module').includes(module.id)).map(module => module.id),
        }
        const id = await this.store!.saveEvent(input, event?.id)
        this.notice = event ? 'Event aktualisiert.' : 'Die nächste Tischrunde steht!'
        this.select(id)
      }, true)
    dialog.querySelectorAll<HTMLInputElement>('[name=theme]').forEach(radio => {
      radio.onchange = () => {
        const next = template(radio.value)
        if (!event) {
          for (const field of ['title', 'occasion', 'description'] as const) {
            const input = dialog.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name=${field}]`)!
            if (!input.value || input.value === currentTemplate[field]) input.value = next[field]
          }
        }
        currentTemplate = next
      }
    })
  }
}
