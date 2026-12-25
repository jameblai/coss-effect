import { styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ButtonElement, Toolbar } from "effect/ui/kit"

/** What a kit `Toolbar`'s `view` closure receives. */
export type ToolbarParts = Component.Headless.Parts<typeof Toolbar>

interface ClassOption {
  readonly class?: string | undefined
}

/** The bar: `ToolbarRoot(h, toolbar).attr("aria-label", "Formatting").children(...)`. */
export const ToolbarRoot = <Msg>(h: Html.H<Msg>, toolbar: Pick<ToolbarParts, "root">, options: ClassOption = {}) =>
  toolbar.root(
    styled(
      h.div,
      "toolbar",
      "relative flex gap-2 rounded-xl border bg-card not-dark:bg-clip-padding p-1 text-card-foreground",
      options.class
    )
  )

/**
 * One button of the toolbar, for the `value` of its entry in the `items`
 * prop. It has no look of its own: pass it to `Button` as `element`, or pass
 * a toggle group's item as its `element`:
 * `Button(h, { element: ToolbarButton(h, toolbar, { value: "save" }) }).children("Save")`,
 * `ToolbarButton(h, toolbar, { value: "left", element: ToggleGroupItem(h, toggleGroup, { value: "left" }) })`.
 * A menu or a select whose trigger it is takes `disabled: toolbar.isDisabled("font")` in its own props.
 */
export const ToolbarButton = <Msg, R = never>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "button">,
  options: ClassOption & {
    readonly value: string
    /** Another kit part to draw the button on, such as a tooltip's trigger. `h.button` when left out. */
    readonly element?: ButtonElement<Msg, R> | undefined
  }
): ButtonElement<Msg, R> =>
  toolbar.button({
    element: styled<ButtonElement<Msg, R>>(options.element ?? h.button, "toolbar-button", options.class),
    value: options.value
  })

/**
 * A link among the toolbar's items, for the `value` of its entry in the
 * `items` prop: `ToolbarLink(h, toolbar, { value: "docs" }).attr("href", "/docs").children("Docs")`.
 */
export const ToolbarLink = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "link">,
  options: ClassOption & { readonly value: string }
) => toolbar.link({ element: styled(h.a, "toolbar-link", options.class), value: options.value })

/**
 * A text input among the toolbar's items, for the `value` of its entry in the
 * `items` prop: `ToolbarInput(h, toolbar, { value: "search" }).attr("aria-label", "Search").value(model.query)`.
 */
export const ToolbarInput = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "input">,
  options: ClassOption & { readonly value: string }
) => toolbar.input({ element: styled(h.input, "toolbar-input", options.class), value: options.value })

/**
 * A row of items, for the `value` of its entry in the `groups` prop, which can
 * disable them together: `ToolbarGroup(h, toolbar, { value: "format" }).children(...)`.
 */
export const ToolbarGroup = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "group">,
  options: ClassOption & { readonly value: string }
) =>
  toolbar.group({
    element: styled(h.div, "toolbar-group", "flex items-center gap-1", options.class),
    value: options.value
  })

/** A line between items, across the toolbar's direction: `ToolbarSeparator(h, toolbar)`. */
export const ToolbarSeparator = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "separator">,
  options: ClassOption = {}
) =>
  toolbar.separator(
    styled(
      h.div,
      "toolbar-separator",
      "shrink-0 bg-border data-[orientation=horizontal]:my-0.5 data-[orientation=vertical]:my-1.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch",
      options.class
    )
  )
