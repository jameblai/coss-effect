import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import type { Html } from "effect/ui/html"

/**
 * The label of a control, around it or pointing at its `id`:
 * `Label(h).attr("for", "email").children("Email")`. In a field, use a
 * `FieldLabel`.
 */
export const Label = <Msg, E extends Styleable = Html.H<Msg>["label"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.label),
    "label",
    "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground sm:text-sm/4",
    options.class
  )
