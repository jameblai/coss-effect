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
import { Menu, Select } from "effect/ui/kit"
import { PlusIcon as LucidePlus } from "lucide-react"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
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
import { menuDefaults, MenuPopup, MenuTrigger } from "#ui/menu"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { parity } from "../support/parity.tsx"

describe("breadcrumb", () => {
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
              <CossButton aria-label="More pages" className="-m-1.5 text-muted-foreground" size="icon-sm" variant="ghost">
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-breadcrumb-2: text separators", async () => {
    const result = await parity({
      reference: (
        <CossBreadcrumb>
          <CossBreadcrumbList>
            <CossBreadcrumbItem>
              <CossBreadcrumbLink href="/">Home</CossBreadcrumbLink>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator> / </CossBreadcrumbSeparator>
            <CossBreadcrumbItem>
              <CossBreadcrumbPage>Breadcrumb</CossBreadcrumbPage>
            </CossBreadcrumbItem>
            <CossBreadcrumbSeparator> · </CossBreadcrumbSeparator>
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("the ellipsis's class is written as given", async () => {
    const result = await parity({
      reference: <CossBreadcrumbEllipsis className="size-4 px-1 px-2" />,
      effect: (h) => BreadcrumbEllipsis(h, { class: "size-4 px-1 px-2" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("the landmark's class is written as given", async () => {
    const result = await parity({
      reference: <CossBreadcrumb className="px-1 px-2" />,
      effect: (h) => Breadcrumb(h, { class: "px-1 px-2" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  const ignore = {
    Highlighted: () => undefined,
    Picked: () => undefined,
    RequestedClose: () => undefined,
    RequestedOpen: () => undefined,
    RequestedQuery: () => undefined,
    Settled: () => undefined
  }

  // The trail alone: the popups' own look is their ports' tests.
  const trailOnly = {
    scope: "[data-slot=breadcrumb]",
    remove: {
      reference: ["[data-base-ui-portal]", "span[aria-owns]"],
      effect: ["[data-slot=menu-positioner]", "[data-slot=select-positioner]"]
    }
  }
  // Where each side puts an open popup. The kit hides the page behind it from screen readers.
  const openDeviations = (slot: "menu" | "select"): ReadonlyArray<string> => [
    `reference only: <div> (removed by "[data-base-ui-portal]")`,
    `reference only: <span aria-owns="…"> (removed by "span[aria-owns]")`,
    `effect only: <div data-slot="${slot}-positioner" data-open data-side="bottom" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=${slot}-positioner]")`,
    `breadcrumb > breadcrumb-list > breadcrumb-item[1]: aria-hidden (absent) is "true"`
  ]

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
                  <CossMenuPopup align="start" />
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
                props: { ...menuDefaults, align: "start", items: [{ value: "docs", label: "Docs" }], open },
                onEmit: ignore,
                view: (menu) =>
                  BreadcrumbItem(h).children(
                    Button(h, {
                      class: "-m-1.5 text-muted-foreground",
                      element: MenuTrigger(h, menu),
                      size: "icon-sm",
                      variant: "ghost"
                    }).attr("aria-label", "More pages").children(PlusIcon(h)),
                    MenuPopup(h, menu)
                  )
              }),
              BreadcrumbSeparator(h),
              BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
            )
          ),
        ...trailOnly
      })
      expect(result.effectHtml.includes("menu-popup")).toBe(open)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual(open
        ? [
          ...openDeviations("menu"),
          `breadcrumb > breadcrumb-list > breadcrumb-item[2] > menu-trigger: data-menu-active (absent) is ""`,
          `breadcrumb > breadcrumb-list > breadcrumb-item[3]: aria-hidden (absent) is "true"`
        ]
        : [])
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
            <CossBreadcrumbSeparator> · </CossBreadcrumbSeparator>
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const open of [false, true]) {
    it(`p-breadcrumb-7: a select in the trail, ${open ? "open" : "closed"}`, async () => {
      const items = [{ label: "Orion", value: "orion" }, { label: "Sigma", value: "sigma" }]
      const result = await parity({
        reference: (
          <CossBreadcrumb>
            <CossBreadcrumbList>
              <CossBreadcrumbItem>
                <CossBreadcrumbLink render={<a href="#databases" />}>Databases</CossBreadcrumbLink>
              </CossBreadcrumbItem>
              <CossBreadcrumbSeparator />
              <CossBreadcrumbItem>
                <CossSelect defaultValue="orion" items={items} open={open}>
                  <CossSelectTrigger aria-label="Select database" size="sm">
                    <LucidePlus />
                    <CossSelectValue />
                  </CossSelectTrigger>
                  <CossSelectPopup>
                    {items.map(({ label, value }) => <CossSelectItem key={value} value={value}>{label}</CossSelectItem>)}
                  </CossSelectPopup>
                </CossSelect>
              </CossBreadcrumbItem>
            </CossBreadcrumbList>
          </CossBreadcrumb>
        ),
        effect: (h) =>
          Breadcrumb(h).children(
            BreadcrumbList(h).children(
              BreadcrumbItem(h).children(
                BreadcrumbLink(h, { element: h.a.attr("href", "#databases") }).children("Databases")
              ),
              BreadcrumbSeparator(h),
              Select(h, {
                props: { ...selectDefaults, items, open, value: "orion" },
                onEmit: ignore,
                view: (select) =>
                  BreadcrumbItem(h).children(
                    SelectTrigger(h, select, { size: "sm" })
                      .attr("aria-label", "Select database")
                      .children(PlusIcon(h), SelectValue(h, select)),
                    SelectPopup(h, select)?.children(
                      items.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                    )
                  )
              })
            )
          ),
        ...trailOnly
      })
      expect(result.effectHtml.includes("select-popup")).toBe(open)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([
        ...(open ? openDeviations("select") : []),
        `breadcrumb > breadcrumb-list > breadcrumb-item[2] > select-trigger > select-value: data-select-value (absent) is ""`
      ])
    })
  }
})
