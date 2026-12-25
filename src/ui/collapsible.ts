import { type ClassOption, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Collapsible } from "effect/ui/kit"

/** What a `Collapsible`'s `view` closure receives. */
export type CollapsibleParts = Component.Headless.Parts<typeof Collapsible>

/**
 * The `<div>` around the trigger and the panel. In a container that styles its
 * children, such as a `Card`, leave it out and return the container from the
 * `Collapsible`'s `view`.
 */
export const CollapsibleRoot = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.root(styled(h.div, "collapsible", options.class))

/**
 * The button that opens and closes the panel, without a look of its own:
 * `Button(h, { element: CollapsibleTrigger(h, collapsible), variant: "ghost" }).children("Details")`.
 */
export const CollapsibleTrigger = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.trigger(styled(h.button, "collapsible-trigger", options.class))

/**
 * The panel, whose height animates. `undefined` once it has closed, so chain
 * with `?.`: `CollapsiblePanel(h, collapsible)?.children("Text")`. Put padding
 * on its children, so it can shrink to nothing.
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

export { CollapsiblePanel as CollapsibleContent }
