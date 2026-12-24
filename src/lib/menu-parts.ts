import { type Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Menu } from "effect/ui/kit"
import { styled } from "#lib/element"
import { popupInBodyStyle } from "#lib/popup"

type DivElement<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>

type Parts = Component.Headless.Parts<typeof Menu>

/** What `menuPopup` needs of a kit menu's parts: a menu, a context menu and a submenu all have it. */
export type MenuPopupParts = Pick<Parts, "mounted" | "popup" | "positioner"> & {
  readonly nested?: boolean | undefined
}

/** The options of a menu's popup and a submenu's. */
export interface MenuPopupOptions {
  readonly class?: string | undefined
  /** `keepMounted: true` keeps the popup in the page, hidden, while the menu is closed. */
  readonly portalProps?: { readonly keepMounted?: boolean | undefined } | undefined
}

/** The `data-inset` of an item or a label. Any value indents, `false` too. */
export const insetAttr = (inset: boolean | undefined) => inset === undefined ? undefined : String(inset)

/**
 * A `<div>` whose children are drawn by `place`, inside the part's own markup.
 * What the caller chains on the part still lands on the `<div>` itself.
 */
export const divAround = <Msg>(
  h: Html.H<Msg>,
  place: (children: ReadonlyArray<View.Node<Msg>>) => View.Children<Msg, never>
): DivElement<Msg> =>
  h.div.forward((node) => {
    const built = View.build(node, [])
    return { ...built, children: View.children<Msg>(place(built.children)) as Array<View.Node<Msg>> }
  })

/** The mark of a checkbox or radio item. The item itself says it is checked: its indicator is only drawn. */
export const itemIndicator = <Msg>(h: Html.H<Msg>, classes: string, highlighted: boolean) =>
  h.span
    .class(classes)
    .attr("data-highlighted", highlighted ? "" : undefined)
    .forward((node) => node.attr("aria-checked", undefined))

/**
 * The box of a menu or a submenu, with the positioner that places it.
 * `design` holds the slots and classes of the component that draws it.
 * `undefined` while the menu is closed.
 */
export const menuPopup = <Msg>(
  h: Html.H<Msg>,
  menu: MenuPopupParts,
  design: {
    readonly slot: string
    readonly class: string
    readonly positionerSlot: string
    readonly positionerClass: string
    readonly scrollClass: string
  },
  options: MenuPopupOptions
) => {
  if (!menu.mounted && options.portalProps?.keepMounted !== true) return undefined
  return menu
    .popup(
      styled(
        divAround(h, (children) => [h.div.class(design.scrollClass).children(children)])
          // An `aria-label` names the popup in place of its trigger. A closed one has no name.
          .forward((node) =>
            node.elementAttrs["aria-label"] === undefined && menu.mounted
              ? node
              : node.attr("aria-labelledby", undefined)
          ),
        design.slot,
        design.class,
        options.class
      )
    )
    .forward((popup) =>
      menu
        .positioner(
          h.div
            .class(design.positionerClass)
            .attrs({
              "data-nested": menu.nested === true ? "" : undefined,
              "data-slot": design.positionerSlot,
              hidden: menu.mounted ? undefined : ""
            })
            // The positioner is a popover: undo the colours and the scrolling a browser gives one. Text of the
            // caller's own in the popup takes the page's colour, not that of what is around the trigger.
            .style({ ...popupInBodyStyle, backgroundColor: "transparent", color: "var(--foreground)", overflow: "visible" })
        )
        .children(popup)
    )
}
