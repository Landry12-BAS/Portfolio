The design of the site: ten projects, first to last, each on its own sheet

Rewritten on 2026-12-26, when the owner asked for a complete redesign of the site from the home page to the last project, for six of the ten projects to leave it, and for six new ones, some of them about training an AI. It replaces the direction of 2026-10-11 (the Scope first, ten signals), which docs/DESIGN-BRIEF.md records.

The idea, in one line

A shelf of ten coloured sheets. Each project has one colour of paper, and that colour is the only decoration it gets: it is its spine on the shelf, its band on the home page, the head of its page and of its demo. On the sheet stands the project itself, working.

The home page, top to bottom

1. The headline and a field that asks what the visitor needs done. A small model trains in the browser when the page opens (LB-14's own engine) and finds the project from a sentence, in English or Czech. The line under the shelf says how it did on sentences it had never seen, measured on the spot.
2. The shelf: ten spines. The one that fits, or the one under the pointer or the focus, opens and says what it does. On a phone the shelf is a list.
3. Three chapters: agents with a back end (LB-01, LB-05, LB-06, LB-10), everyday problems solved in the browser (LB-11, LB-12, LB-13), and training an AI (LB-14, LB-15, LB-16). Each project is a band with its scene.
4. About, and a way to reach the owner.

The scenes

A scene is never a picture of a project. For the four with a back end it is drawn from a recorded run (apps/web/recordings, reduced in shared/data, with unit tests that reduce the recordings again). For the six in the browser it is the engine itself, running on the page. Each can be touched: plan the route again, read a month off the chart, show what the filter hid, choose an answer, draw a shape.

A project's page

The head on the project's colour with its name, one sentence, the way into the demo, the code and the scene. Then a story in one column: the problem, what can be tried, how a run goes, the decisions, what was measured, the limits. At the foot, the next project on its own colour, so the ten read from first to last and round again.

Type

Archivo, one family, used across its width axis. Names and headings are heavy and condensed (lb-display); text is set at its normal width, 17 to 19 pixels, no more than about 62 characters to a line. Martian Mono only where the characters are the point: code, prompts, a trace.

Colour

1. The page is a neutral desk and sheet, from the tokens in packages/ui/app/assets/css/tokens.css, each with a light and a dark value.
2. The ten project colours live in packages/ui/app/assets/css/projects.css, set by data-project: the ground, the ink on it, the second-rank ink, the mark for bars and lines, and a pale wash. In the dark theme the ground turns deep and the mark keeps the hue.
3. packages/ui/test/projects.test.ts computes the contrast of every pair in both themes: ink at least 6.8 to 1 on its ground, second-rank ink at least 4.8.
4. Signal blue, the logo's ribbon, marks focus and nothing else. No gradients outside the mark.

Motion

1. CSS and the browser's own animations, no library. The security policy stays as it is.
2. Opening a project is the one large movement: the sheet that was pressed grows into the head of the page it leads to (view transitions, base.css and app/plugins/sheets.client.ts). Only the box moves; the new page is drawn at its own size from the first frame, so no text is stretched or half faded.
3. Scroll moves what the reader comes to: a scene rises into its band, the bars of a recorded run grow, the line between the steps draws itself (animation-timeline: view(), and nothing at all where a browser lacks it).
4. Inside a scene, movement is the project's own work: a route untangling, a loss falling, a hand drawing.
5. Nothing fades. Text at partial opacity reads as low contrast to a check that runs while it arrives and to anyone who catches that moment.
6. With prefers-reduced-motion every scene shows its result at once and pages change instantly.

The demos

The four with a back end keep their boards, on the new sheet (components/board). The six in the browser share one bench (components/lab/Bench.vue and bench.css) and say at the foot that nothing entered leaves the page; e2e/lab.spec.ts proves it by watching the network.

Honesty

1. A recorded run says it is recorded, and when.
2. Every number on a project's page is measured, and a unit test measures it again: the seven engine tests (apps/web/test/unit/lab-*.test.ts, router.test.ts) fail when a claim drifts from the code.
3. A model that is unsure says so. The forecaster names the products where repeating last week beats it.

Layout and access

1. The text sits in one width (lb-wrap); the coloured bands run to both edges of the window.
2. One column under 1000 pixels. Nothing scrolls sideways at 360, in either language.
3. Every control is at least 36 pixels tall, 40 or more on a phone, and works from the keyboard. A panel that scrolls takes the focus.
4. axe runs on every page and every demo, before and after use, in both themes.

Taking a project off the site

shared/data/shelf.ts says which projects are on the site and in what order. The six that left (LB-02, LB-03, LB-04, LB-07, LB-08, LB-09) keep their code, services and tests; their addresses lead to the home page with a temporary redirect (nuxt.config.ts). Moving a project back is one line there, plus a colour in projects.css and a scene in components/stage.

Still to come, once the owner sends them: a portrait, a CV, an address to write to, and the image shown when a link is shared.
