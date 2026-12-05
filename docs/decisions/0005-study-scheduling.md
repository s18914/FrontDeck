# 5. Study scheduling

- Status: accepted
- Date: 2026-12-05

## Context

Signed-in users study questions with spaced repetition: a question they know comes back less and less often, and a question they forget comes back the next day. The app needs a scheduling algorithm, a rule for when a question stops coming back, and a way to store per-user progress. Users pick how many new questions to study and can filter them by level and category. Reviews of questions already in progress are a separate flow.

## Decision

- **SM-2 for scheduling.** Each question a user studies has an ease factor (starting at 2.5, never below 1.3), a count of successful reviews in a row and an interval in days. The four rating buttons map to SM-2 quality scores: `again` 1, `hard` 3, `good` 4, `easy` 5. The ease factor is updated after every rating, including `again`, so questions a user keeps forgetting come back more often after they are relearned. A rating below 3 resets the repetition count and sets the interval to 1 day. Otherwise the interval is 1 day after the first successful review, 6 days after the second, and the previous interval multiplied by the ease factor after that.
- **Mastery rule on top of SM-2.** A question is mastered, and stops coming back, when the next interval is 60 days or more, or when it is rated `easy` after a scheduled interval of at least 21 days. The second condition only matters for questions with a low ease factor, which otherwise take many more reviews to reach 60 days. `repeat.mastered_at` records when it happened and is `NULL` while the question is still in review.
- **Pure functions.** `schedule` and `isMastered` in `lib/algorithm/sm2.ts` take the current time as an argument and do not read the database or the clock, so they are unit-tested without mocks. Server Actions read the state, call them and write the result.
- **Progress rows are created on demand.** A `repeat` row is created when a user starts studying a question, not for every question at sign-up. Questions without a row are the ones available for new study. A row with `due_date` set to `NULL` is selected for study but not yet rated. The unique key on `(user_id, question_id)` prevents duplicates.
- **Each rating is also logged** in `repeat_log`. The `repeat` row holds the current state, and the log keeps the history needed for streaks and activity.
- **"Today" is computed in Postgres** in the `Europe/Warsaw` time zone. Servers run in UTC, so comparing dates in application code would shift the day boundary by one or two hours.

## Alternatives

- **FSRS (Free Spaced Repetition Scheduler):** schedules more accurately and is available in Anki since version 23.10, but it needs more state per card and tuned parameters. SM-2 is simple enough to implement and test in full.
- **Leaving the ease factor unchanged after `again`:** one reading of the original SM-2 description. A forgotten question would then grow its intervals as fast as one that was never forgotten.
- **Creating rows for all questions at sign-up:** simpler "new question" queries, but every question added later would need rows inserted for all existing users, and sign-up would write hundreds of rows.
- **A fixed daily limit of new questions:** simpler, but users want to decide how much to study on a given day and which topics to focus on.

## Consequences

- Mastered questions never come back on their own. Resetting a question would need a separate action.
- The mastery thresholds are constants in one module and covered by tests at their boundaries, so they are easy to tune.
- `NULL` in `due_date` now means "selected but not yet rated", which queries for the study set and for reviews rely on.
- Every rating updates the `repeat` row and inserts a `repeat_log` row. Both statements are sent together with `db.batch`, so they succeed or fail as one transaction.
