import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Toolbar } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"

/** What a kit `Toolbar`'s `view` closure receives. */
export type ToolbarParts = Component.Headless.Parts<typeof Toolbar>

interface ClassOption {
  readonly class?: string | undefined
}

type DivElement<Msg> = Html.Element<Msg, never, Html.EventsOf<"div">, HTMLDivElement, "div">
type AnchorElement<Msg> = Html.Element<Msg, never, Html.EventsOf<"a">, HTMLAnchorElement, "a">
type InputElement<Msg> = Html.VoidElement<Msg, never, Html.EventsOf<"input">, HTMLInputElement, "input">

/** The bar: `ToolbarRoot(h, toolbar).attr("aria-label", "Formatting").children(...)`. */
export const ToolbarRoot = <Msg>(h: Html.H<Msg>, toolbar: Pick<ToolbarParts, "root">, options: ClassOption = {}) =>
  toolbar.root(
    styled<DivElement<Msg>>(
      h.div,
      "toolbar",
      "relative flex gap-2 rounded-xl border bg-card not-dark:bg-clip-padding p-1 text-card-foreground",
      options.class
    )
  )

/** A `<button>` builder: the caller's `h.button`, or a kit part drawn on one. */
export type ToolbarButtonElement<Msg, R = never> = Html.Element<Msg, R, Html.EventsOf<"button">, HTMLButtonElement, "button">

/**
 * One button of the toolbar, for the `value` of its entry in the `items`
 * prop. It has no look of its own: pass it to `Button` as `element`, or pass
 * a toggle group's item as its `element`:
 * `Button(h, { element: ToolbarButton(h, toolbar, { value: "save" }) }).children("Save")`,
 * `ToolbarButton(h, toolbar, { value: "left", element: ToggleGroupItem(h, toggleGroup, { value: "left" }) })`.
 */
export const ToolbarButton = <Msg, R = never>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "button">,
  options: ClassOption & {
    readonly value: string
    /** The builder to draw the button on, such as another kit part. `h.button` when left out. */
    readonly element?: ToolbarButtonElement<Msg, R> | undefined
  }
): ToolbarButtonElement<Msg, R> =>
  toolbar.button({
    element: styled<ToolbarButtonElement<Msg, R>>(options.element ?? h.button, "toolbar-button", cn(options.class))
      // Written last, over the toolbar's state: an enabled button says so, as a disabled one does.
      .forward((node) => {
        const own = node.elementAttrs["aria-disabled"]
        return node.attr(
          "aria-disabled",
          own === "true" || own === "false" ? own : node.elementAttrs["data-disabled"] === undefined ? "false" : undefined
        )
      }),
    value: options.value
  })

/**
 * A link among the toolbar's items, for the `value` of its entry in the
 * `items` prop: `ToolbarLink(h, toolbar, { value: "docs" }).attr("href", "/docs").children("Docs")`.
 */
export const ToolbarLink = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "link">,
  options: ClassOption & {
    readonly value: string
    /** The caller's `h.a`, to draw the link on another builder. `h.a` when left out. */
    readonly element?: AnchorElement<Msg> | undefined
  }
) =>
  toolbar.link({
    element: styled<AnchorElement<Msg>>(options.element ?? h.a, "toolbar-link", cn(options.class)),
    value: options.value
  })

/**
 * A text input among the toolbar's items, for the `value` of its entry in the
 * `items` prop: `ToolbarInput(h, toolbar, { value: "search" }).attr("aria-label", "Search").value(model.query)`.
 */
export const ToolbarInput = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "input">,
  options: ClassOption & { readonly value: string }
) => toolbar.input({ element: styled<InputElement<Msg>>(h.input, "toolbar-input", cn(options.class)), value: options.value })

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
    element: styled<DivElement<Msg>>(h.div, "toolbar-group", "flex items-center gap-1", options.class),
    value: options.value
  })

/** A line between items, across the toolbar's direction: `ToolbarSeparator(h, toolbar)`. */
export const ToolbarSeparator = <Msg>(
  h: Html.H<Msg>,
  toolbar: Pick<ToolbarParts, "separator">,
  options: ClassOption = {}
) =>
  toolbar.separator(
    styled<DivElement<Msg>>(
      h.div,
      "toolbar-separator",
      "shrink-0 bg-border data-[orientation=horizontal]:my-0.5 data-[orientation=vertical]:my-1.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch",
      options.class
    )
  )
