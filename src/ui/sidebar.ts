import { cn } from "#lib/cn"
import { type ClassOption, type ElementOf, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import { PanelLeftIcon } from "#lib/icons"
import { Button, type ButtonOptions } from "#ui/button"
import { Input, type InputOptions } from "#ui/input"
import { ScrollArea } from "#ui/scroll-area"
import { Separator, type SeparatorOptions } from "#ui/separator"
import { SheetDescription, SheetHeader, SheetPopup, SheetTitle } from "#ui/sheet"
import { Skeleton } from "#ui/skeleton"
import { tooltipDefaults, TooltipPopup } from "#ui/tooltip"
import { Effect, Schema, Stream } from "effect"
import { Command, Component, Mount, UiSchema, type View } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Dialog, Tooltip, TooltipAlign, TooltipSide } from "effect/ui/kit"

/** What `SidebarProvider`'s `children` and `useSidebar`'s `view` receive. */
export type SidebarParts = Component.Headless.Parts<typeof useSidebar>

/** What the sidebar shares. `open` is for a wide screen, `openMobile` for the sheet that takes its place on a narrow one. */
export interface SidebarContextProps {
  /** `open`, as the `data-state` attribute spells it. */
  readonly state: "expanded" | "collapsed"
  readonly open: boolean
  readonly openMobile: boolean
  readonly isMobile: boolean
}

const mobileQuery = "(max-width: 799px)"

const SidebarContextMessage = UiSchema.TaggedEnum({
  ToggledSidebar: {},
  RequestedOpen: { open: Schema.Boolean },
  RequestedOpenMobile: { open: Schema.Boolean },
  ChangedScreen: { isMobile: Schema.Boolean }
})

const SidebarContextEvents = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean }
})

// A server reads the cookie to draw the sidebar as the user left it.
const SaveSidebarState = Command.make(
  "SaveSidebarState",
  { args: { open: Schema.Boolean } },
  ({ open }) =>
    Effect.sync(() => {
      document.cookie = `sidebar_state=${open}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=strict`
      return Component.noop
    })
)

/**
 * The sidebar's state, which `SidebarProvider` holds. A component below it
 * reads a `SidebarContextProps` with `reads: { sidebar: SidebarContext }`, and
 * changes it from its `update`:
 * `$.send(SidebarContext, { _tag: "RequestedOpenMobile", open: false })`. To draw
 * parts of the sidebar in such a component, use `useSidebar`.
 */
export const SidebarContext = Html.component({
  name: "SidebarContext",
  props: Schema.Struct({
    defaultOpen: Schema.optional(Schema.Boolean),
    open: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ open: Schema.Boolean, openMobile: Schema.Boolean, isMobile: Schema.Boolean }),
  message: SidebarContextMessage,
  events: SidebarContextEvents,
  shares: {
    value: ({ model, props }): SidebarContextProps => {
      const open = props.open ?? model.open
      return { ...model, open, state: open ? "expanded" : "collapsed" }
    },
    receives: ["ToggledSidebar", "RequestedOpen", "RequestedOpenMobile"]
  },
  restore: false
}).make({
  init: ({ props }) => ({
    open: props.defaultOpen ?? true,
    openMobile: false,
    // Read before the first render, so a narrow screen never draws the wide sidebar. The server has no screen.
    isMobile: typeof window !== "undefined" && window.matchMedia(mobileQuery).matches
  }),
  update: ($, message) => {
    const goTo = (open: boolean) =>
      $.evolve({ open }).run(SaveSidebarState.make({ open })).emit(SidebarContextEvents.ChangedOpen({ open }))
    return SidebarContextMessage.match(message, {
      ToggledSidebar: () =>
        $.model.isMobile
          ? $.evolve({ openMobile: !$.model.openMobile })
          : goTo(!($.props.open ?? $.model.open)),
      RequestedOpen: ({ open }) => goTo(open),
      RequestedOpenMobile: ({ open }) => $.evolve({ openMobile: open }),
      ChangedScreen: ({ isMobile }) => $.evolve({ isMobile })
    })
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery(mobileQuery, (isMobile) => SidebarContextMessage.ChangedScreen({ isMobile })),
    HtmlSubscription.shortcuts([
      // `whileModal`, as the sheet is a modal it closes.
      { key: "b", mod: true, message: SidebarContextMessage.ToggledSidebar(), whileModal: true, whileTyping: true }
    ])
  ]
})

const SidebarTooltip = Schema.Struct({
  children: Schema.String,
  class: Schema.optional(Schema.String),
  side: Schema.optional(TooltipSide),
  align: Schema.optional(TooltipAlign),
  sideOffset: Schema.optional(Schema.Finite)
})
type SidebarTooltip = typeof SidebarTooltip.Type

const UseSidebarMessage = UiSchema.TaggedEnum({
  ToggledSidebar: {},
  RequestedOpen: { open: Schema.Boolean },
  RequestedOpenMobile: { open: Schema.Boolean },
  ReachedMenuButton: { id: Schema.String, tooltip: SidebarTooltip },
  ChangedShownMenuButton: { id: Schema.String, tooltip: SidebarTooltip },
  RequestedOpenTooltip: { id: Schema.NullOr(Schema.String) },
  RequestedCloseTooltip: {}
})

// Lives as long as the button's element, so it knows the button the tooltip shows for when its text or its id change.
const FollowMenuButton = Mount.makeStream(
  "FollowMenuButton",
  { args: { id: Schema.String, tooltip: SidebarTooltip, shown: Schema.Boolean } },
  (_button: HTMLElement, args, changes) =>
    changes.pipe(
      Stream.mapAccum(() => args, (last, next) => [
        next,
        // A button that gets another id stops being `shown`, as does one whose tooltip closes: the id tells them apart.
        next.shown || (last.shown && next.id !== last.id)
          ? [UseSidebarMessage.ChangedShownMenuButton({ id: next.id, tooltip: next.tooltip })]
          : []
      ])
    )
)

/**
 * The parts of the sidebar, for a component of its own below a `SidebarProvider`:
 * `useSidebar(h, { view: (sidebar) => h.div.class("contents").children(Sidebar(h, sidebar)?.children(...)) })`.
 *
 * One `sidebar` draws one `Sidebar`: for a second one on the other side of the
 * page, draw each in its own `useSidebar`, told apart by `key`.
 */
export const useSidebar = Html.component({
  name: "useSidebar",
  // One tooltip serves all the menu buttons. `tooltips` is what it says for the button it shows for, or last did, and
  // for the one reached since.
  model: Schema.Struct({
    tooltips: Schema.Record(Schema.String, SidebarTooltip),
    tooltipOpen: Schema.Boolean,
    tooltipId: Schema.NullOr(Schema.String)
  }),
  message: UseSidebarMessage,
  // The tooltip asks for nothing while it is disabled, so one left open would show again with the next collapse.
  reads: { sidebar: { provider: SidebarContext, onChange: () => UseSidebarMessage.RequestedCloseTooltip() } },
  restore: false
}).make({
  init: () => ({ tooltips: {}, tooltipOpen: false, tooltipId: null }),
  update: {
    ToggledSidebar: ($, message) => $.send(SidebarContext, message),
    RequestedOpen: ($, message) => $.send(SidebarContext, message),
    RequestedOpenMobile: ($, message) => $.send(SidebarContext, message),
    ReachedMenuButton: ($, { id, tooltip }) => {
      const { tooltipId, tooltips } = $.model
      const last = tooltipId === null ? undefined : tooltips[tooltipId]
      const shown = tooltipId === null || last === undefined ? {} : { [tooltipId]: last }
      return $.evolve({ tooltips: { ...shown, [id]: tooltip } })
    },
    ChangedShownMenuButton: ($, { id, tooltip }) =>
      $.evolve({ tooltipId: id, tooltips: { ...$.model.tooltips, [id]: tooltip } }),
    RequestedOpenTooltip: ($, { id }) => $.evolve({ tooltipOpen: true, tooltipId: id }),
    RequestedCloseTooltip: ($) => $.evolve({ tooltipOpen: false })
  },
  parts: (p, model) => {
    const { isMobile, openMobile, state } = p.reads.sidebar
    const shown = model.tooltipId === null ? undefined : model.tooltips[model.tooltipId]
    return p.child(Dialog, {
      props: { open: isMobile && openMobile },
      onEmit: (event) =>
        event._tag === "RequestedClose" ? UseSidebarMessage.RequestedOpenMobile({ open: false }) : undefined,
      parts: (sheet) =>
        p.child(Tooltip, {
          props: {
            open: model.tooltipOpen,
            triggerId: model.tooltipId,
            disabled: state === "expanded" || isMobile,
            side: shown?.side ?? "right",
            align: shown?.align,
            sideOffset: shown?.sideOffset ?? tooltipDefaults.sideOffset
          },
          onEmit: {
            RequestedOpen: ({ triggerId }) => UseSidebarMessage.RequestedOpenTooltip({ id: triggerId }),
            RequestedClose: () => UseSidebarMessage.RequestedCloseTooltip()
          },
          parts: (tooltip) => ({
            ...p.reads.sidebar,
            /** Makes a press toggle the sidebar, or the sheet on a narrow screen: `sidebar.toggleSidebar(h.button)`. */
            toggleSidebar: p.part("button", (b) => b.on("click", UseSidebarMessage.ToggledSidebar())),
            /** Makes a press open or close the sidebar: `sidebar.setOpen(h.button, false)`. */
            setOpen: p.part(["button", "a"], (b, open: boolean) =>
              b.on("click", UseSidebarMessage.RequestedOpen({ open }))),
            /** Makes a press open or close the sheet: `sidebar.setOpenMobile(h.a.attr("href", "/"), false)`. */
            setOpenMobile: p.part(["button", "a"], (b, open: boolean) =>
              b.on("click", UseSidebarMessage.RequestedOpenMobile({ open }))),
            /** The parts of the sheet `Sidebar` draws on a narrow screen. */
            sheet,
            /** The parts of the tooltip the menu buttons share, which `Sidebar` draws. */
            tooltip,
            /** The tooltip of the button it shows for, or last did. */
            shownTooltip: shown,
            /** The `id` of a menu button that has none of its own, from where it goes or what its tooltip says. */
            menuButtonId: (name: string) =>
              p.id("menu-button", name),
            /** Tells the tooltip what it says for a menu button, once the pointer or a visible focus is on it. */
            describe: p.part(["button", "a"], (b, id: string, tooltip: SidebarTooltip) => {
              const reached = UseSidebarMessage.ReachedMenuButton({ id, tooltip })
              return b
                .on("pointerenter", reached)
                // Any other focus opens nothing, and the tooltip may be about to open for the button under the pointer.
                .on("focus", ({ focusVisible }) =>
                  focusVisible ? reached : undefined)
                .onMount(FollowMenuButton({ id, tooltip, shown: model.tooltipOpen && model.tooltipId === id }))
            })
          })
        })
    })
  }
})

/**
 * The frame around a sidebar and its page. It keeps the sidebar's state, toggles
 * it with Ctrl+B or Cmd+B and remembers it in the `sidebar_state` cookie:
 *
 * ```ts
 * SidebarProvider(h, {
 *   children: (sidebar) => [
 *     Sidebar(h, sidebar)?.children(SidebarContent(h, { children: [...] })),
 *     SidebarInset(h).children(SidebarTrigger(h, sidebar))
 *   ]
 * })
 * ```
 */
export const SidebarProvider = <Msg, C extends View.Children<Msg>>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> & {
    /** Tells two providers of one view apart. */
    readonly key?: string | undefined
    /** Whether the sidebar starts open. It does unless `false`. */
    readonly defaultOpen?: boolean | undefined
    /** Whether the sidebar is open, when your Model holds it. Store what `onOpenChange` asks for. */
    readonly open?: boolean | undefined
    /** The message for a sidebar that opened or closed on a wide screen. */
    readonly onOpenChange?: ((open: boolean) => NoInfer<Msg> | undefined) | undefined
    /** `--sidebar-width` is `"16rem"` and `--sidebar-width-icon` `"3rem"` unless set here. */
    readonly style?: Readonly<Record<string, string>> | undefined
    readonly children: (sidebar: SidebarParts) => C
  }
) =>
  SidebarContext(h, {
    key: options.key,
    props: { defaultOpen: options.defaultOpen, open: options.open },
    onEmit: { ChangedOpen: ({ open }) => options.onOpenChange?.(open) },
    view: () =>
      useSidebar(h, {
        view: (sidebar) =>
          styled(
            options.element ?? h.div,
            "sidebar-wrapper",
            "group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar",
            options.class
          )
            .style({ "--sidebar-width": "16rem", "--sidebar-width-icon": "3rem", ...options.style })
            .children(options.children(sidebar))
      })
  })

const menuButtonTooltip = <Msg>(h: Html.H<Msg>, sidebar: SidebarParts) =>
  TooltipPopup(h, sidebar.tooltip, { class: sidebar.shownTooltip?.class })
    .children(sidebar.shownTooltip?.children ?? "")

/**
 * The sidebar. On a narrow screen it is a sheet, so it is `undefined` while
 * that is closed: chain with `?.`, as in
 * `Sidebar(h, sidebar, { collapsible: "icon" })?.children(SidebarHeader(h), SidebarContent(h, { children: [...] }))`.
 * `class` is for the box at the edge of the screen, and what is chained reaches the one inside it.
 */
export const Sidebar = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: ClassOption & {
    /** `"left"` unless set. */
    readonly side?: "left" | "right" | undefined
    /** `"floating"` draws it as a card, `"inset"` draws the page as one. `"sidebar"` unless set. */
    readonly variant?: "sidebar" | "floating" | "inset" | undefined
    /** What a collapsed sidebar does: slides away (`"offcanvas"`, the default), keeps its icons, or never collapses. */
    readonly collapsible?: "offcanvas" | "icon" | "none" | undefined
  } = {}
) => {
  const side = options.side ?? "left"
  const variant = options.variant ?? "sidebar"
  const collapsible = options.collapsible ?? "offcanvas"

  if (collapsible === "none") {
    return styled(
      h.div,
      "sidebar",
      "flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground",
      options.class
    ).children(menuButtonTooltip(h, sidebar))
  }

  if (sidebar.isMobile) {
    const popup = SheetPopup(h, sidebar.sheet, {
      class: "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
      side
    })
    if (popup === undefined) return undefined
    return h.div.class("flex h-full w-full flex-col").forward((content) =>
      popup
        .attrs({ "data-mobile": "true", "data-sidebar": "sidebar", "data-slot": "sidebar" })
        .style({ "--sidebar-width": "18rem" })
        .children(
          SheetHeader(h, { class: "sr-only" }).children(
            SheetTitle(h, sidebar.sheet).children("Sidebar"),
            SheetDescription(h, sidebar.sheet).children("Displays the mobile sidebar.")
          ),
          content
        )
    )
  }

  const framed = variant === "floating" || variant === "inset"
  return styled(
    h.div,
    "sidebar-inner",
    "flex h-full w-full flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow-sm/5"
  )
    .attr("data-sidebar", "sidebar")
    .forward((inner) =>
      styled(h.div, "sidebar", "group peer hidden text-sidebar-foreground md:block")
        .attrs({
          "data-collapsible": sidebar.state === "collapsed" ? collapsible : "",
          "data-side": side,
          "data-state": sidebar.state,
          "data-variant": variant
        })
        .children(
          // Keeps the page clear of the sidebar, which is out of the flow.
          styled(
            h.div,
            "sidebar-gap",
            "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear",
            "group-data-[collapsible=offcanvas]:w-0",
            "group-data-[side=right]:rotate-180",
            framed
              ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
          ),
          styled(
            h.div,
            "sidebar-container",
            "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex",
            side === "left"
              ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]"
              : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
            framed
              ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
            options.class
          ).children(inner, menuButtonTooltip(h, sidebar))
        )
    )
}

/** The button that toggles the sidebar, with the options of `Button`. Its `onPress` is sent as well. */
export const SidebarTrigger = <Msg>(h: Html.H<Msg>, sidebar: SidebarParts, options: ButtonOptions<Msg> = {}) => {
  const trigger = styled(h.button, "sidebar-trigger").attr("data-sidebar", "trigger")
  // A disabled button that stays focusable still receives clicks.
  const disabled = options.loading === true || options.props?.disabled === true
  return Button(h, {
    ...options,
    class: cn("size-7", options.class),
    element: disabled ? trigger : sidebar.toggleSidebar(trigger),
    size: options.size ?? "icon",
    variant: options.variant ?? "ghost"
  }).children(PanelLeftIcon(h), h.span.class("sr-only").children("Toggle Sidebar"))
}

/** A thin strip along the sidebar's edge that toggles it. Draw it as the `Sidebar`'s last child. */
export const SidebarRail = <Msg>(h: Html.H<Msg>, sidebar: SidebarParts, options: ClassOption = {}) =>
  sidebar.toggleSidebar(
    styled(
      h.button,
      "sidebar-rail",
      "absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border group-data-[side=left]:-right-4 group-data-[side=right]:left-0 sm:flex",
      "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
      "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
      "group-data-[collapsible=offcanvas]:translate-x-0 hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:after:left-full",
      "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
      "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
      options.class
    ).attrs({
      "aria-label": "Toggle Sidebar",
      "data-sidebar": "rail",
      tabindex: "-1",
      title: "Toggle Sidebar",
      type: "button"
    })
  )

/** The page beside the sidebar, a `<main>`. Draw it right after the `Sidebar`. */
export const SidebarInset = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.main,
    "sidebar-inset",
    "relative flex w-full flex-1 flex-col bg-background",
    "md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ms-2 md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ms-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm/5",
    options.class
  )

/** A text input for the sidebar, such as a search, with the options of `Input`. */
export const SidebarInput = <Msg, R = never>(h: Html.H<Msg>, options: InputOptions<Msg, R> = {}) =>
  Input(h, { ...options, class: cn("h-8 w-full bg-background shadow-none", options.class) })
    .attrs({ "data-sidebar": "input", "data-slot": "sidebar-input" })

const sidebarPart =
  (name: string, slot: string, ...classes: ReadonlyArray<string>) => <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
    styled(h.div, slot, ...classes, options.class).attr("data-sidebar", name)

/** What stays at the top of the sidebar, such as a logo or a `SidebarInput`. Draw it before the `SidebarContent`. */
export const SidebarHeader = sidebarPart("header", "sidebar-header", "flex flex-col gap-2 p-2")

/** What stays at the bottom of the sidebar, such as the account. Draw it after the `SidebarContent`. */
export const SidebarFooter = sidebarPart("footer", "sidebar-footer", "flex flex-col gap-2 p-2")

/** A line between two parts of the sidebar, with the options of `Separator`. */
export const SidebarSeparator = <Msg, R = never>(h: Html.H<Msg>, options: SeparatorOptions<Msg, R> = {}) =>
  Separator(h, { ...options, class: cn("mx-2 w-auto bg-sidebar-border", options.class) })
    .attrs({ "data-sidebar": "separator", "data-slot": "sidebar-separator" })

/** The `SidebarGroup`s, between the header and the footer. They scroll when they are taller than the room left. */
export const SidebarContent = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<ElementOf<Msg, "div">> & {
    /** Tells two contents of one view apart. */
    readonly key?: string | undefined
    readonly children?: C | undefined
  } = {}
) =>
  ScrollArea(h, {
    key: options.key,
    class: "min-h-0 flex-1",
    fill: true,
    overscrollContain: true,
    scrollFade: true,
    children: [
      styled(
        options.element ?? h.div,
        "sidebar-content",
        "flex h-full flex-col gap-2 group-data-[collapsible=icon]:overflow-hidden",
        options.class
      )
        .attr("data-sidebar", "content")
        .children(options.children ?? [])
    ]
  })

/** A section of the `SidebarContent`: a `SidebarGroupLabel`, then a `SidebarGroupContent`. */
export const SidebarGroup = sidebarPart("group", "sidebar-group", "relative flex w-full min-w-0 flex-col p-2")

/** A group's title. For a link, `SidebarGroupLabel(h, { element: h.a.attr("href", "/teams") }).children("Teams")`. */
export const SidebarGroupLabel = <Msg, E extends Styleable = Html.H<Msg>["div"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.div),
    "sidebar-group-label",
    "flex h-8 shrink-0 items-center rounded-lg px-2 font-medium text-sidebar-foreground text-xs outline-hidden ring-sidebar-ring transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
    "group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
    options.class
  ).attr("data-sidebar", "group-label")

// A larger hit area for a small button on a narrow screen.
const hitArea = "after:absolute after:-inset-2 md:after:hidden"

/** An icon button in the group's top corner. Name it with an `aria-label`. */
export const SidebarGroupAction = <Msg, E extends Styleable = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.button.attr("type", "button")),
    "sidebar-group-action",
    "absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-lg p-0 text-sidebar-foreground outline-hidden ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 [&>svg:not([class*='size-'])]:size-4 [&>svg]:shrink-0",
    hitArea,
    "group-data-[collapsible=icon]:hidden",
    options.class
  ).attr("data-sidebar", "group-action")

/** What a group holds below its title, usually a `SidebarMenu`. */
export const SidebarGroupContent = sidebarPart("group-content", "sidebar-group-content", "w-full text-sm")

/** A list of `SidebarMenuItem`s. */
export const SidebarMenu = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.ul, "sidebar-menu", "flex w-full min-w-0 flex-col gap-1", options.class).attr("data-sidebar", "menu")

/**
 * A row of the menu: a `SidebarMenuButton`, then its `SidebarMenuAction`,
 * `SidebarMenuBadge` or `SidebarMenuSub`. They style each other as siblings, so
 * for one that opens a popup call the kit component around the row:
 *
 * ```ts
 * Menu(h, { ..., view: (menu) =>
 *   SidebarMenuItem(h).children(
 *     SidebarMenuButton(h, sidebar).children(h.span("Drafts")),
 *     SidebarMenuAction(h, { element: MenuTrigger(h, menu) }).children("…"),
 *     MenuPopup(h, menu).children(...)
 *   )
 * })
 * ```
 */
export const SidebarMenuItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.li, "sidebar-menu-item", "group/menu-item relative", options.class).attr("data-sidebar", "menu-item")

const menuButtonBase =
  "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-lg p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pe-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg:not([class*='size-'])]:size-4 [&>svg]:shrink-0"

const menuButtonSizes = {
  default: "h-8 text-sm",
  lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!",
  sm: "h-7 text-xs"
} as const

const menuButtonVariants = {
  default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
  outline:
    "bg-background shadow-[0_0_0_1px_hsl(var(--sidebar-border))] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_hsl(var(--sidebar-accent))]"
} as const

export type SidebarMenuButtonSize = keyof typeof menuButtonSizes
export type SidebarMenuButtonVariant = keyof typeof menuButtonVariants

/**
 * The button of a menu row: an icon and a `<span>` with its name. For a link,
 * `SidebarMenuButton(h, sidebar, { element: h.a.attr("href", "/search"), tooltip: "Search" }).children(SearchIcon(h), h.span("Search"))`.
 *
 * Two buttons with the same `tooltip`, or two links to the same place, each need
 * an `id` on their `element`: the tooltip tells its buttons apart by it.
 */
export const SidebarMenuButton = <Msg, E extends Styleable<"button" | "a"> = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: ClassOption & ElementOption<E> & {
    /** Marks the page the user is on. */
    readonly isActive?: boolean | undefined
    readonly variant?: SidebarMenuButtonVariant | undefined
    readonly size?: SidebarMenuButtonSize | undefined
    /**
     * The name shown beside the icon while the sidebar is collapsed to its
     * icons. For one that holds more than a text, or that shows beside an
     * expanded sidebar too, call the kit's `Tooltip` around the row instead.
     */
    readonly tooltip?: string | SidebarTooltip | undefined
  } = {}
): ReturnType<E["attr"]> => {
  const size = options.size ?? "default"
  const button = styled(
    elementOr(options.element, h.button.attr("type", "button")),
    "sidebar-menu-button",
    menuButtonBase,
    menuButtonSizes[size],
    menuButtonVariants[options.variant ?? "default"],
    options.class
  ).attrs({ "data-active": String(options.isActive === true), "data-sidebar": "menu-button", "data-size": size })
  if (!options.tooltip) return button
  const tooltip = typeof options.tooltip === "string" ? { children: options.tooltip } : options.tooltip
  // Where a link goes stays the same while its text changes.
  const id = button.elementAttrs["id"] ?? sidebar.menuButtonId(button.elementAttrs["href"] ?? tooltip.children)
  return sidebar.describe(sidebar.tooltip.trigger(button.attr("id", id)), id, tooltip)
}

/** An icon button at the end of a menu row. Name it with an `aria-label`. */
export const SidebarMenuAction = <Msg, E extends Styleable = Html.H<Msg>["button"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> & {
    /** Shows it only while the row is hovered or focused, on a wide screen. */
    readonly showOnHover?: boolean | undefined
  } = {}
): ReturnType<E["attr"]> =>
  styled(
    elementOr(options.element, h.button.attr("type", "button")),
    "sidebar-menu-action",
    "absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-lg p-0 text-sidebar-foreground outline-hidden ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 peer-hover/menu-button:text-sidebar-accent-foreground [&>svg:not([class*='size-'])]:size-4 [&>svg]:shrink-0",
    hitArea,
    "peer-data-[size=sm]/menu-button:top-1",
    "peer-data-[size=default]/menu-button:top-1.5",
    "peer-data-[size=lg]/menu-button:top-2.5",
    "group-data-[collapsible=icon]:hidden",
    options.showOnHover === true &&
      "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 peer-data-[active=true]/menu-button:text-sidebar-accent-foreground md:opacity-0",
    options.class
  ).attr("data-sidebar", "menu-action")

/** A count or a short note at the end of a menu row. */
export const SidebarMenuBadge = sidebarPart(
  "menu-badge",
  "sidebar-menu-badge",
  "pointer-events-none absolute right-1 flex h-5 min-w-5 select-none items-center justify-center rounded-lg px-1 font-medium text-sidebar-foreground text-xs tabular-nums",
  "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[active=true]/menu-button:text-sidebar-accent-foreground",
  "peer-data-[size=sm]/menu-button:top-1",
  "peer-data-[size=default]/menu-button:top-1.5",
  "peer-data-[size=lg]/menu-button:top-2.5",
  "group-data-[collapsible=icon]:hidden"
)

// A mount, so that the width stays the same through renders.
const PickSkeletonWidth = Mount.make("PickSkeletonWidth", {}, (skeleton: HTMLElement) =>
  Effect.sync(() => {
    skeleton.style.setProperty("--skeleton-width", `${Math.floor(Math.random() * 40) + 50}%`)
    return Component.noop
  }))

/** A placeholder for a menu row still loading, between 50% and 90% wide. */
export const SidebarMenuSkeleton = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly showIcon?: boolean | undefined } = {}
) =>
  styled(h.div, "sidebar-menu-skeleton", "flex h-8 items-center gap-2 rounded-lg px-2", options.class)
    .attr("data-sidebar", "menu-skeleton")
    .children(
      options.showIcon === true &&
        Skeleton(h, { class: "size-4 rounded-lg" }).attr("data-sidebar", "menu-skeleton-icon"),
      Skeleton(h, { class: "h-4 max-w-(--skeleton-width) flex-1" })
        .attr("data-sidebar", "menu-skeleton-text")
        .onMount(PickSkeletonWidth())
    )

/** The nested menu of a row, a list of `SidebarMenuSubItem`s. Draw it after the row's button. */
export const SidebarMenuSub = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(
    h.ul,
    "sidebar-menu-sub",
    "mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-sidebar-border border-l px-2.5 py-0.5",
    "group-data-[collapsible=icon]:hidden",
    options.class
  ).attr("data-sidebar", "menu-sub")

/** A row of a `SidebarMenuSub`, around its `SidebarMenuSubButton`. */
export const SidebarMenuSubItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.li, "sidebar-menu-sub-item", "group/menu-sub-item relative", options.class)
    .attr("data-sidebar", "menu-sub-item")

/** The link of a nested row: `SidebarMenuSubButton(h).attr("href", "/team").children(h.span("Team"))`. */
export const SidebarMenuSubButton = <Msg, E extends Styleable = Html.H<Msg>["a"]>(
  h: Html.H<Msg>,
  options: ClassOption & ElementOption<E> & {
    readonly size?: "sm" | "md" | undefined
    /** Marks the page the user is on. */
    readonly isActive?: boolean | undefined
  } = {}
): ReturnType<E["attr"]> => {
  const size = options.size ?? "md"
  return styled(
    elementOr(options.element, h.a),
    "sidebar-menu-sub-button",
    "flex h-8 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-lg px-2 text-sidebar-foreground outline-hidden ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 sm:h-7 [&>span:last-child]:truncate [&>svg:not([class*='size-'])]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground",
    "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
    size === "sm" ? "text-xs" : "text-sm",
    "group-data-[collapsible=icon]:hidden",
    options.class
  ).attrs({ "data-active": String(options.isActive === true), "data-sidebar": "menu-sub-button", "data-size": size })
}
