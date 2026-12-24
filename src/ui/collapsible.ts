import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Collapsible } from "effect/ui/kit"
import { cn } from "#lib/cn"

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
  collapsible.root(h.div.attr("class", options.class).attr("data-slot", "collapsible"))

/**
 * The button that opens and closes the panel. It has no look of its own: give
 * it one with `class`, or pass it to `Button` as `element`:
 * `Button(h, { element: CollapsibleTrigger(h, collapsible), variant: "ghost" }).children("Details")`.
 */
export const CollapsibleTrigger = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.trigger(h.button.attr("class", options.class).attr("data-slot", "collapsible-trigger"))

/**
 * The panel, whose height animates open and shut. Keep padding on its
 * children, so it can shrink to nothing. `undefined` once it has closed, so
 * chain with `?.`: `CollapsiblePanel(h, collapsible)?.children("Text")`.
 */
export const CollapsiblePanel = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.panel(
    h.div
      .class(cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0",
        options.class
      ))
      .attr("data-slot", "collapsible-panel")
  )

export { CollapsiblePanel as CollapsibleContent }
