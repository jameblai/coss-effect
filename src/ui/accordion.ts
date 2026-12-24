import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Accordion, AccordionItem } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { ChevronDownIcon } from "#lib/icons"

/** What a kit `Accordion`'s `view` closure receives. */
export type AccordionParts = Component.Headless.Parts<typeof Accordion>

/** What a kit `AccordionItem`'s `view` closure receives. */
export type AccordionItemParts = Component.Headless.Parts<typeof AccordionItem>

interface ClassOption {
  readonly class?: string | undefined
}

/** `data-hidden` for every part of an item whose panel has closed and left the page. */
const hiddenFlag = (item: AccordionItemParts): string | undefined => item.open || item.mounted ? undefined : ""

/**
 * The `<div>` around the items of a kit `Accordion`. Draw it in the accordion's
 * `view` and give it one kit `AccordionItem` per item:
 * `AccordionRoot(h, accordion, { class: "w-full" }).children(items)`.
 * Its last child draws no line, so return the item itself from an
 * `AccordionItem`'s `view`, not a `<div>` around it:
 * `view: (item) => AccordionItemRoot(h, item).children(...)`.
 */
export const AccordionRoot = <Msg>(h: Html.H<Msg>, accordion: AccordionParts, options: ClassOption = {}) =>
  accordion.root(h.div.attr("class", options.class).attr("data-slot", "accordion"))

/**
 * The `<div>` around one item's trigger and panel, with the line under it.
 * Draw it in a kit `AccordionItem`'s `view`:
 * `AccordionItemRoot(h, item).children(AccordionTrigger(h, item).children("Title"), AccordionPanel(h, item)?.children("Text"))`.
 */
export const AccordionItemRoot = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) =>
  item.root(
    h.div
      .class(cn("border-b last:border-b-0", options.class))
      .attr("data-slot", "accordion-item")
      .attr("data-hidden", hiddenFlag(item))
  )

/**
 * The button that opens and closes the item, inside its heading, with a
 * chevron after the label that turns over while the item is open. Chain the
 * label: `AccordionTrigger(h, item).children("Title")`. To open a popup from
 * inside an item, call the popup's component around the item's element and
 * return that from its `view`:
 * `Tooltip(h, { props, onEmit, view: (tooltip) => AccordionItemRoot(h, item).children(...) })`.
 */
export const AccordionTrigger = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) =>
  item
    .trigger(
      h.button
        .class(cn(
          "flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md py-4 text-left font-medium text-sm outline-none transition-all focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-64 data-panel-open:*:data-[slot=accordion-indicator]:rotate-180",
          options.class
        ))
        .attr("data-slot", "accordion-trigger")
        .attr("data-hidden", hiddenFlag(item))
    )
    .forward((trigger) =>
      item.header(h.h3.class("flex").attr("data-hidden", hiddenFlag(item))).children(
        trigger.children(
          ChevronDownIcon(h, {
            class:
              "pointer-events-none size-4 shrink-0 translate-y-0.5 opacity-80 transition-transform duration-200 ease-in-out"
          }).attr("data-slot", "accordion-indicator")
        )
      )
    )

/** The panel's measured size, written into `--accordion-panel-*` itself, where the kit points them at variables of its own. */
const accordionPanelStyle = (style: string): string => {
  const sizes = new Map<string, string>()
  const others = style.split(";").filter((declaration) => {
    const [, name, size] = /^\s*(--collapsible-panel-(?:height|width))\s*:\s*(.*)$/.exec(declaration) ?? []
    if (name === undefined || size === undefined) return true
    sizes.set(name, size)
    return false
  })
  return others.join(";").replace(
    /var\((--collapsible-panel-(?:height|width))\)/g,
    (reference, name: string) => sizes.get(name) ?? reference
  )
}

/**
 * The item's content, inside the panel whose height animates open and shut.
 * `class` goes on the padded box around the content, not on the panel.
 * `undefined` once the item has closed, so chain with `?.`:
 * `AccordionPanel(h, item)?.children("Text")`.
 */
export const AccordionPanel = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) => {
  const panel = item.panel(
    h.div
      .class(
        "h-(--accordion-panel-height) overflow-hidden text-muted-foreground text-sm transition-[height] duration-200 ease-in-out data-ending-style:h-0 data-starting-style:h-0"
      )
      .attr("data-slot", "accordion-panel")
      .attr("data-hidden", hiddenFlag(item))
      .forward((node) => {
        const style = node.elementAttrs["style"]
        return style === undefined ? node : node.attr("style", accordionPanelStyle(style))
      })
  )
  if (panel === undefined) return undefined
  return h.div.class(cn("pt-0 pb-4", options.class)).forward((content) => panel.children(content))
}

/** Another name of `AccordionPanel`. */
export { AccordionPanel as AccordionContent }
