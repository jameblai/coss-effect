import { PlusIcon } from "#lib/icons"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "#ui/breadcrumb"
import { Button } from "#ui/button"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import {
  Breadcrumb as CossBreadcrumb,
  BreadcrumbEllipsis as CossBreadcrumbEllipsis,
  BreadcrumbItem as CossBreadcrumbItem,
  BreadcrumbLink as CossBreadcrumbLink,
  BreadcrumbList as CossBreadcrumbList,
  BreadcrumbPage as CossBreadcrumbPage,
  BreadcrumbSeparator as CossBreadcrumbSeparator
} from "@coss/ui/components/breadcrumb"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Menu as CossMenu,
  MenuItem as CossMenuItem,
  MenuPopup as CossMenuPopup,
  MenuTrigger as CossMenuTrigger
} from "@coss/ui/components/menu"
import {
  Select as CossSelect,
  SelectItem as CossSelectItem,
  SelectPopup as CossSelectPopup,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, Select } from "effect/ui/kit"
import { PlusIcon as LucidePlus } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const databases = [{ label: "Orion", value: "orion" }, { label: "Sigma", value: "sigma" }]

const Message = UiSchema.TaggedEnum({
  RequestedOpenDatabases: {},
  IgnoredDatabases: {}
})

const DatabaseTrail = Html.component({
  name: "DatabaseTrail",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenDatabases: ($) => $.evolve({ open: true }),
    IgnoredDatabases: ($) => $
  },
  view: (h, model) =>
    Breadcrumb(h).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(
          BreadcrumbLink(h, { element: h.a.attr("href", "#databases") }).children("Databases")
        ),
        BreadcrumbSeparator(h),
        Select(h, {
          props: { ...selectDefaults, items: databases, open: model.open, value: "orion" },
          onEmit: {
            RequestedOpen: () => Message.RequestedOpenDatabases(),
            RequestedClose: () => Message.IgnoredDatabases(),
            Picked: () => Message.IgnoredDatabases(),
            Settled: () => Message.IgnoredDatabases()
          },
          view: (select) =>
            BreadcrumbItem(h).children(
              SelectTrigger(h, select, { size: "sm" })
                .attr("aria-label", "Select database")
                .children(PlusIcon(h), SelectValue(h, select)),
              SelectPopup(h, select).children(
                databases.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
              )
            )
        })
      )
    )
})

describe("breadcrumb", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("p-breadcrumb-1: links, an ellipsis button, chevrons and the page", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb>
          <CossBreadcrumbList>
            <CossBreadcrumbItem>
              <CossBreadcrumbLink render={<a href="/" />}>Home</CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator />
            <CossBreadcrumbItem>
              <CossButton
                aria-label="More pages"
                className="-m-1.5 text-muted-foreground"
                size="icon-sm"
                variant="ghost"
              >
                <CossBreadcrumbEllipsis />
              </CossButton>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator />
            <CossBreadcrumbItem>
              <CossBreadcrumbLink render={<a href="/docs/" />}>Components</CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator />
            <CossBreadcrumbItem>
              <CossBreadcrumbPage>Breadcrumb</CossBreadcrumbPage>
            </CossBreadcrumbItem>
          </CossBreadcrumbList>
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h).children(
          BreadcrumbList(h).children(
            BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")),
            BreadcrumbSeparator(h),
            BreadcrumbItem(h).children(
              Button(h, { class: "-m-1.5 text-muted-foreground", size: "icon-sm", variant: "ghost" })
                .attr("aria-label", "More pages")
                .children(BreadcrumbEllipsis(h))
            ),
            BreadcrumbSeparator(h),
            BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/docs/").children("Components")),
            BreadcrumbSeparator(h),
            BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-breadcrumb-2: text separators", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb>
          <CossBreadcrumbList>
            <CossBreadcrumbItem>
              <CossBreadcrumbLink href="/">Home</CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator>/</CossBreadcrumbSeparator>
            <CossBreadcrumbItem>
              <CossBreadcrumbPage>Breadcrumb</CossBreadcrumbPage>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator>·</CossBreadcrumbSeparator>
          </CossBreadcrumbList>
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h).children(
          BreadcrumbList(h).children(
            BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")),
            BreadcrumbSeparator(h, { children: [" / "] }),
            BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb")),
            BreadcrumbSeparator(h, { children: [" · "] })
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-breadcrumb-3 and 5: icon links, with and without a label", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb>
          <CossBreadcrumbList>
            <CossBreadcrumbItem>
              <CossBreadcrumbLink aria-label="Home" render={<a href="/" />}>
                <LucidePlus aria-hidden="true" className="size-4" />
              </CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator />
            <CossBreadcrumbItem>
              <CossBreadcrumbLink className="inline-flex items-center gap-1.5" render={<a href="/docs/" />}>
                <LucidePlus aria-hidden="true" className="size-4" />
                Components
              </CossBreadcrumbLink>
            </CossBreadcrumbItem>
          </CossBreadcrumbList>
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h).children(
          BreadcrumbList(h).children(
            BreadcrumbItem(h).children(
              BreadcrumbLink(h).attrs({ "aria-label": "Home", href: "/" }).children(PlusIcon(h, { class: "size-4" }))
            ),
            BreadcrumbSeparator(h),
            BreadcrumbItem(h).children(
              BreadcrumbLink(h, { class: "inline-flex items-center gap-1.5" })
                .attr("href", "/docs/")
                .children(PlusIcon(h, { class: "size-4" }), "Components")
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a link drawn by the caller's element, and every part with a class", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb className="px-2">
          <CossBreadcrumbList className="gap-3">
            <CossBreadcrumbItem className="font-medium">
              <CossBreadcrumbLink className="underline" render={<button className="cursor-pointer" type="button" />}>
                Back
              </CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator className="opacity-50" />
            <CossBreadcrumbItem>
              <CossBreadcrumbEllipsis className="inline-flex" />
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator />
            <CossBreadcrumbItem>
              <CossBreadcrumbPage className="font-medium">Here</CossBreadcrumbPage>
            </CossBreadcrumbItem>
          </CossBreadcrumbList>
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h, { class: "px-2" }).children(
          BreadcrumbList(h, { class: "gap-3" }).children(
            BreadcrumbItem(h, { class: "font-medium" }).children(
              BreadcrumbLink(h, {
                class: "underline",
                element: h.button.class("cursor-pointer").attr("type", "button")
              }).children("Back")
            ),
            BreadcrumbSeparator(h, { class: "opacity-50" }),
            BreadcrumbItem(h).children(BreadcrumbEllipsis(h, { class: "inline-flex" })),
            BreadcrumbSeparator(h),
            BreadcrumbItem(h).children(BreadcrumbPage(h, { class: "font-medium" }).children("Here"))
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a link while hovered", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb>
          <CossBreadcrumbList>
            <CossBreadcrumbItem>
              <CossBreadcrumbLink href="/">Home</CossBreadcrumbLink>
            </CossBreadcrumbItem>
          </CossBreadcrumbList>
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h).children(
          BreadcrumbList(h).children(BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")))
        ),
      interact: async (body) => {
        const target = body.querySelector("[data-slot=breadcrumb-link]")!
        await userEvent.hover(target)
        await expect.poll(() => target.matches(":hover")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const pages = [{ value: "docs", label: "Docs" }, { value: "particles", label: "Particles" }]

  for (const open of [false, true]) {
    it(`p-breadcrumb-4: a menu in the trail, ${open ? "open" : "closed"}`, async () => {
      const result = await parity({
        reference: (
          <CossBreadcrumb>
            <CossBreadcrumbList>
              <CossBreadcrumbItem>
                <CossBreadcrumbLink render={<a href="#home" />}>Home</CossBreadcrumbLink>
              </CossBreadcrumbItem>
              <CossBreadcrumbSeparator />
              <CossBreadcrumbItem>
                <CossMenu open={open}>
                  <CossMenuTrigger
                    aria-label="More pages"
                    render={<CossButton className="-m-1.5 text-muted-foreground" size="icon-sm" variant="ghost" />}
                  >
                    <LucidePlus aria-hidden="true" />
                  </CossMenuTrigger>
                  <CossMenuPopup align="start">
                    <CossMenuItem>Docs</CossMenuItem>
                    <CossMenuItem>Particles</CossMenuItem>
                  </CossMenuPopup>
                </CossMenu>
              </CossBreadcrumbItem>
              <CossBreadcrumbSeparator />
              <CossBreadcrumbItem>
                <CossBreadcrumbPage>Breadcrumb</CossBreadcrumbPage>
              </CossBreadcrumbItem>
            </CossBreadcrumbList>
          </CossBreadcrumb>
        ),
        effect: (h) =>
          Breadcrumb(h).children(
            BreadcrumbList(h).children(
              BreadcrumbItem(h).children(BreadcrumbLink(h, { element: h.a.attr("href", "#home") }).children("Home")),
              BreadcrumbSeparator(h),
              Menu(h, {
                props: { ...menuDefaults, align: "start", items: pages, open },
                onEmit: () => undefined,
                view: (menu) =>
                  BreadcrumbItem(h).children(
                    Button(h, {
                      class: "-m-1.5 text-muted-foreground",
                      element: MenuTrigger(h, menu),
                      size: "icon-sm",
                      variant: "ghost"
                    }).attr("aria-label", "More pages").children(PlusIcon(h)),
                    MenuPopup(h, menu).children(
                      pages.map(({ label, value }) => MenuItem(h, menu, { value }).children(label))
                    )
                  )
              }),
              BreadcrumbSeparator(h),
              BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
            )
          )
      })
      expect(result.pixels).toEqual([])
      // The open popup is inside the list, whose `list-style` it inherits. No list or list item of a menu shows a marker.
      expect(result.rendered).toEqual(
        open ? [`div[2] > menu-positioner > menu-popup: list-style-type "disc" is "none"`] : []
      )
    })
  }

  it("p-breadcrumb-6: an icon link and dots", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb>
          <CossBreadcrumbList>
            <CossBreadcrumbItem>
              <CossBreadcrumbLink aria-label="Home" render={<a href="#home" />}>
                <LucidePlus aria-hidden="true" className="size-4" />
              </CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator>·</CossBreadcrumbSeparator>
            <CossBreadcrumbItem>
              <CossBreadcrumbPage>Breadcrumb</CossBreadcrumbPage>
            </CossBreadcrumbItem>
          </CossBreadcrumbList>
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h).children(
          BreadcrumbList(h).children(
            BreadcrumbItem(h).children(
              BreadcrumbLink(h, { element: h.a.attr("href", "#home") })
                .attr("aria-label", "Home")
                .children(PlusIcon(h, { class: "size-4" }))
            ),
            BreadcrumbSeparator(h, { children: [" · "] }),
            BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const open of [false, true]) {
    it(`p-breadcrumb-7: a select in the trail, ${open ? "open" : "closed"}`, async () => {
      const result = await parity({
        reference: (
          <CossBreadcrumb>
            <CossBreadcrumbList>
              <CossBreadcrumbItem>
                <CossBreadcrumbLink render={<a href="#databases" />}>Databases</CossBreadcrumbLink>
              </CossBreadcrumbItem>
              <CossBreadcrumbSeparator />
              <CossBreadcrumbItem>
                <CossSelect defaultValue="orion" items={databases}>
                  <CossSelectTrigger aria-label="Select database" size="sm">
                    <LucidePlus />
                    <CossSelectValue />
                  </CossSelectTrigger>
                  <CossSelectPopup>
                    {databases.map(({ label, value }) => (
                      <CossSelectItem key={value} value={value}>{label}</CossSelectItem>
                    ))}
                  </CossSelectPopup>
                </CossSelect>
              </CossBreadcrumbItem>
            </CossBreadcrumbList>
          </CossBreadcrumb>
        ),
        effect: (h) => DatabaseTrail(h, {}),
        // Opened with a key, so the selected item is highlighted on both sides.
        interact: open
          ? async (body) => {
            body.querySelector<HTMLElement>("[data-slot=select-trigger]")!.focus()
            await userEvent.keyboard("{Enter}")
            await expect.poll(() => body.querySelector("[data-highlighted]")).not.toBeNull()
          }
          : undefined
      })
      expect(result.pixels).toEqual([])
      // As for the menu: inherited, and no part of a select shows a marker.
      expect(result.rendered).toEqual(
        open ? [`div[2] > select-positioner > select-popup: list-style-type "disc" is "none"`] : []
      )
    })
  }

  it("dark: a link, the page, an ellipsis, and a focused link", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity({
      reference: (
        <CossBreadcrumb className="p-4">
          <CossBreadcrumbList>
            <CossBreadcrumbItem>
              <CossBreadcrumbLink href="/">Home</CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator />
            <CossBreadcrumbItem>
              <CossBreadcrumbEllipsis />
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator />
            <CossBreadcrumbItem>
              <CossBreadcrumbPage>Breadcrumb</CossBreadcrumbPage>
            </CossBreadcrumbItem>
          </CossBreadcrumbList>
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h, { class: "p-4" }).children(
          BreadcrumbList(h).children(
            BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")),
            BreadcrumbSeparator(h),
            BreadcrumbItem(h).children(BreadcrumbEllipsis(h)),
            BreadcrumbSeparator(h),
            BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
          )
        ),
      interact: async (body) => {
        await userEvent.tab()
        expect(body.querySelector("[data-slot=breadcrumb-link]")!.matches(":focus-visible")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("the classes of the landmark and of the ellipsis are written as given", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb className="px-2 px-1">
          <CossBreadcrumbEllipsis className="inline-flex px-2 px-1" />
        </CossBreadcrumb>
      ),
      effect: (h) =>
        Breadcrumb(h, { class: "px-2 px-1" }).children(BreadcrumbEllipsis(h, { class: "inline-flex px-2 px-1" }))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
