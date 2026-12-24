import type { Html } from "effect/ui/html"
import { Field as CossField, FieldItem as CossFieldItem, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Label as CossLabel } from "@coss/ui/components/label"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import {
  Radio as CossRadio,
  RadioGroup as CossRadioGroup,
  RadioGroupItem as CossRadioGroupItem,
  RadioPrimitive as CossRadioPrimitive
} from "@coss/ui/components/radio-group"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipProvider as CossTooltipProvider,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import { Field, Fieldset, RadioGroup, Tooltip, TooltipProvider } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Radio, RadioGroupItem, RadioGroupRoot } from "#ui/radio-group"
import { FieldItem, FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend } from "#ui/fieldset"
import { Label } from "#ui/label"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { parity } from "../support/parity.tsx"

const ignore = { Picked: () => undefined }

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "vite", label: "Vite" },
  { value: "astro", label: "Astro" }
]

const themes = [
  { value: "system", label: "System", fill: "fill-neutral-400" },
  { value: "light", label: "Light", fill: "fill-neutral-200" },
  { value: "dark", label: "Dark", fill: "fill-neutral-900" }
]

const palettes = [
  { label: "Mono", value: "mono", colors: ["#18181B", "#A1A1AA", "#FAFAFA"] },
  { label: "Porcelain", value: "porcelain", colors: ["#AA8F73", "#C8B79A", "#889FA3"] },
  { label: "Ember", value: "ember", colors: ["#B94724", "#DB8649", "#EDD0A0"] },
  { label: "Terra", value: "terra", colors: ["#A64F3C", "#C78F70", "#896577"] },
  { label: "Dusk", value: "dusk", colors: ["#BE835B", "#8E7C9F", "#6E97AE"] }
]

const focusRadio = (index: number) => (body: HTMLElement) => {
  ;(body.querySelectorAll("[data-slot=radio]")[index] as HTMLElement).focus()
}

describe("radio-group", () => {
  it("one picked of three", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework" defaultValue="next">
          {frameworks.map((item) => (
            <CossLabel key={item.value}>
              <CossRadio value={item.value} /> {item.label}
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "next", items: frameworks.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              frameworks.map((item) => Label(h).children(Radio(h, radioGroup, { value: item.value }), " ", item.label))
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("none picked, through RadioGroupItem", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework">
          {frameworks.map((item) => (
            <CossLabel key={item.value}>
              <CossRadioGroupItem value={item.value} /> {item.label}
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: null, items: frameworks.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              frameworks.map((item) =>
                Label(h).children(RadioGroupItem(h, radioGroup, { value: item.value }), " ", item.label)
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("a disabled radio", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework" defaultValue="next">
          <CossLabel>
            <CossRadio value="next" /> Next.js
          </CossLabel>
          <CossLabel>
            <CossRadio disabled value="vite" /> Vite (disabled)
          </CossLabel>
          <CossLabel>
            <CossRadio value="astro" /> Astro
          </CossLabel>
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: {
            value: "next",
            items: [{ value: "next" }, { value: "vite", disabled: true }, { value: "astro" }]
          },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              Label(h).children(Radio(h, radioGroup, { value: "next" }), " Next.js"),
              Label(h).children(Radio(h, radioGroup, { value: "vite" }), " Vite (disabled)"),
              Label(h).children(Radio(h, radioGroup, { value: "astro" }), " Astro")
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-disabled "true" is (absent)",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: disabled (absent) is """,
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("disabled group, the picked radio disabled too", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework" disabled value="vite">
          {frameworks.map((item) => (
            <CossLabel key={item.value}>
              <CossRadio value={item.value} /> {item.label}
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "vite", disabled: true, items: frameworks.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              frameworks.map((item) => Label(h).children(Radio(h, radioGroup, { value: item.value }), " ", item.label))
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-disabled "true" is (absent)",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: disabled (absent) is """,
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-disabled "true" is (absent)",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[2] > radio: disabled (absent) is """,
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: tabindex "0" is "-1"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[2] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-disabled "true" is (absent)",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: disabled (absent) is """,
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("radios with ids labels point at, and descriptions", async () => {
    const plans = [
      { value: "r-1", label: "Free", description: "Basic features for personal use." },
      { value: "r-2", label: "Pro", description: "Advanced tools for professionals." }
    ]
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Subscription plan" defaultValue="r-1">
          {plans.map((plan) => (
            <div className="flex items-start gap-2" key={plan.value}>
              <CossRadio id={plan.value} value={plan.value} />
              <div className="flex flex-col gap-1">
                <CossLabel htmlFor={plan.value}>{plan.label}</CossLabel>
                <p className="text-muted-foreground text-xs">{plan.description}</p>
              </div>
            </div>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "r-1", items: plans.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Subscription plan").children(
              plans.map((plan) =>
                h.div.class("flex items-start gap-2").children(
                  Radio(h, radioGroup, { value: plan.value, element: h.button.attr("id", plan.value) }),
                  h.div.class("flex flex-col gap-1").children(
                    Label(h).attr("for", plan.value).children(plan.label),
                    h.p.class("text-muted-foreground text-xs").children(plan.description)
                  )
                )
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > div[1] > radio: appearance "none" is "button"",
        "radio-group > div[1] > radio: text-align "start" is "center"",
        "radio-group > div[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > div[2] > radio: appearance "none" is "button"",
        "radio-group > div[2] > radio: text-align "start" is "center"",
        "radio-group > div[2] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > div[1] > radio: tag <span> is <button>",
        "radio-group > div[1] > radio: aria-labelledby "@label" is (absent)",
        "radio-group > div[1] > radio: data-composite-item-active "" is (absent)",
        "radio-group > div[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > div[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > div[1] > radio: tabindex "0" is (absent)",
        "radio-group > div[1] > radio: type (absent) is "button"",
        "radio-group > div[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > div[1] > div > label: for "(missing)" is "@radio"",
        "radio-group > div[1] > div > label: id "(generated)" is (absent)",
        "radio-group > div[2] > radio: tag <span> is <button>",
        "radio-group > div[2] > radio: aria-labelledby "@label" is (absent)",
        "radio-group > div[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > div[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > div[2] > radio: type (absent) is "button"",
        "radio-group > div[2] > div > label: for "(missing)" is "@radio"",
        "radio-group > div[2] > div > label: id "(generated)" is (absent)",
      ]
    `)
  })

  it("card labels", async () => {
    const card =
      "flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
    const methods = [
      { value: "r-1", label: "Email", description: "Receive notifications via email." },
      { value: "r-2", label: "SMS", description: "Receive notifications via text message." }
    ]
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Notification method" defaultValue="r-1">
          {methods.map((method) => (
            <CossLabel className={card} key={method.value}>
              <CossRadio value={method.value} />
              <div className="flex flex-col gap-1">
                <p>{method.label}</p>
                <p className="text-muted-foreground text-xs">{method.description}</p>
              </div>
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "r-1", items: methods.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Notification method").children(
              methods.map((method) =>
                Label(h, { class: card }).children(
                  Radio(h, radioGroup, { value: method.value }),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(method.label),
                    h.p.class("text-muted-foreground text-xs").children(method.description)
                  )
                )
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("in a row, radios hidden behind peer-styled previews", async () => {
    const themes = [
      { label: "System", value: "system" },
      { label: "Light", value: "light" },
      { label: "Dark", value: "dark" }
    ]
    const preview =
      "relative block h-[70px] w-[88px] overflow-hidden rounded-lg not-peer-data-checked:opacity-80 shadow-xs transition-shadow peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-64 peer-data-checked:ring-2 peer-data-checked:ring-primary/48 peer-data-checked:ring-offset-1 peer-data-checked:ring-offset-background"
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Theme" className="flex-row gap-4" defaultValue="system">
          {themes.map((item) => (
            <CossLabel className="cursor-pointer flex-col" key={item.value}>
              <CossRadio className="peer sr-only absolute" value={item.value} />
              <span className={preview} />
              <span className="not-peer-data-checked:text-muted-foreground/72">{item.label}</span>
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "system", items: themes.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup, { class: "flex-row gap-4" }).attr("aria-label", "Theme").children(
              themes.map((item) =>
                Label(h, { class: "cursor-pointer flex-col" }).children(
                  Radio(h, radioGroup, { value: item.value, class: "peer sr-only absolute" }),
                  h.span.class(preview),
                  h.span.class("not-peer-data-checked:text-muted-foreground/72").children(item.label)
                )
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("required, named, for a form", async () => {
    const result = await parity({
      reference: (
        <form>
          <CossRadioGroup aria-label="Framework" defaultValue="vite" name="frameworks" required>
            {frameworks.map((item) => (
              <CossLabel key={item.value}>
                <CossRadio value={item.value} /> {item.label}
              </CossLabel>
            ))}
          </CossRadioGroup>
        </form>
      ),
      effect: (h) =>
        h.form.children(
          RadioGroup(h, {
            props: {
              value: "vite",
              name: "frameworks",
              required: true,
              items: frameworks.map(({ value }) => ({ value }))
            },
            onEmit: ignore,
            view: (radioGroup) =>
              RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
                frameworks.map((item) =>
                  Label(h).children(Radio(h, radioGroup, { value: item.value }), " ", item.label)
                )
              )
          })
        )
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > radio-group > label[1] > radio: appearance "none" is "button"",
        "form > radio-group > label[1] > radio: text-align "start" is "center"",
        "form > radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "form > radio-group > label[2] > radio: appearance "none" is "button"",
        "form > radio-group > label[2] > radio: text-align "start" is "center"",
        "form > radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "form > radio-group > label[3] > radio: appearance "none" is "button"",
        "form > radio-group > label[3] > radio: text-align "start" is "center"",
        "form > radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "form > radio-group > label[1]: id "(generated)" is (absent)",
        "form > radio-group > label[1] > radio: tag <span> is <button>",
        "form > radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "form > radio-group > label[1] > radio: id "(generated)" is (absent)",
        "form > radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "form > radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "form > radio-group > label[1] > radio: type (absent) is "button"",
        "form > radio-group > label[2]: id "(generated)" is (absent)",
        "form > radio-group > label[2] > radio: tag <span> is <button>",
        "form > radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "form > radio-group > label[2] > radio: data-composite-item-active "" is (absent)",
        "form > radio-group > label[2] > radio: id "(generated)" is (absent)",
        "form > radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "form > radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "form > radio-group > label[2] > radio: tabindex "0" is (absent)",
        "form > radio-group > label[2] > radio: type (absent) is "button"",
        "form > radio-group > label[2] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "form > radio-group > label[3]: id "(generated)" is (absent)",
        "form > radio-group > label[3] > radio: tag <span> is <button>",
        "form > radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "form > radio-group > label[3] > radio: id "(generated)" is (absent)",
        "form > radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "form > radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "form > radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("an invalid group", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-invalid aria-label="Framework">
          {frameworks.map((item) => (
            <CossLabel key={item.value}>
              <CossRadio value={item.value} /> {item.label}
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: null, items: frameworks.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").attr("aria-invalid", "true").children(
              frameworks.map((item) => Label(h).children(Radio(h, radioGroup, { value: item.value }), " ", item.label))
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("an invalid group whose radios are invalid too", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-invalid aria-label="Framework">
          {frameworks.map((item) => (
            <CossLabel key={item.value}>
              <CossRadio aria-invalid value={item.value} /> {item.label}
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: null, invalid: true, items: frameworks.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              frameworks.map((item) => Label(h).children(Radio(h, radioGroup, { value: item.value }), " ", item.label))
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("picked radio focused", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework" defaultValue="vite">
          {frameworks.map((item) => (
            <CossLabel key={item.value}>
              <CossRadio value={item.value} /> {item.label}
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "vite", items: frameworks.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              frameworks.map((item) => Label(h).children(Radio(h, radioGroup, { value: item.value }), " ", item.label))
            )
        }),
      interact: focusRadio(1)
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: tabindex "0" is (absent)",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[2] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  const inField = {
    reference: (
      <CossField className="gap-2" name="frameworks">
        <CossRadioGroup aria-label="Frameworks" defaultValue="next">
          {frameworks.map((item) => (
            <CossFieldItem key={item.value}>
              <CossFieldLabel>
                <CossRadio value={item.value} /> {item.label}
              </CossFieldLabel>
            </CossFieldItem>
          ))}
        </CossRadioGroup>
      </CossField>
    ),
    effect: (h: Html.H<never>) =>
      Field(h, {
        props: { filled: true },
        view: (field) =>
          FieldRoot(h, field, { class: "gap-2" }).children(
            RadioGroup(h, {
              props: { value: "next", name: "frameworks", items: frameworks.map(({ value }) => ({ value })) },
              onEmit: ignore,
              view: (radioGroup) =>
                RadioGroupRoot(h, radioGroup, { element: field.focusWithin(h.div) }).attr("aria-label", "Frameworks").children(
                  frameworks.map((item) =>
                    FieldItem(h, field).children(
                      FieldLabel(h, field, { for: null }).children(
                        Radio(h, radioGroup, { value: item.value, element: field.member(h.button) }),
                        " ",
                        item.label
                      )
                    )
                  )
                )
            })
          )
      })
  }

  it("in a field, each radio in a field item", async () => {
    const result = await parity(inField)
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[1] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[1] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[2] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[2] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[3] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[3] > field-label > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[1] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[1] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[1] > field-label > radio: tabindex "0" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[2] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[2] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[3] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[3] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: type (absent) is "button"",
      ]
    `)
  })

  it("in a field, a radio focused", async () => {
    const result = await parity({ ...inField, interact: focusRadio(0) })
    expect(result.effectHtml).toContain("data-focused")
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[1] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[1] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[2] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[2] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[3] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[3] > field-label > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[1] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[1] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[1] > field-label > radio: tabindex "0" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-focused "" is (absent)",
        "field > radio-group > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[2] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[2] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[3] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[3] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: type (absent) is "button"",
      ]
    `)
  })

  it("in a field, focused and left", async () => {
    const result = await parity({
      ...inField,
      interact: (body) => {
        focusRadio(0)(body)
        ;(document.activeElement as HTMLElement).blur()
      }
    })
    expect(result.effectHtml).toContain("data-touched")
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[1] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[1] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[2] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[2] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[3] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[3] > field-label > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[1] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[1] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[1] > field-label > radio: tabindex "0" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-touched "" is (absent)",
        "field > radio-group > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[2] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[2] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[3] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[3] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: type (absent) is "button"",
      ]
    `)
  })

  it("in an invalid field: picked, unpicked and disabled", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossRadioGroup aria-label="Framework" defaultValue="next">
            {frameworks.map((item) => (
              <CossLabel key={item.value}>
                <CossRadio disabled={item.value === "astro"} value={item.value} /> {item.label}
              </CossLabel>
            ))}
          </CossRadioGroup>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true, filled: true },
          view: (field) =>
            FieldRoot(h, field).children(
              RadioGroup(h, {
                props: {
                  value: "next",
                  invalid: field.invalid,
                  items: frameworks.map(({ value }) => ({ value, disabled: value === "astro" }))
                },
                onEmit: ignore,
                view: (radioGroup) =>
                  RadioGroupRoot(h, radioGroup, { element: field.focusWithin(h.div) }).attr("aria-label", "Framework").children(
                    frameworks.map((item) =>
                      Label(h).children(Radio(h, radioGroup, { value: item.value, element: field.member(h.button) }), " ", item.label)
                    )
                  )
              })
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > label[1] > radio: appearance "none" is "button"",
        "field > radio-group > label[1] > radio: text-align "start" is "center"",
        "field > radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > label[2] > radio: appearance "none" is "button"",
        "field > radio-group > label[2] > radio: text-align "start" is "center"",
        "field > radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > label[3] > radio: appearance "none" is "button"",
        "field > radio-group > label[3] > radio: text-align "start" is "center"",
        "field > radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    // Each member points at the field's error, which this field doesn't draw.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group > label[1]: id "(generated)" is (absent)",
        "field > radio-group > label[1] > radio: tag <span> is <button>",
        "field > radio-group > label[1] > radio: aria-describedby (absent) is "(missing)"",
        "field > radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "field > radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > label[1] > radio: id "(generated)" is (absent)",
        "field > radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "field > radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > label[1] > radio: tabindex "0" is (absent)",
        "field > radio-group > label[1] > radio: type (absent) is "button"",
        "field > radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > label[1] > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > label[1] > radio > radio-indicator: data-invalid "" is (absent)",
        "field > radio-group > label[2]: id "(generated)" is (absent)",
        "field > radio-group > label[2] > radio: tag <span> is <button>",
        "field > radio-group > label[2] > radio: aria-describedby (absent) is "(missing)"",
        "field > radio-group > label[2] > radio: aria-labelledby "@label[1]" is (absent)",
        "field > radio-group > label[2] > radio: id "(generated)" is (absent)",
        "field > radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "field > radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > label[2] > radio: type (absent) is "button"",
        "field > radio-group > label[3]: id "(generated)" is (absent)",
        "field > radio-group > label[3] > radio: tag <span> is <button>",
        "field > radio-group > label[3] > radio: aria-describedby (absent) is "(missing)"",
        "field > radio-group > label[3] > radio: aria-disabled "true" is (absent)",
        "field > radio-group > label[3] > radio: aria-labelledby "@label[1]" is (absent)",
        "field > radio-group > label[3] > radio: disabled (absent) is """,
        "field > radio-group > label[3] > radio: id "(generated)" is (absent)",
        "field > radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("in an invalid field, a radio focused", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossRadioGroup aria-label="Framework" defaultValue="next">
            {frameworks.map((item) => (
              <CossLabel key={item.value}>
                <CossRadio disabled={item.value === "astro"} value={item.value} /> {item.label}
              </CossLabel>
            ))}
          </CossRadioGroup>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true, filled: true },
          view: (field) =>
            FieldRoot(h, field).children(
              RadioGroup(h, {
                props: {
                  value: "next",
                  invalid: field.invalid,
                  items: frameworks.map(({ value }) => ({ value, disabled: value === "astro" }))
                },
                onEmit: ignore,
                view: (radioGroup) =>
                  RadioGroupRoot(h, radioGroup, { element: field.focusWithin(h.div) }).attr("aria-label", "Framework").children(
                    frameworks.map((item) =>
                      Label(h).children(Radio(h, radioGroup, { value: item.value, element: field.member(h.button) }), " ", item.label)
                    )
                  )
              })
            )
        }),
      interact: () => userEvent.keyboard("{Tab}")
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > label[1] > radio: appearance "none" is "button"",
        "field > radio-group > label[1] > radio: text-align "start" is "center"",
        "field > radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > label[2] > radio: appearance "none" is "button"",
        "field > radio-group > label[2] > radio: text-align "start" is "center"",
        "field > radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > label[3] > radio: appearance "none" is "button"",
        "field > radio-group > label[3] > radio: text-align "start" is "center"",
        "field > radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    // Each member points at the field's error, which this field doesn't draw.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group > label[1]: id "(generated)" is (absent)",
        "field > radio-group > label[1] > radio: tag <span> is <button>",
        "field > radio-group > label[1] > radio: aria-describedby (absent) is "(missing)"",
        "field > radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "field > radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > label[1] > radio: id "(generated)" is (absent)",
        "field > radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "field > radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > label[1] > radio: tabindex "0" is (absent)",
        "field > radio-group > label[1] > radio: type (absent) is "button"",
        "field > radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > label[1] > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > label[1] > radio > radio-indicator: data-focused "" is (absent)",
        "field > radio-group > label[1] > radio > radio-indicator: data-invalid "" is (absent)",
        "field > radio-group > label[2]: id "(generated)" is (absent)",
        "field > radio-group > label[2] > radio: tag <span> is <button>",
        "field > radio-group > label[2] > radio: aria-describedby (absent) is "(missing)"",
        "field > radio-group > label[2] > radio: aria-labelledby "@label[1]" is (absent)",
        "field > radio-group > label[2] > radio: id "(generated)" is (absent)",
        "field > radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "field > radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > label[2] > radio: type (absent) is "button"",
        "field > radio-group > label[3]: id "(generated)" is (absent)",
        "field > radio-group > label[3] > radio: tag <span> is <button>",
        "field > radio-group > label[3] > radio: aria-describedby (absent) is "(missing)"",
        "field > radio-group > label[3] > radio: aria-disabled "true" is (absent)",
        "field > radio-group > label[3] > radio: aria-labelledby "@label[1]" is (absent)",
        "field > radio-group > label[3] > radio: disabled (absent) is """,
        "field > radio-group > label[3] > radio: id "(generated)" is (absent)",
        "field > radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("one radio with an aria-invalid of its own", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework" defaultValue="next">
          {frameworks.map((item) => (
            <CossLabel key={item.value}>
              <CossRadio {...(item.value === "vite" ? { "aria-invalid": true } : {})} value={item.value} /> {item.label}
            </CossLabel>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "next", items: frameworks.map(({ value }) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              frameworks.map((item) =>
                Label(h).children(
                  Radio(h, radioGroup, {
                    value: item.value,
                    element: item.value === "vite" ? h.button.attr("aria-invalid", "true") : h.button
                  }),
                  " ",
                  item.label
                )
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("on lines of text, in labels with a pointer", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework" defaultValue="next">
          {frameworks.map((item) => (
            <label className="block cursor-pointer" key={item.value}>
              <CossRadio disabled={item.value === "astro"} value={item.value} /> {item.label}
            </label>
          ))}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: {
            value: "next",
            items: frameworks.map(({ value }) => ({ value, disabled: value === "astro" }))
          },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              frameworks.map((item) =>
                h.label.class("block cursor-pointer").children(Radio(h, radioGroup, { value: item.value }), " ", item.label)
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label[1] > radio: appearance "none" is "button"",
        "radio-group > label[1] > radio: text-align "start" is "center"",
        "radio-group > label[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[2] > radio: appearance "none" is "button"",
        "radio-group > label[2] > radio: text-align "start" is "center"",
        "radio-group > label[2] > radio: vertical-align "baseline" is "1px"",
        "radio-group > label[3] > radio: appearance "none" is "button"",
        "radio-group > label[3] > radio: text-align "start" is "center"",
        "radio-group > label[3] > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label[1]: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: tag <span> is <button>",
        "radio-group > label[1] > radio: aria-labelledby "@label[1]" is (absent)",
        "radio-group > label[1] > radio: data-composite-item-active "" is (absent)",
        "radio-group > label[1] > radio: id "(generated)" is (absent)",
        "radio-group > label[1] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[1] > radio: tabindex "0" is (absent)",
        "radio-group > label[1] > radio: type (absent) is "button"",
        "radio-group > label[1] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > label[2]: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: tag <span> is <button>",
        "radio-group > label[2] > radio: aria-labelledby "@label[2]" is (absent)",
        "radio-group > label[2] > radio: id "(generated)" is (absent)",
        "radio-group > label[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > label[2] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[2] > radio: type (absent) is "button"",
        "radio-group > label[3]: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: tag <span> is <button>",
        "radio-group > label[3] > radio: aria-disabled "true" is (absent)",
        "radio-group > label[3] > radio: aria-labelledby "@label[3]" is (absent)",
        "radio-group > label[3] > radio: disabled (absent) is """,
        "radio-group > label[3] > radio: id "(generated)" is (absent)",
        "radio-group > label[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > label[3] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("a cursor and an alignment of the caller's", async () => {
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Framework" defaultValue="next">
          <label>
            <CossRadio className="cursor-help align-middle" value="next" /> Next.js
          </label>
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "next", items: [{ value: "next" }] },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup).attr("aria-label", "Framework").children(
              h.label.children(Radio(h, radioGroup, { value: "next", class: "cursor-help align-middle" }), " Next.js")
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > label > radio: appearance "none" is "button"",
        "radio-group > label > radio: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > label: id "(generated)" is (absent)",
        "radio-group > label > radio: tag <span> is <button>",
        "radio-group > label > radio: aria-labelledby "@label" is (absent)",
        "radio-group > label > radio: data-composite-item-active "" is (absent)",
        "radio-group > label > radio: id "(generated)" is (absent)",
        "radio-group > label > radio: tabindex "0" is (absent)",
        "radio-group > label > radio: type (absent) is "button"",
        "radio-group > label > radio > radio-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("a cursor and an alignment behind a variant, other borders and paddings", async () => {
    const classes = ["sm:cursor-crosshair", "sm:align-middle", "data-checked:cursor-zoom-in", "border-2", "border-0", "p-0.5"]
    const result = await parity({
      reference: (
        <CossRadioGroup aria-label="Classes" className="cursor-pointer" defaultValue="border-2">
          {classes.map((name) => <p key={name}><CossRadio className={name} value={name} /> {name}</p>)}
        </CossRadioGroup>
      ),
      effect: (h) =>
        RadioGroup(h, {
          props: { value: "border-2", items: classes.map((value) => ({ value })) },
          onEmit: ignore,
          view: (radioGroup) =>
            RadioGroupRoot(h, radioGroup, { class: "cursor-pointer" }).attr("aria-label", "Classes").children(
              classes.map((name) => h.p.children(Radio(h, radioGroup, { value: name, class: name }), " ", name))
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "radio-group > p[1] > radio: appearance "none" is "button"",
        "radio-group > p[1] > radio: text-align "start" is "center"",
        "radio-group > p[1] > radio: vertical-align "baseline" is "1px"",
        "radio-group > p[2] > radio: appearance "none" is "button"",
        "radio-group > p[2] > radio: text-align "start" is "center"",
        "radio-group > p[3] > radio: appearance "none" is "button"",
        "radio-group > p[3] > radio: text-align "start" is "center"",
        "radio-group > p[3] > radio: vertical-align "baseline" is "1px"",
        "radio-group > p[4] > radio: appearance "none" is "button"",
        "radio-group > p[4] > radio: text-align "start" is "center"",
        "radio-group > p[4] > radio: vertical-align "baseline" is "2px"",
        "radio-group > p[5] > radio: appearance "none" is "button"",
        "radio-group > p[5] > radio: text-align "start" is "center"",
        "radio-group > p[5] > radio: vertical-align "baseline" is "0px"",
        "radio-group > p[6] > radio: appearance "none" is "button"",
        "radio-group > p[6] > radio: text-align "start" is "center"",
        "radio-group > p[6] > radio: vertical-align "baseline" is "3px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "radio-group > p[1] > radio: tag <span> is <button>",
        "radio-group > p[1] > radio: id "(generated)" is (absent)",
        "radio-group > p[1] > radio: style vertical-align (absent) is "1px"",
        "radio-group > p[1] > radio: type (absent) is "button"",
        "radio-group > p[2] > radio: tag <span> is <button>",
        "radio-group > p[2] > radio: id "(generated)" is (absent)",
        "radio-group > p[2] > radio: style cursor (absent) is "inherit"",
        "radio-group > p[2] > radio: type (absent) is "button"",
        "radio-group > p[3] > radio: tag <span> is <button>",
        "radio-group > p[3] > radio: id "(generated)" is (absent)",
        "radio-group > p[3] > radio: style cursor (absent) is "inherit"",
        "radio-group > p[3] > radio: style vertical-align (absent) is "1px"",
        "radio-group > p[3] > radio: type (absent) is "button"",
        "radio-group > p[4] > radio: tag <span> is <button>",
        "radio-group > p[4] > radio: data-composite-item-active "" is (absent)",
        "radio-group > p[4] > radio: id "(generated)" is (absent)",
        "radio-group > p[4] > radio: style cursor (absent) is "inherit"",
        "radio-group > p[4] > radio: style vertical-align (absent) is "2px"",
        "radio-group > p[4] > radio: tabindex "0" is (absent)",
        "radio-group > p[4] > radio: type (absent) is "button"",
        "radio-group > p[4] > radio > radio-indicator: aria-hidden (absent) is "true"",
        "radio-group > p[5] > radio: tag <span> is <button>",
        "radio-group > p[5] > radio: id "(generated)" is (absent)",
        "radio-group > p[5] > radio: style cursor (absent) is "inherit"",
        "radio-group > p[5] > radio: style vertical-align (absent) is "0px"",
        "radio-group > p[5] > radio: type (absent) is "button"",
        "radio-group > p[6] > radio: tag <span> is <button>",
        "radio-group > p[6] > radio: id "(generated)" is (absent)",
        "radio-group > p[6] > radio: style cursor (absent) is "inherit"",
        "radio-group > p[6] > radio: style vertical-align (absent) is "3px"",
        "radio-group > p[6] > radio: type (absent) is "button"",
      ]
    `)
  })

  it("a field drawn as a fieldset with a legend", async () => {
    const result = await parity({
      reference: (
        <CossField className="gap-2" name="choice" render={(props) => <CossFieldset {...props} />}>
          <CossFieldsetLegend className="font-medium text-sm">Frameworks</CossFieldsetLegend>
          <CossRadioGroup defaultValue="next">
            {frameworks.map((item) => (
              <CossFieldItem key={item.value}>
                <CossFieldLabel>
                  <CossRadio value={item.value} /> {item.label}
                </CossFieldLabel>
              </CossFieldItem>
            ))}
          </CossRadioGroup>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { filled: true },
          view: (field) =>
            Fieldset(h, {
              props: {},
              view: (fieldset) =>
                FieldRoot(h, field, { class: "gap-2", element: fieldset.root(h.fieldset) }).children(
                  FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Frameworks"),
                  RadioGroup(h, {
                    props: { value: "next", name: "choice", items: frameworks.map(({ value }) => ({ value })) },
                    onEmit: ignore,
                    view: (radioGroup) =>
                      RadioGroupRoot(h, radioGroup, { element: field.focusWithin(h.div) }).children(
                        frameworks.map((item) =>
                          FieldItem(h, field).children(
                            FieldLabel(h, field, { for: null }).children(
                              Radio(h, radioGroup, { value: item.value, element: field.member(h.button) }),
                              " ",
                              item.label
                            )
                          )
                        )
                      )
                  })
                )
            })
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[1] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[1] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[2] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[2] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[3] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[3] > field-label > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group: aria-labelledby "@fieldset-legend" is (absent)",
        "field > radio-group > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[1] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[1] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[1] > field-label > radio: tabindex "0" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[2] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[2] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[3] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[3] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: type (absent) is "button"",
      ]
    `)
  })

  it("a fieldset of previews in a row", async () => {
    const result = await parity({
      reference: (
        <CossField className="gap-4" name="choice" render={(props) => <CossFieldset {...props} />}>
          <CossFieldsetLegend className="font-medium text-sm">Choose a theme</CossFieldsetLegend>
          <CossRadioGroup className="flex-row gap-4" defaultValue="system">
            {themes.map((item) => (
              <CossFieldItem key={item.value}>
                <CossFieldLabel className="cursor-pointer flex-col">
                  <CossRadio className="peer sr-only absolute" value={item.value} />
                  <span className="relative block h-[70px] w-[88px] overflow-hidden rounded-lg not-peer-data-checked:opacity-80 shadow-xs transition-shadow peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-64 peer-data-checked:ring-2 peer-data-checked:ring-primary/48 peer-data-checked:ring-offset-1 peer-data-checked:ring-offset-background">
                    <svg aria-hidden className="size-full" fill="none" viewBox="0 0 88 70" xmlns="http://www.w3.org/2000/svg">
                      <path className={item.fill} d="M0 0h88v70H0z" />
                    </svg>
                  </span>
                  <span className="not-peer-data-checked:text-muted-foreground/72">{item.label}</span>
                </CossFieldLabel>
              </CossFieldItem>
            ))}
          </CossRadioGroup>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { filled: true },
          view: (field) =>
            Fieldset(h, {
              props: {},
              view: (fieldset) =>
                FieldRoot(h, field, { class: "gap-4", element: fieldset.root(h.fieldset) }).children(
                  FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Choose a theme"),
                  RadioGroup(h, {
                    props: { value: "system", name: "choice", items: themes.map(({ value }) => ({ value })) },
                    onEmit: ignore,
                    view: (radioGroup) =>
                      RadioGroupRoot(h, radioGroup, {
                        class: "flex-row gap-4",
                        element: field.focusWithin(h.div)
                      }).children(
                        themes.map((item) =>
                          FieldItem(h, field).children(
                            FieldLabel(h, field, { for: null, class: "cursor-pointer flex-col" }).children(
                              Radio(h, radioGroup, {
                                value: item.value,
                                class: "peer sr-only absolute",
                                element: field.member(h.button)
                              }),
                              h.span
                                .class("relative block h-[70px] w-[88px] overflow-hidden rounded-lg not-peer-data-checked:opacity-80 shadow-xs transition-shadow peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-64 peer-data-checked:ring-2 peer-data-checked:ring-primary/48 peer-data-checked:ring-offset-1 peer-data-checked:ring-offset-background")
                                .children(
                                  h.svg
                                    .attrs({
                                      "aria-hidden": "true",
                                      class: "size-full",
                                      fill: "none",
                                      viewBox: "0 0 88 70",
                                      xmlns: "http://www.w3.org/2000/svg"
                                    })
                                    .children(h.path.attrs({ class: item.fill, d: "M0 0h88v70H0z" }))
                                ),
                              h.span.class("not-peer-data-checked:text-muted-foreground/72").children(item.label)
                            )
                          )
                        )
                      )
                  })
                )
            })
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > radio-group > field-item[1] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[1] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[1] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[2] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[2] > field-label > radio: vertical-align "baseline" is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: appearance "none" is "button"",
        "field > radio-group > field-item[3] > field-label > radio: text-align "start" is "center"",
        "field > radio-group > field-item[3] > field-label > radio: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > radio-group: aria-labelledby "@fieldset-legend" is (absent)",
        "field > radio-group > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[1] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: data-composite-item-active "" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[1] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[1] > field-label > radio: tabindex "0" is (absent)",
        "field > radio-group > field-item[1] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: aria-hidden (absent) is "true"",
        "field > radio-group > field-item[1] > field-label > radio > radio-indicator: data-filled "" is (absent)",
        "field > radio-group > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[2] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[2] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[2] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[2] > field-label > radio: type (absent) is "button"",
        "field > radio-group > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > radio-group > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: tag <span> is <button>",
        "field > radio-group > field-item[3] > field-label > radio: aria-labelledby "@field-label" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: id "(generated)" is (absent)",
        "field > radio-group > field-item[3] > field-label > radio: style cursor (absent) is "inherit"",
        "field > radio-group > field-item[3] > field-label > radio: style vertical-align (absent) is "1px"",
        "field > radio-group > field-item[3] > field-label > radio: type (absent) is "button"",
      ]
    `)
  })

  it("radios as tooltip triggers in a grid", async () => {
    const result = await parity({
      reference: (
        <fieldset className="w-full space-y-3">
          <legend className="font-medium text-sm">Color palette</legend>
          <CossTooltipProvider>
            <CossRadioGroup aria-label="Color palette" className="grid grid-cols-4 gap-2" defaultValue="mono">
              {palettes.map((palette) => (
                <CossTooltip disableHoverablePopup key={palette.value}>
                  <CossTooltipTrigger
                    render={
                      <CossRadioPrimitive.Root
                        aria-label={palette.label}
                        className="flex items-center justify-center rounded-lg border p-2.5 outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:border-primary/48 data-checked:bg-accent/50"
                        value={palette.value}
                      />
                    }
                  >
                    <span aria-hidden="true" className="flex shrink-0 -space-x-1">
                      {palette.colors.map((color) => (
                        <span className="size-4 rounded-full ring-1 ring-background" key={color} style={{ backgroundColor: color }} />
                      ))}
                    </span>
                  </CossTooltipTrigger>
                  <CossTooltipPopup>{palette.label}</CossTooltipPopup>
                </CossTooltip>
              ))}
            </CossRadioGroup>
          </CossTooltipProvider>
        </fieldset>
      ),
      effect: (h) =>
        h.fieldset.class("w-full space-y-3").children(
          h.legend.class("font-medium text-sm").children("Color palette"),
          TooltipProvider(h, {
            props: {},
            view: () =>
              RadioGroup(h, {
                props: { value: "mono", items: palettes.map(({ value }) => ({ value })) },
                onEmit: ignore,
                view: (radioGroup) =>
                  RadioGroupRoot(h, radioGroup, { class: "grid grid-cols-4 gap-2" }).attr("aria-label", "Color palette").children(
                    palettes.map((palette) =>
                      Tooltip(h, {
                        key: palette.value,
                        props: { open: false, ...tooltipDefaults },
                        onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
                        view: (tooltip) =>
                          h.div.class("contents").children(
                            radioGroup
                              .radio({
                                element: TooltipTrigger(h, tooltip, {
                                  element: h.button
                                    .class("flex items-center justify-center rounded-lg border p-2.5 outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:border-primary/48 data-checked:bg-accent/50")
                                    .attr("aria-label", palette.label)
                                }),
                                value: palette.value
                              })
                              .children(
                                h.span.class("flex shrink-0 -space-x-1").attr("aria-hidden", "true").children(
                                  palette.colors.map((color) =>
                                    h.span.class("size-4 rounded-full ring-1 ring-background").style({ backgroundColor: color })
                                  )
                                )
                              ),
                            TooltipPopup(h, tooltip)?.children(palette.label)
                          )
                      })
                    )
                  )
              })
          })
        ),
      // Each kit tooltip draws one node: the trigger and the popup share a wrapper that takes no box.
      unwrap: { effect: ["[data-slot=radio-group] > div"] }
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "fieldset > radio-group > tooltip-trigger[1]: appearance "none" is "button"",
        "fieldset > radio-group > tooltip-trigger[1]: cursor "auto" is "default"",
        "fieldset > radio-group > tooltip-trigger[1]: text-align "start" is "center"",
        "fieldset > radio-group > tooltip-trigger[2]: appearance "none" is "button"",
        "fieldset > radio-group > tooltip-trigger[2]: cursor "auto" is "default"",
        "fieldset > radio-group > tooltip-trigger[2]: text-align "start" is "center"",
        "fieldset > radio-group > tooltip-trigger[3]: appearance "none" is "button"",
        "fieldset > radio-group > tooltip-trigger[3]: cursor "auto" is "default"",
        "fieldset > radio-group > tooltip-trigger[3]: text-align "start" is "center"",
        "fieldset > radio-group > tooltip-trigger[4]: appearance "none" is "button"",
        "fieldset > radio-group > tooltip-trigger[4]: cursor "auto" is "default"",
        "fieldset > radio-group > tooltip-trigger[4]: text-align "start" is "center"",
        "fieldset > radio-group > tooltip-trigger[5]: appearance "none" is "button"",
        "fieldset > radio-group > tooltip-trigger[5]: cursor "auto" is "default"",
        "fieldset > radio-group > tooltip-trigger[5]: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: wrapper <div> (unwrapped by "[data-slot=radio-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=radio-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=radio-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=radio-group] > div")",
        "effect only: wrapper <div> (unwrapped by "[data-slot=radio-group] > div")",
        "fieldset > radio-group > tooltip-trigger[1]: tag <span> is <button>",
        "fieldset > radio-group > tooltip-trigger[1]: data-composite-item-active "" is (absent)",
        "fieldset > radio-group > tooltip-trigger[1]: id "(generated)" is (absent)",
        "fieldset > radio-group > tooltip-trigger[1]: tabindex "0" is (absent)",
        "fieldset > radio-group > tooltip-trigger[1]: type (absent) is "button"",
        "fieldset > radio-group > tooltip-trigger[2]: tag <span> is <button>",
        "fieldset > radio-group > tooltip-trigger[2]: id "(generated)" is (absent)",
        "fieldset > radio-group > tooltip-trigger[2]: type (absent) is "button"",
        "fieldset > radio-group > tooltip-trigger[3]: tag <span> is <button>",
        "fieldset > radio-group > tooltip-trigger[3]: id "(generated)" is (absent)",
        "fieldset > radio-group > tooltip-trigger[3]: type (absent) is "button"",
        "fieldset > radio-group > tooltip-trigger[4]: tag <span> is <button>",
        "fieldset > radio-group > tooltip-trigger[4]: id "(generated)" is (absent)",
        "fieldset > radio-group > tooltip-trigger[4]: type (absent) is "button"",
        "fieldset > radio-group > tooltip-trigger[5]: tag <span> is <button>",
        "fieldset > radio-group > tooltip-trigger[5]: id "(generated)" is (absent)",
        "fieldset > radio-group > tooltip-trigger[5]: type (absent) is "button"",
      ]
    `)
  })
})
