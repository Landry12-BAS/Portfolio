The design of the site: a near-black page, one project in cobalt, and nine more behind it

Rewritten on 2026-12-26, when the owner asked for a complete redesign of the site from the home page to the last project, for six of the ten projects to leave it, and for six new ones, some of them about training an AI. It replaces the direction of 2026-10-11 (the Scope first, ten signals), which docs/DESIGN-BRIEF.md records.

Revised the same day, because the first version looked like a template. What made it so, and what must not come back: ten bright sheets of colour side by side, on the shelf, down the page and again in the footer; names set huge, heavy and condensed; the same block of a name, a sentence and two buttons ten times over; slogans where a plain statement does; an icon on every project; scenes that slide in as the page is scrolled; and a line on each page saying what the project proves.

The home page was rewritten the same day to a brief of the owner's: a personal engineering portfolio on a near-black canvas, white type, and one featured project in electric cobalt, with three more in an Engineering Lab and all ten on a page of their own. Where that brief and what stood here before disagree, the brief has the last word, and this file says so below.

The idea, in one line

A plain page, and one project at a time in colour. Each project has one colour, and it is the only decoration the project gets: the panel of the featured one, its spine while it is open on the shelf, the head of its page and of its demo, and its band when it leads a chapter. The rest is ink on the page, and the project itself, working.

The home page, top to bottom

1. The bar: the mark and the owner's name, then Work, Lab, About, the language, the theme and Contact. Under 900 pixels everything but the name moves into a panel.
2. The opening: the role, one headline, one line under it, and a quiet link to the lab.
3. The featured project, Incident Commander, on a wide panel of its cobalt: its picture, its name, one sentence, Run the demo and How it works. Beside them a dark panel called Simulation tells the recorded run: a line for the share of failed requests and an ordered list of five moments with their minutes, in plain HTML. The list says everything the line shows. On a phone the name and the demo come first and the run last.
4. The Engineering Lab: Support Desk Agent, Data Analyst and Eval Lab, three in a row (a list on a phone), each with its picture, a link straight into its demo and a line on what to try. Under them the field that asks what the visitor needs done, and the way to all ten projects. The field's model trains only once a visitor turns to it.
5. About, a way to reach the owner, and a footer of plain links to the ten projects.

The page of all projects (/projects)

1. The field again, and beside it nothing but the shelf: ten plain spines, and only the open one in colour: the one that fits, or the one under the pointer or the focus. At rest it is the project the field's own example describes. On a phone the shelf is a list. The small model behind the field trains in the browser when the page opens (LB-14's own engine) and finds the project from a sentence, in English or Czech. The line under the shelf says how it did on sentences it had never seen, measured on the spot.
2. Three chapters: agents with a back end (LB-01, LB-05, LB-06, LB-10), everyday problems solved in the browser (LB-11, LB-12, LB-13), and training an AI (LB-14, LB-15, LB-16). The first project of a chapter leads it, on a full sheet of its colour with a solid button; the others stand on the plain page, parted by hairlines, with two text links. Eval Lab takes a row, the rest go two to a row.

The four pictures

The home page has four small 3D pictures, one for each project it shows, generated in Canva for the owner's brief as one set: the same graphite box with a brushed metal edge, seen from the same side in the same light, with cobalt as the only accent and one amber lamp on Incident Commander's. They are decoration: the name is always beside them, so their alternative text is empty, and their width and height are given so that nothing moves while they load. They live in apps/web/app/assets/home as WebP with a transparent background, cropped to one common square so that they keep their scale. No other page has them, and every control and status mark still comes from @lb/icons.

The words

Headings name what is under them (AI systems, Everyday tools, Training a model, About me, Contact). No slogans, no lists of three for the rhythm, no claims about the work: the work is on the page. Where a number exists, the number is the sentence.

The scenes

A scene is never a picture of a project. For the four with a back end it is drawn from a recorded run (apps/web/recordings, reduced in shared/data, with unit tests that reduce the recordings again). For the six in the browser it is the engine itself, running on the page. Each can be touched: plan the route again, read a month off the chart, show what the filter hid, choose an answer, draw a shape.

A project's page

The head on the project's colour with its name, one sentence, the way into the demo, the code and the scene. Then a story in one column: the problem, what can be tried, how a run goes, the decisions, what was measured, the limits. At the foot, the way to the next project, so the ten read from first to last and round again.

Type

Archivo, one family, at its normal width throughout. Names and headings are a step heavier (600) and a little closer (lb-display); size and space tell them from the text, and the largest on the site is under 90 pixels. Text is 16 to 18 pixels, no more than about 62 characters to a line. Martian Mono only where the characters are the point: code, prompts, a trace.

Colour

1. A first visit opens on the near-black page. The switch in the bar offers the light one, a neutral off-white desk and a white sheet, and Auto, which follows the system. Both come from the tokens in packages/ui/app/assets/css/tokens.css, each with a light and a dark value.
2. The ten project colours live in packages/ui/app/assets/css/projects.css, set by data-project: the ground, the ink on it, the second-rank ink and the mark for bars and lines. They are mixed by eye, like printing inks, each with its own weight; none is pure or pastel, but for one: Incident Commander's electric cobalt, from the owner's brief, the same in both themes with white on it. The panel beside the work is the same neutral grey for all ten. In the dark theme the other grounds turn deep and the marks keep the hue.
3. packages/ui/test/projects.test.ts computes the contrast of every pair in both themes: ink at least 6.8 to 1 on its ground, second-rank ink at least 4.8.
4. The panel a recorded run lies on is dark in both themes, since it lies on cobalt; its tokens start with --lb-night. Amber there marks trouble, light cobalt a step of the work, and an icon says the same without colour.
5. Signal blue, the logo's ribbon, marks focus and nothing else. No gradients outside the mark.

Motion

1. CSS and the browser's own animations, no library. The security policy stays as it is.
2. Opening a project is the one large movement: the sheet that was pressed grows into the head of the page it leads to (view transitions, base.css and app/plugins/sheets.client.ts). Only the box moves; the new page is drawn at its own size from the first frame, so no text is stretched or half faded.
3. Scroll moves two things, both drawings of a run: the bars of a recorded run grow, and the line between the steps draws itself (animation-timeline: view(), and nothing at all where a browser lacks it). Nothing else arrives by scrolling.
4. Inside a scene, movement is the project's own work: a route untangling, a loss falling, a hand drawing.
5. Nothing fades. Text at partial opacity reads as low contrast to a check that runs while it arrives and to anyone who catches that moment.
6. With prefers-reduced-motion every scene shows its result at once and pages change instantly.

The demos

The four with a back end keep their boards, on a white sheet (components/board). The six in the browser share one bench (components/lab/Bench.vue and bench.css) and say at the foot that nothing entered leaves the page; e2e/lab.spec.ts proves it by watching the network.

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
