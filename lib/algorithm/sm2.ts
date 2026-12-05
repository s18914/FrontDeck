export type Rating = 'again' | 'hard' | 'good' | 'easy'

export type CardState = {
  easeFactor: number
  repetitions: number
  intervalDays: number
}

export type ScheduleResult = CardState & { dueDate: Date }

export const INITIAL_STATE: CardState = {
  easeFactor: 2.5,
  repetitions: 0,
  intervalDays: 0,
}

const MIN_EASE_FACTOR = 1.3
const MASTERED_INTERVAL_DAYS = 60
const MASTERED_EASY_MIN_INTERVAL_DAYS = 21

const QUALITY: Record<Rating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
}

export function schedule(
  state: CardState,
  rating: Rating,
  now: Date,
): ScheduleResult {
  const q = QUALITY[rating]

  let easeFactor = state.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))

  if (easeFactor < MIN_EASE_FACTOR) {
    easeFactor = MIN_EASE_FACTOR
  }
  const newDueDate = new Date(now)

  if (q < 3) {
    return {
      easeFactor: easeFactor,
      repetitions: 0,
      intervalDays: 1,
      dueDate: new Date(newDueDate.setDate(newDueDate.getDate() + 1)),
    }
  } else {
    const nextInterval =
      state.repetitions === 0
        ? 1
        : state.repetitions === 1
          ? 6
          : Math.round(state.intervalDays * easeFactor)
    return {
      easeFactor: easeFactor,
      repetitions: state.repetitions + 1,
      intervalDays: nextInterval,
      dueDate: new Date(
        newDueDate.setDate(newDueDate.getDate() + nextInterval),
      ),
    }
  }
}

export function isMastered(
  previous: CardState,
  rating: Rating,
  next: CardState,
): boolean {
  return (
    next.intervalDays >= MASTERED_INTERVAL_DAYS ||
    (rating === 'easy' &&
      previous.intervalDays >= MASTERED_EASY_MIN_INTERVAL_DAYS)
  )
}
