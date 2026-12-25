import { type ClassOption, type ElementOf, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import {
  menuCheckboxItem,
  MenuGroup,
  MenuGroupLabel,
  type MenuInsetOption,
  MenuItem,
  type MenuItemBaseOptions,
  type MenuItemOptions,
  MenuLinkItem,
  type MenuParts,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  menuSubDefaults,
  MenuSubTrigger
} from "#ui/menu"
import type { Html } from "effect/ui/html"
import type { ContextMenuParts } from "effect/ui/kit"

/** What a `ContextMenu`'s `view` closure receives. A submenu's receives `MenuParts`. */
export type { ContextMenuParts }

/**
 * The placement of this design, for the context menu's `props`:
 * `ContextMenu(h, { props: { open, items, ...contextMenuDefaults }, ... })`.
 */
export const contextMenuDefaults = {
  align: "center",
  // The kit's own, but with it left out, a menu with another `align` is moved by a few pixels.
  side: "bottom",
  sideOffset: 4
} as const

/**
 * The area a right click or a long press opens the menu over:
 * `ContextMenuTrigger(h, contextMenu, { class: "h-32 w-full" }).children("Right click here")`.
 * It is a tab stop, for the Menu key and Shift+F10. When there are several,
 * give each an `id` through `element`.
 *
 * In a container that styles its children, such as a `Card`, call `ContextMenu`
 * around the container and return the container from its `view`.
 */
export const ContextMenuTrigger = <Msg, E extends Styleable<"div"> = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  contextMenu: ContextMenuParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  contextMenu.trigger(styled(elementOr(options.element, h.div), "context-menu-trigger", options.class))

// The popup and the items are the ones of `#ui/menu`, each with a slot of its own. They take the parts of the context
// menu or of a submenu in it.

export const ContextMenuPopup = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "popup" | "positioner">,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> = {}
) => MenuPopup(h, contextMenu, { ...options, element: styled(options.element ?? h.div, "context-menu-popup") })

export const ContextMenuGroup = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "group">,
  options: ClassOption & { readonly group: string }
) => MenuGroup(h, contextMenu, options).attr("data-slot", "context-menu-group")

export const ContextMenuItem = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "item">,
  options: MenuItemOptions
) => MenuItem(h, contextMenu, options).attr("data-slot", "context-menu-item")

export const ContextMenuLinkItem = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "linkItem">,
  options: MenuItemOptions & { readonly href?: string | undefined }
) => MenuLinkItem(h, contextMenu, options).attr("data-slot", "context-menu-link-item")

export const ContextMenuCheckboxItem = menuCheckboxItem(
  "context-menu-checkbox-item",
  "pointer-events-none block aspect-square h-full in-[[data-slot=context-menu-checkbox-item][data-checked]]:origin-[var(--thumb-size)_50%] origin-left in-[[data-slot=context-menu-checkbox-item][data-checked]]:translate-x-[calc(var(--thumb-size)-4px)] in-[[data-slot=context-menu-checkbox-item]:active]:not-data-disabled:scale-x-110 in-[[data-slot=context-menu-checkbox-item]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.10)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] rtl:in-[[data-slot=context-menu-checkbox-item][data-checked]]:origin-left rtl:origin-right rtl:in-[[data-slot=context-menu-checkbox-item][data-checked]]:-translate-x-[calc(var(--thumb-size)-4px)]"
)

export const ContextMenuRadioGroup = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "radioGroup">,
  options: ClassOption = {}
) => MenuRadioGroup(h, contextMenu, options).attr("data-slot", "context-menu-radio-group")

export const ContextMenuRadioItem = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "radioItem" | "radioItemIndicator">,
  options: MenuItemBaseOptions & ElementOption<ElementOf<Msg, "div">>
) =>
  MenuRadioItem(h, contextMenu, {
    ...options,
    element: styled(options.element ?? h.div, "context-menu-radio-item")
  })

export const ContextMenuGroupLabel = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "groupLabel">,
  options: ClassOption & MenuInsetOption & { readonly group: string }
) => MenuGroupLabel(h, contextMenu, options).attr("data-slot", "context-menu-label")

export const ContextMenuSeparator = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "separator">,
  options: ClassOption = {}
) => MenuSeparator(h, contextMenu, options).attr("data-slot", "context-menu-separator")

export const ContextMenuShortcut = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  MenuShortcut(h, options).attr("data-slot", "context-menu-shortcut")

/** The item of `contextMenu` that opens `submenu`, a `Menu` drawn inside the popup: see `MenuSubTrigger`. */
export const ContextMenuSubTrigger = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "item">,
  submenu: MenuParts,
  options: ClassOption & MenuInsetOption & { readonly value: string }
) => MenuSubTrigger(h, contextMenu, submenu, options).attr("data-slot", "context-menu-sub-trigger")

export const ContextMenuSubPopup = <Msg>(
  h: Html.H<Msg>,
  submenu: MenuParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> = {}
) => MenuPopup(h, submenu, { ...options, element: styled(options.element ?? h.div, "context-menu-sub-content") })

export { menuSubDefaults as contextMenuSubDefaults }
