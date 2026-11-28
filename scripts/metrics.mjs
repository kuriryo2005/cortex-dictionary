/**
 * いま何人が使っていて、何語引かれたかを数える。
 *
 * 集客を始めたので、効いたかどうかを数字で見られるようにする。
 * 「まず上限3で出してデータを見る」と決めた以上、そのデータを取る手段が要る。
 *
 *   node scripts/metrics.mjs
 *
 * 読むだけで何も書き換えない。サービスアカウントで Firestore と Firebase Authentication を集計する。
 *
 * 登録ユーザーは Firebase Authentication のアカウント数で数える（2026-11-09 修正）。
 * 以前は Firestore の users コレクションを数えていたが、アプリは users に何も書かないので常に 0 だった。
 * 「集客開始後の新規」は CAMPAIGN_START（2026-10-01、日本時間）以降に作られたアカウントの数。
 */

import fs from "node:fs";
import { SignJWT, importPKCS8 } from "jose";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]; })
);
const cfg = JSON.parse(fs.readFileSync("firebase-applet-config.json", "utf8"));
const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
const DB = `projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}`;

async function token(scope = "https://www.googleapis.com/auth/datastore") {
  const key = await importPKCS8(sa.private_key.replace(/\n/g, "\n"), "RS256");
  const now = Math.floor(Date.now() / 1000);
  const jwt = await new SignJWT({ scope })
    .setProtectedHeader({ alg: "RS256" }).setIssuer(sa.client_email)
    .setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt(now).setExpirationTime(now + 3600).sign(key);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  return (await r.json()).access_token;
}

/** コレクションの件数。where を渡せば絞り込める。 */
async function count(tok, collectionId, where) {
  const q = { from: [{ collectionId }] };
  if (where) q.where = where;
  const r = await fetch(`https://firestore.googleapis.com/v1/${DB}/documents:runAggregationQuery`, {
    method: "POST",
    headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: q, aggregations: [{ alias: "n", count: {} }] } }),
  });
  const d = await r.json();
  const v = d?.[0]?.result?.aggregateFields?.n?.integerValue;
  return v === undefined ? "?" : Number(v);
}

const since = (days) => ({
  fieldFilter: {
    field: { fieldPath: "timestamp" },
    op: "GREATER_THAN",
    value: { integerValue: String(Date.now() - days * 86400000) },
  },
});

const CAMPAIGN_START = Date.parse("2026-10-01T00:00:00+09:00");

/** Firebase Authentication のアカウント（作成日時）の一覧。読むだけ。取れなければ null。 */
async function authAccounts() {
  const tok = await token("https://www.googleapis.com/auth/cloud-platform");
  const out = [];
  for (let offset = 0; ; offset += 500) {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${cfg.projectId}/accounts:query`, {
      method: "POST", headers: { Authorization: "Bearer " + tok, "content-type": "application/json" },
      body: JSON.stringify({ returnUserInfo: true, limit: "500", offset: String(offset) }),
    });
    const d = await r.json();
    if (d.error) return null;
    const got = d.userInfo || [];
    for (const u of got) out.push({ createdAt: Number(u.createdAt) });
    if (got.length < 500) return out;
  }
}


/** 直近 days 日のドキュメントの指定フィールドだけ取る（読むだけ）。 */
async function recent(tok, collectionId, field, sinceValue, mask) {
  const r = await fetch(`https://firestore.googleapis.com/v1/${DB}/documents:runQuery`, {
    method: "POST",
    headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId }], select: { fields: mask.map((f) => ({ fieldPath: f })) },
      where: { fieldFilter: { field: { fieldPath: field }, op: "GREATER_THAN", value: sinceValue } } } }),
  });
  return (await r.json()).filter((x) => x.document).map((x) => x.document.fields);
}

/** 継続の指標（2026-11-29 方針見直し）: 14日で「別々の日に3日以上保存した人」と、7日に保存した人。 */
export function retention(saves, now = Date.now()) {
  const days = new Map();
  for (const s of saves) {
    if (!days.has(s.uid)) days.set(s.uid, new Set());
    days.get(s.uid).add(new Date(s.ts + 9 * 3600000).toISOString().slice(0, 10));
  }
  const active7 = new Set(saves.filter((s) => s.ts >= now - 7 * 86400000).map((s) => s.uid)).size;
  const returning = [...days.values()].filter((d) => d.size >= 3).length;
  return { active7, returning };
}
{
  const d = 86400000, t0 = Date.UTC(2026, 10, 1, 3);
  const r = retention([{ uid: "a", ts: t0 }, { uid: "a", ts: t0 + d }, { uid: "a", ts: t0 + 2 * d }, { uid: "b", ts: t0 + 2 * d }], t0 + 3 * d);
  if (r.active7 !== 2 || r.returning !== 1) throw new Error("retention self-check failed");
}

const tok = await token();
const [accounts, words, words1d, words7d, cache, subs] = await Promise.all([
  authAccounts(),
  count(tok, "words"),
  count(tok, "words", since(1)),
  count(tok, "words", since(7)),
  count(tok, "dictionary_cache"),
  count(tok, "subscriptions"),
]);

const saves14 = (await recent(tok, "words", "timestamp", { integerValue: String(Date.now() - 14 * 86400000) }, ["userId", "timestamp"]))
  .map((f) => ({ uid: f.userId?.stringValue, ts: Number(f.timestamp?.integerValue ?? f.timestamp?.doubleValue) }));
const ret = retention(saves14);
const logs7 = await recent(tok, "search_log", "at", { timestampValue: new Date(Date.now() - 7 * 86400000).toISOString() }, ["guest"]);
const search7 = logs7.length, search7member = logs7.filter((f) => f.guest?.booleanValue === false).length;
const users = accounts ? accounts.length : "?";
const usersNew = accounts ? accounts.filter((a) => a.createdAt >= CAMPAIGN_START).length : "?";
const users7d = accounts ? accounts.filter((a) => a.createdAt >= Date.now() - 7 * 86400000).length : "?";
const pad = (s) => String(s).padStart(6);
console.log(`
  登録ユーザー        ${pad(users)}   （集客開始 10/1 以降の新規 ${usersNew} / 7日 ${users7d}）
  保存された単語      ${pad(words)}   （24時間 ${words1d} / 7日 ${words7d}）
  検索（7日）          ${pad(search7)}   （うちログイン中 ${search7member}）
  保存した人（7日）    ${pad(ret.active7)}   （14日で別々の3日以上保存した人 ${ret.returning}）
  収録済みの語（累計） ${pad(cache)}
  契約レコード        ${pad(subs)}
`);
if (usersNew === 0 || usersNew === "?") {
  console.log("  集客開始後の新規登録はまだありません。");
} else if (subs === 0) {
  console.log("  登録はあるが契約ゼロ。無料枠で足りているか、Pro の価値が伝わっていない。");
}
