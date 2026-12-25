import { cn } from "#lib/cn"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/** The `class` option of a component: classes that win over its own. */
export interface ClassOption {
  readonly class?: string | undefined
}

/** The `element` option of a component: the caller's own builder, with its tag and attributes, to draw it on. */
export interface ElementOption<E> {
  readonly element?: E | undefined
}

/** The builder `h` has for a tag: `ElementOf<Msg, "div">` is what `h.div.class("p-2")` returns. */
export type ElementOf<Msg, Tag extends Html.ContainerTag | Html.VoidTag> = ReturnType<Html.H<Msg>[Tag]["attr"]>

/** The tags of a title. */
export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

/** Any element builder, or only the ones of `Tag`: the constraint of a component's `element`. */
export interface Styleable<Tag extends string = string> extends View.PartTarget<Tag> {
  readonly tag: string
  readonly elementAttrs: Readonly<Record<string, string>>
  class(...tokens: ReadonlyArray<string>): Styleable<Tag>
}

/**
 * The caller's `element`, or the component's own. `E` is the type of the
 * caller's and defaults to the type of `fallback`:
 * `<Msg, E extends Styleable = Html.H<Msg>["div"]>`.
 */
export const elementOr = <E extends Styleable>(element: E | undefined, fallback: Styleable): E =>
  (element ?? fallback) as E

/**
 * Gives a builder a component's `data-slot` and classes, joined with `cn`:
 * `styled(h.div, "card", "rounded-2xl border", options.class)`. A builder
 * that has a `data-slot` keeps it, and its classes stay in front.
 */
export const styled = <E extends Styleable>(
  element: E,
  slot: string,
  ...classes: ReadonlyArray<string | false | null | undefined>
): ReturnType<E["attr"]> => element.class(cn(...classes)).attr("data-slot", element.elementAttrs["data-slot"] ?? slot)
