// Route-level smoke test against a running server.
// Run: node scripts/smoke.mjs [baseUrl]
const base = process.argv[2] ?? "http://localhost:3100";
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

const get = (path, opts) => fetch(base + path, { redirect: "manual", ...opts });

await check("landing page 200", async () => {
  const r = await get("/");
  if (r.status !== 200) throw new Error(`status ${r.status}`);
  const html = await r.text();
  if (!html.includes("Vouch")) throw new Error("missing brand");
});

await check("collection page 200 + headline", async () => {
  const r = await get("/s/acme-demo");
  if (r.status !== 200) throw new Error(`status ${r.status}`);
  const html = await r.text();
  if (!html.includes("How was your experience with Acme?"))
    throw new Error("missing space headline");
});

await check("collection page unknown slug 404", async () => {
  const r = await get("/s/definitely-not-real");
  if (r.status !== 404) throw new Error(`status ${r.status}`);
});

await check("embed page 200, approved only, branding shown (free plan)", async () => {
  const r = await get("/embed/acme-demo");
  if (r.status !== 200) throw new Error(`status ${r.status}`);
  const html = await r.text();
  if (!html.includes("Maya P.")) throw new Error("approved testimonial missing");
  if (html.includes("Pending Person")) throw new Error("pending leaked!");
  if (html.includes("Spam Bot")) throw new Error("rejected leaked!");
  if (!html.includes("Powered by Vouch")) throw new Error("free-plan branding missing");
});

await check("wall API JSON: approved only + count + branding flag", async () => {
  const r = await get("/api/v1/walls/acme-demo");
  if (r.status !== 200) throw new Error(`status ${r.status}`);
  const data = await r.json();
  if (data.count !== 2) throw new Error(`expected 2 approved, got ${data.count}`);
  if (data.branding !== true) throw new Error("free plan should have branding=true");
  const names = data.testimonials.map((t) => t.authorName);
  if (names.includes("Pending Person") || names.includes("Spam Bot"))
    throw new Error("non-approved testimonial leaked in API");
  if (data.testimonials.some((t) => "status" in t || "spaceId" in t))
    throw new Error("internal fields leaked in API");
});

await check("wall API unknown slug 404", async () => {
  const r = await get("/api/v1/walls/nope");
  if (r.status !== 404) throw new Error(`status ${r.status}`);
});

await check("dashboard redirects unauthenticated -> /signin", async () => {
  const r = await get("/dashboard");
  if (r.status < 300 || r.status >= 400) throw new Error(`status ${r.status}`);
  const loc = r.headers.get("location") ?? "";
  if (!loc.includes("/signin")) throw new Error(`redirected to ${loc}`);
});

await check("space detail redirects unauthenticated -> /signin", async () => {
  const r = await get("/spaces/some-id");
  if (r.status < 300 || r.status >= 400) throw new Error(`status ${r.status}`);
});

await check("signin page 200", async () => {
  const r = await get("/signin");
  if (r.status !== 200) throw new Error(`status ${r.status}`);
});

console.log(failures ? `\n${failures} FAILED` : "\nAll smoke checks passed");
process.exit(failures ? 1 : 0);
