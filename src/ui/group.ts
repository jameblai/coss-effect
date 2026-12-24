import { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { SeparatorElement } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { visuallyHidden } from "#lib/value-bar"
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

// What the children need is in the group's type already, from its `children` method.
type Child<Msg> = View.Node<Msg, any>

const slotOf = (node: Child<unknown>): string | undefined =>
  node._tag === "Element" ? node.attrs["data-slot"] : undefined

const isPositioner = (node: Child<unknown>): boolean => slotOf(node)?.endsWith("-positioner") === true

/**
 * Whether a child is a popup: its positioner, or the kit's portal, which holds
 * a dialog's layers or a positioner and nothing else. An element of the
 * caller's around a trigger and its popup is a control like any other.
 */
const isPopup = (node: Child<unknown>): boolean =>
  isPositioner(node) ||
  (node._tag === "Element" &&
    ("data-dialog-portal" in node.attrs || (node.children.length > 0 && node.children.every(isPositioner))))

/** Whether a child is drawn by the headless component of this name, which its own view then draws. */
const isDrawnBy = (node: Child<unknown>, name: string): boolean =>
  node._tag === "Child" && node.view !== undefined &&
  (node.component as { readonly definition?: { readonly name?: string } }).definition?.name === name

/** Every element of a drawn child, outermost first. */
function* elementsIn<Msg>(node: Child<Msg>): Generator<View.Element<Msg, any>> {
  if (node._tag !== "Element") return
  yield node
  for (const child of node.children) yield* elementsIn(child)
}

/** The box inside a popup's layers, which have no role or `presentation`. */
const popupBoxIn = (popup: Child<unknown>): View.Element<unknown, any> | undefined => {
  for (const element of elementsIn(popup)) {
    const role = element.attrs["role"]
    if (role !== undefined && role !== "presentation") return element
  }
  return undefined
}

/**
 * Whether a popup leaves nothing among the controls in the design's own
 * markup: a tooltip, a preview card and a modal dialog don't, while a menu, a
 * select or a popover puts a hidden element after its trigger.
 */
const isUnmarked = (node: Child<unknown>): boolean =>
  isDrawnBy(node, "TooltipPresence") ||
  (isPopup(node) &&
    (popupBoxIn(node)?.attrs["aria-modal"] === "true" ||
      (node._tag === "Element" && node.children.some((child) => slotOf(child) === "preview-card-positioner"))))

/** Keeps a popup's box in the group without making its positioner a sibling of the controls. */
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
      return isPopup(root) ? boxless(h, root) : withBoxlessPopup(h, root)
    }
  }
}

/** Stands for the input a control's value is submitted with, where the kit draws none beside the control. */
const inputStandIn = <Msg>(h: Html.H<Msg>): Child<Msg> =>
  View.toNode(h.input.attrs({ "aria-hidden": "true", tabindex: "-1", style: visuallyHidden }))

/** A control, followed by the input its value is submitted with when it is a select's trigger or a number field. */
const withFormInput = <Msg>(h: Html.H<Msg>, node: Child<Msg>): ReadonlyArray<Child<Msg>> => {
  // The field's own input stays inside what the child draws, out of reach.
  if (isDrawnBy(node, "NumberField")) return [node, inputStandIn(h)]
  if (node._tag !== "Element") return [node]
  const slot = slotOf(node)
  if (slot !== "select-trigger" && slot !== "number-field") return [node]
  // A number field and a named select hold it as a hidden child. The keyed ones
  // of a select of several values stay there: two controls can have the same value.
  const at = node.children.findLastIndex((child) =>
    child._tag === "Element" && child.tag === "input" && child.elementKey === undefined &&
    child.attrs["aria-hidden"] === "true"
  )
  const input = node.children[at]
  return input === undefined
    ? [node, inputStandIn(h)]
    : [{ ...node, children: node.children.filter((child) => child !== input) }, input]
}

/** What names a popup: its ids, outermost first, and the one a combobox marks its parts with. */
const namesOf = (popup: Child<unknown>): ReadonlyArray<string> =>
  Array.from(elementsIn(popup))
    .flatMap((element) => [element.attrs["id"], element.attrs["data-combobox-positioner"]])
    .filter((name) => name !== undefined)

/**
 * Whether a control holds the trigger of a popup, by marks the kit leaves on a
 * trigger whether the popup is open or closing: `aria-controls` goes first, and
 * a popup moved in the document loses its exit transition.
 */
const opens = (control: Child<unknown>, popupNames: ReadonlyArray<string>): boolean =>
  Array.from(elementsIn(control)).some(({ attrs }) =>
    [
      attrs["data-dialog-trigger"],
      attrs["data-menu-trigger"],
      attrs["data-preview-card-trigger"],
      attrs["data-combobox-inside"],
      attrs["id"]?.replace(/-trigger$/, "-popup")
    ].some((name) => name !== undefined && popupNames.includes(name))
  )

// What lights a separator beside it on focus, the hidden input after it included.
const lightsSeparator = (node: Child<unknown>): boolean => {
  const slot = slotOf(node)
  return slot === undefined || /^(input-control|input-group|select-trigger|number-field)$/.test(slot)
}

/** Whether a wrapper between two neighbours would keep one from lighting the other. */
const isTiedPair = (before: Child<unknown>, after: Child<unknown>): boolean =>
  (slotOf(before) === "separator" && lightsSeparator(after)) ||
  (slotOf(after) === "separator" && lightsSeparator(before)) ||
  slotOf(after) === undefined

/**
 * Where an unmarked popup's wrapper changes nothing: the index in `row` it goes before.
 * The classes of a horizontal group don't ask which child is last, those of
 * a vertical one do, so there it goes between two controls.
 */
const placeForUnmarked = (
  row: ReadonlyArray<Child<unknown>>,
  owner: Child<unknown> | undefined,
  orientation: GroupOrientation
): number => {
  if (orientation === "horizontal") return row.length
  const at = owner === undefined ? 0 : row.indexOf(owner)
  let place = 0
  let best = Infinity
  for (let index = 1; index < row.length; index++) {
    const before = row[index - 1]!
    const after = row[index]!
    // Between a tied pair only when there is nothing else, and then away from the trigger.
    const tied = isTiedPair(before, after) ? (before === owner || after === owner ? 2 : 1) * row.length : 0
    const cost = tied + Math.abs(index - 1 - at)
    if (cost < best) [place, best] = [index, cost]
  }
  return place
}

/**
 * The group's children as its classes expect them: only the controls and the
 * separators are siblings with a `data-slot`, and a select or a number field
 * is followed by its hidden input. A popup is drawn in a boxless wrapper right
 * after its trigger, or where it touches no selector when the design has nothing
 * there, so opening one changes no corner, border or highlight.
 */
const arrange = <Msg>(
  h: Html.H<Msg>,
  children: ReadonlyArray<Child<Msg>>,
  orientation: GroupOrientation
): ReadonlyArray<Child<Msg>> => {
  const controls = children.filter((child) => !isPopup(child) && !isUnmarked(child))
  const after = new Map<Child<Msg> | undefined, Array<Child<Msg>>>()
  const unmarked: Array<{ readonly node: Child<Msg>; readonly owner: Child<Msg> | undefined }> = []
  let previous: Child<Msg> | undefined
  let unnamed = 0
  for (const child of children) {
    if (!isPopup(child) && !isUnmarked(child)) {
      if (slotOf(child) !== "separator") previous = child
      continue
    }
    const names = namesOf(child)
    const owner = controls.find((control) => opens(control, names)) ?? previous
    // Keyed by its own name, so it stays the same element while others come and go.
    const node = child._tag === "Child"
      ? withBoxlessPopup(h, child)
      : View.toNode(boxless(h, child).key(names[0] ?? `popup-${unnamed++}`))
    if (isUnmarked(child)) unmarked.push({ node, owner })
    else after.set(owner, [...(after.get(owner) ?? []), node])
  }

  const row: Array<Child<Msg>> = []
  const drawn = new Map<Child<Msg>, Child<Msg>>()
  for (const control of controls) {
    const [first, ...inputs] = withFormInput(h, withBoxlessPopup(h, control))
    if (first === undefined) continue
    drawn.set(control, first)
    row.push(first, ...inputs)
  }
  const placed = unmarked.map(({ node, owner }) => {
    const control = owner === undefined ? undefined : drawn.get(owner)
    return { node, index: placeForUnmarked(row, control, orientation) }
  })
  const popupsAfter = new Map(Array.from(after, ([owner, popups]) => [owner && drawn.get(owner), popups]))
  const out = [...(popupsAfter.get(undefined) ?? [])]
  for (let index = 0; index <= row.length; index++) {
    for (const popup of placed) if (popup.index === index) out.push(popup.node)
    const node = row[index]
    if (node !== undefined) out.push(node, ...(popupsAfter.get(node) ?? []))
  }
  return out
}

/**
 * Joins buttons, inputs and selects into one control: their inner corners and
 * borders merge. Put a `GroupSeparator` between two of them, and name the
 * group: `Group(h).attr("aria-label", "File actions").children(...)`.
 *
 * Its classes count its children, so every control has to be a child of the
 * group itself, not of a `<div>` around a trigger and its popup. A menu,
 * popover, tooltip, select or number field goes around the group, which is
 * what its view returns, with the trigger and the popup both in it:
 * `Menu(h, { props, view: (menu) => Group(h).children(..., MenuTrigger(h, menu), MenuPopup(h, menu)) })`.
 */
export const Group = <Msg>(h: Html.H<Msg>, options: GroupVariantOptions = {}) =>
  h.div
    .class(cn(groupVariants({ orientation: options.orientation }), options.class))
    .attrs({ "data-orientation": options.orientation, "data-slot": "group", role: "group" })
    // Typed as needing nothing: an `any` from the arranged children would spread to every view with a group in it.
    .forward((node): View.Element<Msg> => {
      const children = arrange(h, node.content ?? [], options.orientation ?? "horizontal")
      return { ...View.build(node, []), children } as View.Element<Msg, any> as View.Element<Msg>
    })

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
    class: cn(groupSeparatorClasses, options.class),
    props: { orientation: options.props?.orientation ?? "vertical" }
  })

export { Group as ButtonGroup, GroupSeparator as ButtonGroupSeparator, GroupText as ButtonGroupText }
