import { type Styleable, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

export interface LabelOptions<E> {
  readonly class?: string | undefined
  /** The caller's element, to draw the label as another tag: `h.span`. A `<label>` when left out. */
  readonly element?: E | undefined
}

/**
 * A form label. Point it at its control and chain the text:
 * `Label(h).attr("for", "email").children("Email")`.
 */
export const Label = <Msg, E extends Styleable = ReturnType<Html.H<Msg>["label"]["attr"]>>(
  h: Html.H<Msg>,
  options: LabelOptions<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    (options.element ?? h.label) as E,
    "label",
    "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground sm:text-sm/4",
    options.class
  )
