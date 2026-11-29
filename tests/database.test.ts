import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { randomUUID } from "node:crypto";
const db = new PGlite();
const owner = "10000000-0000-4000-8000-000000000001",
  staff = "10000000-0000-4000-8000-000000000002",
  stranger = "10000000-0000-4000-8000-000000000003";
before(async () => {
  await db.exec(
    `create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to anon,authenticated,service_role; grant execute on function auth.uid() to anon,authenticated,service_role; create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);`,
  );
  for (const name of readdirSync("supabase/migrations")
    .filter((n) => n.endsWith(".sql"))
    .sort())
    await db.exec(readFileSync(`supabase/migrations/${name}`, "utf8"));
  await db.query("insert into auth.users(id) values ($1),($2),($3)", [
    owner,
    staff,
    stranger,
  ]);
  await db.query(
    "insert into public.staff_accounts(user_id,name,role) values($1,'Test owner','owner'),($2,'Test staff','staff')",
    [owner, staff],
  );
});
after(async () => {
  await db.close();
});
const input = (suffix: string) => ({
  name: `Test ${suffix}`,
  phone: `+97798${suffix.padStart(8, "0")}`,
  kind: "multiple",
  customerType: "contractor",
  preferredContact: "phone",
  requirements: "Cement for a test project",
  location: "Test site",
  purchaseDate: "",
  delivery: "",
  notes: "",
  marketingConsent: false,
  items: [
    {
      name: "Cement",
      quantity: 10,
      unit: "bags",
      specification: "Confirm brand",
    },
  ],
  attribution: { source: "qr", campaign: "test-cards", medium: "qr" },
});
async function submit(
  suffix: string,
  key = randomUUID(),
  attachments: unknown[] = [],
) {
  const r = await db.query<{
    result: { id: string; reference: string; duplicate: boolean };
  }>(
    "select public.be_submit_inquiry($1,$2,$3,$4::jsonb,$5::jsonb,null) as result",
    [
      key,
      `hash-${suffix}`,
      `token-${key}`,
      JSON.stringify(input(suffix)),
      JSON.stringify(attachments),
    ],
  );
  return { ...r.rows[0].result, key };
}
async function asRole<T>(role: string, user: string, fn: () => Promise<T>) {
  await db.exec(`set role ${role}`);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
  try {
    return await fn();
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub','',false)");
  }
}
test("all business tables enable RLS and private helper functions have fixed search paths", async () => {
  const tables = await db.query<{ relname: string; relrowsecurity: boolean }>(
    "select relname,relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and relkind='r'",
  );
  assert.ok(tables.rows.length >= 24);
  for (const t of tables.rows) assert.ok(t.relrowsecurity, t.relname);
  const helpers=await db.query<{proname:string;proconfig:string[];prosecdef:boolean}>("select proname,proconfig,prosecdef from pg_proc p join pg_namespace n on p.pronamespace=n.oid where n.nspname='private'");
  assert.equal(helpers.rows.length,2);
  for(const helper of helpers.rows){assert.equal(helper.prosecdef,true);assert.ok(helper.proconfig.some(setting=>setting.startsWith('search_path=')),helper.proname);}
  const grants=await db.query<{allowed:boolean}>("select has_function_privilege('anon','public.be_submit_inquiry(uuid,text,text,jsonb,jsonb,uuid)','execute') as allowed");
  assert.equal(grants.rows[0].allowed,false);
});
test("intake is atomic and retry-safe, with one outbox job and no silent customer-profile overwrite", async () => {
  const key = randomUUID();
  const first = await submit("1", key);
  const repeated = await submit("1", key);
  assert.equal(first.id, repeated.id);
  assert.equal(repeated.duplicate, true);
  const outbox = await db.query(
    "select id from public.notification_outbox where inquiry_id=$1",
    [first.id],
  );
  assert.equal(outbox.rows.length, 1);
  await assert.rejects(() => submit("2", key), /idempotency_conflict/);
  const count = await db.query<{ count: number }>(
    "select count(*)::int as count from public.inquiries",
  );
  await assert.rejects(() =>
    submit("bad", randomUUID(), [
      { path: "bad", name: "bad.pdf", type: "application/pdf", size: 0 },
    ]),
  );
  const after = await db.query<{ count: number }>(
    "select count(*)::int as count from public.inquiries",
  );
  assert.equal(after.rows[0].count, count.rows[0].count);
});
test("anonymous and nonstaff authenticated users cannot read private records or invoke intake RPC", async () => {
  await asRole("anon", "", async () => {
    await assert.rejects(
      () => db.query("select * from public.customers"),
      /permission denied/,
    );
    await assert.rejects(
      () => db.query("select public.be_rate_limit('bypass',100,15)"),
      /permission denied/,
    );
  });
  await asRole("authenticated", stranger, async () => {
    const rows = await db.query("select * from public.inquiries");
    assert.equal(rows.rows.length, 0);
    await assert.rejects(
      () => db.query("update public.staff_accounts set role='owner'"),
      /permission denied/,
    );
  });
  await asRole("authenticated", staff, async () => {
    const rows = await db.query("select * from public.inquiries");
    assert.ok(rows.rows.length > 0);
    await assert.rejects(
      () => db.query("delete from public.inquiries"),
      /permission denied/,
    );
  });
});
test("public catalog exposes published records only and revoked staff immediately lose access", async () => {
  await db.exec(
    "insert into public.products(id,slug,name,unit,image,publication_status) values('published','published','Public material','pieces','/images/fallback.svg','published'),('draft','draft','Private material','pieces','/images/fallback.svg','draft')",
  );
  await asRole("anon", "", async () => {
    const rows = await db.query<{ id: string }>(
      "select id from public.products",
    );
    assert.deepEqual(
      rows.rows.map((r) => r.id),
      ["published"],
    );
  });
  await db.query(
    "update public.staff_accounts set active=false where user_id=$1",
    [staff],
  );
  await asRole("authenticated", staff, async () => {
    const rows = await db.query("select * from public.customers");
    assert.equal(rows.rows.length, 0);
  });
  await db.query(
    "update public.staff_accounts set active=true where user_id=$1",
    [staff],
  );
});
test("quotations calculate on the server, reject stale revisions and require a valid issued quote before an order", async () => {
  const lead = await submit("3");
  await assert.rejects(
    () =>
      db.query("select public.be_update_inquiry($1,'won','',null,'',$2)", [
        lead.id,
        owner,
      ]),
    /valid_issued_quote_required/,
  );
  const data = {
    items: [
      {
        name: "Cement",
        quantity: 3,
        unit: "bags",
        price: 10.11,
        specification: "Test brand",
      },
    ],
    discount: 1,
    transport: 5,
    tax: 0,
    taxLabel: "",
    validity: "2099-12-31",
    terms: "Test terms",
    notes: "",
    expectedVersion: 0,
    state: "issued",
  };
  const result = await db.query<{ id: string }>(
    "select public.be_save_quote($1,$2::jsonb,$3) as id",
    [lead.id, JSON.stringify(data), owner],
  );
  const qid = result.rows[0].id;
  const q = await db.query<{ total: string; state: string }>(
    "select total,state from public.quotations where id=$1",
    [qid],
  );
  assert.equal(Number(q.rows[0].total), 34.33);
  assert.equal(q.rows[0].state, "issued");
  await assert.rejects(
    () =>
      db.query("select public.be_save_quote($1,$2::jsonb,$3)", [
        lead.id,
        JSON.stringify(data),
        owner,
      ]),
    /version_conflict/,
  );
  await db.query(
    "update public.quotations set share_hash='old-link' where id=$1",
    [qid],
  );
  await db.query("select public.be_save_quote($1,$2::jsonb,$3)", [
    lead.id,
    JSON.stringify({ ...data, expectedVersion: 1 }),
    owner,
  ]);
  const revised = await db.query<{
    share_hash: string | null;
    version: number;
  }>("select share_hash,version from public.quotations where id=$1", [qid]);
  assert.equal(revised.rows[0].share_hash, null);
  assert.equal(revised.rows[0].version, 2);
  await db.query(
    "select public.be_update_inquiry($1,'won','Customer accepted',null,'',$2)",
    [lead.id, owner],
  );
  await db.query(
    "select public.be_update_inquiry($1,'won','No duplicate order',null,'',$2)",
    [lead.id, owner],
  );
  const orders = await db.query(
    "select * from public.orders where inquiry_id=$1",
    [lead.id],
  );
  assert.equal(orders.rows.length, 1);
  await db.query(
    "select public.be_update_inquiry($1,'completed','Delivered',null,'',$2)",
    [lead.id, owner],
  );
  await assert.rejects(
    () =>
      db.query("select public.be_update_inquiry($1,'new','',null,'',$2)", [
        lead.id,
        owner,
      ]),
    /terminal_inquiry/,
  );
});
test("private costs are visible to the owner only; authenticated staff cannot change them directly", async () => {
  const quote = await db.query<{ id: string }>(
    "select id from public.quotations limit 1",
  );
  await db.query(
    "insert into public.quotation_costs(quotation_id,purchase,estimated_contribution) values($1,20,14.33)",
    [quote.rows[0].id],
  );
  await asRole("authenticated", staff, async () => {
    const r = await db.query("select * from public.quotation_costs");
    assert.equal(r.rows.length, 0);
    await assert.rejects(
      () => db.query("update public.quotation_costs set purchase=0"),
      /permission denied/,
    );
  });
  await asRole("authenticated", owner, async () => {
    const r = await db.query("select * from public.quotation_costs");
    assert.equal(r.rows.length, 1);
  });
});
test("follow-ups, lost reasons and status history persist together", async () => {
  const lead = await submit("4");
  await db.query(
    "select public.be_update_inquiry($1,'contacted','Call again tomorrow','2099-01-01','',$2)",
    [lead.id, staff],
  );
  const due = await db.query(
    "select * from public.follow_up_tasks where inquiry_id=$1 and not done",
    [lead.id],
  );
  assert.equal(due.rows.length, 1);
  await assert.rejects(
    () =>
      db.query("select public.be_update_inquiry($1,'lost','',null,'',$2)", [
        lead.id,
        staff,
      ]),
    /lost_reason_required/,
  );
  await db.query(
    "select public.be_update_inquiry($1,'lost','Customer chose another supplier',null,'availability',$2)",
    [lead.id, staff],
  );
  const rows = await db.query(
    "select * from public.follow_up_tasks where inquiry_id=$1 and not done",
    [lead.id],
  );
  assert.equal(rows.rows.length, 0);
  const history = await db.query(
    "select * from public.inquiry_history where inquiry_id=$1",
    [lead.id],
  );
  assert.equal(history.rows.length, 3);
});
test("rate limits are stored in PostgreSQL and storage bucket is private", async () => {
  const first = await db.query<{ ok: boolean }>(
    "select public.be_rate_limit('test-ip',1,15) as ok",
  );
  assert.equal(first.rows[0].ok, true);
  const second = await db.query<{ ok: boolean }>(
    "select public.be_rate_limit('test-ip',1,15) as ok",
  );
  assert.equal(second.rows[0].ok, false);
  const bucket = await db.query<{ public: boolean }>(
    "select public from storage.buckets where id='material-lists'",
  );
  assert.equal(bucket.rows[0].public, false);
});
