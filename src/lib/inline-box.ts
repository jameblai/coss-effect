/**
 * The inline style that makes a `<button>` drawn as a small control (a
 * checkbox, a radio, a switch) behave as an inline box does: it takes the
 * cursor of what is around it, such as a label with `cursor-pointer`, where
 * the browser gives buttons a cursor of their own; and with `baseline`, an
 * empty button sits on a line of text where an empty inline box would,
 * since a button's baseline is its content box, a border's width above its
 * edge. A `cursor-*` or `align-*` class, or an inline style, of the caller's
 * wins. `attrs` is the finished element's attributes.
 */
export const inlineBoxStyle = (
  attrs: Readonly<Record<string, string>>,
  options: { readonly baseline: boolean }
): string | undefined => {
  const classes = attrs["class"] ?? ""
  const style = [
    attrs["data-disabled"] === undefined && !/(^|\s)cursor-/.test(classes) && "cursor:inherit",
    options.baseline && !/(^|\s)align-/.test(classes) && "vertical-align:1px",
    attrs["style"]
  ].filter(Boolean).join(";")
  return style === "" ? undefined : style
}
