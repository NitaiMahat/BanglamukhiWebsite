// Dry-run by default. Use only with the dedicated project's server credentials.
// Load .env.local with Node's --env-file option; never put keys in arguments.
import { createClient } from "@supabase/supabase-js";
const url = process.env.SUPABASE_URL,
  key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key)
  throw new Error(
    "Configure the dedicated project's server environment first.",
  );
const apply = process.argv.includes("--apply");
const db = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const bucket = db.storage.from("material-lists");
const referenced = new Set();
for (let offset = 0; ; offset += 500) {
  const { data, error } = await db
    .from("inquiry_attachments")
    .select("storage_path")
    .range(offset, offset + 499);
  if (error)
    throw new Error("Cannot verify attachment references; cleanup aborted.");
  data.forEach((r) => referenced.add(r.storage_path));
  if (data.length < 500) break;
}
async function list(prefix) {
  const out = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await bucket.list(prefix, { limit: 100, offset });
    if (error) throw new Error("Storage listing failed; cleanup aborted.");
    out.push(...data);
    if (data.length < 100) break;
  }
  return out;
}
const cutoff = Date.now() - 48 * 60 * 60 * 1000;
const candidates = [];
for (const folder of await list("")) {
  if (!/^[0-9a-f-]{36}$/i.test(folder.name)) continue;
  for (const file of await list(folder.name)) {
    const path = `${folder.name}/${file.name}`;
    if (
      file.id &&
      file.created_at &&
      Date.parse(file.created_at) < cutoff &&
      !referenced.has(path)
    )
      candidates.push(path);
  }
}
console.log(
  JSON.stringify({
    mode: apply ? "apply" : "dry-run",
    unreferencedFilesOlderThan48Hours: candidates.length,
  }),
);
if (apply) {
  // Recheck each file just before removing it. Old files cannot be referenced by
  // an already-saved request, but do not run cleanup while retrying old forms.
  for (const path of candidates) {
    const check = await db
      .from("inquiry_attachments")
      .select("id")
      .eq("storage_path", path)
      .limit(1);
    if (check.error)
      throw new Error("Reference recheck failed; cleanup aborted.");
    if (check.data.length) continue;
    const { error } = await bucket.remove([path]);
    if (error)
      throw new Error("Storage delete failed; review cleanup progress.");
  }
  console.log("Cleanup finished. Referenced files were retained.");
} else
  console.log(
    "Review backups and pending submissions before rerunning with --apply.",
  );
