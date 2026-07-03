// End-to-end auth check: request a magic link via the NextAuth HTTP flow,
// pull the link from the server log, consume it, and verify the session
// grants access to the dashboard.
// Run: node scripts/auth-e2e.mjs <serverLogFile> [baseUrl]
import { readFileSync } from "node:fs";

const logFile = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3100";
const email = "founder@example.com";

const jar = new Map();
function storeCookies(res) {
  for (const c of res.headers.getSetCookie?.() ?? []) {
    const [pair] = c.split(";");
    const [k, v] = pair.split("=");
    jar.set(k.trim(), v);
  }
}
const cookieHeader = () =>
  [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");

// 1. CSRF token
let res = await fetch(`${base}/api/auth/csrf`);
storeCookies(res);
const { csrfToken } = await res.json();
if (!csrfToken) throw new Error("no csrf token");

// 2. Request magic link
res = await fetch(`${base}/api/auth/signin/nodemailer`, {
  method: "POST",
  redirect: "manual",
  headers: {
    "content-type": "application/x-www-form-urlencoded",
    cookie: cookieHeader(),
  },
  body: new URLSearchParams({ csrfToken, email }),
});
storeCookies(res);
if (res.status >= 400) throw new Error(`signin request failed: ${res.status}`);

// 3. Extract the printed magic link from the server log
await new Promise((r) => setTimeout(r, 1500));
const log = readFileSync(logFile, "utf8");
const links = [...log.matchAll(/(http:\/\/[^\s]+\/api\/auth\/callback\/nodemailer[^\s]+)/g)];
if (links.length === 0) throw new Error("magic link not found in server log");
const magicLink = links.at(-1)[1];
console.log("✓ magic link issued");

// 4. Consume the link (sets the session cookie, redirects to /dashboard)
res = await fetch(magicLink, {
  redirect: "manual",
  headers: { cookie: cookieHeader() },
});
storeCookies(res);
if (res.status < 300 || res.status >= 400)
  throw new Error(`callback status ${res.status}`);
const sessionCookie = [...jar.keys()].find((k) => k.includes("session-token"));
if (!sessionCookie) throw new Error("no session cookie set");
console.log("✓ session established");

// 5. Dashboard should now render for this user
res = await fetch(`${base}/dashboard`, {
  redirect: "manual",
  headers: { cookie: cookieHeader() },
});
if (res.status !== 200) throw new Error(`dashboard status ${res.status}`);
const html = await res.text();
if (!html.includes("Acme")) throw new Error("dashboard missing user's space");
console.log("✓ dashboard renders with the user's space");

// 6. Space detail page (ownership check passes for owner)
const spaceLink = html.match(/href="\/spaces\/([a-z0-9]+)"/i);
if (!spaceLink) throw new Error("no space link on dashboard");
res = await fetch(`${base}/spaces/${spaceLink[1]}`, {
  redirect: "manual",
  headers: { cookie: cookieHeader() },
});
if (res.status !== 200) throw new Error(`space detail status ${res.status}`);
const detail = await res.text();
if (!detail.includes("Pending Person"))
  throw new Error("moderation queue missing pending testimonial");
console.log("✓ space detail shows moderation queue");

console.log("\nAuth E2E passed");
