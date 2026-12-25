import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { Separator } from "#ui/separator"
import { type ToggleSize, type ToggleVariant, toggleVariants } from "#ui/toggle"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { SeparatorElement, ToggleElement, ToggleGroup } from "effect/ui/kit"

/** What a kit `ToggleGroup`'s `view` closure receives. */
export type ToggleGroupParts = Component.Headless.Parts<typeof ToggleGroup>

/**
 * The look a group gives its items. Pass the same one to `ToggleGroupRoot`
 * and to each `ToggleGroupItem`: `const look: ToggleGroupContext = { variant: "outline" }`.
 */
export interface ToggleGroupContext {
  readonly variant?: ToggleVariant | undefined
  readonly size?: ToggleSize | undefined
}

export interface ToggleGroupRootOptions extends ToggleGroupContext {
  readonly class?: string | undefined
}

/**
 * The group's box. `variant: "outline"` joins the items into one bordered
 * control; the direction comes from the kit's `orientation` prop:
 * `ToggleGroupRoot(h, toggleGroup, { variant: "outline" }).children(items)`.
 *
 * It styles its direct children, so a wrapper around one item breaks the
 * joined corners. Call a kit component that an item belongs to around the
 * group, and return the group, or a wrapper of it, from that view:
 * `Tooltip(h, { ..., view: (tooltip) => h.div.children(ToggleGroup(h, ...), TooltipPopup(h, tooltip)) })`.
 */
export const ToggleGroupRoot = <Msg>(
  h: Html.H<Msg>,
  toggleGroup: ToggleGroupParts,
  options: ToggleGroupRootOptions = {}
) => {
  const variant = options.variant ?? "default"
  const orientation = toggleGroup.orientation
  return toggleGroup.root(
    styled(
      h.div,
      "toggle-group",
      "flex w-fit *:focus-visible:z-10 dark:*:[[data-slot=separator]:has(+[data-slot=toggle]:hover)]:before:bg-input/64 dark:*:[[data-slot=separator]:has(+[data-slot=toggle][data-pressed])]:before:bg-input dark:*:[[data-slot=toggle]:hover+[data-slot=separator]]:before:bg-input/64 dark:*:[[data-slot=toggle][data-pressed]+[data-slot=separator]]:before:bg-input",
      orientation === "horizontal"
        ? "*:pointer-coarse:after:min-w-auto"
        : "*:pointer-coarse:after:min-h-auto",
      variant === "default"
        ? "gap-0.5"
        : orientation === "horizontal"
        ? "*:not-first:rounded-s-none *:not-last:rounded-e-none *:not-first:border-s-0 *:not-last:border-e-0 *:not-first:not-data-[slot=separator]:before:-start-[0.5px] *:not-last:not-data-[slot=separator]:before:-end-[0.5px] *:not-first:before:rounded-s-none *:not-last:before:rounded-e-none"
        : "flex-col *:not-first:rounded-t-none *:not-last:rounded-b-none *:not-first:border-t-0 *:not-last:border-b-0 *:not-first:not-data-[slot=separator]:before:-top-[0.5px] *:not-last:not-data-[slot=separator]:before:-bottom-[0.5px] *:not-first:before:rounded-t-none *:not-last:before:rounded-b-none *:data-[slot=toggle]:not-last:before:hidden dark:*:last:before:hidden dark:*:first:before:block",
      options.class
    )
  )
}

export interface ToggleGroupItemOptions<Msg> extends ToggleGroupContext {
  /** The `value` of the item's entry in the group's `items` prop. */
  readonly value: string
  readonly class?: string | undefined
  /** The caller's `h.button`, to stack another part on the item, such as a tooltip trigger. */
  readonly element?: ToggleElement<Msg> | undefined
}

/**
 * One toggle of the group, drawn like `Toggle`. Pass the group's look and
 * the item's value, then chain its label or icon:
 * `ToggleGroupItem(h, toggleGroup, { value: "bold" }).attr("aria-label", "Bold").children(icon)`.
 *
 * Items with tooltips share one `Tooltip`, drawn around the whole group: give
 * each item a trigger with an `id`, and choose the text by `tooltip.triggerId`:
 *
 * ```ts
 * Tooltip(h, {
 *   props: { open: model.hint !== null, triggerId: model.hint ?? undefined, ...tooltipDefaults },
 *   onEmit,
 *   view: (tooltip) =>
 *     h.div.class("contents").children(
 *       ToggleGroup(h, {
 *         props,
 *         onEmit: ({ value }) => ToggledMarks({ value }),
 *         view: (toggleGroup) =>
 *           ToggleGroupRoot(h, toggleGroup, { variant: "outline" }).children(
 *             marks.map(({ icon, value }) =>
 *               ToggleGroupItem(h, toggleGroup, {
 *                 value,
 *                 variant: "outline",
 *                 element: TooltipTrigger(h, tooltip, { element: h.button.attr("id", value) })
 *               }).children(icon(h))
 *             )
 *           )
 *       }),
 *       TooltipPopup(h, tooltip).children(labels[tooltip.triggerId ?? ""])
 *     )
 * })
 * ```
 */
export const ToggleGroupItem = <Msg>(
  h: Html.H<Msg>,
  toggleGroup: ToggleGroupParts,
  options: ToggleGroupItemOptions<Msg>
) =>
  toggleGroup.item({
    element: styled(options.element ?? h.button, "toggle", toggleVariants(options)),
    value: options.value
  })

export interface ToggleGroupSeparatorOptions {
  readonly class?: string | undefined
  /** `orientation`: `"vertical"` unless set, for a horizontal group. A vertical group takes `"horizontal"`. */
  readonly props?: { readonly orientation?: "horizontal" | "vertical" | undefined } | undefined
}

/** A rule between two items of an outline group: `ToggleGroupSeparator(h)`. */
export const ToggleGroupSeparator = <Msg>(
  h: { readonly div: SeparatorElement<Msg> },
  options: ToggleGroupSeparatorOptions = {}
): SeparatorElement<Msg> =>
  Separator<Msg>(h, {
    class: cn(
      "pointer-events-none relative bg-input before:absolute before:inset-0 dark:before:bg-input/32",
      options.class
    ),
    props: { orientation: options.props?.orientation ?? "vertical" }
  })
