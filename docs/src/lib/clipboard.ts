import { Effect, Schema } from "effect"
import { Command } from "effect/ui"

/** Copies text. It ends with whether the browser allowed it. */
export const CopyText = Command.make(
  "CopyText",
  { args: { text: Schema.String } },
  ({ text }) =>
    Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
      Effect.as(true),
      Effect.orElseSucceed(() => false)
    )
)

/** How long a copy button shows that it copied. */
export const WaitAfterCopy = Command.make("WaitAfterCopy", {}, () => Effect.sleep("2 seconds"))
