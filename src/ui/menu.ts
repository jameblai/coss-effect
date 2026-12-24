import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { type Menu, MenuTrigger as KitMenuTrigger, type MenuTriggerElement, type MenuTriggerPress } from "effect/ui/kit"
import { styled } from "#lib/element"
import { ChevronRightIcon } from "#lib/icons"
import { divAround, insetAttr, itemIndicator, menuPopup, type MenuPopupOptions, type MenuPopupParts } from "#lib/menu-parts"

/** What a kit `Menu`'s `view` closure receives, for a menu and for a submenu. */
export type MenuParts = Component.Headless.Parts<typeof Menu>

/** The placement of this design, for the menu's `props`: `Menu(h, { props: { open, items, ...menuDefaults }, ... })`. */
export const menuDefaults = { align: "center", side: "bottom", sideOffset: 4 } as const

/**
 * The placement of a submenu, for its `props`:
 * `Menu(h, { props: { open, items, parentItem: "share", ...menuSubDefaults }, ... })`.
 * With `align: "center"`, set `alignOffset: 0` too.
 */
export const menuSubDefaults = { align: "start", alignOffset: -5, side: "inline-end", sideOffset: 0 } as const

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

/** The options of `MenuTrigger`. */
export interface MenuTriggerOptions<Msg> extends ClassOption {
  /** The caller's `h.button`, with an `id` when the menu has several triggers. `h.button` when left out. */
  readonly element?: ReturnType<Html.H<Msg>["button"]["attr"]> | undefined
  /** Opens the menu once the mouse has rested on the trigger for `delay` milliseconds. */
  readonly openOnHover?: boolean | undefined
  /** Milliseconds the mouse rests on the trigger before a hover opens the menu, 100 by default. */
  readonly delay?: number | undefined
  /** Milliseconds after the pointer leaves before a menu opened by hover closes, 0 by default. */
  readonly closeDelay?: number | undefined
  /** Takes no press and no hover. Inside `Button`, pass `disabled` to `Button` too, which writes its own. */
  readonly disabled?: boolean | undefined
}

/** What the trigger is drawn from: a menu's parts, or a `MenuCreateHandle` for a menu drawn elsewhere. */
export interface MenuTriggerParts<Msg> {
  readonly trigger: (options: {
    readonly element: MenuTriggerElement<Msg>
    readonly openOnHover?: boolean | undefined
    readonly delay?: number | undefined
    readonly closeDelay?: number | undefined
    readonly disabled?: boolean | undefined
  }) => MenuTriggerElement<Msg>
}

/**
 * Stands in for a menu's parts in `MenuTrigger`, for a menu drawn somewhere
 * else in the page. Give the menu the same `id`:
 * `MenuTrigger(h, MenuCreateHandle(h, { id: "actions", open: model.open, onPress: Message.RequestedOpenActions() }))`.
 *
 * One trigger for the menu needs nothing more. Two or more need `triggerId`:
 * give each trigger an `id`, store the pressed one's, which `onPress` gets,
 * and pass it as `triggerId` to every handle and to the menu's `props`.
 * Without it, the menu opens at the first trigger whichever was pressed, and
 * gives that one the focus back:
 * `MenuTrigger(h, MenuCreateHandle(h, { id: "actions", open: model.open && model.from === "edit", triggerId: model.from, onPress: ({ triggerId }) => Message.PressedOpenActions({ from: triggerId }) }), { element: h.button.id("edit") })`.
 *
 * With `openOnHover`, resting the mouse on the trigger sends `onPress` too:
 * the menu's own `closeDelay` prop says when it closes again.
 */
export const MenuCreateHandle = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The menu's `id` prop. */
    readonly id: string
    /** Whether the menu is open for this trigger. */
    readonly open: boolean
    /**
     * The `id` of the trigger pressed last, or `null` before any press: the same value as the menu's `triggerId`
     * prop. Required when the menu has more than one trigger, and left out when it has one.
     */
    readonly triggerId?: string | null | undefined
    /** What a press sends. Pass the press's `method` and `reason` to the menu, as its `openMethod` and `openReason`. */
    readonly onPress: NoInfer<Msg> | ((press: MenuTriggerPress) => NoInfer<Msg>)
  }
): MenuTriggerParts<Msg> => ({
  trigger: ({ delay, disabled, element, openOnHover }) =>
    KitMenuTrigger(h, {
      // The mark that says which trigger gets the focus back. It has to outlast `open`.
      element: element.forward((button) =>
        button.attr(
          "data-menu-active",
          options.triggerId === undefined || options.triggerId === button.elementAttrs["id"] ? "" : undefined
        )
      ),
      props: { delay, disabled, open: options.open, popupId: options.id },
      onPress: options.onPress,
      onHover: openOnHover === true ? options.onPress : undefined
    })
})

/**
 * The button that opens the menu. To give it a look, pass it to `Button`:
 * `Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu")`.
 *
 * Some containers' classes go by their direct children, such as an
 * `InputGroupAddon`'s and a `CardFooter`'s. Return the container itself from
 * the menu's `view`, with no element of your own around the button and the popup:
 * `view: (menu) => InputGroupAddon(h).children(Button(h, { element: MenuTrigger(h, menu) }), MenuPopup(h, menu)?.children(...))`.
 */
export const MenuTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: MenuTriggerParts<Msg>,
  options: MenuTriggerOptions<Msg> = {}
) =>
  menu.trigger({
    element: styled(options.element ?? h.button, "menu-trigger", options.class),
    openOnHover: options.openOnHover,
    delay: options.delay,
    closeDelay: options.closeDelay,
    disabled: options.disabled
  })

/** The options of `MenuPopup` and `MenuSubPopup`. */
export type { MenuPopupOptions }

const popupDesign = {
  class:
    "relative flex not-[class*='w-']:min-w-32 origin-(--transform-origin) rounded-lg border bg-popover not-dark:bg-clip-padding shadow-lg/5 outline-none before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] focus:outline-none dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
  positionerClass: "z-50",
  positionerSlot: "menu-positioner",
  scrollClass: "max-h-(--available-height) w-full overflow-y-auto p-1"
} as const

/**
 * The menu's box, with the positioner that places it. Chain its items:
 * `MenuPopup(h, menu)?.children(MenuItem(h, menu, { value: "copy" }).children("Copy"))`.
 * `undefined` while the menu is closed. Where it shows is the menu's own
 * props: spread `menuDefaults` into them.
 */
export const MenuPopup = <Msg>(
  h: Html.H<Msg>,
  menu: MenuPopupParts,
  options: MenuPopupOptions = {}
) => menuPopup(h, menu, { ...popupDesign, slot: "menu-popup" }, options)

/** A group of items. Give its `MenuGroupLabel` the same `group`, a name of its own in this menu. */
export const MenuGroup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "group">,
  options: ClassOption & { readonly group: string }
) => menu.group({ element: styled(h.div, "menu-group", options.class), group: options.group })

/** The looks of a `MenuItem`: `"destructive"` is for an action that deletes. */
export type MenuItemVariant = "default" | "destructive"

const itemClass =
  "flex min-h-8 cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-inset:ps-8 data-[variant=destructive]:text-destructive-foreground data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&>svg:not([class*='opacity-'])]:opacity-80 [&>svg:not([class*='size-'])]:size-4.5 sm:[&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none [&>svg]:-mx-0.5 [&>svg]:shrink-0"

/**
 * An action. It closes the menu when picked, unless `closeOnClick` is
 * `false`, and the menu reports it with `Picked`:
 * `MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")`.
 */
export const MenuItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "item">,
  options: ItemOptions & {
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
    readonly variant?: MenuItemVariant | undefined
    /** The caller's `h.div`, to stack another part on the item. */
    readonly element?: DivElement<Msg> | undefined
  }
) =>
  menu.item({
    element: styled(options.element ?? h.div, "menu-item", itemClass, options.class).attrs({
      "data-inset": insetAttr(options.inset),
      "data-variant": options.variant ?? "default"
    }),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/**
 * An item that is a link: `MenuLinkItem(h, menu, { value: "docs", href: "/docs" }).children("Docs")`.
 * It closes the menu when followed, unless `closeOnClick` is `false`.
 */
export const MenuLinkItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "linkItem">,
  options: ItemOptions & {
    readonly href?: string | undefined
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
    readonly variant?: MenuItemVariant | undefined
    /** The caller's `h.a`, such as a router's link. */
    readonly element?: LinkElement<Msg> | undefined
  }
) =>
  menu.linkItem({
    element: styled(options.element ?? h.a, "menu-link-item", itemClass, options.class).attrs({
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
export const MenuCheckboxItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "checkboxItem" | "checkboxItemIndicator" | "highlighted">,
  options: ItemOptions & { readonly variant?: "default" | "switch" | undefined }
) => {
  const isSwitch = options.variant === "switch"
  const highlighted = menu.highlighted === options.value
  return menu.checkboxItem({
    element: styled(
      divAround(h, (children) =>
        isSwitch
          ? [
            h.span.class("col-start-1").children(children),
            menu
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
                  "pointer-events-none block aspect-square h-full in-[[data-slot=menu-checkbox-item][data-checked]]:origin-[var(--thumb-size)_50%] origin-left in-[[data-slot=menu-checkbox-item][data-checked]]:translate-x-[calc(var(--thumb-size)-4px)] in-[[data-slot=menu-checkbox-item]:active]:not-data-disabled:scale-x-110 in-[[data-slot=menu-checkbox-item]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.10)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] rtl:in-[[data-slot=menu-checkbox-item][data-checked]]:origin-left rtl:origin-right rtl:in-[[data-slot=menu-checkbox-item][data-checked]]:-translate-x-[calc(var(--thumb-size)-4px)]"
                )
              )
          ]
          : [
            menu
              .checkboxItemIndicator({ element: itemIndicator(h, "col-start-1 -ms-0.5", highlighted), value: options.value })
              ?.children(tick(h)),
            h.span.class("col-start-2").children(children)
          ]),
      "menu-checkbox-item",
      "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default items-center gap-2 rounded-sm py-1 ps-2 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      isSwitch ? "grid-cols-[1fr_auto] gap-4 pe-1.5" : "grid-cols-[.75rem_1fr] pe-4",
      options.class
    ),
    value: options.value,
    closeOnClick: options.closeOnClick
  })
}

/** The group around radio items. The chosen one has `checked: true` in the menu's `items`. */
export const MenuRadioGroup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "radioGroup">,
  options: ClassOption = {}
) => menu.radioGroup(styled(h.div, "menu-radio-group", options.class))

/** An item with a tick while it is the chosen one of its `MenuRadioGroup`. */
export const MenuRadioItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "radioItem" | "radioItemIndicator" | "highlighted">,
  options: ItemOptions
) =>
  menu.radioItem({
    element: styled(
      divAround(h, (children) => [
        menu
          .radioItemIndicator({ element: itemIndicator(h, "col-start-1 -ms-0.5", menu.highlighted === options.value), value: options.value })
          ?.children(tick(h)),
        h.span.class("col-start-2").children(children)
      ]),
      "menu-radio-item",
      "grid min-h-8 in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] cursor-default grid-cols-[.75rem_1fr] items-center gap-2 rounded-sm py-1 ps-2 pe-4 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      options.class
    ),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/** The small heading of a `MenuGroup` with the same `group`. */
export const MenuGroupLabel = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "groupLabel">,
  options: ClassOption & {
    readonly group: string
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
  }
) =>
  menu.groupLabel({
    element: styled(
      h.div,
      "menu-label",
      "px-2 py-1.5 font-medium text-muted-foreground text-xs data-inset:ps-9 sm:data-inset:ps-8",
      options.class
    ).attrs({ "aria-hidden": "true", "data-inset": insetAttr(options.inset) }),
    group: options.group
  })

/** The line between two runs of items. */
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
 * The item of `menu` that opens `submenu`, a kit `Menu` drawn inside the
 * popup with this item's `value` as its `parentItem`. How it opens is the submenu's own
 * props, `openOnHover` (on unless `false`), `delay` and `closeDelay`. The
 * item's `disabled` goes with it in the parent's `items`.
 */
export const MenuSubTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "item">,
  submenu: Pick<MenuParts, "submenuTrigger">,
  options: ClassOption & {
    /** The item's `value` in the parent menu's `items`, and the submenu's `parentItem`. */
    readonly value: string
    /** Lines the label up with items that have an icon. Leave it out for none: any value indents, `false` too. */
    readonly inset?: boolean | undefined
  }
) =>
  menu.item({
    element: submenu.submenuTrigger(
      styled(
        h.div.forward((node) =>
          node.children(ChevronRightIcon(h, { class: "ms-auto -me-0.5 opacity-80 rtl:rotate-180" }))
        ),
        "menu-sub-trigger",
        "flex min-h-8 items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-popup-open:bg-accent data-inset:ps-8 data-highlighted:text-accent-foreground data-popup-open:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm [&>svg:not(:last-child)]:-mx-0.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
        options.class
      ).attr("data-inset", insetAttr(options.inset))
    ),
    value: options.value
  })

/** A submenu's box, as `MenuPopup`. Spread `menuSubDefaults` into the submenu's `props`. */
export const MenuSubPopup = <Msg>(
  h: Html.H<Msg>,
  submenu: MenuPopupParts,
  options: MenuPopupOptions = {}
) => menuPopup(h, submenu, { ...popupDesign, slot: "menu-sub-content" }, options)

/** The same parts under their `DropdownMenu` names. */
export {
  MenuCheckboxItem as DropdownMenuCheckboxItem,
  MenuCreateHandle as DropdownMenuCreateHandle,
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
