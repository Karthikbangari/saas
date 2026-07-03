// Verifies plan gating end-to-end at the HTTP layer:
// free plan -> branding on, pro plan -> branding off; webhook guarded.
// Run: node scripts/plan-gating.mjs [baseUrl]
import { PrismaClient } from "@prisma/client";

const base = process.argv[2] ?? "http://localhost:3100";
const prisma = new PrismaClient();
let failures = 0;

async function check(name, fn) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (err) {
    failures++;
    console.error(`✗ ${name}: ${err.message}`);
  }
}

async function setPlan(plan) {
  await prisma.user.update({
    where: { email: "founder@example.com" },
    data: { plan },
  });
}

await setPlan("free");
await check("free plan: API branding=true, embed shows badge", async () => {
  const data = await (await fetch(`${base}/api/v1/walls/acme-demo`, { cache: "no-store" })).json();
  if (data.branding !== true) throw new Error("expected branding true");
  const html = await (await fetch(`${base}/embed/acme-demo`, { cache: "no-store" })).text();
  if (!html.includes("Powered by Vouch")) throw new Error("badge missing");
});

await setPlan("pro");
await check("pro plan: API branding=false, embed hides badge", async () => {
  const data = await (await fetch(`${base}/api/v1/walls/acme-demo`, { cache: "no-store" })).json();
  if (data.branding !== false) throw new Error("expected branding false");
  const html = await (await fetch(`${base}/embed/acme-demo`, { cache: "no-store" })).text();
  if (html.includes("Powered by Vouch")) throw new Error("badge should be hidden");
});
await setPlan("free");

await check("stripe webhook returns 503 when billing not configured", async () => {
  const r = await fetch(`${base}/api/webhooks/stripe`, {
    method: "POST",
    body: "{}",
  });
  if (r.status !== 503) throw new Error(`status ${r.status}`);
});

await check("billing page redirects unauthenticated", async () => {
  const r = await fetch(`${base}/settings/billing`, { redirect: "manual" });
  if (r.status < 300 || r.status >= 400) throw new Error(`status ${r.status}`);
});

await prisma.$disconnect();
console.log(failures ? `\n${failures} FAILED` : "\nPlan gating checks passed");
process.exit(failures ? 1 : 0);
