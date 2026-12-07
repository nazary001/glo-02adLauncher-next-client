// The partner's READY TikTok landings — what LION's Campaign URL Builder (lion.highstakes.tech/
// campaign-url-builder, tab #ADX [HIGH], "Launch on: Facebook / TikTok", "Build: High Offers") hands a
// buyer who clicks niche → market → Quiz / Direct → template → domain — kept here so the TikTok card
// can PICK one instead of building it there and pasting it (owner ask 07.12, GLO-02: «чтобы не вручную
// они ссылку ставили а чтобы сразу в лаунчер были зашиты ссылки по тик току … сделай удобный выбор»).
// A pick only fills the card's Landing URL: the field stays free text and launches exactly as a pasted
// link does (lib/tiktok-launch tiktokLandingBase).
//
// Read off the builder on 07.12 under the GLO-02 login. A landing is a PATH; the domain is picked apart:
//   Quiz   — https://<domain>/ht/<template>/<niche>/<lang>/   a quiz template before the offer page
//   Direct — https://<domain>/htd/<niche>/<lang>/             straight to the partner's article
// Five niches — Digital Marketing, Cars, Clothes and Loans in EN / ES / FR / PT, Benefits in EN / ES / FR —
// and the same 21 quiz templates in every one of them. The builder's domain list has 36 names: its
// default fast-flow.org REDIRECTS to a second domain (the builder says so under the field: "pick or 🎲
// one that serves the page itself"), the other 35 serve the page themselves. Probed 07.12: every one of
// the 35 answered 200 on /ht/captcha-9/cars/es/, every niche × market 200 on /ht/captcha-1/…, every
// template 200 on loans/fr; every /htd/… answered 307 to the partner's article site — that is the
// direct article (fast-flow.org answers 302 to another domain).
//
// Import-free and pure: loaded by the card and by `node --test`.

export type TtReadyLang = "EN" | "ES" | "FR" | "PT";

export type TtReadyLanding = {
  /** The path the builder prints after the domain, no leading slash: "ht/captcha-9/cars/es/". */
  path: string;
  /** The builder's niche — the picker's section. */
  niche: string;
  /** The niche as the team says it — heads the row: "Cars · Captcha 9", "MKD · Direct article". */
  short: string;
  lang: TtReadyLang;
  /** "Direct article" or the builder's template card name: "Captcha 1" … "Captcha 10", "Captcha
   *  (legacy)", "Prize", "Cube", "V2 Prize", "Gift", "Slot", "Age Gate", "AI Comp 1" … "AI Comp 4". */
  kind: string;
  /** The builder's one-line note under a template card (the AI Comp ones), else absent. */
  note?: string;
};

/** The builder's niches in its own order, with the markets each one has. */
const NICHES = [
  { slug: "digital-marketing", niche: "Digital Marketing", short: "MKD", langs: ["EN", "ES", "FR", "PT"] },
  { slug: "cars", niche: "Cars", short: "Cars", langs: ["EN", "ES", "FR", "PT"] },
  { slug: "clothes", niche: "Clothes", short: "Clothes", langs: ["EN", "ES", "FR", "PT"] },
  { slug: "benefits", niche: "Benefits", short: "Benefits", langs: ["EN", "ES", "FR"] },
  { slug: "loans", niche: "Loans", short: "Loans", langs: ["EN", "ES", "FR", "PT"] },
] as const satisfies ReadonlyArray<{ slug: string; niche: string; short: string; langs: readonly TtReadyLang[] }>;

export const TT_DIRECT = "Direct article";

/** The builder's quiz templates in its own order: slug, card name and, for some, the card's note. */
const TEMPLATES: ReadonlyArray<readonly [slug: string, kind: string, note?: string]> = [
  ...Array.from({ length: 10 }, (_, i) => [`captcha-${i + 1}`, `Captcha ${i + 1}`] as const),
  ["captcha", "Captcha (legacy)"],
  ["prize", "Prize"],
  ["cube", "Cube"],
  ["v2-prize", "V2 Prize"],
  ["gift", "Gift"],
  ["slot", "Slot"],
  ["age-gate", "Age Gate"],
  ["ai-comp-1", "AI Comp 1", "AI Companions · light, T2 markets / weak phones"],
  ["ai-comp-2", "AI Comp 2", "AI Companions · animated, heavier, T1 markets"],
  ["ai-comp-3", "AI Comp 3", "AI Companions · one screen, rewarded access"],
  ["ai-comp-4", "AI Comp 4", "Auto Match (cars) · one screen, rewarded access"],
];

/** The domains that serve the page themselves, in the builder's list order. */
export const TT_READY_DOMAINS: readonly string[] = [
  "pick-path.org",
  "pick-flow.com",
  "option-flow.org",
  "choice-guide.org",
  "choice-map.com",
  "decision-path.com",
  "decision-tree.org",
  "select-guide.org",
  "select-flow.net",
  "decision-guide.org",
  "choice-route.com",
  "best-decision.org",
  "best-flow.org",
  "clear-decision.net",
  "clear-flow.org",
  "easy-choice.org",
  "easy-decision.org",
  "easy-path.org",
  "fast-choice.org",
  "flow-guide.com",
  "flow-map.net",
  "flow-path.org",
  "guide-choice.com",
  "guide-decision.com",
  "map-choice.org",
  "map-flow.org",
  "path-choice.org",
  "path-decision.com",
  "path-select.com",
  "quick-decision.org",
  "quick-flow.net",
  "quick-path.org",
  "route-choice.com",
  "wise-decision.org",
  "wise-flow.net",
];

/** The builder's default domain — it redirects to another one, so it is recognised, never offered. */
export const TT_REDIRECT_DOMAIN = "fast-flow.org";

function build(): TtReadyLanding[] {
  const out: TtReadyLanding[] = [];
  for (const n of NICHES) {
    for (const lang of n.langs) {
      const row = { niche: n.niche, short: n.short, lang };
      const tail = `${n.slug}/${lang.toLowerCase()}/`;
      out.push({ ...row, kind: TT_DIRECT, path: `htd/${tail}` });
      for (const [slug, kind, note] of TEMPLATES) out.push({ ...row, kind, path: `ht/${slug}/${tail}`, ...(note ? { note } : {}) });
    }
  }
  return out;
}

/** Every ready landing, in picker order: a niche is one unbroken run (the picker prints a section
 *  header whenever it changes), its markets in the builder's order inside it, the article first. */
export const TT_READY_LANDINGS: readonly TtReadyLanding[] = build();

const BY_PATH = new Map(TT_READY_LANDINGS.map((l) => [l.path, l]));
const SERVING = new Set(TT_READY_DOMAINS);

/** The link a landing makes on a domain — exactly what the builder prints. */
export const ttReadyUrl = (domain: string, landing: TtReadyLanding | string): string =>
  `https://${domain}/${typeof landing === "string" ? landing : landing.path}`;

/**
 * The ready landing a card's link IS, and its domain — or null for a pasted link. The link must be
 * exactly what the builder prints (https, one of its domains, the path with its trailing slash, no
 * query): spaces around it are ignored, anything else is somebody's own link. `redirects` = the
 * domain is the builder's default fast-flow.org, which sends the visitor on to another domain.
 */
export function ttReadyLinkOf(link: string): { landing: TtReadyLanding; domain: string; redirects: boolean } | null {
  const m = /^https:\/\/([a-z0-9.-]+)\/(.+)$/.exec(String(link ?? "").trim());
  if (!m) return null;
  const [, domain, path] = m;
  const landing = BY_PATH.get(path);
  if (!landing) return null;
  if (SERVING.has(domain)) return { landing, domain, redirects: false };
  if (domain === TT_REDIRECT_DOMAIN) return { landing, domain, redirects: true };
  return null;
}

/** A serving domain at random (the builder's 🎲) — never `except`, so a second roll always moves. */
export function ttRandomDomain(except?: string, rand: () => number = Math.random): string {
  const pool = TT_READY_DOMAINS.filter((d) => d !== except);
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}

/** The link a pick of `landing` makes on a card whose field holds `current`: a ready link keeps its
 *  serving domain (the buyer picked it, or rolled it), anything else gets a serving domain at random. */
export function ttPickLanding(current: string, landing: TtReadyLanding, rand: () => number = Math.random): string {
  const now = ttReadyLinkOf(current);
  return ttReadyUrl(now && !now.redirects ? now.domain : ttRandomDomain(undefined, rand), landing);
}
