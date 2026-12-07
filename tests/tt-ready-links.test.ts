// Node's built-in runner (v24 strips types natively): `node --test tests/tt-ready-links.test.ts`.
// Excluded from the app's tsconfig — the explicit .ts import below is a Node requirement.
// The TikTok card's ready landings (lib/tt-ready-links.ts): LION's Campaign URL Builder, #ADX [HIGH],
// as read off it on 07.12 under the GLO-02 login.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TT_DIRECT,
  TT_READY_DOMAINS,
  TT_READY_LANDINGS,
  TT_REDIRECT_DOMAIN,
  ttPickLanding,
  ttRandomDomain,
  ttReadyLinkOf,
  ttReadyUrl,
} from "../lib/tt-ready-links.ts";
import { tiktokLandingBase, tiktokNameHeadPreview } from "../lib/tiktok-launch.ts";
import { teamConfig } from "../lib/team.ts";

const TEMPLATES = [
  ...Array.from({ length: 10 }, (_, i) => `Captcha ${i + 1}`),
  "Captcha (legacy)",
  "Prize",
  "Cube",
  "V2 Prize",
  "Gift",
  "Slot",
  "Age Gate",
  "AI Comp 1",
  "AI Comp 2",
  "AI Comp 3",
  "AI Comp 4",
];

test("five niches and their markets, as the builder lists them — Benefits has no Portuguese", () => {
  const markets = new Map<string, string[]>();
  for (const l of TT_READY_LANDINGS) {
    const list = markets.get(l.niche) ?? [];
    if (!list.includes(l.lang)) list.push(l.lang);
    markets.set(l.niche, list);
  }
  assert.deepEqual([...markets], [
    ["Digital Marketing", ["EN", "ES", "FR", "PT"]],
    ["Cars", ["EN", "ES", "FR", "PT"]],
    ["Clothes", ["EN", "ES", "FR", "PT"]],
    ["Benefits", ["EN", "ES", "FR"]],
    ["Loans", ["EN", "ES", "FR", "PT"]],
  ]);
  // every market: the direct article, then the builder's 21 quiz templates in its own order
  for (const [niche, langs] of markets) {
    for (const lang of langs) {
      assert.deepEqual(
        TT_READY_LANDINGS.filter((l) => l.niche === niche && l.lang === lang).map((l) => l.kind),
        [TT_DIRECT, ...TEMPLATES],
        `${niche} ${lang}`,
      );
    }
  }
  assert.equal(TT_READY_LANDINGS.length, 19 * 22);
});

test("the paths the builder prints: /ht/<template>/<niche>/<lang>/ for a quiz, /htd/<niche>/<lang>/ for the article", () => {
  const path = (niche: string, lang: string, kind: string) => TT_READY_LANDINGS.find((l) => l.niche === niche && l.lang === lang && l.kind === kind)?.path;
  assert.equal(path("Cars", "ES", "Captcha 9"), "ht/captcha-9/cars/es/");
  assert.equal(path("Cars", "EN", "Captcha (legacy)"), "ht/captcha/cars/en/");
  assert.equal(path("Digital Marketing", "PT", TT_DIRECT), "htd/digital-marketing/pt/");
  assert.equal(path("Loans", "ES", TT_DIRECT), "htd/loans/es/");
  assert.equal(path("Benefits", "FR", "V2 Prize"), "ht/v2-prize/benefits/fr/");
  assert.equal(path("Clothes", "PT", "Age Gate"), "ht/age-gate/clothes/pt/");
  assert.equal(path("Loans", "EN", "AI Comp 4"), "ht/ai-comp-4/loans/en/");
  assert.equal(path("Benefits", "PT", "Captcha 1"), undefined);
  // the team's own word for a niche heads its rows
  assert.deepEqual([...new Set(TT_READY_LANDINGS.map((l) => `${l.niche}=${l.short}`))], [
    "Digital Marketing=MKD",
    "Cars=Cars",
    "Clothes=Clothes",
    "Benefits=Benefits",
    "Loans=Loans",
  ]);
  assert.equal(TT_READY_LANDINGS.find((l) => l.kind === "AI Comp 4")?.note, "Auto Match (cars) · one screen, rewarded access");
  assert.equal(new Set(TT_READY_LANDINGS.map((l) => l.path)).size, TT_READY_LANDINGS.length);
});

test("the 35 domains that serve the page themselves — the builder's redirecting default is never offered", () => {
  assert.equal(TT_READY_DOMAINS.length, 35);
  assert.equal(new Set(TT_READY_DOMAINS).size, 35);
  assert.ok(!TT_READY_DOMAINS.includes(TT_REDIRECT_DOMAIN));
  assert.ok(TT_READY_DOMAINS.includes("guide-choice.com"));
  for (const d of TT_READY_DOMAINS) assert.match(d, /^[a-z]+-[a-z]+\.(org|com|net)$/, d);
});

test("every ready link is a bare https page LION takes as it is — the card's own landing check passes it unchanged", () => {
  for (const domain of [TT_READY_DOMAINS[0], "guide-choice.com", TT_READY_DOMAINS.at(-1)!]) {
    for (const l of TT_READY_LANDINGS) {
      const url = ttReadyUrl(domain, l);
      const base = tiktokLandingBase(url);
      assert.ok(base, url);
      assert.equal(base.base, url, url);
      assert.equal(base.strippedQuery, false, url);
      assert.equal(base.host, domain, url);
      // the (landing) LION prints in the name is the path itself
      assert.equal(base.path, l.path, url);
    }
  }
  assert.equal(
    tiktokNameHeadPreview({ acr: "glo-02", countries: ["MX"], language: "es", landing: ttReadyUrl("guide-choice.com", "ht/captcha-9/cars/es/") }),
    "{HS-____} (GLO-02) [cl|MX|ES] (ht/captcha-9/cars/es/)",
  );
});

test("ttReadyLinkOf: the field holds a ready landing only when it is exactly one the builder prints", () => {
  const r = ttReadyLinkOf("https://guide-choice.com/ht/captcha-9/cars/es/");
  assert.equal(r?.landing.kind, "Captcha 9");
  assert.equal(r?.landing.lang, "ES");
  assert.equal(r?.domain, "guide-choice.com");
  assert.equal(r?.redirects, false);
  assert.equal(ttReadyLinkOf("  https://wise-flow.net/htd/loans/pt/ \n")?.landing.short, "Loans");
  // the builder's default domain is recognised — and said to redirect
  const ff = ttReadyLinkOf("https://fast-flow.org/ht/captcha-3/digital-marketing/fr/");
  assert.equal(ff?.landing.short, "MKD");
  assert.equal(ff?.redirects, true);
  for (const pasted of [
    "",
    "https://guide-choice.com/ht/captcha-9/cars/es",
    "https://guide-choice.com/ht/captcha-9/cars/es/?utm_source=tiktok&mb=glo-01",
    "https://guide-choice.com/ht/captcha-9/cars/es/#x",
    "http://guide-choice.com/ht/captcha-9/cars/es/",
    "https://GUIDE-CHOICE.com/ht/captcha-9/cars/es/",
    "https://clear-guide.org/ht/captcha-9/cars/es/",
    "https://routerix.tech/captcha/cars/es/",
    "https://guide-choice.com/ht/captcha-11/cars/es/",
    "https://guide-choice.com/ht/captcha-1/benefits/pt/",
    "https://guide-choice.com//ht/captcha-9/cars/es/",
  ]) {
    assert.equal(ttReadyLinkOf(pasted), null, pasted);
  }
  assert.equal(ttReadyLinkOf(undefined as unknown as string), null);
});

test("picking a landing keeps the domain already picked; anything else gets a serving domain at random", () => {
  const loans = TT_READY_LANDINGS.find((l) => l.path === "ht/prize/loans/fr/")!;
  assert.equal(ttPickLanding("https://quick-path.org/ht/captcha-9/cars/es/", loans), "https://quick-path.org/ht/prize/loans/fr/");
  // an empty field, a pasted link and the redirecting default all take the roll
  const first = () => 0;
  assert.equal(ttPickLanding("", loans, first), `https://${TT_READY_DOMAINS[0]}/ht/prize/loans/fr/`);
  assert.equal(ttPickLanding("https://my-site.com/offer/", loans, first), `https://${TT_READY_DOMAINS[0]}/ht/prize/loans/fr/`);
  assert.equal(ttPickLanding("https://fast-flow.org/ht/captcha-9/cars/es/", loans, () => 0.999999), `https://${TT_READY_DOMAINS.at(-1)}/ht/prize/loans/fr/`);
});

test("🎲 always lands on a serving domain, and never on the one it rolls away from", () => {
  for (let i = 0; i < 200; i++) {
    const d = ttRandomDomain();
    assert.ok(TT_READY_DOMAINS.includes(d), d);
  }
  for (const except of TT_READY_DOMAINS) {
    for (const r of [0, 0.5, 0.999999]) {
      const d = ttRandomDomain(except, () => r);
      assert.notEqual(d, except);
      assert.ok(TT_READY_DOMAINS.includes(d));
    }
  }
});

test("only GLO-02 is offered the TikTok pick — GLO-01 keeps pasting, GLO-04 has no TikTok", () => {
  assert.equal(teamConfig("glo-02").ttReadyLinks, true);
  assert.equal(teamConfig("glo-01").ttReadyLinks, false);
  assert.equal(teamConfig("glo-04").ttReadyLinks, false);
});
