import { cn } from "#lib/cn"
import { type ClassOption, styled } from "#lib/element"
import { ChevronDownIcon } from "#lib/icons"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Accordion, AccordionItem } from "effect/ui/kit"

/** What an `Accordion`'s `view` closure receives. */
export type AccordionParts = Component.Headless.Parts<typeof Accordion>

/** What an `AccordionItem`'s `view` closure receives. */
export type AccordionItemParts = Component.Headless.Parts<typeof AccordionItem>

/** The `<div>` around the items, one `AccordionItem` each: `AccordionRoot(h, accordion).children(items)`. */
export const AccordionRoot = <Msg>(h: Html.H<Msg>, accordion: AccordionParts, options: ClassOption = {}) =>
  accordion.root(styled(h.div, "accordion", options.class))

/**
 * The `<div>` around one item's trigger and panel, with a line under it.
 *
 * The last child of the root draws no line, so return this from the
 * `AccordionItem`'s `view` with no element around it. For a tooltip or a menu
 * in an item, call the kit component around `AccordionItemRoot`.
 */
export const AccordionItemRoot = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) =>
  item.root(styled(h.div, "accordion-item", "border-b last:border-b-0", options.class))

/**
 * The button that opens and closes the item, in an `<h3>`, with a chevron
 * after its label: `AccordionTrigger(h, item).children("Shipping")`.
 */
export const AccordionTrigger = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) =>
  item
    .trigger(
      styled(
        h.button,
        "accordion-trigger",
        "flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md py-4 text-left font-medium text-sm outline-none transition-all focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-64 data-panel-open:*:data-[slot=accordion-indicator]:rotate-180",
        options.class
      )
    )
    .forward((trigger) =>
      item.header(h.h3.class("flex")).children(
        trigger.children(
          styled(
            ChevronDownIcon(h),
            "accordion-indicator",
            "pointer-events-none size-4 shrink-0 translate-y-0.5 opacity-80 transition-transform duration-200 ease-in-out"
          )
        )
      )
    )

/**
 * The item's content, in a panel whose height animates. `undefined` once the
 * item has closed, so chain with `?.`: `AccordionPanel(h, item)?.children("Text")`.
 *
 * A `class` goes on the padded box around the content, not on the panel.
 */
export const AccordionPanel = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) => {
  const panel = item.panel(
    styled(
      h.div,
      "accordion-panel",
      "h-(--accordion-panel-height) overflow-hidden text-muted-foreground text-sm transition-[height] duration-200 ease-in-out data-ending-style:h-0 data-starting-style:h-0"
    )
  )
  if (panel === undefined) return undefined
  return h.div.class(cn("pt-0 pb-4", options.class)).forward((content) => panel.children(content))
}

export { AccordionPanel as AccordionContent }
