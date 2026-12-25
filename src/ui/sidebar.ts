import { Effect, Schema, Stream } from "effect"
import { Command, Component, Mount, UiSchema, View } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import {
  Dialog,
  type SeparatorElement,
  type SeparatorProps,
  Tooltip,
  TooltipAlign,
  TooltipSide
} from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"
import { PanelLeftIcon } from "#lib/icons"
import { Button, type ButtonOptions } from "#ui/button"
import { Input, type InputOptions } from "#ui/input"
import { ScrollArea } from "#ui/scroll-area"
import { Separator } from "#ui/separator"
import { SheetDescription, SheetHeader, SheetPopup, SheetTitle } from "#ui/sheet"
import { Skeleton } from "#ui/skeleton"
import { tooltipDefaults, TooltipPopup } from "#ui/tooltip"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"
const MOBILE_QUERY = "(max-width: 799px)"

interface ClassOption {
  readonly class?: string | undefined
}

type DivElement<Msg> = ReturnType<Html.H<Msg>["div"]["attr"]>
type ButtonBuilder<Msg> = ReturnType<Html.H<Msg>["button"]["attr"]>
type LinkBuilder<Msg> = ReturnType<Html.H<Msg>["a"]["attr"]>

// --- state --------------------------------------------------------------------

/**
 * What the sidebar shares: `open` on a wide screen, `openMobile` for the sheet
 * that takes its place on a narrow one (`isMobile`), and `state`, which is
 * `open` as the `data-state` attribute spells it.
 */
export interface SidebarContextProps {
  readonly state: "expanded" | "collapsed"
  readonly open: boolean
  readonly openMobile: boolean
  readonly isMobile: boolean
}

const SidebarContextMessage = UiSchema.TaggedEnum({
  ToggledSidebar: {},
  RequestedOpen: { open: Schema.Boolean },
  RequestedOpenMobile: { open: Schema.Boolean },
  ChangedScreen: { isMobile: Schema.Boolean }
})

const SidebarContextEvents = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean }
})

// Read before the first render, so a narrow screen never draws the wide sidebar. The server has no screen, and a
// page it rendered keeps what it drew until `onMediaQuery` reports.
const isMobileNow = (): boolean => typeof window !== "undefined" && window.matchMedia?.(MOBILE_QUERY).matches === true

// The server reads the cookie to draw the sidebar as the user left it.
const SaveSidebarState = Command.make(
  "SaveSidebarState",
  { args: { open: Schema.Boolean } },
  ({ open }) =>
    Effect.sync(() => {
      document.cookie =
        `${SIDEBAR_COOKIE_NAME}=${open}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; samesite=strict`
      return Component.noop
    })
)

/**
 * The sidebar's state: whether it is open, on a wide and on a narrow screen.
 * `SidebarProvider` draws it, so you rarely call it. A component below a
 * `SidebarProvider` lists it in `reads` to read a `SidebarContextProps`, and
 * sends it messages from its `update`:
 *
 * ```ts
 * reads: { sidebar: SidebarContext }
 * // in `update`, once a link was followed:
 * ClickedLink: ($) => $.send(SidebarContext, { _tag: "RequestedOpenMobile", open: false })
 * ```
 *
 * It takes `ToggledSidebar`, `RequestedOpen` and `RequestedOpenMobile`. To draw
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
      return { state: open ? "expanded" : "collapsed", open, openMobile: model.openMobile, isMobile: model.isMobile }
    },
    receives: ["ToggledSidebar", "RequestedOpen", "RequestedOpenMobile"]
  },
  restore: false
}).make({
  init: ({ props }) => ({ open: props.defaultOpen ?? true, openMobile: false, isMobile: isMobileNow() }),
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
    HtmlSubscription.onMediaQuery(MOBILE_QUERY, (isMobile) => SidebarContextMessage.ChangedScreen({ isMobile })),
    HtmlSubscription.onDocument(
      "keydown",
      ({ ctrl, key, meta }) =>
        key === SIDEBAR_KEYBOARD_SHORTCUT && (meta || ctrl) ? SidebarContextMessage.ToggledSidebar() : undefined,
      { preventDefault: true }
    )
  ]
})

/**
 * The tooltip of a `SidebarMenuButton`: its text as `children`, and where and
 * how it shows beside the button.
 */
export const SidebarTooltip = Schema.Struct({
  children: Schema.String,
  class: Schema.optional(Schema.String),
  /** `"right"` unless set. */
  side: Schema.optional(TooltipSide),
  /** `"center"` unless set. */
  align: Schema.optional(TooltipAlign),
  /** `4` unless set. */
  sideOffset: Schema.optional(Schema.Number)
})
export type SidebarTooltip = typeof SidebarTooltip.Type

const UseSidebarMessage = UiSchema.TaggedEnum({
  ClickedToggle: {},
  ClickedOpen: { open: Schema.Boolean },
  ClickedOpenMobile: { open: Schema.Boolean },
  RequestedCloseSheet: {},
  ReachedMenuButton: { id: Schema.String, tooltip: SidebarTooltip },
  ChangedShownMenuButton: { id: Schema.String, tooltip: SidebarTooltip },
  RequestedOpenTooltip: { id: Schema.NullOr(Schema.String) },
  RequestedCloseTooltip: {},
  ChangedSidebar: {}
})

const sameTooltip = Schema.toEquivalence(SidebarTooltip)

// Lives as long as the button's element, so it knows the button the tooltip shows for when its text or its id change.
const FollowMenuButton = Mount.makeStream(
  "FollowMenuButton",
  { args: { id: Schema.String, tooltip: SidebarTooltip, shown: Schema.Boolean } },
  (_button: HTMLElement, args, changes) => {
    let last = args
    return changes.pipe(
      Stream.filter((next) => {
        const { id, shown, tooltip } = last
        last = next
        return shown && (id !== next.id || !sameTooltip(tooltip, next.tooltip))
      }),
      Stream.map(({ id, tooltip }) => UseSidebarMessage.ChangedShownMenuButton({ id, tooltip }))
    )
  }
)

const closureNode = () => View.text("")

/**
 * Numbers the menu buttons of one name in the order they are drawn, so each has
 * an id of its own. A button is known by the `view` closure that drew it and
 * its place among that closure's buttons of the name: a closure below, such as
 * a collapsible's, can draw its buttons again by itself, and they keep their
 * numbers.
 */
const menuButtonNumbers = () => {
  const known = new Map<string, Array<{ readonly closure: object; readonly place: number }>>()
  const drawing = new Map<object, Map<string, number>>()
  return <Msg>(h: Html.H<Msg>, name: string): number => {
    // `h.lazy` gives each closure the same node at every render, so the node stands for the closure.
    const closure = h.lazy(closureNode)
    let places = drawing.get(closure)
    if (places === undefined) {
      drawing.set(closure, places = new Map())
      // A closure is drawn in one go: the next time counts from the start.
      queueMicrotask(() => drawing.delete(closure))
    }
    const place = places.get(name) ?? 0
    places.set(name, place + 1)
    let buttons = known.get(name)
    if (buttons === undefined) known.set(name, buttons = [])
    const number = buttons.findIndex((button) => button.closure === closure && button.place === place)
    return number === -1 ? buttons.push({ closure, place }) - 1 : number
  }
}

/**
 * The parts of the sidebar, for a component of its own below a
 * `SidebarProvider`: `useSidebar(h, { view: (sidebar) => Sidebar(h, sidebar)?.children(...) })`.
 * What `view` receives is what `SidebarProvider` hands its `children`.
 *
 * One `sidebar` draws one `Sidebar`: with a second one on the other side of the
 * page, draw each in its own `useSidebar`, told apart by `key`.
 */
export const useSidebar = Html.component({
  name: "useSidebar",
  // One tooltip serves all the menu buttons. `tooltips` is what it says for each one the pointer or the focus reached.
  model: Schema.Struct({
    tooltips: Schema.Record(Schema.String, SidebarTooltip),
    tooltipOpen: Schema.Boolean,
    tooltipId: Schema.NullOr(Schema.String)
  }),
  message: UseSidebarMessage,
  // The tooltip asks for nothing while it is disabled, so one left open would show again with the next collapse.
  reads: { sidebar: { provider: SidebarContext, onChange: () => UseSidebarMessage.ChangedSidebar() } },
  restore: false
}).make({
  init: () => ({ tooltips: {}, tooltipOpen: false, tooltipId: null }),
  update: {
    ClickedToggle: ($) => $.send(SidebarContext, { _tag: "ToggledSidebar" }),
    ClickedOpen: ($, { open }) => $.send(SidebarContext, { _tag: "RequestedOpen", open }),
    ClickedOpenMobile: ($, { open }) => $.send(SidebarContext, { _tag: "RequestedOpenMobile", open }),
    RequestedCloseSheet: ($) => $.send(SidebarContext, { _tag: "RequestedOpenMobile", open: false }),
    ReachedMenuButton: ($, { id, tooltip }) => $.evolve({ tooltips: { ...$.model.tooltips, [id]: tooltip } }),
    ChangedShownMenuButton: ($, { id, tooltip }) =>
      $.evolve({ tooltipId: id, tooltips: { ...$.model.tooltips, [id]: tooltip } }),
    RequestedOpenTooltip: ($, { id }) => $.evolve({ tooltipOpen: true, tooltipId: id }),
    RequestedCloseTooltip: ($) => $.evolve({ tooltipOpen: false }),
    ChangedSidebar: ($) => $.evolve({ tooltipOpen: false })
  },
  parts: (p, model) => {
    const { isMobile, open, openMobile, state } = p.reads.sidebar
    const shown = model.tooltipId === null ? undefined : model.tooltips[model.tooltipId]
    const numberOf = menuButtonNumbers()
    return p.child(Dialog, {
      props: { open: isMobile && openMobile },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => UseSidebarMessage.RequestedCloseSheet(),
        Settled: () => undefined
      },
      parts: (sheet) =>
        p.child(Tooltip, {
          props: {
            open: model.tooltipOpen,
            triggerId: model.tooltipId,
            disabled: state !== "collapsed" || isMobile,
            side: shown?.side ?? "right",
            align: shown?.align ?? "center",
            sideOffset: shown?.sideOffset ?? tooltipDefaults.sideOffset
          },
          onEmit: {
            RequestedOpen: ({ triggerId }) => UseSidebarMessage.RequestedOpenTooltip({ id: triggerId }),
            RequestedClose: () => UseSidebarMessage.RequestedCloseTooltip()
          },
          parts: (tooltip) => ({
            state,
            open,
            openMobile,
            isMobile,
            /** Makes a press toggle the sidebar, or the sheet on a narrow screen: `sidebar.toggleSidebar(h.button)`. */
            toggleSidebar: p.part("button", (b) => b.on("click", UseSidebarMessage.ClickedToggle())),
            /** Makes a press open or close the sidebar: `sidebar.setOpen(h.button, false)`. */
            setOpen: p.part(["button", "a"], (b, open: boolean) => b.on("click", UseSidebarMessage.ClickedOpen({ open }))),
            /** Makes a press open or close the sheet: `sidebar.setOpenMobile(h.a.attr("href", "/"), false)`. */
            setOpenMobile: p.part(
              ["button", "a"],
              (b, open: boolean) => b.on("click", UseSidebarMessage.ClickedOpenMobile({ open }))
            ),
            /** The parts of the sheet `Sidebar` draws on a narrow screen. */
            sheet,
            /** The parts of the tooltip the menu buttons share, which `Sidebar` draws. */
            tooltip,
            /** The tooltip of the button it shows for, or last did. */
            shownTooltip: shown,
            /** The `id` of a menu button that has none of its own, told apart from the others of its `name`. */
            menuButtonId: <Msg>(h: Html.H<Msg>, name: string) => p.id("menu-button", `${numberOf(h, name)}/${name}`),
            /** Tells the tooltip what it says for a menu button, once the pointer or the focus is on it. */
            describe: p.part(["button", "a"], (b, id: string, tooltip: SidebarTooltip) => {
              const reached = UseSidebarMessage.ReachedMenuButton({ id, tooltip })
              return b
                .on("pointerenter", reached)
                .on("focus", reached)
                .onMount(FollowMenuButton({ id, tooltip, shown: model.tooltipOpen && model.tooltipId === id }))
            })
          })
        })
    })
  }
})

/** What `SidebarProvider`'s `children` and `useSidebar`'s `view` receive. */
export type SidebarParts = Component.Headless.Parts<typeof useSidebar>

// --- frame --------------------------------------------------------------------

/** The options of a `SidebarProvider`. */
export interface SidebarProviderOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** Tells two providers drawn by one view apart. */
  readonly key?: string | undefined
  /** Whether the sidebar starts open. It does unless `false`. */
  readonly defaultOpen?: boolean | undefined
  /** Whether the sidebar is open, when your Model holds it. Store what `onOpenChange` asks for. */
  readonly open?: boolean | undefined
  /** The message for a sidebar that opened or closed on a wide screen. */
  readonly onOpenChange?: ((open: boolean) => NoInfer<Msg> | undefined) | undefined
  /** `--sidebar-width` is `"16rem"` and `--sidebar-width-icon` `"3rem"` unless set here. */
  readonly style?: Readonly<Record<string, string>> | undefined
  /** The caller's `h.div`, to give the frame attributes. */
  readonly element?: DivElement<Msg> | undefined
  /** The sidebar and the page beside it, drawn from the sidebar's parts. */
  readonly children: (sidebar: SidebarParts) => C
}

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
  options: SidebarProviderOptions<Msg, C>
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
            .style({
              "--sidebar-width": SIDEBAR_WIDTH,
              "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
              ...options.style
            })
            .children(options.children(sidebar))
      })
  })

const menuButtonTooltip = <Msg>(h: Html.H<Msg>, sidebar: SidebarParts) =>
  TooltipPopup(h, sidebar.tooltip, { class: sidebar.shownTooltip?.class })
    .children(sidebar.shownTooltip?.children ?? "")

/** The side of the page a `Sidebar` is on. */
export type SidebarSide = "left" | "right"
/** How a `Sidebar` is framed. */
export type SidebarVariant = "sidebar" | "floating" | "inset"
/** What a collapsed `Sidebar` does. */
export type SidebarCollapsible = "offcanvas" | "icon" | "none"

/** The options of a `Sidebar`. */
export interface SidebarOptions extends ClassOption {
  /** `"left"` unless set. */
  readonly side?: SidebarSide | undefined
  /** `"floating"` draws it as a card, `"inset"` draws the page as one. `"sidebar"` unless set. */
  readonly variant?: SidebarVariant | undefined
  /** What a collapsed sidebar does: slides away (`"offcanvas"`, the default), keeps its icons, or never collapses. */
  readonly collapsible?: SidebarCollapsible | undefined
}

/**
 * The sidebar. On a narrow screen it is a sheet, so it is `undefined` while
 * that is closed: chain with `?.`, as in
 * `Sidebar(h, sidebar, { collapsible: "icon" })?.children(SidebarHeader(h), SidebarContent(h, { children: [...] }))`.
 */
export const Sidebar = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: SidebarOptions = {}
): DivElement<Msg> | undefined => {
  const side = options.side ?? "left"
  const variant = options.variant ?? "sidebar"
  const collapsible = options.collapsible ?? "offcanvas"

  if (collapsible === "none") {
    return h.div
      .class(cn("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", options.class))
      .attr("data-slot", "sidebar")
      .children(menuButtonTooltip(h, sidebar))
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
        .style({ "--sidebar-width": SIDEBAR_WIDTH_MOBILE })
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
  return h.div
    .class(cn(
      "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex",
      side === "left"
        ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]"
        : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
      // Adjust the padding for floating and inset variants.
      framed
        ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
        : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
      options.class
    ))
    .attr("data-slot", "sidebar-container")
    // What the caller chains lands on the container, and its children in the box inside it.
    .forward((node) => {
      const container = View.build(node, [])
      const layout = h.div.children(
        h.div
          .class(
            "flex h-full w-full flex-col bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:border-sidebar-border group-data-[variant=floating]:shadow-sm/5"
          )
          .attrs({ "data-sidebar": "sidebar", "data-slot": "sidebar-inner" })
          .children(container.children),
        menuButtonTooltip(h, sidebar)
      )
      return h.div
        .class("group peer hidden text-sidebar-foreground md:block")
        .attrs({
          "data-collapsible": sidebar.state === "collapsed" ? collapsible : "",
          "data-side": side,
          "data-slot": "sidebar",
          "data-state": sidebar.state,
          "data-variant": variant
        })
        .children(
          // Keeps the page clear of the sidebar, which is out of the flow.
          h.div
            .class(cn(
              "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear",
              "group-data-[collapsible=offcanvas]:w-0",
              "group-data-[side=right]:rotate-180",
              framed
                ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
                : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
            ))
            .attr("data-slot", "sidebar-gap"),
          { ...container, children: View.build(layout, []).children }
        )
    })
}

/** The options of a `SidebarTrigger`. */
export interface SidebarTriggerOptions<Msg> extends Omit<ButtonOptions<Msg>, "element"> {
  /** The caller's `h.button`, to give it attributes or stack a part on it. */
  readonly element?: ButtonBuilder<Msg> | undefined
}

/** The button that toggles the sidebar. It takes `Button`'s options; `onPress` is sent as well. */
export const SidebarTrigger = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: SidebarTriggerOptions<Msg> = {}
) => {
  const { class: className, element, size, variant, ...rest } = options
  return Button(h, {
    ...rest,
    class: cn("size-7", className),
    element: sidebar.toggleSidebar(
      styled(element ?? h.button, "sidebar-trigger").attr("data-sidebar", "trigger")
    ),
    size: size ?? "icon",
    variant: variant ?? "ghost"
  }).children(PanelLeftIcon(h), h.span.class("sr-only").children("Toggle Sidebar"))
}

/** A thin strip along the sidebar's edge that toggles it. Draw it as the `Sidebar`'s last child. */
export const SidebarRail = <Msg>(h: Html.H<Msg>, sidebar: SidebarParts, options: ClassOption = {}) =>
  sidebar.toggleSidebar(
    h.button
      .class(cn(
        "absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] hover:after:bg-sidebar-border group-data-[side=left]:-right-4 group-data-[side=right]:left-0 sm:flex",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:after:left-full",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        options.class
      ))
      .attrs({
        "aria-label": "Toggle Sidebar",
        "data-sidebar": "rail",
        "data-slot": "sidebar-rail",
        tabindex: "-1",
        title: "Toggle Sidebar",
        type: "button"
      })
  )

/** The page beside the sidebar, a `<main>`. Draw it right after the `Sidebar`. */
export const SidebarInset = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.main
    .class(cn(
      "relative flex w-full flex-1 flex-col bg-background",
      "md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ms-2 md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ms-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm/5",
      options.class
    ))
    .attr("data-slot", "sidebar-inset")

// --- sections -----------------------------------------------------------------

/** A text input for the sidebar, such as a search. It takes `Input`'s options. */
export const SidebarInput = <Msg, R = never>(h: Html.H<Msg>, options: InputOptions<Msg, R> = {}) =>
  Input<Msg, R>(h, { ...options, class: cn("h-8 w-full bg-background shadow-none", options.class) })
    .attrs({ "data-sidebar": "input", "data-slot": "sidebar-input" })

/** What stays at the top of the sidebar, such as a logo or a `SidebarInput`. Draw it before the `SidebarContent`. */
export const SidebarHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("flex flex-col gap-2 p-2", options.class))
    .attrs({ "data-sidebar": "header", "data-slot": "sidebar-header" })

/** What stays at the bottom of the sidebar, such as the account. Draw it after the `SidebarContent`. */
export const SidebarFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("flex flex-col gap-2 p-2", options.class))
    .attrs({ "data-sidebar": "footer", "data-slot": "sidebar-footer" })

/** The options of a `SidebarSeparator`. */
export interface SidebarSeparatorOptions<Msg> extends ClassOption {
  readonly props?: SeparatorProps | undefined
  readonly element?: SeparatorElement<Msg> | undefined
}

/** A line between two parts of the sidebar. It takes `Separator`'s options. */
export const SidebarSeparator = <Msg>(h: Html.H<Msg>, options: SidebarSeparatorOptions<Msg> = {}) =>
  Separator<Msg>(h, { ...options, class: cn("mx-2 w-auto bg-sidebar-border", options.class) })
    .attrs({ "data-sidebar": "separator", "data-slot": "sidebar-separator" })

/** The options of a `SidebarContent`. */
export interface SidebarContentOptions<Msg, C extends View.Children<Msg>> extends ClassOption {
  /** Tells two contents drawn by one view apart. */
  readonly key?: string | undefined
  /** The caller's `h.div`, to give the content's box attributes. */
  readonly element?: DivElement<Msg> | undefined
  /** The `SidebarGroup`s. */
  readonly children?: C | undefined
}

/** The part between the header and the footer. It scrolls when it is taller than the room left. */
export const SidebarContent = <Msg, C extends View.Children<Msg> = []>(
  h: Html.H<Msg>,
  options: SidebarContentOptions<Msg, C> = {}
) =>
  ScrollArea(h, {
    key: options.key ?? "sidebar-content",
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
export const SidebarGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("relative flex w-full min-w-0 flex-col p-2", options.class))
    .attrs({ "data-sidebar": "group", "data-slot": "sidebar-group" })

/**
 * A group's title. Pass `element` to draw it as another tag:
 * `SidebarGroupLabel(h, { element: h.a.attr("href", "/teams") }).children("Teams")`.
 */
export function SidebarGroupLabel<Msg>(h: Html.H<Msg>, options?: ClassOption): DivElement<Msg>
export function SidebarGroupLabel<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element: E }
): ReturnType<E["attr"]>
export function SidebarGroupLabel<Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: DivElement<Msg> | undefined } = {}
): unknown {
  return styled(
    options.element ?? h.div,
    "sidebar-group-label",
    "flex h-8 shrink-0 items-center rounded-lg px-2 font-medium text-sidebar-foreground text-xs outline-hidden ring-sidebar-ring transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
    "group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
    options.class
  ).attr("data-sidebar", "group-label")
}

/** An icon button in the group's top corner. Name it with an `aria-label`. */
export function SidebarGroupAction<Msg>(h: Html.H<Msg>, options?: ClassOption): ButtonBuilder<Msg>
export function SidebarGroupAction<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element: E }
): ReturnType<E["attr"]>
export function SidebarGroupAction<Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: ButtonBuilder<Msg> | undefined } = {}
): unknown {
  return styled(
    options.element ?? h.button.attr("type", "button"),
    "sidebar-group-action",
    "absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-lg p-0 text-sidebar-foreground outline-hidden ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 [&>svg:not([class*='size-'])]:size-4 [&>svg]:shrink-0",
    // Increases the hit area of the button on mobile.
    "after:absolute after:-inset-2 md:after:hidden",
    "group-data-[collapsible=icon]:hidden",
    options.class
  ).attr("data-sidebar", "group-action")
}

/** What a group holds below its title, usually a `SidebarMenu`. */
export const SidebarGroupContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("w-full text-sm", options.class))
    .attrs({ "data-sidebar": "group-content", "data-slot": "sidebar-group-content" })

// --- menu ---------------------------------------------------------------------

/** A list of `SidebarMenuItem`s. */
export const SidebarMenu = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.ul
    .class(cn("flex w-full min-w-0 flex-col gap-1", options.class))
    .attrs({ "data-sidebar": "menu", "data-slot": "sidebar-menu" })

/**
 * A row of the menu: a `SidebarMenuButton`, then its `SidebarMenuAction`,
 * `SidebarMenuBadge` or `SidebarMenuSub`. They style each other as siblings, so
 * for one that opens a popup call the kit component around the row and return
 * the row from its `view`, instead of a `<div>` around the trigger and its popup:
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
  h.li
    .class(cn("group/menu-item relative", options.class))
    .attrs({ "data-sidebar": "menu-item", "data-slot": "sidebar-menu-item" })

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

/** The height of a `SidebarMenuButton`. */
export type SidebarMenuButtonSize = keyof typeof menuButtonSizes
/** The look of a `SidebarMenuButton`. */
export type SidebarMenuButtonVariant = keyof typeof menuButtonVariants

/** The options of a `SidebarMenuButton`. */
export interface SidebarMenuButtonOptions extends ClassOption {
  /** Marks the page the user is on. */
  readonly isActive?: boolean | undefined
  readonly variant?: SidebarMenuButtonVariant | undefined
  readonly size?: SidebarMenuButtonSize | undefined
  /**
   * The name shown beside the icon while the sidebar is collapsed to its
   * icons, or a `SidebarTooltip` to place or style it as well. The button has
   * to be in a `Sidebar`, as a `<button>` or a link with an `href`. One tooltip
   * serves all the buttons of a sidebar. Give a button an `id` of its own on
   * `element`, not chained after this call.
   *
   * For a tooltip that holds more than a text, or that shows beside an expanded
   * sidebar too, leave this out and call the kit's `Tooltip` around the row, as
   * `SidebarMenuItem` shows for a menu, with `tooltip.trigger(h.button)` as the
   * button's `element` and a `TooltipPopup` beside it.
   */
  readonly tooltip?: string | SidebarTooltip | undefined
}

/**
 * The button of a menu row: an icon and a `<span>` with its name. Pass
 * `element` to draw a link:
 * `SidebarMenuButton(h, sidebar, { element: h.a.attr("href", "/"), tooltip: "Home" }).children(HomeIcon(h), h.span("Home"))`.
 *
 * To open a menu from it, pass the menu's trigger as `element` and call the
 * kit's `Menu` around the row, as `SidebarMenuItem` shows.
 */
export function SidebarMenuButton<Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options?: SidebarMenuButtonOptions
): ButtonBuilder<Msg>
export function SidebarMenuButton<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: SidebarMenuButtonOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function SidebarMenuButton<Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: SidebarMenuButtonOptions & { readonly element?: ButtonBuilder<Msg> | undefined } = {}
): unknown {
  const size = options.size ?? "default"
  const button = styled(
    options.element ?? h.button.attr("type", "button"),
    "sidebar-menu-button",
    menuButtonBase,
    menuButtonSizes[size],
    menuButtonVariants[options.variant ?? "default"],
    options.class
  ).attrs({ "data-active": String(options.isActive === true), "data-sidebar": "menu-button", "data-size": size })
  if (options.tooltip === undefined || options.tooltip === "") return button
  const tooltip = typeof options.tooltip === "string" ? { children: options.tooltip } : options.tooltip
  // Where a link goes stays the same while its text changes.
  const id = button.elementAttrs["id"] ?? sidebar.menuButtonId(h, button.elementAttrs["href"] ?? tooltip.children)
  return sidebar.describe(sidebar.tooltip.trigger(button.attr("id", id)), id, tooltip)
}

/** The options of a `SidebarMenuAction`. */
export interface SidebarMenuActionOptions extends ClassOption {
  /** Shows it only while the row is hovered or focused, on a wide screen. */
  readonly showOnHover?: boolean | undefined
}

/** An icon button at the end of a menu row. Name it with an `aria-label`. */
export function SidebarMenuAction<Msg>(h: Html.H<Msg>, options?: SidebarMenuActionOptions): ButtonBuilder<Msg>
export function SidebarMenuAction<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: SidebarMenuActionOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function SidebarMenuAction<Msg>(
  h: Html.H<Msg>,
  options: SidebarMenuActionOptions & { readonly element?: ButtonBuilder<Msg> | undefined } = {}
): unknown {
  return styled(
    options.element ?? h.button.attr("type", "button"),
    "sidebar-menu-action",
    "absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-lg p-0 text-sidebar-foreground outline-hidden ring-sidebar-ring transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 peer-hover/menu-button:text-sidebar-accent-foreground [&>svg:not([class*='size-'])]:size-4 [&>svg]:shrink-0",
    // Increases the hit area of the button on mobile.
    "after:absolute after:-inset-2 md:after:hidden",
    "peer-data-[size=sm]/menu-button:top-1",
    "peer-data-[size=default]/menu-button:top-1.5",
    "peer-data-[size=lg]/menu-button:top-2.5",
    "group-data-[collapsible=icon]:hidden",
    options.showOnHover === true &&
      "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 peer-data-[active=true]/menu-button:text-sidebar-accent-foreground md:opacity-0",
    options.class
  ).attr("data-sidebar", "menu-action")
}

/** A count or a short note at the end of a menu row. */
export const SidebarMenuBadge = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn(
      "pointer-events-none absolute right-1 flex h-5 min-w-5 select-none items-center justify-center rounded-lg px-1 font-medium text-sidebar-foreground text-xs tabular-nums",
      "peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[active=true]/menu-button:text-sidebar-accent-foreground",
      "peer-data-[size=sm]/menu-button:top-1",
      "peer-data-[size=default]/menu-button:top-1.5",
      "peer-data-[size=lg]/menu-button:top-2.5",
      "group-data-[collapsible=icon]:hidden",
      options.class
    ))
    .attrs({ "data-sidebar": "menu-badge", "data-slot": "sidebar-menu-badge" })

// Random width between 50 to 90%, kept for as long as the skeleton shows.
const PickSkeletonWidth = Mount.make("PickSkeletonWidth", {}, (skeleton: HTMLElement) =>
  Effect.sync(() => {
    skeleton.style.setProperty("--skeleton-width", `${Math.floor(Math.random() * 40) + 50}%`)
    return Component.noop
  }))

/** A placeholder for a menu row still loading, of a random width. */
export const SidebarMenuSkeleton = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly showIcon?: boolean | undefined } = {}
) =>
  h.div
    .class(cn("flex h-8 items-center gap-2 rounded-lg px-2", options.class))
    .attrs({ "data-sidebar": "menu-skeleton", "data-slot": "sidebar-menu-skeleton" })
    .children(
      options.showIcon === true &&
        Skeleton(h, { class: "size-4 rounded-lg" }).attr("data-sidebar", "menu-skeleton-icon"),
      Skeleton(h, { class: "h-4 max-w-(--skeleton-width) flex-1" })
        .attr("data-sidebar", "menu-skeleton-text")
        .onMount(PickSkeletonWidth())
    )

/** The nested menu of a row, a list of `SidebarMenuSubItem`s. Draw it after the row's button. */
export const SidebarMenuSub = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.ul
    .class(cn(
      "mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-sidebar-border border-l px-2.5 py-0.5",
      "group-data-[collapsible=icon]:hidden",
      options.class
    ))
    .attrs({ "data-sidebar": "menu-sub", "data-slot": "sidebar-menu-sub" })

/** A row of a `SidebarMenuSub`, around its `SidebarMenuSubButton`. */
export const SidebarMenuSubItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.li
    .class(cn("group/menu-sub-item relative", options.class))
    .attrs({ "data-sidebar": "menu-sub-item", "data-slot": "sidebar-menu-sub-item" })

/** The options of a `SidebarMenuSubButton`. */
export interface SidebarMenuSubButtonOptions extends ClassOption {
  /** `"md"` unless set. */
  readonly size?: "sm" | "md" | undefined
  /** Marks the page the user is on. */
  readonly isActive?: boolean | undefined
}

/**
 * The link of a nested row: `SidebarMenuSubButton(h).attr("href", "/team").children(h.span("Team"))`.
 * Pass `element` to draw it as another tag.
 */
export function SidebarMenuSubButton<Msg>(h: Html.H<Msg>, options?: SidebarMenuSubButtonOptions): LinkBuilder<Msg>
export function SidebarMenuSubButton<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  options: SidebarMenuSubButtonOptions & { readonly element: E }
): ReturnType<E["attr"]>
export function SidebarMenuSubButton<Msg>(
  h: Html.H<Msg>,
  options: SidebarMenuSubButtonOptions & { readonly element?: LinkBuilder<Msg> | undefined } = {}
): unknown {
  const size = options.size ?? "md"
  return styled(
    options.element ?? h.a,
    "sidebar-menu-sub-button",
    "flex h-8 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-lg px-2 text-sidebar-foreground outline-hidden ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 sm:h-7 [&>span:last-child]:truncate [&>svg:not([class*='size-'])]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground",
    "data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground",
    size === "sm" && "text-xs",
    size === "md" && "text-sm",
    "group-data-[collapsible=icon]:hidden",
    options.class
  ).attrs({ "data-active": String(options.isActive === true), "data-sidebar": "menu-sub-button", "data-size": size })
}
