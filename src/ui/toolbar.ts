import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Toolbar } from "effect/ui/kit"

/** What a `Toolbar`'s `view` closure receives. */
export type ToolbarParts = Component.Headless.Parts<typeof Toolbar>

/** The bar: `ToolbarRoot(h, toolbar).attr("aria-label", "Formatting").children(...)`. */
export const ToolbarRoot = <Msg>(h: Html.H<Msg>, toolbar: ToolbarParts, options: ClassOption = {}) =>
  toolbar.root(
    styled(
      h.div,
      "toolbar",
      "relative flex gap-2 rounded-xl border bg-card not-dark:bg-clip-padding p-1 text-card-foreground",
      options.class
    )
  )

interface ItemOptions extends ClassOption {
  /** The `value` of its entry in the toolbar's `items` prop, or of a group's in `groups`. */
  readonly value: string
}

/**
 * One button of the toolbar, without a look of its own:
 * `Button(h, { element: ToolbarButton(h, toolbar, { value: "save" }) }).children("Save")`.
 *
 * To put another part in the toolbar, pass it as `element`:
 * `ToolbarButton(h, toolbar, { value: "bold", element: ToggleGroupItem(h, toggleGroup, { value: "bold" }) })`.
 * A menu or a select opened by the button takes `disabled: toolbar.isDisabled("font")` in its own `props`.
 */
export const ToolbarButton = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  toolbar: ToolbarParts,
  options: ItemOptions & ElementOption<E>
): ReturnType<E["attr"]> =>
  toolbar.button({
    element: styled(elementOr(options.element, h.button), "toolbar-button", options.class),
    value: options.value
  })

/** A link in the toolbar: `ToolbarLink(h, toolbar, { value: "docs" }).attr("href", "/docs").children("Docs")`. */
export const ToolbarLink = <Msg>(h: Html.H<Msg>, toolbar: ToolbarParts, options: ItemOptions) =>
  toolbar.link({ element: styled(h.a, "toolbar-link", options.class), value: options.value })

/** A text input in the toolbar: `ToolbarInput(h, toolbar, { value: "search" }).attr("aria-label", "Search")`. */
export const ToolbarInput = <Msg>(h: Html.H<Msg>, toolbar: ToolbarParts, options: ItemOptions) =>
  toolbar.input({ element: styled(h.input, "toolbar-input", options.class), value: options.value })

/** A row of items that can be disabled together: `ToolbarGroup(h, toolbar, { value: "format" }).children(...)`. */
export const ToolbarGroup = <Msg>(h: Html.H<Msg>, toolbar: ToolbarParts, options: ItemOptions) =>
  toolbar.group({
    element: styled(h.div, "toolbar-group", "flex items-center gap-1", options.class),
    value: options.value
  })

/** A line between items, across the toolbar's direction. */
export const ToolbarSeparator = <Msg>(h: Html.H<Msg>, toolbar: ToolbarParts, options: ClassOption = {}) =>
  toolbar.separator(
    styled(
      h.div,
      "toolbar-separator",
      "shrink-0 bg-border data-[orientation=horizontal]:my-0.5 data-[orientation=vertical]:my-1.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch",
      options.class
    )
  )
