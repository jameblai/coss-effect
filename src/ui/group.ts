import { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { SeparatorElement } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { styled } from "#lib/element"
import { Separator, type SeparatorOptions } from "#ui/separator"

const base =
  "flex w-fit *:focus-visible:z-1 has-[>[data-slot=group]]:gap-2 *:has-focus-visible:z-1 dark:*:[[data-slot=separator]:has(~button:hover):not(:has(~[data-slot=separator]~[data-slot]:hover)),[data-slot=separator]:has(~[data-slot][data-pressed]):not(:has(~[data-slot=separator]~[data-slot][data-pressed]))]:before:bg-input/64 dark:*:[button:hover~[data-slot=separator]:not([data-slot]:hover~[data-slot=separator]~[data-slot=separator]),[data-slot][data-pressed]~[data-slot=separator]:not([data-slot][data-pressed]~[data-slot=separator]~[data-slot=separator])]:before:bg-input/64"

const orientations = {
  horizontal:
    "*:pointer-coarse:after:min-w-auto *:data-slot:has-[~[data-slot]]:rounded-e-none *:data-slot:has-[~[data-slot]]:border-e-0 *:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:-end-[0.5px] *:data-slot:has-[~[data-slot]]:before:rounded-e-none *:[[data-slot]~[data-slot]:not([data-slot=separator])]:before:-start-[0.5px] *:[[data-slot]~[data-slot]]:rounded-s-none *:[[data-slot]~[data-slot]]:border-s-0 *:[[data-slot]~[data-slot]]:before:rounded-s-none",
  vertical:
    "flex-col *:pointer-coarse:after:min-h-auto *:data-slot:has-[~[data-slot]]:rounded-b-none *:data-slot:has-[~[data-slot]]:border-b-0 *:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:-bottom-[0.5px] *:data-slot:not-data-[slot=separator]:has-[~[data-slot]]:before:hidden *:data-slot:has-[~[data-slot]]:before:rounded-b-none dark:*:last:before:hidden dark:*:first:before:block *:[[data-slot]~[data-slot]:not([data-slot=separator])]:before:-top-[0.5px] *:[[data-slot]~[data-slot]]:rounded-t-none *:[[data-slot]~[data-slot]]:border-t-0 *:[[data-slot]~[data-slot]]:before:rounded-t-none"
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

type Child<Msg> = View.Node<Msg, any>

const slotOf = (node: Child<unknown>): string | undefined =>
  node._tag === "Element" ? node.attrs["data-slot"] : undefined

const isPositioner = (node: Child<unknown>): boolean => slotOf(node)?.endsWith("-positioner") === true

// Some popups come in a slotless box of the kit's, with the positioner inside.
const isPopup = (node: Child<unknown>): boolean =>
  isPositioner(node) || (node._tag === "Element" && slotOf(node) === undefined && node.children.some(isPositioner))

/** Keeps a popup's box in place without making its positioner a sibling of the controls. */
const boxless = <Msg>(h: Html.H<Msg>, popup: Child<Msg>) => h.div.attr("style", "display:contents").children(popup)

/** A child that draws itself may turn out to be a popup: known once its view has run. */
const withBoxlessPopup = <Msg>(h: Html.H<Msg>, child: Child<Msg>): Child<Msg> => {
  if (child._tag !== "Child" || child.view === undefined) return child
  const view = child.view
  return {
    ...child,
    view: (parts) => {
      const drawn = view(parts)
      if (!drawn) return drawn
      const root = View.toNode(drawn)
      return isPopup(root) ? boxless(h, root) : root
    }
  }
}

const visuallyHidden =
  "clip-path:inset(50%);overflow:hidden;white-space:nowrap;border:0;padding:0;width:1px;height:1px;margin:0;position:fixed;top:0;left:0"

/** What follows a select's trigger or a number field in the page: the input its value is submitted with. */
const withFormInput = <Msg>(h: Html.H<Msg>, node: Child<Msg>): ReadonlyArray<Child<Msg>> => {
  if (node._tag !== "Element") return [node]
  // The kit draws a named select's trigger in a boxless span, before its hidden inputs.
  if (node.tag === "span" && node.attrs["style"] === "display:contents") {
    const [trigger, ...inputs] = node.children
    return trigger !== undefined && slotOf(trigger) === "select-trigger" ? [trigger, { ...node, children: inputs }] : [node]
  }
  if (slotOf(node) === "select-trigger") {
    const input = h.input.attrs({ "aria-hidden": "true", tabindex: "-1", style: visuallyHidden })
    return [node, View.toNode(input)]
  }
  // It draws a number field's hidden input inside the field.
  const last = node.children.at(-1)
  return slotOf(node) === "number-field" && last?._tag === "Element" && last.tag === "input"
    ? [{ ...node, children: node.children.slice(0, -1) }, last]
    : [node]
}

/**
 * The group's children as its classes expect them: only the controls and the
 * separators are siblings with a `data-slot`, and a select or a number field
 * is followed by its hidden input. A popup keeps its place in the page, in a
 * boxless wrapper, so opening it changes no corner or border beside it.
 */
const arrange = <Msg>(h: Html.H<Msg>, children: ReadonlyArray<Child<Msg>>): ReadonlyArray<Child<Msg>> => {
  const out: Array<Child<Msg>> = []
  let controls = 0
  for (const child of children) {
    if (!isPopup(child)) {
      out.push(...withFormInput(h, withBoxlessPopup(h, child)))
      controls++
      continue
    }
    // Keyed by what it follows, so the siblings after it stay in place when it comes and goes.
    out.push(View.toNode(boxless(h, child).key(`popup-${controls}`)))
  }
  return out
}

/**
 * Joins buttons, inputs and selects into one control: their inner corners and
 * borders merge. Put a `GroupSeparator` between two of them, and name the
 * group: `Group(h).attr("aria-label", "File actions").children(...)`.
 *
 * Every control has to be a child of the group itself, so a menu, popover,
 * tooltip or select goes around the group, with its trigger and popup in it:
 * `Menu(h, { props, view: (menu) => Group(h).children(..., MenuTrigger(h, menu), MenuPopup(h, menu)) })`.
 */
export const Group = <Msg>(h: Html.H<Msg>, options: GroupVariantOptions = {}) =>
  h.div
    .class(cn(groupVariants({ orientation: options.orientation }), options.class))
    .attrs({ "data-orientation": options.orientation, "data-slot": "group", role: "group" })
    .forward((node) => ({ ...View.build(node, []), children: arrange(h, node.content ?? []) }))

type Styleable = Parameters<typeof styled>[0]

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
 * The line between two controls of a group, lit while the control beside it
 * has focus. Vertical unless `props: { orientation: "horizontal" }`, for a
 * vertical group.
 */
export const GroupSeparator = <Msg, R = never>(
  h: { readonly div: SeparatorElement<Msg> },
  options: SeparatorOptions<Msg, R> = {}
): SeparatorElement<Msg, R> =>
  Separator<Msg, R>(h, {
    element: options.element,
    class: cn(groupSeparatorClasses, options.class),
    props: { orientation: options.props?.orientation ?? "vertical" }
  })

export { Group as ButtonGroup, GroupSeparator as ButtonGroupSeparator, GroupText as ButtonGroupText }
