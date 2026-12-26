// Vocabulary for the projects: where each one runs and which techniques it shows. Only the stable keys live
// here; the words a visitor reads are in the project records (shared/data/systems.ts and systems.cs.ts).

/** Every place a project can run: one of the three back ends, or the visitor's own browser. */
export const BACKENDS = ['django', 'flask', 'node', 'browser'] as const

/** Every technique a project can demonstrate. */
export const TECHNIQUES = [
  'rag',
  'tool',
  'multi',
  'vision',
  'voice',
  'browser',
  'structured',
  'citations',
  'evals',
  'multiprovider',
  'realtime',
  'local',
  'search',
  'forecasting',
  'privacy',
  'classification',
  'preference',
  'neural',
] as const

/** One back end key, such as `django`. */
export type Backend = (typeof BACKENDS)[number]
/** One technique key, such as `rag`. */
export type Technique = (typeof TECHNIQUES)[number]
