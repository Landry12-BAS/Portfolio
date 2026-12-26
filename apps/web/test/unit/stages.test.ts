// Tests that what the four server projects show at a glance is what their recordings hold: each recording is
// reduced again and must equal the constant the page ships with. No network, no back end.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { recordingSchema } from '@lb/contracts'
import type { Recording } from '@lb/contracts'
import { describe, expect, it } from 'vitest'

import { ANALYST_STAGE, analystStageOf, EVAL_STAGE, evalStageOf, INCIDENT_STAGE, incidentStageOf, SUPPORT_STAGE, supportStageOf } from '#shared/data/stages'

/** Reads one of the committed recordings. */
function recording(path: string): Recording {
  return recordingSchema.parse(JSON.parse(readFileSync(join(import.meta.dirname, '../../recordings', `${path}.json`), 'utf8')))
}

describe('what the server projects show at a glance', () => {
  it('is the recorded ticket, its reply and the policy the reply cites', () => {
    expect(supportStageOf(recording('lb-01/torn-bag'))).toEqual(SUPPORT_STAGE)
  })

  it('is the recorded question, its query and twelve months of answers', () => {
    expect(analystStageOf(recording('lb-05/monthly-revenue-last-year'))).toEqual(ANALYST_STAGE)
    expect(ANALYST_STAGE.months).toHaveLength(12)
  })

  it('is the recorded incident, a reading a minute, with its moments in order', () => {
    expect(incidentStageOf(recording('lb-06/slow-payment'))).toEqual(INCIDENT_STAGE)
    const { fault, alert, diagnosed, approved, recovered, errorRates } = INCIDENT_STAGE
    const moments = [fault, alert, diagnosed, approved, recovered]
    expect(moments).toEqual(moments.toSorted((a, b) => a - b))
    expect(errorRates).toHaveLength(recovered + 1)
  })

  it('is the recorded evaluation, ten cases with the line and ten without it, and the line is the one the sample takes out', () => {
    const samples = readFileSync(join(import.meta.dirname, '../../../../data/seed/lb10/samples.yaml'), 'utf8')

    expect(evalStageOf(recording('lb-10/classifier-without-json'), EVAL_STAGE.removedLine)).toEqual(EVAL_STAGE)
    expect(samples).toContain(EVAL_STAGE.removedLine)
    expect(EVAL_STAGE.before).toHaveLength(10)
  })

  it('was made on the live back ends, every one of them', () => {
    for (const path of ['lb-01/torn-bag', 'lb-05/monthly-revenue-last-year', 'lb-06/slow-payment', 'lb-10/classifier-without-json']) {
      expect(recording(path).origin, path).toBe('live')
    }
  })
})
