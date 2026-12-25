import { EllipsisIcon, Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  DrawerBackdrop,
  DrawerBar,
  DrawerClose,
  DrawerContent,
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
import { DirectionProvider as CossDirectionProvider } from "@base-ui/react/direction-provider"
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
import type { Html } from "effect/ui/html"
import { Drawer, type DrawerProps, Field, Form, RadioGroup } from "effect/ui/kit"
import { CopyIcon as CossCopyIcon, EllipsisIcon as CossEllipsisIcon, PencilIcon as CossPencilIcon } from "lucide-react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

type H = Html.H<never>

const ignore = {
  RequestedOpen: () => undefined,
  RequestedClose: () => undefined,
  Settled: () => undefined,
  Snapped: () => undefined
}

// The text styles a popup shown in place would take from what is around its trigger.
const styledAncestor =
  "font-mono text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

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
    // The reference focuses the popup as it opens, the kit its first control: `false` has a modal one focus its popup too.
    props: { open: true, initialFocus: false, ...drawerDefaults(options.position), ...options.props },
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
        ), { position, props: rtl === true ? drawerDefaults(position, { direction: "rtl" }) : {} })
  })
}

/**
 * p-drawer-7: three steps, each in a drawer nested in the one before. The first
 * has no panel, and holds two that have one.
 */
const stepsCase = (open: 1 | 2 | 3) =>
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
      const panel = (parts: DrawerParts, shape: string) =>
        DrawerPanel(h, parts, { children: [h.div.class("flex justify-center").children(h.div.class(shape))] })
      // The nested drawer is called around the footer that holds its trigger.
      const footer = (parts: DrawerParts, close: string, isOpen: boolean, popup: (nested: DrawerParts) => unknown) =>
        drawer(h, (nested) =>
          DrawerFooter(h, parts, { class: "justify-center sm:justify-center", variant: "bare" }).children(
            Button(h, { element: DrawerClose(h, parts), variant: "ghost" }).children(close),
            Button(h, { element: DrawerTrigger(h, nested), variant: "outline" }).children("Continue"),
            popup(nested) as never
          ), { props: { open: isOpen } })
      return drawer(h, (first) =>
        h.div.children(
          DrawerPopup(h, first, { showBar: true })?.attr("aria-label", "First step").children(
            header(
              first,
              "First step",
              "This is the first step. Tap the button below to continue to the next screen."
            ),
            footer(first, "Cancel", open > 1, (second) =>
              DrawerPopup(h, second, { showBar: true })?.attr("aria-label", "Second step").children(
                header(
                  second,
                  "Second step",
                  "You've reached the second step. Tap the button below to continue to the next screen."
                ),
                panel(second, "size-48 shrink-0 rounded-xl border bg-muted"),
                footer(second, "Back", open > 2, (third) =>
                  DrawerPopup(h, third, { showBar: true })?.attr("aria-label", "Third step").children(
                    header(
                      third,
                      "Third step",
                      "You've reached the final step. You can close this drawer or go back."
                    ),
                    panel(third, "size-32 shrink-0 rounded-full border bg-muted")
                  ))
              ))
          )
        ))
    }
  })

/** Three drawers, one in the other, on any edge. */
const nestedCase = (
  options: {
    readonly position?: DrawerPosition
    readonly variant?: "default" | "straight" | "inset"
    readonly third?: boolean
  }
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
      const nestedIn = (
        parts: DrawerParts,
        options: { readonly open: boolean; readonly class?: string },
        popup: (nested: DrawerParts) => unknown
      ) =>
        drawer(h, (nested) =>
          DrawerFooter(h, parts, { class: options.class, variant: "bare" }).children(
            Button(h, { element: DrawerTrigger(h, nested), variant: "outline" }).children("Continue"),
            popup(nested) as never
          ), { position, props: { open: options.open } })
      return drawer(h, (first) =>
        h.div.children(
          DrawerPopup(h, first, { showBar: true, variant })?.attr("aria-label", "First").children(
            DrawerHeader(h, first, { class: "text-center" }).children(
              DrawerTitle(h, first).children("First step"),
              DrawerDescription(h, first).children("This is the first step.")
            ),
            DrawerPanel(h, first, { children: [h.div.class("size-32 rounded-xl border bg-muted")] }),
            nestedIn(first, { class: "justify-center sm:justify-center", open: true }, (second) =>
              DrawerPopup(h, second, { showBar: true, variant })?.attr("aria-label", "Second").children(
                DrawerHeader(h, second, { class: "text-center" }).children(
                  DrawerTitle(h, second).children("Second step")
                ),
                DrawerPanel(h, second, { children: [h.div.class("size-48 rounded-xl border bg-muted")] }),
                nestedIn(second, { open: third }, (last) =>
                  DrawerPopup(h, last, { showBar: true, variant })?.attr("aria-label", "Third").children(
                    DrawerPanel(h, last, { children: [h.div.class("size-32 rounded-full border bg-muted")] })
                  ))
              ))
          )
        ), { position })
    }
  })
}

type Section = "header" | "panel" | "footer"

/** Drawers drawn one in the other, each with some of the sections, all on the left edge. */
const stacked = (
  levels: ReadonlyArray<{
    readonly sections: ReadonlyArray<Section>
    readonly footer?: "default" | "bare"
    readonly variant?: "default" | "straight" | "inset"
  }>,
  options: { readonly beside?: boolean } = {}
) => {
  const referenceAt = (index: number): ReactNode => {
    const level = levels[index]
    return level !== undefined && (
      <CossDrawer open position="left">
        <CossDrawerPopup variant={level.variant ?? "default"}>
          {level.sections.includes("header") && (
            <CossDrawerHeader>
              <CossDrawerTitle>{`Level ${index + 1}`}</CossDrawerTitle>
            </CossDrawerHeader>
          )}
          {level.sections.includes("panel") && <CossDrawerPanel>Body</CossDrawerPanel>}
          {level.sections.includes("footer") && (
            <CossDrawerFooter variant={level.footer ?? "bare"}>
              <CossButton>Save</CossButton>
            </CossDrawerFooter>
          )}
          {referenceAt(index + 1)}
        </CossDrawerPopup>
      </CossDrawer>
    )
  }
  const effectAt = (h: H, index: number): unknown => {
    const level = levels[index]
    return level !== undefined && drawer(h, (parts) =>
      h.div.children(
        DrawerPopup(h, parts, { variant: level.variant })?.children(
          level.sections.includes("header") &&
            DrawerHeader(h, parts).children(DrawerTitle(h, parts).children(`Level ${index + 1}`)),
          level.sections.includes("panel") && DrawerPanel(h, parts, { children: ["Body"] }),
          level.sections.includes("footer") &&
            DrawerFooter(h, parts, { variant: level.footer ?? "bare" }).children(Button(h).children("Save")),
          options.beside !== true && effectAt(h, index + 1) as never
        ),
        options.beside === true && effectAt(h, index + 1) as never
      ), { key: `level-${index}`, position: "left" })
  }
  return parity({ reference: referenceAt(0), effect: (h) => effectAt(h, 0) })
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
          Button(h, {
            element: DrawerTrigger(h, actions).attr("aria-label", "Open menu"),
            size: "icon",
            variant: "outline"
          })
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
    interact
  })

/**
 * What the snapshots of `rendered` pin. None of it can be seen:
 *
 * - `--drawer-keyboard-inset`: the kit sets it only while a software keyboard
 *   shows, and the classes read it with a fallback.
 * - `interpolate-size`: the class that lets the popup's height, `auto`, be
 *   animated to and from a nested drawer's. What is in the popup inherits it.
 * - `--drawer-height`: the kit goes on measuring a popup below a nested one,
 *   which has the nested one's height.
 * - `appearance` of a menu's checkbox and radio items: the kit draws a
 *   `<button>`, and it shows nothing on a styled one.
 */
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
          ), { props: { open: false } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("bottom, default", async () => {
    const result = await openCase({ position: "bottom", variant: "default", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("bottom, straight", async () => {
    const result = await openCase({ position: "bottom", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("bottom, inset", async () => {
    const result = await openCase({ position: "bottom", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("top, default", async () => {
    const result = await openCase({ position: "top", variant: "default", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("top, straight", async () => {
    const result = await openCase({ position: "top", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("top, inset", async () => {
    const result = await openCase({ position: "top", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("left, default", async () => {
    const result = await openCase({ position: "left", variant: "default", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("left, straight", async () => {
    const result = await openCase({ position: "left", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("left, inset", async () => {
    const result = await openCase({ position: "left", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("right, default", async () => {
    const result = await openCase({ position: "right", variant: "default", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("right, straight", async () => {
    const result = await openCase({ position: "right", variant: "straight", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("right, inset", async () => {
    const result = await openCase({ position: "right", variant: "inset", showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("bottom by default, with neither a bar nor a close button", async () => {
    const result = await openCase({})
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("left, right to left", async () => {
    document.documentElement.setAttribute("dir", "rtl")
    const result = await openCase({ position: "left", rtl: true, showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("right, right to left", async () => {
    document.documentElement.setAttribute("dir", "rtl")
    const result = await openCase({ position: "right", rtl: true, showBar: true, showCloseButton: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("bottom, inset, on a small screen", async () => {
    await page.viewport(400, 700)
    const result = await openCase({ position: "bottom", variant: "inset", showBar: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("right, inset, on a small screen", async () => {
    await page.viewport(400, 700)
    const result = await openCase({ position: "right", variant: "inset", showBar: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("dark", async () => {
    document.documentElement.classList.add("dark")
    const result = await openCase({ showBar: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
            DrawerPopup(h, drawer, { class: "h-[calc(100dvh-3rem)]", showBar: true })?.children(
              DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Chat")),
              h.div.class("min-h-0 flex-1").children(DrawerPanel(h, drawer, { children: ["Conversation"] }))
            )
          ))
    })
    expect(result.pixels).toEqual([])
    // The caller sets the height itself here, and the variable there.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "calc(100dvh - 3rem)" is "752px"",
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("resting at the snap point 300px (p-drawer-9)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer
          onSnapPointChange={() => undefined}
          open
          position="bottom"
          snapPoint={"300px"}
          snapPoints={["300px", 1]}
          snapToSequentialPoints
        >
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
          ), { props: { snapPoint: "300px", snapPoints: ["300px", 1], snapToSequentialPoints: true } })
    })
    expect(result.pixels).toEqual([])
    // The kit writes the popup's height on the backdrop only during a swipe. No class reads it there.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-backdrop: --drawer-height "792px" is undefined",
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("resting at the snap point 300px, with short content", async () => {
    const result = await parity({
      reference: (
        <CossDrawer
          onSnapPointChange={() => undefined}
          open
          position="bottom"
          snapPoint={"300px"}
          snapPoints={["300px", 1]}
          snapToSequentialPoints
        >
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
          ), { props: { snapPoint: "300px", snapPoints: ["300px", 1], snapToSequentialPoints: true } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("resting at the snap point 1 (p-drawer-9)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer
          onSnapPointChange={() => undefined}
          open
          position="bottom"
          snapPoint={1}
          snapPoints={["300px", 1]}
          snapToSequentialPoints
        >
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
          ), { props: { snapPoint: 1, snapPoints: ["300px", 1], snapToSequentialPoints: true } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("resting at the snap point 1, with short content", async () => {
    const result = await parity({
      reference: (
        <CossDrawer
          onSnapPointChange={() => undefined}
          open
          position="bottom"
          snapPoint={1}
          snapPoints={["300px", 1]}
          snapToSequentialPoints
        >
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
          ), { props: { snapPoint: 1, snapPoints: ["300px", 1], snapToSequentialPoints: true } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
                              Input(h, {
                                element: field.control(h.input.attr("type", "text")),
                                props: { value: "Margaret Welsh" }
                              })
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
          ), { position: "right" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("every section with the other choice of its options", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerPopup className="max-w-xl">
            <CossDrawerHeader allowSelection className="gap-4">
              <CossDrawerTitle className="text-base" render={<h3 />}>Title</CossDrawerTitle>
              <CossDrawerDescription className="text-xs">Description</CossDrawerDescription>
            </CossDrawerHeader>
            <CossDrawerPanel allowSelection={false} className="p-4" scrollFade={false}>Body</CossDrawerPanel>
            <CossDrawerPanel allowSelection={false} scrollable={false}>Fixed</CossDrawerPanel>
            <CossDrawerPanel scrollable={false}>Fixed</CossDrawerPanel>
            <CossDrawerContent>Selectable</CossDrawerContent>
            <CossDrawerFooter allowSelection={false}>
              <CossDrawerClose className="underline">Close</CossDrawerClose>
            </CossDrawerFooter>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.children(
            DrawerPopup(h, drawer, { class: "max-w-xl" })?.children(
              DrawerHeader(h, drawer, { allowSelection: true, class: "gap-4" }).children(
                DrawerTitle(h, drawer, { class: "text-base", element: h.h3 }).children("Title"),
                DrawerDescription(h, drawer, { class: "text-xs" }).children("Description")
              ),
              DrawerPanel(h, drawer, {
                allowSelection: false,
                class: "p-4",
                scrollFade: false,
                children: ["Body"]
              }),
              DrawerPanel(h, drawer, { allowSelection: false, scrollable: false, children: ["Fixed"] }),
              DrawerPanel(h, drawer, { scrollable: false, children: ["Fixed"] }),
              DrawerContent(h, drawer).children("Selectable"),
              DrawerFooter(h, drawer, { allowSelection: false }).children(
                DrawerClose(h, drawer).class("underline").children("Close")
              )
            )
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
                    Button(h, { element: h.a.attr("href", "#"), class: "justify-start", variant: "ghost" }).children(
                      "Home"
                    )
                  )
                ]
              })
            )
          ), { position: "left" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        drawer(
          h,
          (drawer) =>
            DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")),
          {
            position: "bottom",
            props: { modal: false, open: false }
          }
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        drawer(
          h,
          (drawer) =>
            DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")),
          {
            position: "top",
            props: { modal: false, open: false }
          }
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        drawer(
          h,
          (drawer) =>
            DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")),
          {
            position: "left",
            props: { modal: false, open: false }
          }
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        drawer(
          h,
          (drawer) =>
            DrawerSwipeArea(h, drawer, { class: "border-input bg-muted" }).children(h.span.children("Swipe area")),
          {
            position: "right",
            props: { modal: false, open: false }
          }
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("inside an ancestor with text styles of its own", async () => {
    const result = await parity({
      reference: (
        <div className={styledAncestor}>
          <CossDrawer open>
            <CossDrawerTrigger render={<CossButton variant="outline" />}>Open</CossDrawerTrigger>
            <CossDrawerPopup>
              <CossDrawerHeader>
                <CossDrawerTitle>Edit profile</CossDrawerTitle>
                <CossDrawerDescription>
                  Make changes to your profile here. Click save when you are done, or close it to keep the profile as it
                  was before.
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
        </div>
      ),
      effect: (h) =>
        drawer(h, (drawer) =>
          h.div.class(styledAncestor).children(
            Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open"),
            DrawerPopup(h, drawer)?.children(
              DrawerHeader(h, drawer).children(
                DrawerTitle(h, drawer).children("Edit profile"),
                DrawerDescription(h, drawer).children(
                  "Make changes to your profile here. Click save when you are done, or close it to keep the profile as it was before."
                )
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
          ))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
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
          ), { position: "top" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
        drawer(h, (drawer) => h.div.children(DrawerPortal(h, drawer)?.children(DrawerViewport(h, drawer))), {
          position: "top"
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("one nested in another: bottom, default", async () => {
    const result = await nestedCase({ position: "bottom", variant: "default" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "333px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
      ]
    `)
  })

  it("one nested in another: bottom, inset", async () => {
    const result = await nestedCase({ position: "bottom", variant: "inset" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "298px" is "334px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
      ]
    `)
  })

  it("one nested in another: bottom, straight", async () => {
    const result = await nestedCase({ position: "bottom", variant: "straight" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "333px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
      ]
    `)
  })

  it("one nested in another: top, default", async () => {
    const result = await nestedCase({ position: "top", variant: "default" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "333px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("one nested in another: top, inset", async () => {
    const result = await nestedCase({ position: "top", variant: "inset" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "298px" is "334px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("one nested in another: left, default", async () => {
    const result = await nestedCase({ position: "left", variant: "default" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("one nested in another: right, inset", async () => {
    const result = await nestedCase({ position: "right", variant: "inset" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("two nested, one in the other", async () => {
    const result = await nestedCase({ third: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "185px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > div > drawer-viewport > drawer-popup: --drawer-height "333px" is "185px"",
        "div[2] > div > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
      ]
    `)
  })

  it("a nested drawer with a bar and every section, over one without them", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open position="top">
          <CossDrawerPopup aria-label="Outer">
            <CossDrawerHeader>
              <CossDrawerTitle>Outer</CossDrawerTitle>
            </CossDrawerHeader>
            <CossDrawerFooter variant="bare">
              <CossDrawer open position="top">
                <CossDrawerTrigger render={<CossButton variant="outline" />}>More</CossDrawerTrigger>
                <CossDrawerPopup aria-label="Nested" showBar variant="straight">
                  <CossDrawerHeader>
                    <CossDrawerTitle>Nested</CossDrawerTitle>
                  </CossDrawerHeader>
                  <CossDrawerPanel>Body</CossDrawerPanel>
                  <CossDrawerFooter>Footer</CossDrawerFooter>
                </CossDrawerPopup>
              </CossDrawer>
            </CossDrawerFooter>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (outer) =>
          h.div.children(
            DrawerPopup(h, outer)?.attr("aria-label", "Outer").children(
              DrawerHeader(h, outer).children(DrawerTitle(h, outer).children("Outer")),
              drawer(h, (nested) =>
                DrawerFooter(h, outer, { variant: "bare" }).children(
                  Button(h, { element: DrawerTrigger(h, nested), variant: "outline" }).children("More"),
                  DrawerPopup(h, nested, { showBar: true, variant: "straight" })?.attr("aria-label", "Nested").children(
                    DrawerHeader(h, nested).children(DrawerTitle(h, nested).children("Nested")),
                    DrawerPanel(h, nested, { children: ["Body"] }),
                    DrawerFooter(h, nested).children("Footer")
                  )
                ), { position: "top" })
            )
          ), { position: "top" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "141px" is "174px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("one nested in another: bottom, dark", async () => {
    document.documentElement.classList.add("dark")
    const result = await nestedCase({ position: "bottom" })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "297px" is "333px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
      ]
    `)
  })

  it("the first of three steps, with none nested open (p-drawer-7)", async () => {
    const result = await stepsCase(1)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
      ]
    `)
  })

  it("the second step over the first (p-drawer-7)", async () => {
    const result = await stepsCase(2)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "177px" is "361px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
      ]
    `)
  })

  it("the third step over the others (p-drawer-7)", async () => {
    const result = await stepsCase(3)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "177px" is "249px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > div > drawer-viewport > drawer-popup: --drawer-height "361px" is "249px"",
        "div[2] > div > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
      ]
    `)
  })

  // Each spaces its sections by its own, not by those of the ones around it or in it.
  for (
    const [name, levels] of [
      ["the second without a panel", [["header", "panel", "footer"], ["header", "footer"], [
        "header",
        "panel",
        "footer"
      ]]],
      ["the third without a panel", [["header", "panel", "footer"], ["header", "panel", "footer"], [
        "header",
        "footer"
      ]]],
      ["a panel alone over the others", [["header", "footer"], ["header", "footer"], ["panel"]]],
      ["four alike", Array.from({ length: 4 }, () => ["header", "panel", "footer"] as const)]
    ] as const
  ) {
    it(`drawers one in the other: ${name}`, async () => {
      const result = await stacked(levels.map((sections) => ({ sections })))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  // Drawn in each other, they are told apart three deep only.
  it("four drawers of different sections, each beside the popup it is nested in", async () => {
    const result = await stacked([
      { sections: ["header", "panel", "footer"] },
      { sections: ["header", "footer"] },
      { sections: ["header", "panel", "footer"] },
      { sections: ["header", "footer"] }
    ], { beside: true })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("drawers one in the other round their own footers alone", async () => {
    for (
      const variants of [
        ["inset", "straight", "default"],
        ["default", "inset", "straight"],
        ["straight", "default", "inset"]
      ] as const
    ) {
      const result = await stacked(variants.map((variant) => ({
        sections: ["header", "footer"],
        footer: "default",
        variant
      })))
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    }
  })

  for (const state of ["hovered", "focused with the keyboard"] as const) {
    it(`the corner's close button, ${state}`, async () => {
      const result = await parity({
        reference: (
          <CossDrawer open position="right">
            <CossDrawerPopup showCloseButton>
              <CossDrawerHeader>
                <CossDrawerTitle>Title</CossDrawerTitle>
              </CossDrawerHeader>
            </CossDrawerPopup>
          </CossDrawer>
        ),
        effect: (h) =>
          drawer(h, (drawer) =>
            h.div.children(
              DrawerPopup(h, drawer, { showCloseButton: true })?.children(
                DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Title"))
              )
            ), { position: "right" }),
        interact: async (body) => {
          const close = body.querySelector<HTMLElement>("[aria-label=Close]")!
          if (state === "hovered") {
            await userEvent.hover(body.querySelector("[data-slot=drawer-title]")!)
            await userEvent.hover(close)
            expect(close.matches(":hover")).toBe(true)
          } else {
            await userEvent.keyboard("{Tab}")
            await expect.poll(() => document.activeElement).toBe(close)
            expect(close.matches(":focus-visible")).toBe(true)
          }
        }
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("a drawer opened from another one's menu (p-drawer-13)", async () => {
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerPopup aria-label="Actions" showBar>
            <CossDrawerPanel>
              <CossDrawerMenu>
                <CossDrawer open>
                  <CossDrawerMenuTrigger>Add to Playlist</CossDrawerMenuTrigger>
                  <CossDrawerPopup aria-label="Add to Playlist" showBar>
                    <CossDrawerPanel>
                      <CossDrawerMenu>
                        <CossDrawerMenuGroup>
                          <CossDrawerMenuGroupLabel>Add to Playlist</CossDrawerMenuGroupLabel>
                          <CossDrawerClose render={<CossDrawerMenuItem />}>Jazz</CossDrawerClose>
                        </CossDrawerMenuGroup>
                      </CossDrawerMenu>
                    </CossDrawerPanel>
                  </CossDrawerPopup>
                </CossDrawer>
                <CossDrawerMenuItem variant="destructive">Delete</CossDrawerMenuItem>
              </CossDrawerMenu>
            </CossDrawerPanel>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        drawer(h, (actions) =>
          h.div.children(
            DrawerPopup(h, actions, { showBar: true })?.attr("aria-label", "Actions").children(
              DrawerPanel(h, actions, {
                children: [
                  DrawerMenu(h).children(
                    drawer(h, (playlists) =>
                      h.div.children(
                        DrawerMenuTrigger(h, playlists).children("Add to Playlist"),
                        DrawerPopup(h, playlists, { showBar: true })?.attr("aria-label", "Add to Playlist").children(
                          DrawerPanel(h, playlists, {
                            children: [
                              DrawerMenu(h).children(
                                DrawerMenuGroup(h).children(
                                  DrawerMenuGroupLabel(h).children("Add to Playlist"),
                                  DrawerMenuItem(h, { element: DrawerClose(h, playlists) }).children("Jazz")
                                )
                              )
                            ]
                          })
                        )
                      )),
                    DrawerMenuItem(h, { variant: "destructive" }).children("Delete")
                  )
                ]
              })
            )
          )),
      // The menu below is cut to the nested drawer's height, so it scrolls. Its scrollbar stays hidden.
      interact: async (body) => {
        const title = Array.from(body.querySelectorAll("[data-slot=drawer-menu-group-label]")).at(-1)!
        await userEvent.hover(title)
        expect(title.matches(":hover")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    // The trigger is in the `<div>` that the nested drawer's view returns, not in the menu's column itself.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > drawer-viewport > drawer-popup: --drawer-height "105px" is "101px"",
        "div[2] > drawer-viewport > drawer-popup > div > scroll-area-viewport > scroll-area-content > drawer-panel > drawer-menu > drawer-menu-trigger: min-inline-size, min-width "auto" is "0px"",
        "div[2] > div > drawer-viewport: interpolate-size "numeric-only" is "allow-keywords"",
        "div[2] > div > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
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
                  <CossButton className="justify-start" key={label} render={<a href="#" />} variant="ghost">
                    {label}
                  </CossButton>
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
                      Button(h, { class: "justify-start", element: h.a.attr("href", "#"), variant: "ghost" }).children(
                        label
                      )
                    )
                  )
                ]
              })
            )
          ), { position: "left", props: { modal: false } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
          ), { props: { keepMounted: true, open: false } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a menu (p-drawer-13)", async () => {
    const result = await menuCase()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
  })

  it("a menu on a small screen, dark", async () => {
    document.documentElement.classList.add("dark")
    await page.viewport(400, 900)
    const result = await menuCase()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
  })

  it("a menu, right to left", async () => {
    document.documentElement.setAttribute("dir", "rtl")
    const result = await menuCase()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
  })

  it.each([
    "[data-slot=drawer-close]",
    "[data-slot=drawer-menu-item][data-variant=destructive]",
    "[data-slot=drawer-menu-checkbox-item]",
    "[data-slot=drawer-menu-radio-item]:not([data-checked])",
    "[data-slot=drawer-menu-trigger]"
  ])("a menu with %s under the pointer", async (selector) => {
    const result = await menuCase(async (body) => {
      const item = body.querySelector(selector)!
      await userEvent.hover(body.querySelector("[data-slot=drawer-menu-group-label]")!)
      await userEvent.hover(item)
      expect(item.matches(":hover")).toBe(true)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > drawer-viewport: --drawer-keyboard-inset "0px" is undefined",
        "div[2] > drawer-viewport > drawer-popup: interpolate-size "numeric-only" is "allow-keywords"",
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
  })

  it("menu parts with classes and other elements", async () => {
    const result = await parity({
      reference: (
        <CossDrawerMenu className="m-0" render={<div />}>
          <CossDrawerMenuGroup className="gap-1">
            <CossDrawerMenuGroupLabel className="px-4" render={<h3 />}>Go to</CossDrawerMenuGroupLabel>
            <CossDrawerMenuItem className="px-4" render={<a href="#home" />}>Home</CossDrawerMenuItem>
          </CossDrawerMenuGroup>
          <CossDrawerMenuSeparator className="mx-0" render={<hr />} />
          <CossDrawer>
            <CossDrawerMenuTrigger className="px-4">More</CossDrawerMenuTrigger>
          </CossDrawer>
          <CossDrawerMenuCheckboxItem checked className="px-4" style={{ opacity: "0.5" }}>
            Repeat
          </CossDrawerMenuCheckboxItem>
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
          drawer(h, (more) => DrawerMenuTrigger(h, more, { class: "px-4" }).children("More"), {
            props: { open: false }
          }),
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "drawer-menu > drawer-menu-checkbox-item: appearance "none" is "button"",
        "drawer-menu > drawer-menu-radio-group > drawer-menu-radio-item: appearance "none" is "button"",
      ]
    `)
  })
})
