import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { RadioGroupPrimitive, RadioPrimitive } from "@coss/ui/components/radio-group"
import {
  SegmentedControl as CossSegmentedControl,
  SegmentedControlItem as CossSegmentedControlItem
} from "@coss/ui/components/segmented-control"
import { ToggleGroupPrimitive } from "@coss/ui/components/toggle-group"
import { HouseIcon as LucideHouseIcon } from "lucide-react"
import { RadioGroup, ToggleGroup } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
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

const billing = [{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]

const links = [
  { href: "#overview", label: "Overview" },
  { href: "#activity", label: "Activity" },
  { href: "#settings", label: "Settings" }
]

// The pill takes its place from the active item by CSS anchors, where the reference measures it in script and moves it
// with a transform: every `rendered` snapshot here lists that, and no box. The items are a whole number of pixels wide:
// the reference measures a fraction as 2.000007px where the item is at 2px, which draws the outermost column of the
// pill's shadow a shade darker (234 of 255 where the port has 241).
const whole = "min-w-24"

/** Draws a case in the dark theme. */
const inTheDark = () => document.documentElement.classList.add("dark")
afterEach(async () => {
  document.documentElement.classList.remove("dark")
  await page.viewport(1280, 800)
})

const radios = (options: { size?: SegmentedControlSize; disabled?: string } = {}) =>
  parity({
    reference: (
      <CossSegmentedControl aria-label="Billing period" render={<RadioGroupPrimitive value="monthly" />} size={options.size ?? "default"}>
        {billing.map(({ label, value }) => (
          <CossSegmentedControlItem
            className={`grow ${whole}`}
            key={value}
            render={<RadioPrimitive.Root disabled={value === options.disabled} value={value} />}
          >
            {label}
          </CossSegmentedControlItem>
        ))}
      </CossSegmentedControl>
    ),
    effect: (h) =>
      RadioGroup(h, {
        props: { value: "monthly", items: billing.map(({ value }) => ({ value, disabled: value === options.disabled })) },
        onEmit: { Picked: () => undefined },
        view: (radioGroup) =>
          SegmentedControl(h, { element: radioGroup.root(h.div).attr("aria-label", "Billing period") }).children(
            billing.map(({ label, value }) =>
              SegmentedControlItem(h, {
                element: radioGroup.radio({ element: h.button, value }),
                size: options.size,
                class: `grow ${whole}`
              }).children(label)
            )
          )
      })
  })

const navigation = (
  options: {
    size?: SegmentedControlSize
    current?: string
    class?: string
    itemClass?: string | undefined
    interact?: (body: HTMLElement) => void | Promise<void>
  } = {}
) => {
  const { current, itemClass } = { current: "#activity", itemClass: whole, ...options }
  return parity({
    reference: (
      <CossSegmentedControl
        aria-label="Project sections"
        className={options.class}
        render={<nav />}
        size={options.size ?? "default"}
      >
        {links.map((link) => (
          <CossSegmentedControlItem
            className={itemClass}
            key={link.href}
            render={<a aria-current={link.href === current ? "page" : undefined} href={link.href} />}
          >
            {link.label}
          </CossSegmentedControlItem>
        ))}
      </CossSegmentedControl>
    ),
    effect: (h) =>
      SegmentedControl(h, { class: options.class, element: h.nav.attr("aria-label", "Project sections") }).children(
        links.map((link) =>
          SegmentedControlItem(h, {
            element: h.a.attr("aria-current", link.href === current ? "page" : undefined).attr("href", link.href),
            size: options.size,
            class: itemClass
          }).children(link.label)
        )
      ),
    interact: options.interact
  })
}

const filter = (pressed: ReadonlyArray<string>) =>
  parity({
    reference: (
      <CossSegmentedControl render={<ToggleGroupPrimitive aria-label="Status" value={pressed} />}>
        <CossSegmentedControlItem className={whole} render={<TogglePrimitive value="open" />}>Open</CossSegmentedControlItem>
        <CossSegmentedControlItem className={whole} render={<TogglePrimitive value="closed" />}>Closed</CossSegmentedControlItem>
      </CossSegmentedControl>
    ),
    effect: (h) =>
      ToggleGroup(h, {
        props: { value: pressed, items: [{ value: "open" }, { value: "closed" }] },
        onEmit: () => undefined,
        view: (toggleGroup) =>
          SegmentedControl(h, { element: toggleGroup.root(h.div).attr("aria-label", "Status") }).children(
            SegmentedControlItem(h, { element: toggleGroup.item({ element: h.button, value: "open" }), class: whole })
              .children("Open"),
            SegmentedControlItem(h, { element: toggleGroup.item({ element: h.button, value: "closed" }), class: whole })
              .children("Closed")
          )
      })
  })

/**
 * Styles the page as a browser without CSS anchor positioning would, by making every `@supports` rule about it ask for
 * a property no browser has. Returns what puts the styles back.
 */
const withoutAnchors = () => {
  const changed = Array.from(document.querySelectorAll("style")).flatMap((style) => {
    const css = style.textContent!
    const without = css.replace(/(@supports[^{]*\()anchor-name:/g, "$1no-such-property:")
    if (without === css) return []
    style.textContent = without
    return [{ css, style }]
  })
  expect(changed).toHaveLength(1)
  return () => changed.forEach(({ css, style }) => style.textContent = css)
}

const boxes = (rendered: ReadonlyArray<string>) => rendered.filter((line) => line.includes(": box "))

describe("segmented-control", () => {
  it("buttons, none active: no pill", async () => {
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
    expect(result.pixels).toEqual([])
    // The hidden pill, and the shadow the items leave to it.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: box-shadow "none" is "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"",
        "segmented-control > segmented-control-item[2]: box-shadow "none" is "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"",
        "segmented-control > segmented-control-indicator: block-size, height, inline-size, inset-block-start, inset-inline-start, left, top, width "0px" is "auto"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "0px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-height, --active-item-width, --active-item-top "0px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "0px" is "0"",
      ]
    `)
  })

  it("radio group", async () => {
    const result = await radios()
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor, and the kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-item[1]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[1]: text-align "start" is "center"",
        "segmented-control > segmented-control-item[2]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[2]: text-align "start" is "center"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, inset-inline-start, left, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "102px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "2px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-top "2px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
      ]
    `)
  })

  it("radio group, small", async () => {
    const result = await radios({ size: "sm" })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor, and the kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-item[1]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[1]: text-align "start" is "center"",
        "segmented-control > segmented-control-item[2]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[2]: text-align "start" is "center"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, inset-inline-start, left, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "102px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "2px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-top "2px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "26px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
      ]
    `)
  })

  it("radio group, large", async () => {
    const result = await radios({ size: "lg" })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor, and the kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-item[1]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[1]: text-align "start" is "center"",
        "segmented-control > segmented-control-item[2]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[2]: text-align "start" is "center"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, inset-inline-start, left, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "102px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "2px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-top "2px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "34px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
      ]
    `)
  })

  it("radio group, a radio disabled", async () => {
    const result = await radios({ disabled: "yearly" })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor, and the kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-item[1]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[1]: text-align "start" is "center"",
        "segmented-control > segmented-control-item[2]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[2]: text-align "start" is "center"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, inset-inline-start, left, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "102px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "2px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-top "2px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
      ]
    `)
  })

  it("radio group, the picked radio disabled", async () => {
    const result = await radios({ disabled: "monthly" })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor, and the kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-item[1]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[1]: text-align "start" is "center"",
        "segmented-control > segmented-control-item[2]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[2]: text-align "start" is "center"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, inset-inline-start, left, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "102px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "2px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-top "2px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
      ]
    `)
  })

  it("radio group, in the dark theme", async () => {
    inTheDark()
    const result = await radios()
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor, and the kit's <button> for a <span>: the browser's defaults for a button.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-item[1]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[1]: text-align "start" is "center"",
        "segmented-control > segmented-control-item[2]: appearance "none" is "button"",
        "segmented-control > segmented-control-item[2]: text-align "start" is "center"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, inset-inline-start, left, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "102px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "2px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-top "2px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
      ]
    `)
  })

  it("navigation links", async () => {
    const result = await navigation()
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[2]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "200px" is "100px"",
        "segmented-control > segmented-control-indicator: inset-inline-start, left "0px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "100px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left "100px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-x "100px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-top "2px" is undefined",
      ]
    `)
  })

  it("navigation links, small", async () => {
    const result = await navigation({ size: "sm" })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[2]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "200px" is "100px"",
        "segmented-control > segmented-control-indicator: inset-inline-start, left "0px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "100px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left "100px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "26px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-x "100px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-top "2px" is undefined",
      ]
    `)
  })

  it("navigation links, large", async () => {
    const result = await navigation({ size: "lg" })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[2]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "200px" is "100px"",
        "segmented-control > segmented-control-indicator: inset-inline-start, left "0px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "100px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left "100px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "34px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-x "100px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-top "2px" is undefined",
      ]
    `)
  })

  it("navigation links, in the dark theme", async () => {
    inTheDark()
    const result = await navigation()
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[2]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "200px" is "100px"",
        "segmented-control > segmented-control-indicator: inset-inline-start, left "0px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "100px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left "100px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-x "100px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-top "2px" is undefined",
      ]
    `)
  })

  it("toggle group, an exclusive filter", async () => {
    const result = await filter(["closed"])
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[2]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "102px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-start, left "0px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "100px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left "100px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-x "100px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-top "2px" is undefined",
      ]
    `)
  })

  it("toggle group, cleared: no pill", async () => {
    const result = await filter([])
    expect(result.pixels).toEqual([])
    // The hidden pill, and the shadow the items leave to it.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: box-shadow "none" is "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"",
        "segmented-control > segmented-control-item[2]: box-shadow "none" is "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px"",
        "segmented-control > segmented-control-indicator: block-size, height, inline-size, inset-block-start, inset-inline-start, left, top, width "0px" is "auto"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "0px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-height, --active-item-width, --active-item-top "0px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "0px" is "0"",
      ]
    `)
  })

  it("a disabled button, an item's own size, an icon and classes", async () => {
    const result = await parity({
      reference: (
        <CossSegmentedControl className="w-full" render={<nav />} size="lg">
          <CossSegmentedControlItem className={whole} render={<a aria-current="page" href="#home" />}>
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
        SegmentedControl(h, { element: h.nav, class: "w-full" }).children(
          SegmentedControlItem(h, {
            element: h.a.attr("aria-current", "page").attr("href", "#home"),
            size: "lg",
            class: whole
          }).children(HouseIcon(h), "Home"),
          SegmentedControlItem(h, { size: "sm", class: "grow" }).children("Small"),
          SegmentedControlItem(h, { size: "lg" }).disabled(true).children("Disabled")
        )
    })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[1]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, inset-inline-start, left, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "1184px" is "1182px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "2px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left, --active-item-top "2px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "34px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y, --tw-translate-x "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
      ]
    `)
  })

  it("an item hovered, another focused from the keyboard", async () => {
    const result = await navigation({
      interact: async (body) => {
        await userEvent.hover(body.querySelectorAll("[data-slot=segmented-control-item]")[2]!)
        await userEvent.keyboard("{Tab}")
        expect(document.activeElement?.textContent).toBe("Overview")
      }
    })
    expect(result.pixels).toEqual([])
    // The pill placed by its anchor.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "segmented-control > segmented-control-item[2]: anchor-name "none" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: bottom, inset-block-end "4px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-block-start, top "0px" is "2px"",
        "segmented-control > segmented-control-indicator: inset-inline-end, right "200px" is "100px"",
        "segmented-control > segmented-control-indicator: inset-inline-start, left "0px" is "100px"",
        "segmented-control > segmented-control-indicator: position-anchor "normal" is "--segmented-control-item"",
        "segmented-control > segmented-control-indicator: transition-property "width, height, translate" is "width, height, top, left"",
        "segmented-control > segmented-control-indicator: translate "100px 2px" is "none"",
        "segmented-control > segmented-control-indicator: --active-item-left "100px" is undefined",
        "segmented-control > segmented-control-indicator: --active-item-height "30px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-y "2px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-width "96px" is undefined",
        "segmented-control > segmented-control-indicator: --tw-translate-x "100px" is "0"",
        "segmented-control > segmented-control-indicator: --active-item-top "2px" is undefined",
      ]
    `)
  })

  // Their pixels and boxes only: what else `rendered` lists is pinned above, and holds widths of text here.
  for (const size of ["sm", "default", "lg"] as const) {
    it(`p-navigation-1, 2, 3: links as wide as their labels, the first one active, ${size}`, async () => {
      const result = await navigation({ current: "#overview", itemClass: undefined, size })
      expect(result.pixels).toEqual([])
      expect(boxes(result.rendered)).toEqual([])
    })
  }

  it("navigation links, on a small screen", async () => {
    await page.viewport(400, 800)
    const result = await navigation()
    expect(result.pixels).toEqual([])
    expect(boxes(result.rendered)).toEqual([])
  })

  it("navigation links in a control scrolled sideways", async () => {
    const result = await navigation({
      class: "w-40 justify-start overflow-x-auto",
      interact: (body) => {
        body.querySelector("[data-slot=segmented-control]")!.scrollLeft = 50
      }
    })
    expect(result.pixels).toEqual([])
    expect(boxes(result.rendered)).toEqual([])
  })

  for (const theme of ["light", "dark"]) {
    it(`a browser without CSS anchors: the active item draws the pill, in the ${theme} theme`, async () => {
      if (theme === "dark") inTheDark()
      const restore = withoutAnchors()
      try {
        const result = await navigation()
        expect(result.pixels).toEqual([])
        expect(result.rendered).toContain(
          "segmented-control > segmented-control-indicator: display \"block\" is \"none\""
        )
      } finally {
        restore()
      }
    })
  }
})
