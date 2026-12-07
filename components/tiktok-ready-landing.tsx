"use client";

// The pick of a READY TikTok landing (lib/tt-ready-links — LION's Campaign URL Builder, #ADX [HIGH]):
// the landing (niche → market → Direct article or a quiz template, the menu's niche column and language
// row filter it) and the domain it rides (one of the builder's 35 that serve the page themselves; 🎲 rolls
// another). It only WRITES the Landing URL field under it — the field stays the one truth, so a pasted
// link works exactly as before and simply shows no pick here. Shown on a team with `ttReadyLinks`.

import { SearchSelect } from "./search-select";
import { ExternalLinkIcon } from "./icons";
import type { RichOption } from "@/lib/catalog";
import { TT_READY_DOMAINS, TT_READY_LANDINGS, TT_REDIRECT_DOMAIN, ttPickLanding, ttRandomDomain, ttReadyLinkOf, ttReadyUrl } from "@/lib/tt-ready-links";

/** The AI Comp cards' notes, cut to fit the row's right edge. */
const SHORT_NOTE: Record<string, string> = {
  "AI Comp 1": "light · T2 / weak phones",
  "AI Comp 2": "animated · T1",
  "AI Comp 3": "one screen · rewarded",
  "AI Comp 4": "Auto Match · rewarded",
};

/** Picker rows, built once: the niche is the section, the language the tag — "Cars · Captcha 9 · ES". */
const LANDING_OPTIONS: RichOption[] = TT_READY_LANDINGS.map((l) => ({
  value: l.path,
  label: `${l.short} · ${l.kind}`,
  group: l.niche,
  tag: l.lang,
  ...(SHORT_NOTE[l.kind] ? { meta: SHORT_NOTE[l.kind] } : {}),
}));
const BY_PATH = new Map(TT_READY_LANDINGS.map((l) => [l.path, l]));
const DOMAIN_OPTIONS: string[] = [...TT_READY_DOMAINS];

export function TiktokReadyLanding({ value, onChange, idPrefix }: { value: string; onChange: (url: string) => void; idPrefix: string }) {
  const ready = ttReadyLinkOf(value);
  const pickLanding = (path: string) => {
    const landing = BY_PATH.get(path);
    if (landing) onChange(ttPickLanding(value, landing));
  };
  const pickDomain = (domain: string) => {
    if (ready && TT_READY_DOMAINS.includes(domain)) onChange(ttReadyUrl(domain, ready.landing));
  };
  const roll = () => {
    if (ready) onChange(ttReadyUrl(ttRandomDomain(ready.redirects ? undefined : ready.domain), ready.landing));
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <SearchSelect
            id={`${idPrefix}-ready`}
            value={ready ? ready.landing.path : ""}
            onChange={pickLanding}
            options={LANDING_OPTIONS}
            placeholder="Ready landing — MKD / Cars / Clothes / Benefits / Loans"
            emptyHint="No ready landings match"
            ariaLabel="Ready landing"
            facets
            tagQuery
          />
        </div>
        <div className="flex min-w-0 items-center gap-1.5 sm:w-[300px] sm:shrink-0">
          <div className="min-w-0 flex-1">
            <SearchSelect
              id={`${idPrefix}-domain`}
              value={ready && !ready.redirects ? ready.domain : ""}
              onChange={pickDomain}
              options={DOMAIN_OPTIONS}
              placeholder={ready ? "Pick a domain" : "Domain"}
              emptyHint="No domain matches"
              ariaLabel="Landing domain"
              disabled={!ready}
              warn={Boolean(ready?.redirects)}
            />
          </div>
          <button
            type="button"
            onClick={roll}
            disabled={!ready}
            aria-label="Random domain"
            title="Random domain — another one that serves the page itself"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line2 bg-raise text-[15px] transition-all duration-150 hover:border-accent/50 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-40"
          >
            <span aria-hidden>🎲</span>
          </button>
          {ready ? (
            <a
              href={ttReadyUrl(ready.domain, ready.landing)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open the landing in a new tab"
              title="Open the landing in a new tab"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line2 bg-raise text-dim transition-colors duration-150 hover:border-accent/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
      {ready?.redirects ? (
        <p className="text-[11px] leading-snug text-warn">
          {TT_REDIRECT_DOMAIN} redirects to a second domain — pick a domain or 🎲 one that serves the page itself.
        </p>
      ) : ready?.landing.note ? (
        <p className="text-[11px] leading-snug text-faint">{ready.landing.note}</p>
      ) : null}
    </div>
  );
}
