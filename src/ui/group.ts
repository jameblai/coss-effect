import type { Html } from "effect/ui/html"
import type { SeparatorElement } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { Separator, type SeparatorOptions } from "#ui/separator"

const base =
  "flex w-fit *:focus-visible:z-1 has-[>[data-slot=group]]:gap-2 *:has-focus-visible:z-1 dark:*:[[data-slot=separator]:has(~button:hover):not(:has(~[data-slot=separator]~[data-slot]:hover)),[data-slot=separator]:has(~[data-slot][data-pressed]):not(:has(~[data-slot=separator]~[data-slot][data-pressed]))]:before:bg-input/64 dark:*:[button:hover~[data-slot=separator]:not([data-slot]:hover~[data-slot=separator]~[data-slot=separator]),[data-slot][data-pressed]~[data-slot=separator]:not([data-slot][data-pressed]~[data-slot=separator]~[data-slot=separator])]:before:bg-input/64"

/**
 * The kit draws a popup among the controls, as a `[popover]`, so the last
 * control is the last child that isn't one. A select, a combobox, a number
 * field, and an open menu or popover keep their highlight there, as in the
 * design.
 */
const orientations = {
  horizontal:
    "*:pointer-coarse:after:min-w-auto *:data-slot:has-[~[data-slot]]:rounded-e-none *:data-slot:has-[~[data-slot]]:border-e-0 *:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:-end-[0.5px] *:data-slot:has-[~[data-slot]]:before:rounded-e-none *:[[data-slot]~[data-slot]:not([data-slot=separator])]:before:-start-[0.5px] *:[[data-slot]~[data-slot]]:rounded-s-none *:[[data-slot]~[data-slot]]:border-s-0 *:[[data-slot]~[data-slot]]:before:rounded-s-none",
  vertical:
    "flex-col *:pointer-coarse:after:min-h-auto *:data-slot:has-[~[data-slot]]:rounded-b-none *:data-slot:has-[~[data-slot]]:border-b-0 *:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:-bottom-[0.5px] *:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:hidden *:data-slot:has-[~[data-slot]]:before:rounded-b-none dark:*:[:nth-last-child(1_of_:not([popover])):not([data-slot=select-trigger],[data-slot=combobox-trigger],[data-slot=number-field],[data-popup-open]:is([data-slot=menu-trigger],[data-slot=popover-trigger]))]:before:hidden dark:*:first:before:block *:[[data-slot]~[data-slot]:not([data-slot=separator])]:before:-top-[0.5px] *:[[data-slot]~[data-slot]]:rounded-t-none *:[[data-slot]~[data-slot]]:border-t-0 *:[[data-slot]~[data-slot]]:before:rounded-t-none"
} as const

export type GroupOrientation = keyof typeof orientations

export interface GroupVariantOptions {
  readonly orientation?: GroupOrientation | undefined
  readonly class?: string | undefined
}

/**
 * The group's classes, for another element that should join its children the
 * same way. They are joined as written: pass the result through `cn` to let a
 * later class replace an earlier one, as `Group` does.
 */
export const groupVariants = (options: GroupVariantOptions = {}): string =>
  [base, orientations[options.orientation ?? "horizontal"], options.class]
    .filter((part) => part !== undefined && part !== "")
    .join(" ")

/**
 * Joins buttons, inputs and selects into one control: their inner corners and
 * borders merge. Put a `GroupSeparator` between two of them, and name the
 * group: `Group(h).attr("aria-label", "File actions").children(...)`.
 *
 * Its classes select on its direct children that have a `data-slot`, so every
 * control has to be a child of the group itself, not of a `<div>` around a
 * trigger and its popup. Call the kit component of a menu, popover, tooltip,
 * select or number field around the group and return the group from its view,
 * the trigger and the popup both in it:
 * `Menu(h, { props, view: (menu) => Group(h).children(..., MenuTrigger(h, menu), MenuPopup(h, menu)) })`.
 * The popup is drawn inside the group, so a variable set on the group, such as
 * `[--radius:9999px]`, reaches it: set it back in the popup's `class`.
 *
 * With a `name`, a select or a combobox wraps itself in a span and is no
 * direct child any more. Leave its `name` out and draw
 * `h.input.attrs({ type: "hidden", name, value })` outside the group. A number
 * field keeps its `name`.
 */
export const Group = <Msg>(h: Html.H<Msg>, options: GroupVariantOptions = {}) =>
  styled(h.div, "group", groupVariants({ orientation: options.orientation }), options.class)
    .attrs({ "data-orientation": options.orientation, role: "group" })

const groupTextClasses =
  "relative inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-input bg-muted not-dark:bg-clip-padding px-[calc(--spacing(3)-1px)] text-base text-muted-foreground shadow-xs/5 outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/6%)] sm:text-sm dark:bg-input/64 dark:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:-mx-0.5 [&_svg]:shrink-0"

export interface GroupTextOptions {
  readonly class?: string | undefined
}

/**
 * A text addon in a group, such as a unit or a prefix. Pass `element` to
 * draw it as another tag: `GroupText(h, { element: h.label.attr("for", "amount") }).children("USD")`.
 */
export function GroupText<Msg>(h: Html.H<Msg>, options?: GroupTextOptions): ReturnType<Html.H<Msg>["div"]["attr"]>
export function GroupText<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: GroupTextOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function GroupText<Msg>(
  h: Html.H<Msg>,
  options: GroupTextOptions & { readonly element?: Styleable | undefined } = {}
): unknown {
  return styled(options.element ?? h.div, "group-text", groupTextClasses, options.class)
}

const groupSeparatorClasses =
  "pointer-events-none relative z-2 bg-input before:absolute before:inset-0 has-[+[data-slot=input-control]:focus-within,+[data-slot=input-group]:focus-within,+[data-slot=select-trigger]:focus-visible+*,+[data-slot=number-field]:focus-within]:translate-x-px has-[+[data-slot=input-control]:focus-within,+[data-slot=input-group]:focus-within,+[data-slot=select-trigger]:focus-visible+*,+[data-slot=number-field]:focus-within]:bg-ring dark:before:bg-input/32 [[data-slot=input-control]:focus-within+&,[data-slot=input-group]:focus-within+&,[data-slot=select-trigger]:focus-visible+*+&,[data-slot=number-field]:focus-within+&,[data-slot=number-field]:focus-within+input+&]:bg-ring [[data-slot=input-control]:focus-within+&,[data-slot=input-group]:focus-within+&,[data-slot=select-trigger]:focus-visible+*+&,[data-slot=number-field]:focus-within+input+&]:-translate-x-px"

/**
 * A number field holds its form input inside, and a select's popup may be
 * written elsewhere, so the separator can stand right beside either.
 */
const besideControl =
  "has-[+[data-slot=select-trigger]:focus-visible]:translate-x-px has-[+[data-slot=select-trigger]:focus-visible]:bg-ring [[data-slot=select-trigger]:focus-visible+&]:bg-ring [[data-slot=number-field]:focus-within+&,[data-slot=select-trigger]:focus-visible+&]:-translate-x-px"

/**
 * The line between two controls of a group: `GroupSeparator(h)`. It is lit
 * while the control beside it has focus. In a vertical group, draw it with
 * `GroupSeparator(h, { props: { orientation: "horizontal" } })`.
 */
export const GroupSeparator = <Msg, R = never>(
  h: { readonly div: SeparatorElement<Msg> },
  options: SeparatorOptions<Msg, R> = {}
): SeparatorElement<Msg, R> =>
  Separator<Msg, R>(h, {
    element: options.element,
    class: cn(groupSeparatorClasses, besideControl, options.class),
    props: { orientation: options.props?.orientation ?? "vertical" }
  })

export { Group as ButtonGroup, GroupSeparator as ButtonGroupSeparator, GroupText as ButtonGroupText }
