import { Effect, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

type ControlButton<Msg, R> = Html.Element<Msg, R, Html.EventsOf<"button">, HTMLButtonElement, "button">

/**
 * Lifts a `<button>` with nothing on its baseline to where an empty inline box
 * would sit on a line of text. The button stands on the bottom of its content
 * box and the inline box on its outer edge, so the lift is the bottom border
 * and padding. An alignment from a class wins: without the lift, the computed
 * style shows it. Measured again after a change of attributes or of size.
 */
const LiftToInlineBaseline = Mount.make(
  "LiftToInlineBaseline",
  { args: { attrs: Schema.Record(Schema.String, Schema.String) } },
  (button: HTMLElement, _args, changes) =>
    Effect.gen(function*() {
      const lift = () => {
        button.style.verticalAlign = ""
        const { borderBottomWidth, paddingBottom, verticalAlign } = getComputedStyle(button)
        if (verticalAlign !== "baseline") return
        button.style.verticalAlign = `${parseFloat(borderBottomWidth) + parseFloat(paddingBottom)}px`
      }
      const observer = new ResizeObserver(lift)
      yield* Effect.acquireRelease(
        Effect.sync(() => observer.observe(button)),
        () => Effect.sync(() => observer.disconnect())
      )
      // Starts with the first args, before the button is painted.
      yield* Stream.runForEach(changes, () => Effect.sync(lift))
      return Component.noop
    }).pipe(Effect.scoped)
)

/**
 * Whether a class of the element sets a property. One behind a `data-*`
 * variant counts while the element has the attribute. One behind any other
 * variant always counts, since no class wins over an inline style.
 */
const hasUtility = (attrs: Readonly<Record<string, string>>, utility: RegExp): boolean =>
  (attrs["class"] ?? "").split(/\s+/).some((token) =>
    utility.test(token) &&
    Array.from(token.matchAll(/(?<=^|:)data-([\w-]+)(?=:)/g)).every(([, name]) => attrs[`data-${name}`] !== undefined)
  )

const cursorUtility = /(^|:)!?(cursor-|\[cursor:)/
const alignUtility = /(^|:)!?(align-|\[vertical-align:)/

/**
 * Drops the `aria-invalid` an invalid field gives a control that is itself
 * disabled, which then looks and reads as plain. One of the caller's own, on
 * a control outside such a field, stays. Apply it to the finished element.
 */
export const enabledFieldInvalid = <Msg, R>(node: ControlButton<Msg, R>): ControlButton<Msg, R> => {
  const { "data-disabled": disabled, "data-invalid": inInvalidField } = node.elementAttrs
  return disabled !== undefined && inInvalidField !== undefined ? node.attr("aria-invalid", undefined) : node
}

/**
 * Makes a `<button>` drawn as a small control (a checkbox, a radio, a switch)
 * behave as an inline box does. It takes the cursor of what is around it, such
 * as a label with `cursor-pointer`, where the browser gives buttons a cursor
 * of their own. With `baseline`, it sits on a line of text where an empty
 * inline box would, whatever its border and padding.
 *
 * Apply it to the finished element, in a `forward`. The caller's own
 * `cursor-*` or `align-*` class wins, and so does an inline style. While a
 * variant in front of a cursor class, such as `sm:`, doesn't match, the button
 * has the browser's cursor: add a class for the rest,
 * `cursor-[inherit] sm:cursor-crosshair`.
 */
export const inlineBox = <Msg, R>(
  node: ControlButton<Msg, R>,
  options: { readonly baseline: boolean }
): ControlButton<Msg, R> => {
  const attrs = node.elementAttrs
  const own = attrs["style"] ?? ""
  const lifted = options.baseline && !/(^|;)\s*vertical-align\s*:/.test(own)
  const style = [
    !hasUtility(attrs, cursorUtility) && "cursor:inherit",
    // The lift of the 1px border these controls have, for HTML that isn't mounted yet.
    lifted && !hasUtility(attrs, alignUtility) && "vertical-align:1px",
    own
  ].filter(Boolean).join(";")
  const styled = node.attr("style", style === "" ? undefined : style)
  return lifted ? styled.onMount(LiftToInlineBaseline({ attrs })) : styled
}
