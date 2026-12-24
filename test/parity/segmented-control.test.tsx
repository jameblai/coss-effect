import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { RadioGroupPrimitive, RadioPrimitive } from "@coss/ui/components/radio-group"
import {
  SegmentedControl as CossSegmentedControl,
  SegmentedControlItem as CossSegmentedControlItem
} from "@coss/ui/components/segmented-control"
import { ToggleGroupPrimitive } from "@coss/ui/components/toggle-group"
import { HouseIcon as LucideHouseIcon } from "lucide-react"
import { RadioGroup, ToggleGroup } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import type { Html } from "effect/ui/html"
import { Icon } from "#lib/icons"
import { SegmentedControl, SegmentedControlItem, type SegmentedControlSize } from "#ui/segmented-control"
import { parity } from "../support/parity.tsx"

// lucide's house, which the library's icon set doesn't draw.
const HouseIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "house", [
    ["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }],
    ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]
  ])

const billing = [{ value: "monthly" }, { value: "yearly" }]

const links = [
  { href: "#overview", label: "Overview" },
  { href: "#activity", label: "Activity" },
  { href: "#settings", label: "Settings" }
]

describe("segmented-control", () => {
  it("buttons, none active: the indicator stays hidden", async () => {
    const result = await parity({
      reference: (
        <CossSegmentedControl aria-label="View">
          <CossSegmentedControlItem>List</CossSegmentedControlItem>
          <CossSegmentedControlItem>Grid</CossSegmentedControlItem>
        </CossSegmentedControl>
      ),
      effect: (h) =>
        SegmentedControl(h)
          .attr("aria-label", "View")
          .children(SegmentedControlItem(h).children("List"), SegmentedControlItem(h).children("Grid"))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const size of ["sm", "default", "lg"] satisfies ReadonlyArray<SegmentedControlSize>) {
    it(`radio group, ${size}`, async () => {
      const result = await parity({
        reference: (
          <CossSegmentedControl
            aria-label="Billing period"
            render={<RadioGroupPrimitive value="monthly" />}
            size={size}
          >
            <CossSegmentedControlItem className="grow" render={<RadioPrimitive.Root value="monthly" />}>
              Monthly
            </CossSegmentedControlItem>
            <CossSegmentedControlItem className="grow" render={<RadioPrimitive.Root value="yearly" />}>
              Yearly
            </CossSegmentedControlItem>
          </CossSegmentedControl>
        ),
        effect: (h) =>
          RadioGroup(h, {
            props: { value: "monthly", items: billing },
            onEmit: { Picked: () => undefined },
            view: (radioGroup) =>
              SegmentedControl(h, {
                element: radioGroup.root(h.div).attr("aria-label", "Billing period"),
                size
              }).children(
                SegmentedControlItem(h, {
                  element: radioGroup.radio({ element: h.button, value: "monthly" }),
                  size,
                  class: "grow"
                }).children("Monthly"),
                SegmentedControlItem(h, {
                  element: radioGroup.radio({ element: h.button, value: "yearly" }),
                  size,
                  class: "grow"
                }).children("Yearly")
              )
          })
      })
      expect(result.design).toEqual([])
      // The kit draws each radio as a <button>, where the reference's is a <span>: a button's UA `appearance` and `text-align`.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "segmented-control > segmented-control-item[1]: appearance "none" is "button"",
          "segmented-control > segmented-control-item[1]: text-align "start" is "center"",
          "segmented-control > segmented-control-item[2]: appearance "none" is "button"",
          "segmented-control > segmented-control-item[2]: text-align "start" is "center"",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "segmented-control > segmented-control-item[1]: tag <span> is <button>",
          "segmented-control > segmented-control-item[1]: data-composite-item-active "" is (absent)",
          "segmented-control > segmented-control-item[1]: id "(generated)" is (absent)",
          "segmented-control > segmented-control-item[1]: tabindex "0" is (absent)",
          "segmented-control > segmented-control-item[1]: type (absent) is "button"",
          "segmented-control > segmented-control-item[2]: tag <span> is <button>",
          "segmented-control > segmented-control-item[2]: id "(generated)" is (absent)",
          "segmented-control > segmented-control-item[2]: type (absent) is "button"",
        ]
      `)
    })
  }

  for (const size of ["sm", "default", "lg"] satisfies ReadonlyArray<SegmentedControlSize>) {
    it(`navigation links, ${size}`, async () => {
      const result = await parity({
        reference: (
          <CossSegmentedControl aria-label="Project sections" render={<nav />} size={size}>
            {links.map((link) => (
              <CossSegmentedControlItem
                key={link.href}
                render={<a aria-current={link.href === "#activity" ? "page" : undefined} href={link.href} />}
              >
                {link.label}
              </CossSegmentedControlItem>
            ))}
          </CossSegmentedControl>
        ),
        effect: (h) =>
          SegmentedControl(h, { element: h.nav.attr("aria-label", "Project sections"), size }).children(
            links.map((link) =>
              SegmentedControlItem(h, {
                element: h.a
                  .attr("aria-current", link.href === "#activity" ? "page" : undefined)
                  .attr("href", link.href),
                size
              }).children(link.label)
            )
          )
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })
  }

  it("toggle group, an exclusive filter", async () => {
    const result = await parity({
      reference: (
        <CossSegmentedControl render={<ToggleGroupPrimitive aria-label="Status" value={["closed"]} />}>
          <CossSegmentedControlItem render={<TogglePrimitive value="open" />}>Open</CossSegmentedControlItem>
          <CossSegmentedControlItem render={<TogglePrimitive value="closed" />}>Closed</CossSegmentedControlItem>
        </CossSegmentedControl>
      ),
      effect: (h) =>
        ToggleGroup(h, {
          props: { value: ["closed"], items: [{ value: "open" }, { value: "closed" }] },
          onEmit: () => undefined,
          view: (toggleGroup) =>
            SegmentedControl(h, { element: toggleGroup.root(h.div).attr("aria-label", "Status") }).children(
              SegmentedControlItem(h, { element: toggleGroup.item({ element: h.button, value: "open" }) }).children(
                "Open"
              ),
              SegmentedControlItem(h, { element: toggleGroup.item({ element: h.button, value: "closed" }) }).children(
                "Closed"
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: aria-disabled "false" is (absent)",
        "segmented-control > segmented-control-item[2]: aria-disabled "false" is (absent)",
      ]
    `)
  })

  it("toggle group, cleared: no item active", async () => {
    const result = await parity({
      reference: (
        <CossSegmentedControl render={<ToggleGroupPrimitive aria-label="Status" value={[]} />}>
          <CossSegmentedControlItem render={<TogglePrimitive value="open" />}>Open</CossSegmentedControlItem>
          <CossSegmentedControlItem render={<TogglePrimitive value="closed" />}>Closed</CossSegmentedControlItem>
        </CossSegmentedControl>
      ),
      effect: (h) =>
        ToggleGroup(h, {
          props: { value: [], items: [{ value: "open" }, { value: "closed" }] },
          onEmit: () => undefined,
          view: (toggleGroup) =>
            SegmentedControl(h, { element: toggleGroup.root(h.div).attr("aria-label", "Status") }).children(
              SegmentedControlItem(h, { element: toggleGroup.item({ element: h.button, value: "open" }) }).children(
                "Open"
              ),
              SegmentedControlItem(h, { element: toggleGroup.item({ element: h.button, value: "closed" }) }).children(
                "Closed"
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: aria-disabled "false" is (absent)",
        "segmented-control > segmented-control-item[2]: aria-disabled "false" is (absent)",
      ]
    `)
  })

  it("a disabled item, an item's own size, an icon and classes", async () => {
    const result = await parity({
      reference: (
        <CossSegmentedControl className="w-full" render={<nav />} size="lg">
          <CossSegmentedControlItem render={<a aria-current="page" href="#home" />}>
            <LucideHouseIcon aria-hidden="true" />
            Home
          </CossSegmentedControlItem>
          <CossSegmentedControlItem className="grow" size="sm">
            Small
          </CossSegmentedControlItem>
          <CossSegmentedControlItem disabled>Disabled</CossSegmentedControlItem>
        </CossSegmentedControl>
      ),
      effect: (h) =>
        SegmentedControl(h, { element: h.nav, size: "lg", class: "w-full" }).children(
          SegmentedControlItem(h, {
            element: h.a.attr("aria-current", "page").attr("href", "#home"),
            size: "lg"
          }).children(HouseIcon(h), "Home"),
          SegmentedControlItem(h, { size: "sm", class: "grow" }).children("Small"),
          SegmentedControlItem(h, { size: "lg" }).disabled(true).children("Disabled")
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("hover and keyboard focus on an item", async () => {
    const result = await parity({
      reference: (
        <CossSegmentedControl render={<nav />}>
          <CossSegmentedControlItem render={<a aria-current="page" href="#a" />}>A</CossSegmentedControlItem>
          <CossSegmentedControlItem render={<a href="#b" />}>B</CossSegmentedControlItem>
        </CossSegmentedControl>
      ),
      effect: (h) =>
        SegmentedControl(h, { element: h.nav }).children(
          SegmentedControlItem(h, { element: h.a.attr("aria-current", "page").attr("href", "#a") }).children("A"),
          SegmentedControlItem(h, { element: h.a.attr("href", "#b") }).children("B")
        ),
      interact: async (body) => {
        await userEvent.hover(body.querySelectorAll("[data-slot=segmented-control-item]")[1]!)
        await userEvent.keyboard("{Tab}")
        expect(document.activeElement?.textContent).toBe("A")
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
