import { Button as CossButton } from "@coss/ui/components/button"
import {
  Drawer as CossDrawer,
  DrawerBackdrop as CossDrawerBackdrop,
  DrawerBar as CossDrawerBar,
  DrawerClose as CossDrawerClose,
  DrawerContent as CossDrawerContent,
  DrawerDescription as CossDrawerDescription,
  DrawerFooter as CossDrawerFooter,
  DrawerHeader as CossDrawerHeader,
  DrawerMenu as CossDrawerMenu,
  DrawerMenuCheckboxItem as CossDrawerMenuCheckboxItem,
  DrawerMenuGroup as CossDrawerMenuGroup,
  DrawerMenuGroupLabel as CossDrawerMenuGroupLabel,
  DrawerMenuItem as CossDrawerMenuItem,
  DrawerMenuRadioGroup as CossDrawerMenuRadioGroup,
  DrawerMenuRadioItem as CossDrawerMenuRadioItem,
  DrawerMenuSeparator as CossDrawerMenuSeparator,
  DrawerMenuTrigger as CossDrawerMenuTrigger,
  DrawerPanel as CossDrawerPanel,
  DrawerPopup as CossDrawerPopup,
  DrawerPortal as CossDrawerPortal,
  DrawerPrimitive as CossDrawerPrimitive,
  DrawerSwipeArea as CossDrawerSwipeArea,
  DrawerTitle as CossDrawerTitle,
  DrawerTrigger as CossDrawerTrigger,
  DrawerViewport as CossDrawerViewport
} from "@coss/ui/components/drawer"
import { Field as CossField, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Form as CossForm } from "@coss/ui/components/form"
import { Input as CossInput } from "@coss/ui/components/input"
import { DirectionProvider as CossDirectionProvider } from "@base-ui/react/direction-provider"
import type { Html } from "effect/ui/html"
import { Drawer, type DrawerProps, Field, Form, RadioGroup } from "effect/ui/kit"
import {
  CopyIcon as CossCopyIcon,
  EllipsisIcon as CossEllipsisIcon,
  PencilIcon as CossPencilIcon
} from "lucide-react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { EllipsisIcon, Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  DrawerBackdrop,
  DrawerBar,
  DrawerClose,
  DrawerContent,
  DrawerCreateHandle,
  drawerDefaults,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerMenu,
  DrawerMenuCheckboxItem,
  DrawerMenuGroup,
  DrawerMenuGroupLabel,
  DrawerMenuItem,
  DrawerMenuRadioGroup,
  DrawerMenuRadioItem,
  DrawerMenuSeparator,
  DrawerMenuTrigger,
  DrawerPanel,
  type DrawerParts,
  DrawerPopup,
  type DrawerPopupOptions,
  DrawerPortal,
  type DrawerPosition,
  DrawerSwipeArea,
  DrawerTitle,
  DrawerTrigger,
  DrawerViewport
} from "#ui/drawer"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { parity as compareTrees, type ParityOptions } from "../support/parity.tsx"

type H = Html.H<never>

/** Compares once each drawer has opened: the port marks a popup with `autofocus` for the frame the focus moves in. */
const parity = (options: ParityOptions) =>
  compareTrees({
    ...options,
    interact: async (body) => {
      await vi.waitFor(() => expect(body.querySelector("[data-slot=drawer-popup][autofocus]")).toBeNull(), { timeout: 8000 })
      await options.interact?.(body)
    }
  })

const ignore = {
  RequestedOpen: () => undefined,
  RequestedClose: () => undefined,
  Settled: () => undefined,
  Snapped: () => undefined
}

// Base UI moves the drawer to a portal at the end of <body>. The kit shows it in the top layer, in place.
const layers = ["[data-slot=drawer-backdrop]", "[data-slot=drawer-viewport]"]

// The text styles a popup shown in place would take from what is around its trigger.
const styledAncestor =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"
const scope = ["[data-slot=drawer-trigger]", ...layers]

const drawer = (
  h: H,
  view: (drawer: DrawerParts) => unknown,
  options: {
    readonly position?: DrawerPosition | undefined
    readonly key?: string
    readonly props?: Partial<DrawerProps>
  } = {}
) =>
  Drawer(h, {
    key: options.key,
    props: { open: true, ...drawerDefaults(options.position), ...options.props },
    onEmit: ignore,
    view: (parts) => view(parts) as never
  })

const lorem =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris."

const boxes = Array.from({ length: 48 }, (_, index) => `box-${index}`)

const CossBoxes = () => (
  <div className="flex flex-col gap-2">
    {boxes.map((key) => <div className="h-12 shrink-0 rounded-xl border bg-muted" key={key} />)}
  </div>
)

const Boxes = (h: H) =>
  h.div.class("flex flex-col gap-2").children(
    boxes.map(() => h.div.class("h-12 shrink-0 rounded-xl border bg-muted"))
  )

const PencilIcon = (h: H) =>
  Icon(h, "pencil", [
    ["path", {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
    }],
    ["path", { d: "m15 5 4 4" }]
  ])
const CopyIcon = (h: H) =>
  Icon(h, "copy", [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ])

/** A drawer with every section, as coss's docs draw one. */
const openCase = (options: {
  readonly position?: DrawerPosition
  readonly variant?: "default" | "straight" | "inset"
  readonly showBar?: boolean
  readonly showCloseButton?: boolean
  readonly rtl?: boolean
}) => {
  const { position, rtl, ...popup } = options
  const popupOptions: DrawerPopupOptions = { ...popup, position: rtl === true ? position : undefined }
  const tree = (
    <CossDrawer open {...(position === undefined ? {} : { position })}>
      <CossDrawerTrigger render={<CossButton variant="outline" />}>Open drawer</CossDrawerTrigger>
      <CossDrawerPopup {...popup}>
        <CossDrawerHeader>
          <CossDrawerTitle>Notifications</CossDrawerTitle>
          <CossDrawerDescription>This is the description of the drawer.</CossDrawerDescription>
        </CossDrawerHeader>
        <CossDrawerPanel>
          <p className="text-muted-foreground text-sm">{lorem}</p>
        </CossDrawerPanel>
        <CossDrawerFooter>
          <CossDrawerClose render={<CossButton variant="outline" />}>Close</CossDrawerClose>
        </CossDrawerFooter>
      </CossDrawerPopup>
    </CossDrawer>
  )
  return parity({
    reference: rtl === true ? <CossDirectionProvider direction="rtl">{tree}</CossDirectionProvider> : tree,
    effect: (h) =>
      drawer(h, (drawer) =>
        h.div.children(
          Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open drawer"),
          DrawerPopup(h, drawer, popupOptions)?.children(
            DrawerHeader(h, drawer).children(
              DrawerTitle(h, drawer).children("Notifications"),
              DrawerDescription(h, drawer).children("This is the description of the drawer.")
            ),
            DrawerPanel(h, drawer, { children: [h.p.class("text-muted-foreground text-sm").children(lorem)] }),
            DrawerFooter(h, drawer).children(
              Button(h, { element: DrawerClose(h, drawer), variant: "outline" }).children("Close")
            )
          )
        ), { position, props: rtl === true ? drawerDefaults(position, { direction: "rtl" }) : {} }),
    scope
  })
}

const layerOf = (label: string) => `[data-slot=drawer-viewport]:has(> [aria-label="${label}"])`

const stepLabels = ["First step", "Second step", "Third step"] as const

/** The layer of a step, and everything the drawer draws around it. */
const portalOfStep = (step: (typeof stepLabels)[number]) =>
  `div:has(> [data-slot=drawer-viewport] > [aria-label="${step}"])`

/**
 * p-drawer-7: three steps, each in a drawer nested in the one before. The first
 * has no panel, so its spacing shows whether a nested drawer's panel counts as its own.
 */
const stepsCase = (open: 1 | 2 | 3, scope: string) =>
  parity({
    reference: (
      <CossDrawer open>
        <CossDrawerPopup aria-label="First step" showBar>
          <CossDrawerHeader className="text-center">
            <CossDrawerTitle>First step</CossDrawerTitle>
            <CossDrawerDescription>
              This is the first step. Tap the button below to continue to the next screen.
            </CossDrawerDescription>
          </CossDrawerHeader>
          <CossDrawerFooter className="justify-center sm:justify-center" variant="bare">
            <CossDrawerClose render={<CossButton variant="ghost" />}>Cancel</CossDrawerClose>
            <CossDrawer open={open > 1}>
              <CossDrawerTrigger render={<CossButton variant="outline" />}>Continue</CossDrawerTrigger>
              <CossDrawerPopup aria-label="Second step" showBar>
                <CossDrawerHeader className="text-center">
                  <CossDrawerTitle>Second step</CossDrawerTitle>
                  <CossDrawerDescription>
                    You&apos;ve reached the second step. Tap the button below to continue to the next screen.
                  </CossDrawerDescription>
                </CossDrawerHeader>
                <CossDrawerPanel>
                  <div className="flex justify-center">
                    <div className="size-48 shrink-0 rounded-xl border bg-muted" />
                  </div>
                </CossDrawerPanel>
                <CossDrawerFooter className="justify-center sm:justify-center" variant="bare">
                  <CossDrawerClose render={<CossButton variant="ghost" />}>Back</CossDrawerClose>
                  <CossDrawer open={open > 2}>
                    <CossDrawerTrigger render={<CossButton variant="outline" />}>Continue</CossDrawerTrigger>
                    <CossDrawerPopup aria-label="Third step" showBar>
                      <CossDrawerHeader className="text-center">
                        <CossDrawerTitle>Third step</CossDrawerTitle>
                        <CossDrawerDescription>
                          You&apos;ve reached the final step. You can close this drawer or go back.
                        </CossDrawerDescription>
                      </CossDrawerHeader>
                      <CossDrawerPanel>
                        <div className="flex justify-center">
                          <div className="size-32 shrink-0 rounded-full border bg-muted" />
                        </div>
                      </CossDrawerPanel>
                    </CossDrawerPopup>
                  </CossDrawer>
                </CossDrawerFooter>
              </CossDrawerPopup>
            </CossDrawer>
          </CossDrawerFooter>
        </CossDrawerPopup>
      </CossDrawer>
    ),
    effect: (h) => {
      const header = (parts: DrawerParts, title: string, description: string) =>
        DrawerHeader(h, parts, { class: "text-center" }).children(
          DrawerTitle(h, parts).children(title),
          DrawerDescription(h, parts).children(description)
        )
      const footer = (parts: DrawerParts, close: string, id: string, isOpen: boolean) =>
        DrawerFooter(h, parts, { class: "justify-center sm:justify-center", variant: "bare" }).children(
          Button(h, { element: DrawerClose(h, parts), variant: "ghost" }).children(close),
          Button(h, {
            // The message type is `never`: there is no message to send.
            element: DrawerTrigger(h, DrawerCreateHandle(h, { id, open: isOpen, onPress: undefined as never })),
            variant: "outline"
          }).children("Continue")
        )
      const panel = (parts: DrawerParts, shape: string) =>
        DrawerPanel(h, parts, { children: [h.div.class("flex justify-center").children(h.div.class(shape))] })
      return drawer(h, (first) =>
        h.div.children(
          DrawerPopup(h, first, { showBar: true })?.attr("aria-label", "First step").children(
            header(
              first,
              "First step",
              "This is the first step. Tap the button below to continue to the next screen."
            ),
            footer(first, "Cancel", "second", open > 1)
          ),
          drawer(h, (second) =>
            h.div.children(
              DrawerPopup(h, second, { showBar: true })?.attr("aria-label", "Second step").children(
                header(
                  second,
                  "Second step",
                  "You've reached the second step. Tap the button below to continue to the next screen."
                ),
                panel(second, "size-48 shrink-0 rounded-xl border bg-muted"),
                footer(second, "Back", "third", open > 2)
              ),
              drawer(h, (third) =>
                h.div.children(
                  DrawerPopup(h, third, { showBar: true })?.attr("aria-label", "Third step").children(
                    header(
                      third,
                      "Third step",
                      "You've reached the final step. You can close this drawer or go back."
                    ),
                    panel(third, "size-32 shrink-0 rounded-full border bg-muted")
                  )
                ), { props: { id: "third", open: open > 2 } })
            ), { props: { id: "second", open: open > 1 } })
        ))
    },
    scope: [scope]
  })

/** Three drawers, one in the other, on any edge. */
const nestedCase = (
  options: {
    readonly position?: DrawerPosition
    readonly variant?: "default" | "straight" | "inset"
    readonly third?: boolean
  },
  label: string
) => {
  const { position = "bottom", third = false, variant = "default" } = options
  return parity({
    reference: (
      <CossDrawer open position={position}>
        <CossDrawerPopup aria-label="First" showBar variant={variant}>
          <CossDrawerHeader className="text-center">
            <CossDrawerTitle>First step</CossDrawerTitle>
            <CossDrawerDescription>This is the first step.</CossDrawerDescription>
          </CossDrawerHeader>
          <CossDrawerPanel>
            <div className="size-32 rounded-xl border bg-muted" />
          </CossDrawerPanel>
          <CossDrawerFooter className="justify-center sm:justify-center" variant="bare">
            <CossDrawer open position={position}>
              <CossDrawerTrigger render={<CossButton variant="outline" />}>Continue</CossDrawerTrigger>
              <CossDrawerPopup aria-label="Second" showBar variant={variant}>
                <CossDrawerHeader className="text-center">
                  <CossDrawerTitle>Second step</CossDrawerTitle>
                </CossDrawerHeader>
                <CossDrawerPanel>
                  <div className="size-48 rounded-xl border bg-muted" />
                </CossDrawerPanel>
                <CossDrawerFooter variant="bare">
                  <CossDrawer open={third} position={position}>
                    <CossDrawerTrigger render={<CossButton variant="outline" />}>Continue</CossDrawerTrigger>
                    <CossDrawerPopup aria-label="Third" showBar variant={variant}>
                      <CossDrawerPanel>
                        <div className="size-32 rounded-full border bg-muted" />
                      </CossDrawerPanel>
                    </CossDrawerPopup>
                  </CossDrawer>
                </CossDrawerFooter>
              </CossDrawerPopup>
            </CossDrawer>
          </CossDrawerFooter>
        </CossDrawerPopup>
      </CossDrawer>
    ),
    effect: (h) => {
      const trigger = (id: string, open: boolean) =>
        Button(h, {
          // The message type is `never`: there is no message to send.
          element: DrawerTrigger(h, DrawerCreateHandle(h, { id, open, onPress: undefined as never })),
          variant: "outline"
        }).children("Continue")
      return drawer(h, (first) =>
        h.div.children(
          DrawerPopup(h, first, { showBar: true, variant })?.attr("aria-label", "First").children(
            DrawerHeader(h, first, { class: "text-center" }).children(
              DrawerTitle(h, first).children("First step"),
              DrawerDescription(h, first).children("This is the first step.")
            ),
            DrawerPanel(h, first, { children: [h.div.class("size-32 rounded-xl border bg-muted")] }),
            DrawerFooter(h, first, { class: "justify-center sm:justify-center", variant: "bare" }).children(
              trigger("second", true)
            )
          ),
          drawer(h, (second) =>
            h.div.children(
              DrawerPopup(h, second, { showBar: true, variant })?.attr("aria-label", "Second").children(
                DrawerHeader(h, second, { class: "text-center" }).children(DrawerTitle(h, second).children("Second step")),
                DrawerPanel(h, second, { children: [h.div.class("size-48 rounded-xl border bg-muted")] }),
                DrawerFooter(h, second, { variant: "bare" }).children(trigger("third", third))
              ),
              drawer(h, (last) =>
                h.div.children(
                  DrawerPopup(h, last, { showBar: true, variant })?.attr("aria-label", "Third").children(
                    DrawerPanel(h, last, { children: [h.div.class("size-32 rounded-full border bg-muted")] })
                  )
                ), { position, props: { id: "third", open: third } })
            ), { position, props: { id: "second" } })
        ), { position })
    },
    scope: [layerOf(label)]
  })
}

/** coss's menu in a drawer, with an item of every kind in every state (p-drawer-13). */
const menuCase = (interact?: (body: HTMLElement) => Promise<void>) =>
  parity({
    reference: (
      <CossDrawer open>
        <CossDrawerTrigger render={<CossButton aria-label="Open menu" size="icon" variant="outline" />}>
          <CossEllipsisIcon aria-hidden />
        </CossDrawerTrigger>
        <CossDrawerPopup aria-label="Actions" showBar>
          <CossDrawerPanel>
            <CossDrawerMenu>
              <CossDrawerMenuGroup>
                <CossDrawerMenuGroupLabel>Actions</CossDrawerMenuGroupLabel>
                <CossDrawerClose render={<CossDrawerMenuItem />}>
                  <CossPencilIcon aria-hidden />
                  Edit
                </CossDrawerClose>
                <CossDrawerMenuItem disabled>
                  <CossCopyIcon aria-hidden />
                  Duplicate
                </CossDrawerMenuItem>
              </CossDrawerMenuGroup>
              <CossDrawerMenuSeparator />
              <CossDrawerMenuCheckboxItem>Shuffle</CossDrawerMenuCheckboxItem>
              <CossDrawerMenuCheckboxItem checked>Repeat</CossDrawerMenuCheckboxItem>
              <CossDrawerMenuCheckboxItem checked disabled>Enhanced Audio</CossDrawerMenuCheckboxItem>
              <CossDrawerMenuCheckboxItem indeterminate>Mixed</CossDrawerMenuCheckboxItem>
              <CossDrawerMenuSeparator />
              <CossDrawerMenuGroup>
                <CossDrawerMenuGroupLabel>Sort by</CossDrawerMenuGroupLabel>
                <CossDrawerMenuRadioGroup defaultValue="artist">
                  <CossDrawerMenuRadioItem value="artist">Artist</CossDrawerMenuRadioItem>
                  <CossDrawerMenuRadioItem value="album">Album</CossDrawerMenuRadioItem>
                  <CossDrawerMenuRadioItem disabled value="title">Title</CossDrawerMenuRadioItem>
                </CossDrawerMenuRadioGroup>
              </CossDrawerMenuGroup>
              <CossDrawerMenuSeparator />
              <CossDrawerMenuCheckboxItem variant="switch">Auto save</CossDrawerMenuCheckboxItem>
              <CossDrawerMenuCheckboxItem checked variant="switch">Sync</CossDrawerMenuCheckboxItem>
              <CossDrawerMenuCheckboxItem disabled variant="switch">Offline</CossDrawerMenuCheckboxItem>
              <CossDrawerMenuSeparator />
              <CossDrawer>
                <CossDrawerMenuTrigger>Add to Playlist</CossDrawerMenuTrigger>
              </CossDrawer>
              <CossDrawerMenuSeparator />
              <CossDrawerMenuItem variant="destructive">Delete</CossDrawerMenuItem>
            </CossDrawerMenu>
          </CossDrawerPanel>
        </CossDrawerPopup>
      </CossDrawer>
    ),
    effect: (h) => {
      const checkbox = (
        key: string,
        label: string,
        props: { readonly checked?: boolean; readonly disabled?: boolean; readonly indeterminate?: boolean } = {},
        variant?: "switch"
      ) => DrawerMenuCheckboxItem(h, { key, props, variant, children: [label] })
      return drawer(h, (actions) =>
        h.div.children(
          Button(h, { element: DrawerTrigger(h, actions).attr("aria-label", "Open menu"), size: "icon", variant: "outline" })
            .children(EllipsisIcon(h)),
          DrawerPopup(h, actions, { showBar: true })?.attr("aria-label", "Actions").children(
            DrawerPanel(h, actions, {
              children: [
                DrawerMenu(h).children(
                  DrawerMenuGroup(h).children(
                    DrawerMenuGroupLabel(h).children("Actions"),
                    DrawerMenuItem(h, { element: DrawerClose(h, actions) }).children(PencilIcon(h), "Edit"),
                    DrawerMenuItem(h, { disabled: true }).children(CopyIcon(h), "Duplicate")
                  ),
                  DrawerMenuSeparator(h),
                  checkbox("shuffle", "Shuffle"),
                  checkbox("repeat", "Repeat", { checked: true }),
                  checkbox("enhanced", "Enhanced Audio", { checked: true, disabled: true }),
                  checkbox("mixed", "Mixed", { indeterminate: true }),
                  DrawerMenuSeparator(h),
                  DrawerMenuGroup(h).children(
                    DrawerMenuGroupLabel(h).children("Sort by"),
                    RadioGroup(h, {
                      props: {
                        value: "artist",
                        items: [{ value: "artist" }, { value: "album" }, { value: "title", disabled: true }]
                      },
                      onEmit: { Picked: () => undefined },
                      view: (radioGroup) =>
                        DrawerMenuRadioGroup(h, radioGroup).children(
                          DrawerMenuRadioItem(h, radioGroup, { value: "artist", children: ["Artist"] }),
                          DrawerMenuRadioItem(h, radioGroup, { value: "album", children: ["Album"] }),
                          DrawerMenuRadioItem(h, radioGroup, { value: "title", children: ["Title"] })
                        )
                    })
                  ),
                  DrawerMenuSeparator(h),
                  checkbox("save", "Auto save", {}, "switch"),
                  checkbox("sync", "Sync", { checked: true }, "switch"),
                  checkbox("offline", "Offline", { disabled: true }, "switch"),
                  DrawerMenuSeparator(h),
                  drawer(h, (playlists) => DrawerMenuTrigger(h, playlists).children("Add to Playlist"), {
                    props: { open: false }
                  }),
                  DrawerMenuSeparator(h),
                  DrawerMenuItem(h, { variant: "destructive" }).children("Delete")
                )
              ]
            })
          )
        ))
    },
    scope,
    interact
  })

describe("drawer", () => {
  afterEach(async () => {
    document.documentElement.removeAttribute("dir")
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("closed: the trigger alone", async () => {
    const result = await parity({
      reference: (
        <CossDrawer>
          <CossDrawerTrigger render={<CossButton variant="outline" />}>Open drawer</CossDrawerTrigger>
          <CossDrawerPopup>
            <CossDrawerTitle>Title</CossDrawerTitle>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open drawer"),
            DrawerPopup(h, drawer)?.children(DrawerTitle(h, drawer).children("Title"))
          ), { props: { open: false } }),
      // An Effect view returns one node, so the trigger and the popup share a wrapper.
      unwrap: { effect: ["#root > div"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "#root > div")",
      ]
    `)
  })

  it("bottom, default", async () => {
    const result = await openCase({ position: "bottom", variant: "default", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("bottom, straight", async () => {
    const result = await openCase({ position: "bottom", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("bottom, inset", async () => {
    const result = await openCase({ position: "bottom", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("top, default", async () => {
    const result = await openCase({ position: "top", variant: "default", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("top, straight", async () => {
    const result = await openCase({ position: "top", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("top, inset", async () => {
    const result = await openCase({ position: "top", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("left, default", async () => {
    const result = await openCase({ position: "left", variant: "default", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("left, straight", async () => {
    const result = await openCase({ position: "left", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("left, inset", async () => {
    const result = await openCase({ position: "left", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("right, default", async () => {
    const result = await openCase({ position: "right", variant: "default", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("right, straight", async () => {
    const result = await openCase({ position: "right", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("right, inset", async () => {
    const result = await openCase({ position: "right", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("bottom by default, with neither a bar nor a close button", async () => {
    const result = await openCase({})
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("left, right to left", async () => {
    document.documentElement.setAttribute("dir", "rtl")
    const result = await openCase({ position: "left", rtl: true, showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("right, right to left", async () => {
    document.documentElement.setAttribute("dir", "rtl")
    const result = await openCase({ position: "right", rtl: true, showBar: true, showCloseButton: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("bottom, inset, on a small screen", async () => {
    await page.viewport(400, 700)
    const result = await openCase({ position: "bottom", variant: "inset", showBar: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("right, inset, on a small screen", async () => {
    await page.viewport(400, 700)
    const result = await openCase({ position: "right", variant: "inset", showBar: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("dark", async () => {
    document.documentElement.classList.add("dark")
    const result = await openCase({ showBar: true })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("a centred header and a bare footer (p-drawer-1)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerPopup showBar>
            <CossDrawerHeader className="text-center">
              <CossDrawerTitle>Notifications</CossDrawerTitle>
              <CossDrawerDescription>This is the description of the drawer.</CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerFooter className="justify-center sm:justify-center" variant="bare">
              <CossDrawerClose render={<CossButton variant="outline" />}>Close</CossDrawerClose>
            </CossDrawerFooter>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showBar: true })?.children(
              DrawerHeader(h, drawer, { class: "text-center" }).children(
                DrawerTitle(h, drawer).children("Notifications"),
                DrawerDescription(h, drawer).children("This is the description of the drawer.")
              ),
              DrawerFooter(h, drawer, { class: "justify-center sm:justify-center", variant: "bare" }).children(
                Button(h, { element: DrawerClose(h, drawer), variant: "outline" }).children("Close")
              )
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("a height of the caller's (p-drawer-15)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerPopup className="[--drawer-height:calc(100dvh-3rem)]" showBar>
            <CossDrawerHeader>
              <CossDrawerTitle>Chat</CossDrawerTitle>
            </CossDrawerHeader>
            <div className="min-h-0 flex-1">
              <CossDrawerPanel>Conversation</CossDrawerPanel>
            </div>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { class: "[--drawer-height:calc(100dvh-3rem)]", showBar: true })?.children(
              DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Chat")),
              h.div.class("min-h-0 flex-1").children(DrawerPanel(h, drawer, { children: ["Conversation"] }))
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("content taller than the screen scrolls (p-drawer-6)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerPopup showBar>
            <CossDrawerHeader>
              <CossDrawerTitle>Scrollable content</CossDrawerTitle>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <CossBoxes />
            </CossDrawerPanel>
            <CossDrawerFooter>
              <CossDrawerClose render={<CossButton variant="outline" />}>Close</CossDrawerClose>
            </CossDrawerFooter>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showBar: true })?.children(
              DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Scrollable content")),
              DrawerPanel(h, drawer, { children: [Boxes(h)] }),
              DrawerFooter(h, drawer).children(
                Button(h, { element: DrawerClose(h, drawer), variant: "outline" }).children("Close")
              )
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("resting at the snap point 300px (p-drawer-9)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer onSnapPointChange={() => undefined} open position="bottom" snapPoint={"300px"} snapPoints={["300px", 1]} snapToSequentialPoints>
          <CossDrawerPopup showBar>
            <CossDrawerHeader>
              <CossDrawerTitle>Snap Points</CossDrawerTitle>
              <CossDrawerDescription>
                Drag the drawer to snap between a compact peek and full-height view.
              </CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <CossBoxes />
            </CossDrawerPanel>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showBar: true })?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children("Snap Points"),
                DrawerDescription(h, drawer).children(
                  "Drag the drawer to snap between a compact peek and full-height view."
                )
              ),
              DrawerPanel(h, drawer, { children: [Boxes(h)] })
            )
          ), { props: { snapPoint: "300px", snapPoints: ["300px", 1], snapToSequentialPoints: true } }),
      scope: layers
    })
    expect(result.design).toEqual([])
    // The kit writes the popup's height on the backdrop only during a swipe. No class of the design reads it there.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: --drawer-height "792px" is """,
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-backdrop: style --drawer-height "792px" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("resting at the snap point 300px, with short content", async () => {
    const result = await parity({
      reference: (
        <CossDrawer onSnapPointChange={() => undefined} open position="bottom" snapPoint={"300px"} snapPoints={["300px", 1]} snapToSequentialPoints>
          <CossDrawerPopup showBar>
            <CossDrawerHeader>
              <CossDrawerTitle>Snap Points</CossDrawerTitle>
              <CossDrawerDescription>
                Drag the drawer to snap between a compact peek and full-height view.
              </CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <p>Short</p>
            </CossDrawerPanel>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showBar: true })?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children("Snap Points"),
                DrawerDescription(h, drawer).children(
                  "Drag the drawer to snap between a compact peek and full-height view."
                )
              ),
              DrawerPanel(h, drawer, { children: [h.p.children("Short")] })
            )
          ), { props: { snapPoint: "300px", snapPoints: ["300px", 1], snapToSequentialPoints: true } }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("resting at the snap point 1 (p-drawer-9)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer onSnapPointChange={() => undefined} open position="bottom" snapPoint={1} snapPoints={["300px", 1]} snapToSequentialPoints>
          <CossDrawerPopup showBar>
            <CossDrawerHeader>
              <CossDrawerTitle>Snap Points</CossDrawerTitle>
              <CossDrawerDescription>
                Drag the drawer to snap between a compact peek and full-height view.
              </CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <CossBoxes />
            </CossDrawerPanel>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showBar: true })?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children("Snap Points"),
                DrawerDescription(h, drawer).children(
                  "Drag the drawer to snap between a compact peek and full-height view."
                )
              ),
              DrawerPanel(h, drawer, { children: [Boxes(h)] })
            )
          ), { props: { snapPoint: 1, snapPoints: ["300px", 1], snapToSequentialPoints: true } }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("resting at the snap point 1, with short content", async () => {
    const result = await parity({
      reference: (
        <CossDrawer onSnapPointChange={() => undefined} open position="bottom" snapPoint={1} snapPoints={["300px", 1]} snapToSequentialPoints>
          <CossDrawerPopup showBar>
            <CossDrawerHeader>
              <CossDrawerTitle>Snap Points</CossDrawerTitle>
              <CossDrawerDescription>
                Drag the drawer to snap between a compact peek and full-height view.
              </CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <p>Short</p>
            </CossDrawerPanel>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showBar: true })?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children("Snap Points"),
                DrawerDescription(h, drawer).children(
                  "Drag the drawer to snap between a compact peek and full-height view."
                )
              ),
              DrawerPanel(h, drawer, { children: [h.p.children("Short")] })
            )
          ), { props: { snapPoint: 1, snapPoints: ["300px", 1], snapToSequentialPoints: true } }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("a form inside, with a cancel and a save button (p-drawer-10)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open position="right">
          <CossDrawerPopup variant="inset">
            <CossDrawerHeader>
              <CossDrawerTitle>Edit profile</CossDrawerTitle>
              <CossDrawerDescription>Make changes to your profile here.</CossDrawerDescription>
            </CossDrawerHeader>
            <CossForm className="contents">
              <CossDrawerPanel className="grid gap-4">
                <CossField>
                  <CossFieldLabel>Name</CossFieldLabel>
                  <CossInput defaultValue="Margaret Welsh" type="text" />
                </CossField>
              </CossDrawerPanel>
              <CossDrawerFooter variant="bare">
                <CossDrawerClose render={<CossButton variant="ghost" />}>Cancel</CossDrawerClose>
                <CossButton>Save</CossButton>
              </CossDrawerFooter>
            </CossForm>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { variant: "inset" })?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children("Edit profile"),
                DrawerDescription(h, drawer).children("Make changes to your profile here.")
              ),
              Form(h, {
                props: {},
                view: (form) =>
                  FormRoot(h, form, { class: "contents" }).children(
                    DrawerPanel(h, drawer, {
                      class: "grid gap-4",
                      children: [
                        Field(h, {
                          props: {},
                          view: (field) =>
                            FieldRoot(h, field).children(
                              FieldLabel(h, field).children("Name"),
                              Input(h, { element: field.control(h.input.attr("type", "text")), props: { value: "Margaret Welsh" } })
                            )
                        })
                      ]
                    }),
                    DrawerFooter(h, drawer, { variant: "bare" }).children(
                      Button(h, { element: DrawerClose(h, drawer), variant: "ghost" }).children("Cancel"),
                      Button(h).children("Save")
                    )
                  )
              })
            )
          ), { position: "right" }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > form > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > form > div > scroll-area-viewport > scroll-area-content > drawer-panel > field: data-filled "" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > form > div > scroll-area-viewport > scroll-area-content > drawer-panel > field > field-label: data-filled "" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > form > div > scroll-area-viewport > scroll-area-content > drawer-panel > field > field-label: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > form > div > scroll-area-viewport > scroll-area-content > drawer-panel > field > input-control > input: aria-labelledby "@field-label" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > form > div > scroll-area-viewport > scroll-area-content > drawer-panel > field > input-control > input: data-filled "" is (absent)",
      ]
    `)
  })

  it("every section with the other choice of its options, and another element", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerPopup className="max-w-xl">
            <CossDrawerHeader allowSelection className="gap-4" render={<header />}>
              <CossDrawerTitle className="text-base" render={<h3 />}>Title</CossDrawerTitle>
              <CossDrawerDescription className="text-xs">Description</CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerPanel allowSelection={false} className="p-4" render={<section />} scrollFade={false}>Body</CossDrawerPanel>
            <CossDrawerPanel allowSelection={false} scrollable={false}>Fixed</CossDrawerPanel>
            <CossDrawerPanel render={<section />} scrollable={false}>Fixed</CossDrawerPanel>
            <CossDrawerContent>Selectable</CossDrawerContent>
            <CossDrawerFooter allowSelection={false} render={<footer />}>
              <CossDrawerClose className="underline">Close</CossDrawerClose>
            </CossDrawerFooter>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { class: "max-w-xl" })?.children(
              DrawerHeader(h, drawer, { allowSelection: true, class: "gap-4", element: h.header }).children(
                DrawerTitle(h, drawer, { class: "text-base", element: h.h3 }).children("Title"),
                DrawerDescription(h, drawer, { class: "text-xs" }).children("Description")
              ),
              DrawerPanel(h, drawer, {
                allowSelection: false,
                class: "p-4",
                element: h.section,
                scrollFade: false,
                children: ["Body"]
              }),
              DrawerPanel(h, drawer, { allowSelection: false, scrollable: false, children: ["Fixed"] }),
              DrawerPanel(h, drawer, { element: h.section, scrollable: false, children: ["Fixed"] }),
              DrawerContent(h, drawer).children("Selectable"),
              DrawerFooter(h, drawer, { allowSelection: false, element: h.footer }).children(
                DrawerClose(h, drawer, { class: "underline" }).children("Close")
              )
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div[1] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("links that close the drawer (p-drawer-11)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open position="left">
          <CossDrawerPopup showCloseButton variant="straight">
            <CossDrawerHeader>
              <CossDrawerTitle>Menu</CossDrawerTitle>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <nav className="-mx-[calc(--spacing(3)-1px)] flex flex-col gap-0.5">
                <CossButton className="justify-start" render={<a href="#" />} variant="ghost">Home</CossButton>
              </nav>
            </CossDrawerPanel>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showCloseButton: true, variant: "straight" })?.children(
              DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Menu")),
              DrawerPanel(h, drawer, {
                children: [
                  h.nav.class("-mx-[calc(--spacing(3)-1px)] flex flex-col gap-0.5").children(
                    Button(h, { element: h.a.attr("href", "#"), class: "justify-start", variant: "ghost" }).children("Home")
                  )
                ]
              })
            )
          ), { position: "left" }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("swipe area, bottom", async () => {
    const result = await parity({
      reference: (
        <CossDrawer modal={false} position="bottom">
          <CossDrawerSwipeArea className="border-input bg-muted">
            <span>Swipe area</span>
          </CossDrawerSwipeArea>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")), {
          position: "bottom",
          props: { modal: false, open: false }
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-swipe-area: id "(generated)" is (absent)",
      ]
    `)
  })

  it("swipe area, top", async () => {
    const result = await parity({
      reference: (
        <CossDrawer modal={false} position="top">
          <CossDrawerSwipeArea className="border-input bg-muted">
            <span>Swipe area</span>
          </CossDrawerSwipeArea>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")), {
          position: "top",
          props: { modal: false, open: false }
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-swipe-area: id "(generated)" is (absent)",
      ]
    `)
  })

  it("swipe area, left", async () => {
    const result = await parity({
      reference: (
        <CossDrawer modal={false} position="left">
          <CossDrawerSwipeArea className="border-input bg-muted">
            <span>Swipe area</span>
          </CossDrawerSwipeArea>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")), {
          position: "left",
          props: { modal: false, open: false }
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-swipe-area: id "(generated)" is (absent)",
      ]
    `)
  })

  it("swipe area, right", async () => {
    const result = await parity({
      reference: (
        <CossDrawer modal={false} position="right">
          <CossDrawerSwipeArea className="border-input bg-muted">
            <span>Swipe area</span>
          </CossDrawerSwipeArea>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")), {
          position: "right",
          props: { modal: false, open: false }
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-swipe-area: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a disabled swipe area, and one of another edge with the drawer open", async () => {
    const result = await parity({
      reference: (
        <CossDrawer modal={false} open position="left">
          <div>
            <CossDrawerSwipeArea disabled swipeDirection="right" />
            <CossDrawerSwipeArea position="right" />
          </div>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerSwipeArea(h, drawer, { disabled: true, swipeDirection: "right" }),
            DrawerSwipeArea(h, drawer, { position: "right" })
          ), { position: "left", props: { modal: false } })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > drawer-swipe-area[1]: id "(generated)" is (absent)",
        "div > drawer-swipe-area[2]: id "(generated)" is (absent)",
      ]
    `)
  })

  it("inside an ancestor with text styles of its own", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerTrigger render={<CossButton variant="outline" />}>Open</CossDrawerTrigger>
          <CossDrawerPopup>
            <CossDrawerHeader>
              <CossDrawerTitle>Edit profile</CossDrawerTitle>
              <CossDrawerDescription>
                Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.
              </CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <p>Version 1.10</p>
              <CossInput aria-label="Name" defaultValue="Margaret Welsh" type="text" />
            </CossDrawerPanel>
            <CossDrawerFooter>
              Not saved
              <CossDrawerClose render={<CossButton variant="ghost" />}>Cancel</CossDrawerClose>
            </CossDrawerFooter>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.class(styledAncestor).children(
            Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open"),
            DrawerPopup(h, drawer)?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children("Edit profile"),
                DrawerDescription(h, drawer).children("Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before.")
              ),
              DrawerPanel(h, drawer, {
                children: [
                  h.p.children("Version 1.10"),
                  Input(h, {}).attrs({ "aria-label": "Name", type: "text", value: "Margaret Welsh" })
                ]
              }),
              DrawerFooter(h, drawer).children(
                "Not saved",
                Button(h, { element: DrawerClose(h, drawer), variant: "ghost" }).children("Cancel")
              )
            )
          )),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a handle only fits a view of its own messages", () => {
    const misuse = (h: Html.H<"RequestedOpen">, other: Html.H<"Saved">) => {
      const handle = DrawerCreateHandle(h, { id: "chat", onPress: "RequestedOpen", open: false })
      DrawerTrigger(h, handle).attr("id", "trigger").children("Chat")
      DrawerMenuTrigger(h, handle).children("Chat")
      // @ts-expect-error a press would send the other view a message it doesn't know
      DrawerTrigger(other, handle)
      // @ts-expect-error a press would send the other view a message it doesn't know
      DrawerMenuTrigger(other, handle)
    }
    expect(misuse).toBeTypeOf("function")
  })

  it("a drawer drawn from its layers", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open position="top">
          <CossDrawerPortal>
            <CossDrawerBackdrop className="bg-black/50" />
            <CossDrawerViewport className="p-2" position="top" variant="inset">
              <CossDrawerPrimitive.Popup className="bg-popover" data-slot="drawer-popup">
                Content
                <CossDrawerBar className="p-2" />
                <CossDrawerBar position="left" />
              </CossDrawerPrimitive.Popup>
            </CossDrawerViewport>
          </CossDrawerPortal>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPortal(h, drawer)?.children(
              DrawerBackdrop(h, drawer, { class: "bg-black/50" }),
              DrawerViewport(h, drawer, { class: "p-2", position: "top", variant: "inset" }).children(
                drawer.popup(h.div.class("bg-popover").attr("data-slot", "drawer-popup")).children(
                  "Content",
                  DrawerBar(h, drawer, { class: "p-2" }),
                  DrawerBar(h, drawer, { position: "left" })
                )
              )
            )
          ), { position: "top" }),
      scope: layers
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --drawer-height (absent) is "24px"",
        "div[2] > drawer-viewport > drawer-popup: style --drawer-swipe-progress "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("a viewport without a position", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open position="top">
          <CossDrawerPortal>
            <CossDrawerViewport />
          </CossDrawerPortal>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) => h.div.children(DrawerPortal(h, drawer)?.children(DrawerViewport(h, drawer))), { position: "top" }),
      scope: ["[data-slot=drawer-viewport]"]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("below a nested drawer: bottom, default", async () => {
    const result = await nestedCase({ position: "bottom", variant: "default" }, "First")
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "333px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --drawer-height "297px" is "333px"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("below a nested drawer: bottom, inset", async () => {
    const result = await nestedCase({ position: "bottom", variant: "inset" }, "First")
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "298px" is "334px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --drawer-height "298px" is "334px"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("below a nested drawer: bottom, straight", async () => {
    const result = await nestedCase({ position: "bottom", variant: "straight" }, "First")
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "333px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --drawer-height "297px" is "333px"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("below a nested drawer: top, default", async () => {
    const result = await nestedCase({ position: "top", variant: "default" }, "First")
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "333px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --drawer-height "297px" is "333px"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("below a nested drawer: left, default", async () => {
    const result = await nestedCase({ position: "left", variant: "default" }, "First")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("below a nested drawer: right, inset", async () => {
    const result = await nestedCase({ position: "right", variant: "inset" }, "First")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("the nested drawer", async () => {
    const result = await nestedCase({}, "Second")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > div > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > div > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > div > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "third"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("below two nested drawers", async () => {
    const result = await nestedCase({ third: true }, "First")
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "185px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --drawer-height "297px" is "185px"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "2"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("between two drawers", async () => {
    const result = await nestedCase({ third: true }, "Second")
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > div > drawer-viewport > drawer-popup: --drawer-height "333px" is "185px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > div > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > div > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > div > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > div > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > div > drawer-viewport > drawer-popup: style --drawer-height "333px" is "185px"",
        "div[2] > div > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > div > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > div > drawer-viewport > drawer-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "third"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("above two drawers", async () => {
    const result = await nestedCase({ third: true }, "Third")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > div > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > div > div > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > div > div > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > div > div > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("the first of three steps, with none nested open (p-drawer-7)", async () => {
    const result = await stepsCase(1, layerOf("First step"))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("the first step, below the second (p-drawer-7)", async () => {
    const result = await stepsCase(2, layerOf("First step"))
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "177px" is "361px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --drawer-height "177px" is "361px"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "second"",
        "div[2] > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  // Scoped to the portals, to show that the port adds no node of its own around a nested drawer.
  it("the second step and all its layers (p-drawer-7)", async () => {
    const result = await stepsCase(2, portalOfStep("Second step"))
    expect(result.design).toEqual([])
    // The portal's own box, which shows nothing: the kit's is a popover in the top layer. What it holds is the same.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > div: border-block-end-color, border-block-start-color, border-bottom-color, border-inline-end-color, border-inline-start-color, border-left-color, border-right-color, border-top-color "oklab(0 0 0 / 0.08)" is "rgb(0, 0, 0)"",
        "div[2] > div: border-block-end-style, border-block-start-style, border-bottom-style, border-inline-end-style, border-inline-start-style, border-left-style, border-right-style, border-top-style "solid" is "none"",
        "div[2] > div: bottom, inset-block-end, inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "div[2] > div: overlay "none" is "auto"",
        "div[2] > div: position "static" is "fixed"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div: data-dialog-portal (absent) is "second"",
        "div[2] > div: id "(generated)" is (absent)",
        "div[2] > div: popover (absent) is "manual"",
        "div[2] > div: style (absent) is the text styles of a child of <body> (popupInBody)",
        "div[2] > div: style --drawer-frontmost-height (absent) is "initial"",
        "div[2] > div: style --drawer-height (absent) is "initial"",
        "div[2] > div: style --drawer-keyboard-inset (absent) is "0px"",
        "div[2] > div: style background (absent) is "none"",
        "div[2] > div: style border (absent) is "0px"",
        "div[2] > div: style color (absent) is "inherit"",
        "div[2] > div: style height (absent) is "0px"",
        "div[2] > div: style inset (absent) is "0px"",
        "div[2] > div: style margin (absent) is "0px"",
        "div[2] > div: style max-height (absent) is "none"",
        "div[2] > div: style max-width (absent) is "none"",
        "div[2] > div: style overflow (absent) is "visible"",
        "div[2] > div: style padding (absent) is "0px"",
        "div[2] > div: style position (absent) is "fixed"",
        "div[2] > div: style width (absent) is "auto"",
        "div[2] > div > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > div > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > div > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > div > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "third"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("the second step, below the third (p-drawer-7)", async () => {
    const result = await stepsCase(3, layerOf("Second step"))
    expect(result.design).toEqual([])
    // The kit measures the popup again once it has the nested one's height, which `--drawer-frontmost-height` sets.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > div > drawer-viewport > drawer-popup: --drawer-height "361px" is "249px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > drawer-viewport: aria-hidden "true" is (absent)",
        "div[2] > div > drawer-viewport: data-nested-dialog-open (absent) is """,
        "div[2] > div > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > div > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > div > drawer-viewport > drawer-popup: data-nested-dialog-open (absent) is """,
        "div[2] > div > drawer-viewport > drawer-popup: style --drawer-height "361px" is "249px"",
        "div[2] > div > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "1"",
        "div[2] > div > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > div > drawer-viewport > drawer-popup > div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: data-dialog-trigger (absent) is "third"",
        "div[2] > div > drawer-viewport > drawer-popup > drawer-footer > drawer-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("the third step (p-drawer-7)", async () => {
    const result = await stepsCase(3, layerOf("Third step"))
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > div > div > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > div > div > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > div > div > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > div > div > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("a menu opened by a swipe area, not modal (p-drawer-14)", async () => {
    const links = ["Home", "Profile", "Settings", "Sign out"]
    const result = await parity({
      reference: (
        <CossDrawer modal={false} open position="left">
          <CossDrawerSwipeArea className="absolute border-input border-e border-dashed bg-muted" />
          <CossDrawerPopup position="left" showCloseButton variant="straight">
            <CossDrawerHeader>
              <CossDrawerTitle>Menu</CossDrawerTitle>
            </CossDrawerHeader>
            <CossDrawerPanel>
              <nav className="-mx-[calc(--spacing(3)-1px)] flex flex-col gap-0.5">
                {links.map((label) => (
                  <CossButton className="justify-start" key={label} render={<a href="#" />} variant="ghost">{label}</CossButton>
                ))}
              </nav>
            </CossDrawerPanel>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerSwipeArea(h, drawer, { class: "absolute border-input border-e border-dashed bg-muted" }),
            DrawerPopup(h, drawer, { showCloseButton: true, variant: "straight" })?.children(
              DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Menu")),
              DrawerPanel(h, drawer, {
                children: [
                  h.nav.class("-mx-[calc(--spacing(3)-1px)] flex flex-col gap-0.5").children(
                    links.map((label) =>
                      Button(h, { class: "justify-start", element: h.a.attr("href", "#"), variant: "ghost" }).children(label)
                    )
                  )
                ]
              })
            )
          ), { position: "left", props: { modal: false } }),
      scope: ["[data-slot=drawer-swipe-area]", ...layers]
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-swipe-area: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("closed but kept in the document", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open={false}>
          <CossDrawerPopup portalProps={{ keepMounted: true }} showBar>
            <CossDrawerTitle>Title</CossDrawerTitle>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { showBar: true })?.children(DrawerTitle(h, drawer).children("Title"))
          ), { props: { keepMounted: true, open: false } }),
      scope: layers
    })
    expect(result.design).toEqual([])
    // Neither side shows anything. The kit also makes a closed popup inert and its backdrop deaf to presses.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: interactivity "auto" is "inert"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: inert (absent) is """,
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
      ]
    `)
  })

  it("a menu (p-drawer-13)", async () => {
    const result = await menuCase()
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: `appearance` shows nothing on a styled button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: appearance "none" is "button"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: data-composite-item-active "" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7] > span[2]: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("a menu on a small screen, dark", async () => {
    document.documentElement.classList.add("dark")
    await page.viewport(400, 900)
    const result = await menuCase()
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: `appearance` shows nothing on a styled button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: appearance "none" is "button"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: data-composite-item-active "" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7] > span[2]: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("a menu, right to left", async () => {
    document.documentElement.setAttribute("dir", "rtl")
    const result = await menuCase()
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: `appearance` shows nothing on a styled button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: appearance "none" is "button"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: data-composite-item-active "" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7] > span[2]: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("a menu item under the pointer", async () => {
    const result = await menuCase((body) => userEvent.hover(body.querySelector("[data-slot=drawer-menu-checkbox-item]")!))
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: `appearance` shows nothing on a styled button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: appearance "none" is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: appearance "none" is "button"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-trigger: aria-hidden (absent) is "true"",
        "div[2] > drawer-backdrop: aria-hidden "true" is (absent)",
        "div[2] > drawer-viewport: style --drawer-keyboard-inset "0px" is (absent)",
        "div[2] > drawer-viewport > drawer-popup: aria-modal (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup: style --nested-dialogs (absent) is "0"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[2] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[3] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[4] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: data-composite-item-active "" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[1] > span[1]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[2]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-group[2] > drawer-menu-radio-group > drawer-menu-radio-item[3]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[5] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: tabindex "0" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[6] > span[2]: aria-hidden (absent) is "true"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tag <span> is <button>",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: aria-disabled "true" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: disabled (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: id "(generated)" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: style text-align (absent) is "start"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: tabindex "-1" is (absent)",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7]: type (absent) is "button"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-checkbox-item[7] > span[2]: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("menu parts with classes and other elements", async () => {
    const result = await parity({
      reference: (
        <CossDrawerMenu className="m-0" render={<div />}>
          <CossDrawerMenuGroup className="gap-1" render={<section />}>
            <CossDrawerMenuGroupLabel className="px-4" render={<h3 />}>Go to</CossDrawerMenuGroupLabel>
            <CossDrawerMenuItem className="px-4" render={<a href="#home" />}>Home</CossDrawerMenuItem>
          </CossDrawerMenuGroup>
          <CossDrawerMenuSeparator className="mx-0" render={<hr />} />
          <CossDrawer>
            <CossDrawerMenuTrigger className="px-4">More</CossDrawerMenuTrigger>
          </CossDrawer>
          <CossDrawerMenuCheckboxItem checked className="px-4" style={{ opacity: "0.5" }}>Repeat</CossDrawerMenuCheckboxItem>
          <CossDrawerMenuRadioGroup className="gap-1" defaultValue="a">
            <CossDrawerMenuRadioItem className="px-4" style={{ opacity: "0.5" }} value="a">A</CossDrawerMenuRadioItem>
          </CossDrawerMenuRadioGroup>
        </CossDrawerMenu>
      ),
      effect: (h) =>
        DrawerMenu(h, { class: "m-0", element: h.div }).children(
          DrawerMenuGroup(h, { class: "gap-1", element: h.section }).children(
            DrawerMenuGroupLabel(h, { class: "px-4", element: h.h3 }).children("Go to"),
            DrawerMenuItem(h, { class: "px-4", element: h.a.attr("href", "#home") }).children("Home")
          ),
          DrawerMenuSeparator(h, { class: "mx-0", element: h.hr }),
          drawer(h, (more) => DrawerMenuTrigger(h, more, { class: "px-4" }).children("More"), { props: { open: false } }),
          DrawerMenuCheckboxItem(h, {
            class: "px-4",
            element: h.button.style({ opacity: "0.5" }),
            props: { checked: true },
            children: ["Repeat"]
          }),
          RadioGroup(h, {
            props: { value: "a", items: [{ value: "a" }] },
            onEmit: { Picked: () => undefined },
            view: (radioGroup) =>
              DrawerMenuRadioGroup(h, radioGroup, { class: "gap-1" }).children(
                DrawerMenuRadioItem(h, radioGroup, {
                  class: "px-4",
                  element: h.button.style({ opacity: "0.5" }),
                  value: "a",
                  children: ["A"]
                })
              )
          })
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: `appearance` shows nothing on a styled button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "drawer-menu > drawer-menu-checkbox-item: appearance "none" is "button"",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: appearance "none" is "button"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "drawer-menu > drawer-menu-checkbox-item: tag <span> is <button>",
        "drawer-menu > drawer-menu-checkbox-item: id "(generated)" is (absent)",
        "drawer-menu > drawer-menu-checkbox-item: style text-align (absent) is "start"",
        "drawer-menu > drawer-menu-checkbox-item: tabindex "0" is (absent)",
        "drawer-menu > drawer-menu-checkbox-item: type (absent) is "button"",
        "drawer-menu > drawer-menu-checkbox-item > span[1]: aria-hidden (absent) is "true"",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: tag <span> is <button>",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: data-composite-item-active "" is (absent)",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: id "(generated)" is (absent)",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: style text-align (absent) is "start"",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: tabindex "0" is (absent)",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: type (absent) is "button"",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item > span[1]: aria-hidden (absent) is "true"",
      ]
    `)
  })
})
