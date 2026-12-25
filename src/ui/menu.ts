import { type ClassOption, type ElementOf, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { ChevronRightIcon } from "#lib/icons"
import { popupInBody } from "#lib/popup"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Menu, MenuTriggerOptions } from "effect/ui/kit"

/** What a `Menu`'s `view` closure receives, for a menu and for a submenu. */
export type MenuParts = Component.Headless.Parts<typeof Menu>

/** The placement of this design, for the menu's `props`: `Menu(h, { props: { open, items, ...menuDefaults }, ... })`. */
export const menuDefaults = { sideOffset: 4 } as const

/** The placement of a submenu, for its `props`. With `align: "center"`, set `alignOffset: 0` too. */
export const menuSubDefaults = { alignOffset: -5 } as const

/**
 * The button that opens the menu, without a look of its own:
 * `Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open")`.
 * When there are several, give each an `id` through `element`. With `disabled`,
 * pass `disabled` to the `Button` too. `delay` and `closeDelay`, for
 * `openOnHover`, are in milliseconds: 100 and 0 unless set.
 *
 * In a container that styles its children, such as a `CardFooter`, call `Menu`
 * around the container and return the container from its `view`.
 */
export const MenuTrigger = <Msg, E extends Styleable<"button"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  menu: MenuParts,
  options: MenuTriggerOptions & ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> => {
  const { class: className, element, ...trigger } = options
  return menu.trigger({ ...trigger, element: styled(elementOr(element, h.button), "menu-trigger", className) })
}

/**
 * The menu's box: `MenuPopup(h, menu).children(MenuItem(h, menu, { value: "copy" }).children("Copy"))`.
 * Draw it whether the menu is open or not. An `element` is for attributes of
 * the box itself, as what is chained reaches the scrolling list inside it.
 */
export const MenuPopup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "popup" | "positioner">,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> = {}
) =>
  h.div
    .class("max-h-(--available-height) w-full overflow-y-auto p-1")
    .forward((list) =>
      menu
        // Without a `data-slot`: it stays beside the trigger, where a group's selectors would count it as a control.
        .positioner(h.div.class(popupInBody, "z-50 overflow-visible bg-transparent text-foreground"))
        .children(
          menu
            .popup(
              styled(
                options.element ?? h.div,
                "menu-popup",
                "relative flex not-[class*='w-']:min-w-32 origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding shadow-lg/5 outline-none before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] focus:outline-none dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
                options.class
              )
            )
            .children(list)
        )
    )

/** A group of items. Give its `MenuGroupLabel` the same `group`, a name of its own in this menu. */
export const MenuGroup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "group">,
  options: ClassOption & { readonly group: string }
) => menu.group({ element: styled(h.div, "menu-group", options.class), group: options.group })

/** What every item takes. */
export interface MenuItemBaseOptions extends ClassOption {
  /** The item's `value` in the menu's `items`, which also say whether it is `disabled` or `checked`. */
  readonly value: string
  /** Whether picking the item closes the menu. */
  readonly closeOnClick?: boolean | undefined
}

export interface MenuInsetOption {
  /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
  readonly inset?: boolean | undefined
}

/** What `MenuItem` and `MenuLinkItem` take. */
export interface MenuItemOptions extends MenuItemBaseOptions, MenuInsetOption {
  readonly variant?: "default" | "destructive" | undefined
}

const itemBase =
  "flex min-h-8 cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-inset:ps-8 data-[variant=destructive]:text-destructive-foreground data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&>svg:not([class*='opacity-'])]:opacity-80 [&>svg:not([class*='size-'])]:size-4.5 sm:[&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none [&>svg]:-mx-0.5 [&>svg]:shrink-0"

/**
 * An action: `MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")`.
 * A press closes the menu, unless `closeOnClick` is `false`, and the menu
 * reports it with `Picked`.
 */
export const MenuItem = <Msg>(h: Html.H<Msg>, menu: Pick<MenuParts, "item">, options: MenuItemOptions) =>
  menu.item({
    element: styled(h.div, "menu-item", itemBase, options.class).attrs({
      "data-inset": options.inset?.toString(),
      "data-variant": options.variant ?? "default"
    }),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/**
 * An item that is a link: `MenuLinkItem(h, menu, { value: "docs", href: "/docs" }).children("Docs")`.
 * A press closes the menu, unless `closeOnClick` is `false`.
 */
export const MenuLinkItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "linkItem">,
  options: MenuItemOptions & { readonly href?: string | undefined }
) =>
  menu.linkItem({
    element: styled(h.a, "menu-link-item", itemBase, options.class).attrs({
      href: options.href,
      "data-inset": options.inset?.toString(),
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

/** Makes a checkbox item from its slot and the classes of its switch's thumb, which select on that slot. */
export const menuCheckboxItem = (slot: string, thumb: string) =>
<Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "checkboxItem" | "checkboxItemIndicator">,
  options: MenuItemBaseOptions & ElementOption<ElementOf<Msg, "div">> & {
    readonly variant?: "default" | "switch" | undefined
  }
) => {
  const isSwitch = options.variant === "switch"
  return h.span.class(isSwitch ? "col-start-1" : "col-start-2").forward((label) => {
    const item = menu.checkboxItem({
      element: styled(
        options.element ?? h.div,
        slot,
        "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default items-center gap-2 rounded-sm py-1 ps-2 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        isSwitch ? "grid-cols-[1fr_auto] gap-4 pe-1.5" : "grid-cols-[.75rem_1fr] pe-4",
        options.class
      ),
      value: options.value,
      closeOnClick: options.closeOnClick
    })
    return isSwitch
      ? item.children(
        label,
        menu
          .checkboxItemIndicator({
            element: h.span.class(
              "inset-shadow-[0_1px_--theme(--color-black/4%)] inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 items-center rounded-full p-px outline-none transition-[background-color,box-shadow] duration-200 [--thumb-size:--spacing(4)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:bg-primary data-unchecked:bg-input data-disabled:opacity-64 sm:[--thumb-size:--spacing(3)]"
            ),
            keepMounted: true,
            value: options.value
          })
          ?.children(h.span.class(thumb))
      )
      : item.children(
        menu
          .checkboxItemIndicator({ element: h.span.class("col-start-1 -ms-0.5"), value: options.value })
          ?.children(tick(h)),
        label
      )
  })
}

/**
 * An item that is on or off, with a tick, or a switch for `variant: "switch"`:
 * `MenuCheckboxItem(h, menu, { value: "wrap" }).children("Wrap lines")`. It is
 * on when its entry in the menu's `items` has `checked: true`, and the menu
 * reports a press with `Picked`.
 */
export const MenuCheckboxItem = menuCheckboxItem(
  "menu-checkbox-item",
  "pointer-events-none block aspect-square h-full in-[[data-slot=menu-checkbox-item][data-checked]]:origin-[var(--thumb-size)_50%] origin-left in-[[data-slot=menu-checkbox-item][data-checked]]:translate-x-[calc(var(--thumb-size)-4px)] in-[[data-slot=menu-checkbox-item]:active]:not-data-disabled:scale-x-110 in-[[data-slot=menu-checkbox-item]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.10)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] rtl:in-[[data-slot=menu-checkbox-item][data-checked]]:origin-left rtl:origin-right rtl:in-[[data-slot=menu-checkbox-item][data-checked]]:-translate-x-[calc(var(--thumb-size)-4px)]"
)

/** The group around radio items. The chosen one has `checked: true` in the menu's `items`. */
export const MenuRadioGroup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "radioGroup">,
  options: ClassOption = {}
) => menu.radioGroup(styled(h.div, "menu-radio-group", options.class))

/** An item with a tick while it is the chosen one of its `MenuRadioGroup`. */
export const MenuRadioItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "radioItem" | "radioItemIndicator">,
  options: MenuItemBaseOptions & ElementOption<ElementOf<Msg, "div">>
) =>
  h.span.class("col-start-2").forward((label) =>
    menu
      .radioItem({
        element: styled(
          options.element ?? h.div,
          "menu-radio-item",
          "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default grid-cols-[.75rem_1fr] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        ),
        value: options.value,
        closeOnClick: options.closeOnClick
      })
      .children(
        menu
          .radioItemIndicator({ element: h.span.class("col-start-1 -ms-0.5"), value: options.value })
          ?.children(tick(h)),
        label
      )
  )

/** The small heading of a `MenuGroup` with the same `group`. */
export const MenuGroupLabel = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "groupLabel">,
  options: ClassOption & MenuInsetOption & { readonly group: string }
) =>
  menu.groupLabel({
    element: styled(
      h.div,
      "menu-label",
      "px-2 py-1.5 font-medium text-muted-foreground text-xs data-inset:ps-9 sm:data-inset:ps-8",
      options.class
    ).attr("data-inset", options.inset?.toString()),
    group: options.group
  })

export const MenuSeparator = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "separator">,
  options: ClassOption = {}
) => menu.separator(styled(h.div, "menu-separator", "mx-2 my-1 h-px bg-border", options.class))

/** A keyboard hint at the end of an item. */
export const MenuShortcut = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.kbd,
    "menu-shortcut",
    "ms-auto font-medium font-sans text-muted-foreground/72 text-xs tracking-widest",
    options.class
  )

/**
 * The item of `menu` that opens `submenu`, a `Menu` drawn inside the popup
 * with this item's `value` as its `parentItem`:
 *
 * ```ts
 * Menu(h, {
 *   props: { open, items, parentItem: "share", ...menuSubDefaults },
 *   onEmit,
 *   view: (submenu) =>
 *     h.div.children(
 *       MenuSubTrigger(h, menu, submenu, { value: "share" }).children("Share"),
 *       MenuSubPopup(h, submenu).children(MenuItem(h, submenu, { value: "email" }).children("Email"))
 *     )
 * })
 * ```
 */
export const MenuSubTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "item">,
  submenu: MenuParts,
  options: ClassOption & MenuInsetOption & { readonly value: string }
) =>
  menu
    .item({
      element: submenu.submenuTrigger(
        styled(
          h.div,
          "menu-sub-trigger",
          "flex min-h-8 items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-popup-open:bg-accent data-inset:ps-8 data-highlighted:text-accent-foreground data-popup-open:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&>svg:not(:last-child)]:-mx-0.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
          options.class
        ).attr("data-inset", options.inset?.toString())
      ),
      value: options.value
    })
    .forward((item) => item.children(ChevronRightIcon(h, { class: "ms-auto -me-0.5 opacity-80 rtl:rotate-180" })))

export const MenuSubPopup = <Msg>(
  h: Html.H<Msg>,
  submenu: MenuParts,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> = {}
) => MenuPopup(h, submenu, { ...options, element: styled(options.element ?? h.div, "menu-sub-content") })

export {
  MenuCheckboxItem as DropdownMenuCheckboxItem,
  MenuGroup as DropdownMenuGroup,
  MenuGroupLabel as DropdownMenuLabel,
  MenuItem as DropdownMenuItem,
  MenuPopup as DropdownMenuContent,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuRadioItem as DropdownMenuRadioItem,
  MenuSeparator as DropdownMenuSeparator,
  MenuShortcut as DropdownMenuShortcut,
  MenuSubPopup as DropdownMenuSubContent,
  MenuSubTrigger as DropdownMenuSubTrigger,
  MenuTrigger as DropdownMenuTrigger
}
