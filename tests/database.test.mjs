import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import assert from 'node:assert/strict'

const db = new PGlite()
const users = {
  admin: '00000000-0000-4000-8000-000000000001',
  alice: '00000000-0000-4000-8000-000000000002',
  bob: '00000000-0000-4000-8000-000000000003',
  outsider: '00000000-0000-4000-8000-000000000004',
}
await db.exec(`
  create role anon;
  create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key, is_anonymous boolean not null default true);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
  $$;
  grant usage on schema auth to authenticated;
  grant execute on function auth.uid() to authenticated;
`)
await db.exec(await readFile(new URL('../supabase/setup.sql', import.meta.url), 'utf8'))
for (const [name, id] of Object.entries(users)) {
  await db.query('insert into auth.users values ($1,$2)', [id, name !== 'admin'])
}
await db.query('insert into public.admins values ($1)', [users.admin])
const invite = (await db.query('select token from invitations')).rows[0].token
const event = (await db.query('select id from events')).rows[0].id

async function as(name, action) {
  await db.exec('reset role')
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [users[name]])
  await db.exec('set role authenticated')
  try { return await action() } finally { await db.exec('reset role') }
}
async function count(table) { return Number((await db.query(`select count(*) from ${table}`)).rows[0].count) }

after(async () => { await db.close() })

test('Uninvited visitors cannot read or self-grant board access', async () => {
  await as('outsider', async () => {
    assert.equal(await count('events'), 0)
    assert.equal(await count('contributions'), 0)
    await assert.rejects(db.query('select join_board($1)', ['guess']))
    await assert.rejects(db.query('insert into admins values ($1)', [users.outsider]))
    await assert.rejects(db.query('insert into board_access (user_id) values ($1)', [users.outsider]))
    assert.equal(await count('invitations'), 0)
  })
})

test('Invite grants access without exposing the invitation or event-admin rights', async () => {
  await as('alice', async () => {
    await db.query('select join_board($1)', [invite])
    await db.query('select join_board($1)', [invite])
    assert.equal(await count('events'), 1)
    assert.equal(await count('invitations'), 0)
    await assert.rejects(db.exec("insert into events (title,date,theme,occasion) values ('Fake','2026-12-23','winter','Brunch')"))
    assert.equal((await db.exec("update events set title='Fake' returning id"))[0].rows.length, 0)
  })
})

let item
test('Two invited browsers share contributions but only the owner can edit', async () => {
  await as('alice', async () => {
    const result = await db.query(`insert into contributions
      (event_id,display_name,category,title,quantity) values ($1,'Alice','Süß','Kuchen','12 Stück') returning id`, [event])
    item = result.rows[0].id
    await assert.rejects(db.query(`insert into contributions
      (event_id,user_id,display_name,category,title,quantity) values ($1,$2,'Bob','Süß','Fake','1')`, [event, users.bob]))
  })
  await as('bob', async () => {
    await db.query('select join_board($1)', [invite])
    assert.equal(await count('contributions'), 1)
    assert.equal((await db.query("update contributions set title='Fake' where id=$1 returning id", [item])).rows.length, 0)
    assert.equal((await db.query('delete from contributions where id=$1 returning id', [item])).rows.length, 0)
  })
  await as('alice', async () => {
    assert.equal((await db.query("update contributions set quantity='24 Stück' where id=$1 returning id", [item])).rows.length, 1)
    await assert.rejects(db.query('update contributions set user_id=$1 where id=$2', [users.bob, item]))
  })
})

test('Icon migration preserves contributions and shares overrides with owner-only editing', async () => {
  const migration = await readFile(new URL('../supabase/food-icons.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  await db.exec(migration)
  await as('bob', async () => {
    assert.equal((await db.query('select icon from contributions where id=$1', [item])).rows[0].icon, null)
    assert.equal((await db.query("update contributions set icon='fish' where id=$1 returning id", [item])).rows.length, 0)
  })
  await as('alice', async () => {
    await assert.rejects(db.query("update contributions set icon='unknown' where id=$1", [item]))
    await db.query("update contributions set icon='bread' where id=$1", [item])
  })
  await as('bob', async () => {
    assert.equal((await db.query('select icon from contributions where id=$1', [item])).rows[0].icon, 'bread')
  })
  await as('alice', async () => {
    await db.query('update contributions set icon=null where id=$1', [item])
    assert.equal((await db.query('select icon,quantity from contributions where id=$1', [item])).rows[0].quantity, '24 Stück')
  })
})

test('Snacks migration preserves existing entries and allows shared snacks with owner-only editing', async () => {
  await as('alice', async () => {
    await db.query("update contributions set icon='bread' where id=$1", [item])
  })
  const migration = await readFile(new URL('../supabase/snacks.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  await db.exec(migration)
  let snack
  await as('alice', async () => {
    const saved = (await db.query('select category,icon,quantity from contributions where id=$1', [item])).rows[0]
    assert.deepEqual(saved, { category: 'Süß', icon: 'bread', quantity: '24 Stück' })
    snack = (await db.query(`insert into contributions
      (event_id,display_name,category,title,quantity,icon)
      values ($1,'Alice','Snacks','Chips','2 Tüten','snack') returning id`, [event])).rows[0].id
    await assert.rejects(db.query("update contributions set category='Sonstiges' where id=$1", [snack]))
    await assert.rejects(db.query("update contributions set icon='unknown' where id=$1", [snack]))
  })
  await as('bob', async () => {
    assert.equal((await db.query('select category from contributions where id=$1', [snack])).rows[0].category, 'Snacks')
    assert.equal((await db.query("update contributions set title='Fake' where id=$1 returning id", [snack])).rows.length, 0)
  })
  await as('alice', async () => {
    await db.query("update contributions set category='Salzig',icon=null where id=$1", [snack])
    await db.query("update contributions set category='Snacks',icon='snack' where id=$1", [snack])
    await db.query('delete from contributions where id=$1', [snack])
  })
})

test('Converting the Snacks category to an icon preserves entries and manual overrides', async () => {
  const rows = (await db.query(`insert into contributions
    (event_id,user_id,display_name,category,title,quantity,note,icon) values
    ($1,$2,'Alice','Snacks','Überraschung','2 Tüten','Zum Teilen',null),
    ($1,$2,'Alice','Snacks','Andere Snacks','1 Schüssel','','bread') returning id`, [event, users.alice])).rows
  const migration = await readFile(new URL('../supabase/snacks-as-icons.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  await db.exec(migration)
  await as('alice', async () => {
    const converted = (await db.query('select user_id,category,title,quantity,note,icon from contributions where id=$1', [rows[0].id])).rows[0]
    assert.deepEqual(converted, {
      user_id: users.alice, category: 'Salzig', title: 'Überraschung', quantity: '2 Tüten', note: 'Zum Teilen', icon: 'snack',
    })
    assert.equal((await db.query('select icon from contributions where id=$1', [rows[1].id])).rows[0].icon, 'bread')
    await assert.rejects(db.query("update contributions set category='Snacks' where id=$1", [rows[0].id]))
    await db.query('delete from contributions where id=any($1::uuid[])', [rows.map(row => row.id)])
  })
})

test('Schrottwichteln is enabled for Christmas, stores one choice per user and enforces ownership', async () => {
  const migration = await readFile(new URL('../supabase/schrottwichteln.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  await db.exec(migration)
  const modules = (await db.query('select modules from events where id=$1', [event])).rows[0].modules
  assert.deepEqual(modules, ['schrottwichteln'])

  let newEvent
  await as('admin', async () => {
    newEvent = (await db.query(`insert into events (title,date,theme,occasion)
      values ('Poolparty','2027-07-18','pool','Poolparty') returning id,modules`)).rows[0]
  })
  assert.deepEqual(newEvent.modules, [])

  await as('outsider', async () => {
    assert.equal(await count('gift_exchange_participants'), 0)
    await assert.rejects(db.query(`insert into gift_exchange_participants
      (event_id,user_id,display_name) values ($1,$2,'Outsider')`, [event, users.outsider]))
  })
  await as('alice', async () => {
    await db.query('select join_board($1)', [invite])
    await assert.rejects(db.query(`insert into gift_exchange_participants
      (event_id,user_id,display_name) values ($1,$2,'Alice')`, [newEvent.id, users.alice]))
  })

  await as('alice', async () => {
    await db.query(`insert into gift_exchange_participants (event_id,user_id,display_name)
      values ($1,$2,'Alice')`, [event, users.alice])
    await assert.rejects(db.query(`insert into gift_exchange_participants (event_id,user_id,display_name)
      values ($1,$2,'Alice neu') on conflict (event_id,user_id) do update set
      event_id=excluded.event_id,user_id=excluded.user_id,display_name=excluded.display_name`, [event, users.alice]))
    await db.query(`insert into gift_exchange_participants (event_id,user_id,display_name)
      values ($1,$2,'Alice neu') on conflict (event_id,user_id)
      do update set display_name=excluded.display_name`, [event, users.alice])
    assert.equal((await db.query('select display_name from gift_exchange_participants where event_id=$1 and user_id=$2', [event, users.alice])).rows[0].display_name, 'Alice neu')
    await assert.rejects(db.query(`insert into gift_exchange_participants (event_id,user_id,display_name)
      values ($1,$2,'Gefälscht')`, [event, users.bob]))
  })

  await as('bob', async () => {
    await db.query('select join_board($1)', [invite])
    assert.equal((await db.query('select display_name from gift_exchange_participants where event_id=$1', [event])).rows[0].display_name, 'Alice neu')
    assert.equal((await db.query(`update gift_exchange_participants set display_name='Fake'
      where event_id=$1 and user_id=$2 returning user_id`, [event, users.alice])).rows.length, 0)
    assert.equal((await db.query('delete from gift_exchange_participants where event_id=$1 and user_id=$2 returning user_id', [event, users.alice])).rows.length, 0)
    await db.query(`insert into gift_exchange_participants (event_id,user_id,display_name)
      values ($1,$2,'Bob')`, [event, users.bob])
  })

  await as('alice', async () => {
    await db.query('delete from gift_exchange_participants where event_id=$1 and user_id=$2', [event, users.alice])
    assert.equal((await db.query('select count(*) from gift_exchange_participants where event_id=$1', [event])).rows[0].count, 1)
  })

  await as('admin', async () => {
    await db.query("update events set modules='{}' where id=$1", [event])
  })
  await as('bob', async () => {
    assert.equal(await count('gift_exchange_participants'), 0)
    await assert.rejects(db.query(`insert into gift_exchange_participants
      (event_id,user_id,display_name) values ($1,$2,'Bob')`, [event, users.bob]))
  })
  await as('admin', async () => {
    await db.query("update events set modules=ARRAY['schrottwichteln'] where id=$1", [event])
  })
  await as('bob', async () => {
    assert.equal(await count('gift_exchange_participants'), 1)
  })
})

test('Profiles are self-created once, and only admins can rename them', async () => {
  const migration = await readFile(new URL('../supabase/admin-names.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  await db.exec(migration)

  await as('alice', async () => {
    assert.equal((await db.query('select display_name from profiles where user_id=$1', [users.alice])).rows[0].display_name, 'Alice')
    assert.equal((await db.query("update profiles set display_name='Alice neu' where user_id=$1 returning user_id", [users.alice])).rows.length, 0)
    await assert.rejects(db.query(`insert into contributions
      (event_id,user_id,display_name,category,title,quantity) values ($1,$2,'Gefälscht','Salzig','Brot','1')`, [event, users.alice]))
    await db.query(`insert into contributions (event_id,user_id,category,title,quantity)
      values ($1,$2,'Salzig','Brot','1')`, [event, users.alice])
    await assert.rejects(db.query('update contributions set event_id=$1 where id=$2', [event, item]))
    assert.equal((await db.query(`update contributions set category='Salzig', title='Hefezopf',
      quantity='1 Ring', note='Frisch', icon='bread' where id=$1 returning id`, [item])).rows.length, 1)
    await db.query(`insert into gift_exchange_participants (event_id,user_id)
      values ($1,$2)`, [event, users.alice])
    assert.equal((await db.query('select display_name from gift_exchange_participants where event_id=$1 and user_id=$2', [event, users.alice])).rows[0].display_name, 'Alice')
  })

  await as('outsider', async () => {
    await db.query('select join_board($1)', [invite])
    await db.query('insert into profiles (user_id,display_name) values ($1,$2)', [users.outsider, 'Charlie'])
    assert.equal((await db.query("update profiles set display_name='Charlie neu' where user_id=$1 returning user_id", [users.outsider])).rows.length, 0)
  })

  await as('admin', async () => {
    await db.query("update profiles set display_name='Alice geändert' where user_id=$1", [users.alice])
  })
  await as('bob', async () => {
    assert.equal((await db.query('select display_name from contributions where user_id=$1 order by created_at limit 1', [users.alice])).rows[0].display_name, 'Alice geändert')
    assert.equal((await db.query('select display_name from gift_exchange_participants where event_id=$1 and user_id=$2', [event, users.alice])).rows[0].display_name, 'Alice geändert')
    assert.equal((await db.query("update contributions set title='Fake' where id=$1 returning id", [item])).rows.length, 0)
  })
})

test('Event duration migration preserves events, defaults to four hours and allows only admins to change it', async () => {
  const migration = await readFile(new URL('../supabase/event-duration.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  assert.equal((await db.query('select duration_hours from events where id=$1', [event])).rows[0].duration_hours, 4)
  await as('admin', async () => {
    await db.query('update events set duration_hours=2 where id=$1', [event])
    await assert.rejects(db.query('update events set duration_hours=0 where id=$1', [event]))
    await assert.rejects(db.query('update events set duration_hours=null where id=$1', [event]))
  })
  await db.exec(migration)
  await as('alice', async () => {
    assert.equal((await db.query('select duration_hours from events where id=$1', [event])).rows[0].duration_hours, 2)
    assert.equal((await db.query('update events set duration_hours=8 where id=$1 returning id', [event])).rows.length, 0)
  })
})

test('Event visits are event-specific, idempotent and use current profile names', async () => {
  const migration = await readFile(new URL('../supabase/event-visits.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  await db.exec(migration)
  const otherEvent = (await as('admin', () => db.exec(`insert into events (title,date,theme,occasion,modules)
    values ('Sommer',(now() at time zone 'Europe/Berlin')::date + 1,'summer','Lunch',array['schrottwichteln']) returning id`)))[0].rows[0].id

  await as('alice', async () => {
    assert.deepEqual((await db.query('select * from visit_event($1)', [event])).rows,
      [{ user_id: users.alice, display_name: 'Alice geändert' }])
    assert.equal((await db.query('select * from visit_event($1)', [event])).rows.length, 1)
    await assert.rejects(db.query('insert into event_visits (event_id,user_id) values ($1,$2)', [event, users.bob]))
  })
  await as('bob', async () => {
    assert.deepEqual((await db.query('select * from visit_event($1)', [otherEvent])).rows.map(row => row.user_id), [users.bob])
    assert.equal((await db.query('select * from visit_event($1)', [event])).rows.length, 2)
    await assert.rejects(db.query('delete from event_visits where event_id=$1', [event]))
    await db.query(`insert into contributions (event_id,user_id,category,title,quantity)
      values ($1,$2,'Süß','Kuchen','1')`, [otherEvent, users.bob])
    await db.query('insert into gift_exchange_participants (event_id,user_id) values ($1,$2)', [otherEvent, users.bob])
  })
  await as('admin', () => db.query("update profiles set display_name='Alice erneut' where user_id=$1", [users.alice]))
  await as('bob', async () => {
    const names = (await db.query('select * from visit_event($1)', [event])).rows.map(row => row.display_name)
    assert.ok(names.includes('Alice erneut'))
    assert.equal((await db.query('select * from event_visits where event_id=$1', [otherEvent])).rows.length, 1)
  })
  await as('admin', () => db.query(`update events set date=(now() at time zone 'Europe/Berlin')::date where id=$1`, [otherEvent]))
  await as('bob', async () => {
    assert.equal((await db.query('select id from contributions where event_id=$1', [otherEvent])).rows.length, 1)
    assert.equal((await db.query('select * from visit_event($1)', [otherEvent])).rows.length, 1)
  })
  await as('admin', () => db.query(`update events set date=(now() at time zone 'Europe/Berlin')::date - 1 where id=$1`, [otherEvent]))
  await as('bob', async () => {
    assert.equal((await db.query('select id from events where id=$1', [otherEvent])).rows.length, 1)
    assert.equal((await db.query('select event_id from event_visits where event_id=$1', [otherEvent])).rows.length, 1)
    assert.equal((await db.query('select id from contributions where event_id=$1', [otherEvent])).rows.length, 0)
    assert.equal((await db.query('select user_id from gift_exchange_participants where event_id=$1', [otherEvent])).rows.length, 0)
    await assert.rejects(db.query('select * from visit_event($1)', [otherEvent]))
    await assert.rejects(db.query(`insert into contributions (event_id,user_id,category,title,quantity)
      values ($1,$2,'Süß','Kuchen','1')`, [otherEvent, users.bob]))
  })
  await as('alice', async () => {
    assert.equal((await db.query('select event_id from event_visits where event_id=$1', [otherEvent])).rows.length, 0)
  })
  await as('admin', async () => {
    assert.equal((await db.query('select id from contributions where event_id=$1', [otherEvent])).rows.length, 1)
    assert.equal((await db.query('select user_id from gift_exchange_participants where event_id=$1', [otherEvent])).rows.length, 1)
  })
})

test('Only a non-anonymous admin can create events, share invites and moderate', async () => {
  await as('admin', async () => {
    assert.equal((await db.query('select token from invitations')).rows[0].token, invite)
    const result = await db.exec("insert into events (title,date,theme,occasion) values ('Pizza','2027-01-15','pizza','Pizza-Abend') returning id")
    assert.equal(result[0].rows.length, 1)
    assert.equal((await db.query('delete from contributions where id=$1 returning id', [item])).rows.length, 1)
  })
  await db.query('insert into admins values ($1)', [users.outsider])
  await as('outsider', async () => {
    assert.equal((await db.query('select is_admin() as admin')).rows[0].admin, false)
  })
})

test('The public key alone cannot read events and revoked access cannot modify data', async () => {
  await db.exec('set role anon')
  try { await assert.rejects(db.exec('select * from events')) } finally { await db.exec('reset role') }
  await db.query('delete from board_access where user_id=$1', [users.alice])
  await as('alice', async () => {
    assert.equal(await count('events'), 0)
    assert.equal(await count('event_visits'), 0)
    await assert.rejects(db.query('select * from visit_event($1)', [event]))
    await assert.rejects(db.query(`insert into contributions
      (event_id,display_name,category,title,quantity) values ($1,'Alice','Salzig','Brot','1')`, [event]))
  })
})
