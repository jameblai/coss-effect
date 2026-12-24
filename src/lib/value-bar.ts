import type { View } from "effect/ui"

/** The inline style of an element that only screen readers read, or that only holds a place in the tree. */
export const visuallyHidden =
  "clip-path:inset(50%);overflow:hidden;white-space:nowrap;border:0;padding:0;width:1px;height:1px;margin:0;position:fixed;top:0;left:0"

/** A bar's inline style with its `width` set to the unrounded percentage, where the kit rounds it. */
export const exactWidth = (style: string | undefined, percentage: number): string =>
  [
    ...(style ?? "").split(";").filter((declaration) => declaration.trim() !== "" && !/^\s*width\s*:/.test(declaration)),
    `width:${percentage}%`
  ].join(";")

/** Whether an element with this id is in the tree, or could be, in what a component draws. */
const mayHold = (node: View.Node<unknown, any>, id: string | undefined): boolean =>
  node._tag === "Element"
    ? node.attrs["id"] === id || node.children.some((child) => mayHold(child, id))
    : node._tag !== "Text"

/**
 * Finishes the built root of a progress bar or a meter: hides the mark the kit
 * ends it with as this design does, and drops the reference to a label that
 * isn't drawn. `labelId` is the id the kit gives the label.
 */
export const finishRoot = <Msg>(root: View.Element<Msg>, labelId: string | undefined): View.Element<Msg> => {
  const labels = root.attrs["aria-labelledby"]?.split(" ").filter((id) => id !== labelId || mayHold(root, id)) ?? []
  const { "aria-labelledby": _, ...attrs } = root.attrs
  return {
    ...root,
    attrs: labels.length === 0 ? attrs : { ...attrs, "aria-labelledby": labels.join(" ") },
    children: root.children.map((child, index) =>
      index === root.children.length - 1 && child._tag === "Element"
        ? { ...child, attrs: { ...child.attrs, style: visuallyHidden } }
        : child
    )
  }
}
