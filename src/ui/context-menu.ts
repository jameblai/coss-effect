import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ContextMenuParts, Menu } from "effect/ui/kit"
import { styled } from "#lib/element"
import { ChevronRightIcon } from "#lib/icons"
import { divAround, insetAttr, itemIndicator, menuPopup, type MenuPopupOptions, type MenuPopupParts } from "#lib/menu-parts"

/** What a kit `ContextMenu`'s `view` closure receives. */
export type { ContextMenuParts }

/** What a submenu's `view` closure receives: a submenu is a kit `Menu` with `parentItem`. */
export type ContextMenuSubParts = Component.Headless.Parts<typeof Menu>

/**
 * The placement of this design, for the context menu's `props`:
 * `ContextMenu(h, { props: { open, items, ...contextMenuDefaults }, ... })`.
 */
export const contextMenuDefaults = { align: "center", side: "bottom", sideOffset: 4 } as const

/**
 * The placement of a submenu, for its `props`:
 * `Menu(h, { props: { open, items, parentItem: "share", ...contextMenuSubDefaults }, ... })`.
 * With `align: "center"`, set `alignOffset: 0` too.
 */
export const contextMenuSubDefaults = {
  align: "start",
  alignOffset: -5,
  positionMethod: "fixed",
  side: "inline-end",
  sideOffset: 0
} as const

interface ClassOption {
  readonly class?: string | undefined
}

interface ItemOptions extends ClassOption {
  /** The item's `value` in the menu's `items`, which also say whether it is `disabled` or `checked`. */
  readonly value: string
  /** Whether picking the item closes the menu. */
  readonly closeOnClick?: boolean | undefined
}

type DivElement<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>
type LinkElement<Msg> = ReturnType<Html.H<Msg>["a"]["attr"]>

/**
 * The area a right click or a long press opens the menu over:
 * `ContextMenuTrigger(h, contextMenu, { class: "h-32 w-full" }).children("Right click here")`.
 * Tab skips it, so it never shows a focus ring. To let the keyboard reach it,
 * and open the menu with Shift+F10 or the menu key, give it a tab stop:
 * `ContextMenuTrigger(h, contextMenu).attr("tabindex", "0")`.
 *
 * Some containers' classes go by their direct children, such as a `Card`'s.
 * Return the container itself from the menu's `view`, with no element of
 * your own around the area and the popup:
 * `view: (contextMenu) => Card(h).children(ContextMenuTrigger(h, contextMenu, { element: CardPanel(h) }), ContextMenuPopup(h, contextMenu)?.children(...))`.
 */
export const ContextMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "trigger">,
  options: ClassOption & {
    /** The caller's `h.div`, with an `id` when the menu has several triggers. `h.div` when left out. */
    readonly element?: DivElement<Msg> | undefined
  } = {}
) => {
  // The kit makes any area without a `tabindex` a tab stop: note the caller's before it does, and put it back after.
  let tabIndex: string | undefined
  return contextMenu
    .trigger(
      styled(options.element ?? h.div, "context-menu-trigger", options.class)
        .forward((area) => area.attr("tabindex", tabIndex))
    )
    .forward((area) => {
      tabIndex = area.elementAttrs["tabindex"]
      return area
    })
}

/** The options of `ContextMenuPopup` and `ContextMenuSubPopup`. */
export type { MenuPopupOptions as ContextMenuPopupOptions }

const popupDesign = {
  class:
    "relative flex not-[class*='w-']:min-w-32 origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding shadow-lg/5 outline-none before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] focus:outline-none dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
  positionerClass: "z-50",
  positionerSlot: "context-menu-positioner",
  scrollClass: "max-h-(--available-height) w-full overflow-y-auto p-1"
} as const

/**
 * The menu's box, with the positioner that places it. Chain its items:
 * `ContextMenuPopup(h, contextMenu)?.children(ContextMenuItem(h, contextMenu, { value: "copy" }).children("Copy"))`.
 * `undefined` while the menu is closed. Where it shows is the menu's own
 * props: spread `contextMenuDefaults` into them.
 */
export const ContextMenuPopup = <Msg>(
  h: Html.H<Msg>,
  contextMenu: MenuPopupParts,
  options: MenuPopupOptions = {}
) => menuPopup(h, contextMenu, { ...popupDesign, slot: "context-menu-popup" }, options)

/** A group of items. Give its `ContextMenuGroupLabel` the same `group`, a name of its own in this menu. */
export const ContextMenuGroup = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "group">,
  options: ClassOption & { readonly group: string }
) => contextMenu.group({ element: styled(h.div, "context-menu-group", options.class), group: options.group })

/** The looks of a `ContextMenuItem`: `"destructive"` is for an action that deletes. */
export type ContextMenuItemVariant = "default" | "destructive"

const itemClass =
  "flex min-h-8 cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-inset:ps-8 data-[variant=destructive]:text-destructive-foreground data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&>svg:not([class*='opacity-'])]:opacity-80 [&>svg:not([class*='size-'])]:size-4.5 sm:[&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none [&>svg]:-mx-0.5 [&>svg]:shrink-0"

/**
 * An action. It closes the menu when picked, unless `closeOnClick` is
 * `false`, and the menu reports it with `Picked`:
 * `ContextMenuItem(h, contextMenu, { value: "delete", variant: "destructive" }).children("Delete")`.
 */
export const ContextMenuItem = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "item">,
  options: ItemOptions & {
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
    readonly variant?: ContextMenuItemVariant | undefined
    /** The caller's `h.div`, to stack another part on the item. */
    readonly element?: DivElement<Msg> | undefined
  }
) =>
  contextMenu.item({
    element: styled(options.element ?? h.div, "context-menu-item", itemClass, options.class).attrs({
      "data-inset": insetAttr(options.inset),
      "data-variant": options.variant ?? "default"
    }),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/**
 * An item that is a link: `ContextMenuLinkItem(h, contextMenu, { value: "docs", href: "/docs" }).children("Docs")`.
 * It closes the menu when followed, unless `closeOnClick` is `false`.
 */
export const ContextMenuLinkItem = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "linkItem">,
  options: ItemOptions & {
    readonly href?: string | undefined
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
    readonly variant?: ContextMenuItemVariant | undefined
    /** The caller's `h.a`, such as a router's link. */
    readonly element?: LinkElement<Msg> | undefined
  }
) =>
  contextMenu.linkItem({
    element: styled(options.element ?? h.a, "context-menu-link-item", itemClass, options.class).attrs({
      ...(options.href === undefined ? {} : { href: options.href }),
      "data-inset": insetAttr(options.inset),
      "data-variant": options.variant ?? "default"
    }),
    value: options.value,
    closeOnClick: options.closeOnClick ?? true
  })

const tick = <Msg>(h: Html.H<Msg>) =>
  h.svg
    .attrs({
      "aria-hidden": "true",
      fill: "none",
      height: "24",
      stroke: "currentColor",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-width": "2",
      viewBox: "0 0 24 24",
      width: "24",
      xmlns: "http://www.w3.org/2000/svg"
    })
    .children(h.path.attr("d", "M5.252 12.7 10.2 18.63 18.748 5.37"))

/**
 * An item that is on or off, with a tick, or with a switch for
 * `variant: "switch"`. It is on when its entry in the menu's `items` has
 * `checked: true`, and a press reports the new state with `Picked`.
 */
export const ContextMenuCheckboxItem = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "checkboxItem" | "checkboxItemIndicator" | "highlighted">,
  options: ItemOptions & { readonly variant?: "default" | "switch" | undefined }
) => {
  const isSwitch = options.variant === "switch"
  const highlighted = contextMenu.highlighted === options.value
  return contextMenu.checkboxItem({
    element: styled(
      divAround(h, (children) =>
        isSwitch
          ? [
            h.span.class("col-start-1").children(children),
            contextMenu
              .checkboxItemIndicator({
                element: itemIndicator(
                  h,
                  "inset-shadow-[0_1px_--theme(--color-black/4%)] inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 items-center rounded-full p-px outline-none transition-[background-color,box-shadow] duration-200 [--thumb-size:--spacing(4)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:bg-primary data-unchecked:bg-input data-disabled:opacity-64 sm:[--thumb-size:--spacing(3)]",
                  highlighted
                ),
                keepMounted: true,
                value: options.value
              })
              ?.children(
                h.span.class(
                  "pointer-events-none block aspect-square h-full in-[[data-slot=context-menu-checkbox-item][data-checked]]:origin-[var(--thumb-size)_50%] origin-left in-[[data-slot=context-menu-checkbox-item][data-checked]]:translate-x-[calc(var(--thumb-size)-4px)] in-[[data-slot=context-menu-checkbox-item]:active]:not-data-disabled:scale-x-110 in-[[data-slot=context-menu-checkbox-item]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.10)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] rtl:in-[[data-slot=context-menu-checkbox-item][data-checked]]:origin-left rtl:origin-right rtl:in-[[data-slot=context-menu-checkbox-item][data-checked]]:-translate-x-[calc(var(--thumb-size)-4px)]"
                )
              )
          ]
          : [
            contextMenu
              .checkboxItemIndicator({ element: itemIndicator(h, "col-start-1 -ms-0.5", highlighted), value: options.value })
              ?.children(tick(h)),
            h.span.class("col-start-2").children(children)
          ]),
      "context-menu-checkbox-item",
      "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default items-center gap-2 rounded-sm py-1 ps-2 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      isSwitch ? "grid-cols-[1fr_auto] gap-4 pe-1.5" : "grid-cols-[.75rem_1fr] pe-4",
      options.class
    ),
    value: options.value,
    closeOnClick: options.closeOnClick
  })
}

/** The group around radio items. The chosen one has `checked: true` in the menu's `items`. */
export const ContextMenuRadioGroup = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "radioGroup">,
  options: ClassOption = {}
) => contextMenu.radioGroup(styled(h.div, "context-menu-radio-group", options.class))

/** An item with a tick while it is the chosen one of its `ContextMenuRadioGroup`. */
export const ContextMenuRadioItem = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "radioItem" | "radioItemIndicator" | "highlighted">,
  options: ItemOptions
) =>
  contextMenu.radioItem({
    element: styled(
      divAround(h, (children) => [
        contextMenu
          .radioItemIndicator({ element: itemIndicator(h, "col-start-1 -ms-0.5", contextMenu.highlighted === options.value), value: options.value })
          ?.children(tick(h)),
        h.span.class("col-start-2").children(children)
      ]),
      "context-menu-radio-item",
      "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default grid-cols-[.75rem_1fr] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      options.class
    ),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/** The small heading of a `ContextMenuGroup` with the same `group`. */
export const ContextMenuGroupLabel = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "groupLabel">,
  options: ClassOption & {
    readonly group: string
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
  }
) =>
  contextMenu.groupLabel({
    element: styled(
      h.div,
      "context-menu-label",
      "px-2 py-1.5 font-medium text-muted-foreground text-xs data-inset:ps-9 sm:data-inset:ps-8",
      options.class
    ).attrs({ "aria-hidden": "true", "data-inset": insetAttr(options.inset) }),
    group: options.group
  })

/** The line between two runs of items. */
export const ContextMenuSeparator = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "separator">,
  options: ClassOption = {}
) => contextMenu.separator(styled(h.div, "context-menu-separator", "mx-2 my-1 h-px bg-border", options.class))

/** A keyboard hint at the end of an item. */
export const ContextMenuShortcut = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.kbd,
    "context-menu-shortcut",
    "ms-auto font-medium font-sans text-muted-foreground/72 text-xs tracking-widest",
    options.class
  )

/**
 * The item of `contextMenu` that opens `submenu`, a kit `Menu` drawn inside the
 * popup with this item's `value` as its `parentItem`. How it opens is the submenu's own
 * props, `openOnHover` (on unless `false`), `delay` and `closeDelay`. The
 * item's `disabled` goes with it in the parent's `items`.
 */
export const ContextMenuSubTrigger = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuSubParts, "item">,
  submenu: Pick<ContextMenuSubParts, "submenuTrigger">,
  options: ClassOption & {
    /** The item's `value` in the parent menu's `items`, and the submenu's `parentItem`. */
    readonly value: string
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
  }
) =>
  contextMenu.item({
    element: submenu.submenuTrigger(
      styled(
        h.div.forward((node) =>
          node.children(ChevronRightIcon(h, { class: "ms-auto -me-0.5 opacity-80 rtl:rotate-180" }))
        ),
        "context-menu-sub-trigger",
        "flex min-h-8 items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-popup-open:bg-accent data-inset:ps-8 data-highlighted:text-accent-foreground data-popup-open:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&>svg:not(:last-child)]:-mx-0.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
        options.class
      ).attr("data-inset", insetAttr(options.inset))
    ),
    value: options.value
  })

/** A submenu's box, as `ContextMenuPopup`. Spread `contextMenuSubDefaults` into the submenu's `props`. */
export const ContextMenuSubPopup = <Msg>(
  h: Html.H<Msg>,
  submenu: MenuPopupParts,
  options: MenuPopupOptions = {}
) => menuPopup(h, submenu, { ...popupDesign, slot: "context-menu-sub-content" }, options)
