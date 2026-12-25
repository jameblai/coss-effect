import { styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Collapsible } from "effect/ui/kit"

/** What a kit `Collapsible`'s `view` closure receives. */
export type CollapsibleParts = Component.Headless.Parts<typeof Collapsible>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The `<div>` around the trigger and the panel of a kit `Collapsible`. Draw it
 * in the collapsible's `view`:
 * `CollapsibleRoot(h, collapsible).children(CollapsibleTrigger(h, collapsible).children("Details"), CollapsiblePanel(h, collapsible)?.children("Text"))`.
 */
export const CollapsibleRoot = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.root(styled(h.div, "collapsible", options.class))

/**
 * The button that opens and closes the panel. It has no look of its own: give
 * it one with `class`, or pass it to `Button` as `element`:
 * `Button(h, { element: CollapsibleTrigger(h, collapsible), variant: "ghost" }).children("Details")`.
 * For a trigger inside a container whose classes look at its direct children,
 * such as `Card`, return the container from the collapsible's `view`, without
 * a `<div>` around the parts:
 * `Collapsible(h, { props, onEmit, view: (collapsible) => Card(h).children(CardFooter(h).children(CollapsibleTrigger(h, collapsible).children("Details"))) })`.
 */
export const CollapsibleTrigger = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.trigger(styled(h.button, "collapsible-trigger", options.class))

/**
 * The panel, whose height animates open and shut. Keep padding on its
 * children, so it can shrink to nothing. `undefined` once it has closed, so
 * chain with `?.`: `CollapsiblePanel(h, collapsible)?.children("Text")`.
 */
export const CollapsiblePanel = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.panel(
    styled(
      h.div,
      "collapsible-panel",
      "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0",
      options.class
    )
  )

/** Another name of `CollapsiblePanel`. */
export { CollapsiblePanel as CollapsibleContent }
