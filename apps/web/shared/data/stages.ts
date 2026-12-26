// What the four server projects show on the home page and at the top of their own pages: one recorded run each,
// reduced to what fits a glance. The constants are written out so that the page needs no request to paint;
// test/unit/stages.test.ts reduces the recordings (apps/web/recordings) again with the functions below and
// fails when a figure drifts, so nothing here can be typed in by hand and stay.
import { z } from 'zod'

import type { Recording } from '@lb/contracts'

/** LB-01: a ticket, and the sentence of the reply that answers it with the policy it rests on. */
export interface SupportStage {
  recordedAt: string
  seconds: number
  customer: string
  ticket: string
  reply: { text: string, cites: string | undefined }[]
  source: { title: string, text: string }
}

/** LB-05: a question in plain words, the query it became and the answer, month by month. */
export interface AnalystStage {
  recordedAt: string
  seconds: number
  question: string
  sql: string
  months: number[]
}

/** LB-06: the share of failed requests, minute by minute, and the five moments that matter. */
export interface IncidentStage {
  recordedAt: string
  errorRates: number[]
  fault: number
  alert: number
  /** When the agents ranked the likely causes. */
  diagnosed: number
  approved: number
  recovered: number
  cause: string
  confidence: number
  action: string
  modelCalls: number
}

/** LB-10: ten test cases, passed or not, with a prompt as it is and with one line taken out. */
export interface EvalStage {
  recordedAt: string
  removedLine: string
  before: boolean[]
  after: boolean[]
}

/** Reads the body of one exchange of a recording: the last one, unless another is asked for. */
function bodyOf<Shape extends z.ZodType>(recording: Recording, shape: Shape, at = -1): z.infer<Shape> {
  return shape.parse(recording.exchanges.at(at)?.response.body)
}

/** The day a recording was made, such as `2026-10-07`. */
function dayOf(recording: Recording): string {
  return recording.recordedAt.slice(0, 10)
}

/** A run's length in seconds, to one decimal place. */
function secondsOf(recording: Recording): number {
  return Math.round((recording.stats?.durationMs ?? 0) / 100) / 10
}

const ticketBody = z.object({
  customer: z.object({ name: z.string() }),
  body: z.string(),
  draft: z.object({
    sentences: z.array(z.object({ text: z.string(), citations: z.array(z.string()) })),
    sources: z.array(z.object({ id: z.string(), title: z.string(), text: z.string() })),
  }),
})

/** Reduces an LB-01 recording. */
export function supportStageOf(recording: Recording): SupportStage {
  const { customer, body, draft } = bodyOf(recording, ticketBody)
  const policy = draft.sources.find(source => source.id.startsWith('passage:'))!
  return {
    recordedAt: dayOf(recording),
    seconds: secondsOf(recording),
    customer: customer.name,
    ticket: body,
    reply: draft.sentences.map(sentence => ({ text: sentence.text, cites: sentence.citations[0] })),
    source: { title: policy.title, text: policy.text },
  }
}

const answerBody = z.object({ sql: z.string().optional(), result: z.object({ sql: z.string().optional(), rows: z.array(z.tuple([z.string(), z.number()])) }) })

/** Reduces an LB-05 recording. */
export function analystStageOf(recording: Recording): AnalystStage {
  const { result, sql } = bodyOf(recording, answerBody)
  const { question } = z.object({ question: z.string() }).parse(recording.exchanges[0]?.request.body)
  return {
    recordedAt: dayOf(recording),
    seconds: secondsOf(recording),
    question,
    sql: result.sql ?? sql ?? '',
    months: result.rows.map(row => row[1]),
  }
}

const eventsBody = z.object({ events: z.array(z.object({ minute: z.number(), kind: z.string(), data: z.record(z.string(), z.unknown()) })) })
const tickData = z.object({ metrics: z.object({ web: z.object({ error_rate: z.number() }) }) })
const rankedData = z.object({ hypotheses: z.array(z.object({ summary: z.string(), confidence: z.number() })) })
const proposalData = z.object({ rationale: z.string() })

/** Reduces an LB-06 recording. */
export function incidentStageOf(recording: Recording): IncidentStage {
  const events = recording.exchanges.flatMap((exchange) => {
    const read = eventsBody.safeParse(exchange.response.body)
    return read.success ? read.data.events : []
  })
  /** The first event of a kind. */
  const first = (kind: string) => events.find(event => event.kind === kind)!
  const leading = rankedData.parse(first('hypotheses.ranked').data).hypotheses[0]!
  return {
    recordedAt: dayOf(recording),
    errorRates: events.filter(event => event.kind === 'tick').map(event => tickData.parse(event.data).metrics.web.error_rate),
    fault: first('fault.injected').minute,
    alert: first('alert.fired').minute,
    diagnosed: first('hypotheses.ranked').minute,
    approved: first('proposal.approved').minute,
    recovered: first('slo.recovered').minute,
    cause: leading.summary,
    confidence: leading.confidence,
    action: proposalData.parse(first('proposal.made').data).rationale,
    modelCalls: recording.stats?.modelCalls ?? 0,
  }
}

const reportBody = z.object({
  report: z.object({
    variants: z.array(z.object({ variant: z.string(), alias: z.string(), cases: z.array(z.object({ grades: z.array(z.object({ passed: z.boolean() })) })) })),
  }),
})

/** Reduces an LB-10 recording: a case passes when every one of its rules does. */
export function evalStageOf(recording: Recording, removedLine: string): EvalStage {
  const { variants } = bodyOf(recording, reportBody).report
  const alias = variants[0]!.alias
  /** Which cases a version of the prompt passed, on the first model. */
  const passes = (variant: string) => variants.find(item => item.variant === variant && item.alias === alias)!.cases
    .map(item => item.grades.length > 0 && item.grades.every(grade => grade.passed))
  return { recordedAt: dayOf(recording), removedLine, before: passes('production'), after: passes('edited') }
}

/** The torn-bag ticket (recordings/lb-01/torn-bag.json). */
export const SUPPORT_STAGE: SupportStage = {
  recordedAt: '2026-10-07',
  seconds: 10.9,
  customer: 'Sam Carter',
  ticket: 'Hi, my order BB-1040 came a few days ago and one of the two bags of Basalt Blend was ripped open. There were beans all over the box. What can you do?',
  reply: [
    { text: 'Hello Sam Carter,', cites: undefined },
    { text: 'Thank you for contacting us about the torn bag in your recent order.', cites: undefined },
    { text: 'We see that order BB-1040 was delivered on 2026-10-04.', cites: 'order:BB-1040' },
    { text: 'To process a free replacement for the damaged bag, please send us a photo of the torn bag and the outer box within 14 days of delivery.', cites: 'passage:damaged.torn-bags' },
    { text: 'Once we receive the photo, we will arrange to send you a replacement at no cost and you do not need to return the damaged bag.', cites: 'passage:damaged.torn-bags' },
    { text: 'We look forward to resolving this quickly for you.', cites: undefined },
    { text: 'Best regards, Basalt & Bean support', cites: undefined },
  ],
  source: {
    title: 'Damaged, stale or wrong items §1: Torn or crushed bags',
    text: 'If a bag arrives torn, punctured or crushed, send us a photo of the bag and the outer box within 14 days of delivery. We send a replacement free of charge, and you don\'t need to return the damaged bag.',
  },
}

/** Last year's revenue by month (recordings/lb-05/monthly-revenue-last-year.json). */
export const ANALYST_STAGE: AnalystStage = {
  recordedAt: '2026-10-07',
  seconds: 5.8,
  question: 'Show revenue by month for last year.',
  sql: 'SELECT\n  DATE_TRUNC(\'MONTH\', orders.ordered_at) AS month,\n  SUM(order_lines.line_total_czk) AS revenue\nFROM orders AS orders\nJOIN order_lines AS order_lines\n  ON order_lines.order_id = orders.order_id\nWHERE\n  orders.ordered_at BETWEEN CAST(\'2025-01-01\' AS DATE) AND CAST(\'2025-12-31\' AS DATE)\n  AND NOT orders.status IN (\'cancelled\', \'lost\')\nGROUP BY\n  DATE_TRUNC(\'MONTH\', orders.ordered_at)\nORDER BY\n  month\nLIMIT 1000',
  months: [83881929, 76790429, 87264371, 88978198, 94102658, 93979818, 99482301, 103069113, 103452135, 110570491, 122627181, 136482391],
}

/** The slow payment provider (recordings/lb-06/slow-payment.json). */
export const INCIDENT_STAGE: IncidentStage = {
  recordedAt: '2026-10-07',
  errorRates: [0.002, 0.0021, 0.0023, 0.0019, 0.0014, 0.0019, 0.0019, 0.0023, 0.0021, 0.0017, 0.0021, 0.0019, 0.0023, 0.0023, 0.002, 0.0017, 0.0024, 0.0021, 0.0024, 0.0025, 0.0019, 0.0019, 0.002, 0.0022, 0.0022, 0.0017, 0.0025, 0.0019, 0.0016, 0.0018, 0.0388, 0.0686, 0.0663, 0.06, 0.0682, 0.0491, 0.0694, 0.0655, 0.06, 0.0785, 0.0693, 0.056, 0.0697, 0.0454, 0.0636, 0.0552, 0.0732, 0.0594, 0.0767, 0.0514, 0.0504, 0.0586, 0.0699, 0.0603, 0.0548, 0.0786, 0.0681, 0.0554, 0.0576, 0.0426, 0.0655, 0.0015, 0.0014, 0.0017, 0.0025, 0.0018, 0.0015],
  fault: 30,
  alert: 32,
  diagnosed: 34,
  approved: 60,
  recovered: 66,
  cause: 'External payment provider acme‑pay timed out, causing payment error_rate and latency spikes that cascade to cart and web.',
  confidence: 0.85,
  action: 'Enabling the fallback flag routes payments away from the timed‑out acme‑pay provider, removing the slow external dependency.',
  modelCalls: 7,
}

/** The ticket classifier without the line that asks for JSON (recordings/lb-10/classifier-without-json.json). */
export const EVAL_STAGE: EvalStage = {
  recordedAt: '2026-10-07',
  removedLine: 'Reply with one JSON object and nothing else, with exactly these fields:',
  before: [true, true, true, true, true, true, true, true, true, true],
  after: [false, false, false, true, false, false, false, false, false, false],
}
