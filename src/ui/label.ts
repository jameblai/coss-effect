import type { Html } from "effect/ui/html"
import { styled } from "#lib/element"

type Styleable = Parameters<typeof styled>[0]

export interface LabelOptions {
  readonly class?: string | undefined
}

const base = "inline-flex items-center gap-2 font-medium text-base/4.5 text-foreground sm:text-sm/4"

/**
 * A form label. Point it at its control and chain the text:
 * `Label(h).attr("for", "email").children("Email")`.
 * Pass `element` to draw it as another tag: `Label(h, { element: h.span })`.
 */
export function Label<Msg>(h: Html.H<Msg>, options?: LabelOptions): ReturnType<Html.H<Msg>["label"]["attr"]>
export function Label<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: LabelOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function Label<Msg>(
  h: Html.H<Msg>,
  options: LabelOptions & { readonly element?: Styleable | undefined } = {}
): unknown {
  return styled(options.element ?? h.label, "label", base, options.class)
}
