// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  INITIAL_STATE,
  isMastered,
  schedule,
  type CardState,
  type Rating,
  type ScheduleResult,
} from './sm2'

const NOW = new Date('2026-11-23T10:00:00Z')

describe('schedule', () => {
  const run = (ratings: Rating[]): ScheduleResult[] => {
    const results: ScheduleResult[] = []
    let state: CardState = INITIAL_STATE
    for (const rating of ratings) {
      const result = schedule(state, rating, NOW)
      results.push(result)
      state = result
    }
    return results
  }

  it.each([
    ['easy', 0.1],
    ['good', 0],
    ['hard', -0.14],
    ['again', -0.54],
  ] as const)('changes ease factor after %s', (rating, delta) => {
    const result = schedule(INITIAL_STATE, rating, NOW)
    expect(result.easeFactor).toBeCloseTo(2.5 + delta)
  })

  it('grows the interval to 1, 6 and 15 days after three good ratings', () => {
    const intervals = run(['good', 'good', 'good']).map((r) => r.intervalDays)
    expect(intervals).toEqual([1, 6, 15])
  })

  it('starts the intervals over after again', () => {
    const results = run(['good', 'good', 'good', 'again', 'good'])
    expect(results.map((r) => r.intervalDays)).toEqual([1, 6, 15, 1, 1])
  })

  it('resets repetitions after again', () => {
    const results = run(['good', 'good', 'again'])
    expect(results[2].repetitions).toBe(0)
  })

  it('never lets the ease factor drop below 1.3', () => {
    const results = run(Array<Rating>(10).fill('again'))
    expect(results.at(-1)?.easeFactor).toBe(1.3)
  })

  it('sets the due date to now plus the interval', () => {
    const [, second] = run(['good', 'good'])
    expect(second.dueDate).toEqual(new Date('2026-11-29T10:00:00Z'))
  })
})

describe('isMastered', () => {
  const card = (intervalDays: number, easeFactor = 2.5): CardState => ({
    easeFactor,
    repetitions: 3,
    intervalDays,
  })

  it('is mastered when the next interval exceeds 60 days', () => {
    expect(isMastered(card(38), 'good', card(95))).toBe(true)
  })

  it('is mastered when the next interval is exactly 60 days', () => {
    expect(isMastered(card(24), 'good', card(60))).toBe(true)
  })

  it('is mastered when easy follows an interval of at least 21 days', () => {
    expect(isMastered(card(21, 1.5), 'easy', card(34, 1.6))).toBe(true)
  })

  it('is not mastered when easy follows an interval shorter than 21 days', () => {
    expect(isMastered(card(20, 1.5), 'easy', card(32, 1.6))).toBe(false)
  })

  it('is not mastered after good when the next interval stays within 60 days', () => {
    expect(isMastered(card(30, 1.5), 'good', card(45, 1.5))).toBe(false)
  })

  it('is never mastered after again', () => {
    expect(isMastered(card(50, 1.5), 'again', card(1, 1.3))).toBe(false)
  })
})
