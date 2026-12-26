// What every board page adds to the site's Content Security Policy: the Turnstile widget's frame, and the
// one Trusted Types policy that makes its script's address. nuxt.config.ts gives it to the boards' routes, and
// the boards that add more (server/lib/lb02-csp.ts and server/lib/lb04-csp.ts) start from it. Both read
// this file, because a rule cannot be looked up by its route while the server runs: Nuxt 4.7 renames
// `/systems/*/board` to `/systems/:_2/board`, and a lookup that finds nothing would quietly drop these.

/** The boards' own sources, by directive, each written out in full: an array here replaces the site's. */
export const BOARD_POLICY: { 'frame-src': string[], 'trusted-types': string[] } = {
  'frame-src': ['https://challenges.cloudflare.com'],
  'trusted-types': ['vue', 'lb-turnstile'],
}
