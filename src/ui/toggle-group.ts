import { cn } from "#lib/cn"
import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { Separator, type SeparatorOptions } from "#ui/separator"
import { type ToggleSize, type ToggleVariant, toggleVariants } from "#ui/toggle"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ToggleGroup } from "effect/ui/kit"

/** What a `ToggleGroup`'s `view` closure receives. */
export type ToggleGroupParts = Component.Headless.Parts<typeof ToggleGroup>

/** The look of a group's items. Each item takes it, and the group the same `variant`. */
export interface ToggleGroupContext {
  readonly variant?: ToggleVariant | undefined
  readonly size?: ToggleSize | undefined
}

const joined = {
  horizontal:
    "*:not-first:rounded-s-none *:not-last:rounded-e-none *:not-first:border-s-0 *:not-last:border-e-0 *:not-first:not-data-[slot=separator]:before:-start-[0.5px] *:not-last:not-data-[slot=separator]:before:-end-[0.5px] *:not-first:before:rounded-s-none *:not-last:before:rounded-e-none",
  vertical:
    "flex-col *:not-first:rounded-t-none *:not-last:rounded-b-none *:not-first:border-t-0 *:not-last:border-b-0 *:not-first:not-data-[slot=separator]:before:-top-[0.5px] *:not-last:not-data-[slot=separator]:before:-bottom-[0.5px] *:not-first:before:rounded-t-none *:not-last:before:rounded-b-none *:data-[slot=toggle]:not-last:before:hidden dark:*:last:before:hidden dark:*:first:before:block"
} as const

/**
 * The box around the items. `variant: "outline"` joins them into one bordered
 * control: `ToggleGroupRoot(h, toggleGroup, { variant: "outline" }).children(items)`.
 *
 * The group styles its own children only. For a tooltip on each item, wrap the
 * item and its popup in `h.div.class("contents")`, and give the item
 * `class: "focus-visible:z-10 pointer-coarse:after:min-w-auto"` (`min-h-auto` in
 * a vertical group). An outline group has to keep the items as its children:
 * call one `Tooltip` around the `ToggleGroup`, give each trigger an `id`, and
 * draw the popup beside the group.
 */
export const ToggleGroupRoot = <Msg>(
  h: Html.H<Msg>,
  toggleGroup: ToggleGroupParts,
  options: ClassOption & { readonly variant?: ToggleVariant | undefined } = {}
) =>
  toggleGroup.root(
    styled(
      h.div,
      "toggle-group",
      "flex w-fit *:focus-visible:z-10 dark:*:[[data-slot=separator]:has(+[data-slot=toggle]:hover)]:before:bg-input/64 dark:*:[[data-slot=separator]:has(+[data-slot=toggle][data-pressed])]:before:bg-input dark:*:[[data-slot=toggle]:hover+[data-slot=separator]]:before:bg-input/64 dark:*:[[data-slot=toggle][data-pressed]+[data-slot=separator]]:before:bg-input",
      toggleGroup.orientation === "horizontal"
        ? "*:data-slot:pointer-coarse:after:min-w-auto"
        : "*:data-slot:pointer-coarse:after:min-h-auto",
      options.variant === "outline" ? joined[toggleGroup.orientation] : "gap-0.5",
      options.class
    )
  )

/**
 * One toggle of the group, for the `value` of its entry in the `items` prop.
 * Pass it the group's `variant`:
 * `ToggleGroupItem(h, toggleGroup, { value: "bold", variant: "outline" }).attr("aria-label", "Bold").children(icon)`.
 */
export const ToggleGroupItem = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  toggleGroup: ToggleGroupParts,
  options: ToggleGroupContext & ClassOption & ElementOption<E> & { readonly value: string }
): ReturnType<E["attr"]> =>
  toggleGroup.item({
    element: styled(elementOr(options.element, h.button), "toggle", toggleVariants(options)),
    value: options.value
  })

/**
 * The line between two items of an outline group. In a vertical group,
 * `ToggleGroupSeparator(h, { props: { orientation: "horizontal" } })`.
 */
export const ToggleGroupSeparator = <Msg, R = never>(h: Html.H<Msg>, options: SeparatorOptions<Msg, R> = {}) =>
  Separator(h, {
    element: options.element,
    class: cn(
      "pointer-events-none relative bg-input before:absolute before:inset-0 dark:before:bg-input/32",
      options.class
    ),
    props: { orientation: options.props?.orientation ?? "vertical" }
  })
