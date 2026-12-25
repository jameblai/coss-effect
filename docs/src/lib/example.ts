import { Schema } from "effect"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"

/** What a particle file exports as `Particle`: a view function, or a component without required props. */
export type Particle = <Msg>(h: Html.H<Msg>, options: {}) => View.Content<Msg>

/**
 * A particle in a component of its own, so that the kit components of two
 * examples on one page are never children of the same view, where each would
 * need a `key`.
 */
export const makeExample = (particle: Particle) =>
  Html.component({
    name: "Example",
    model: Schema.Struct({}),
    message: Schema.Never
  }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) => particle(h, {})
  })

export type Example = ReturnType<typeof makeExample>
