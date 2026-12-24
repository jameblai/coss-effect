import { cn } from "#lib/cn"

/** What `styled` needs from a builder: every element builder of `h` has it. The type of an `element` option. */
export interface Styleable {
  readonly elementAttrs: Readonly<Record<string, string>>
  attr(name: "class" | "data-slot", value: string | undefined): unknown
}

/**
 * Gives a builder a component's `data-slot` and classes.
 *
 * The component's classes are joined with `cn`, so a later one wins a
 * conflict, as its `class` option does. A builder passed in as an `element`
 * option keeps what it already has: its `data-slot` stays, and its classes
 * come first, as they are, before the component's. With `undefined` as the
 * slot, for an element that has none in this design, only the classes are
 * written.
 *
 * `styled(options.element ?? h.span, "badge", base, variants[variant], options.class)`
 */
export const styled = <E extends Styleable>(
  element: E,
  slot: string | undefined,
  ...classes: ReadonlyArray<string | false | null | undefined>
): ReturnType<E["attr"]> => {
  const own = element.elementAttrs["class"]
  const merged = cn(...classes)
  const joined = own === undefined || own === "" ? merged : merged === "" ? own : `${own} ${merged}`
  const withClass = element.attr("class", joined === "" ? undefined : joined) as Styleable
  const styledElement = slot === undefined
    ? withClass
    : withClass.attr("data-slot", element.elementAttrs["data-slot"] ?? slot)
  return styledElement as ReturnType<E["attr"]>
}
