import {
  Accordion as CossAccordion,
  AccordionContent as CossAccordionContent,
  AccordionItem as CossAccordionItem,
  AccordionPanel as CossAccordionPanel,
  AccordionTrigger as CossAccordionTrigger
} from "@coss/ui/components/accordion"
import type { Html } from "effect/ui/html"
import { Accordion, AccordionItem } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { AccordionContent, AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"
import { parity } from "../support/parity.tsx"

const items = [
  {
    content: "Base UI is a library of high-quality unstyled React components for design systems and web apps.",
    id: "1",
    title: "What is Base UI?"
  },
  {
    content:
      "Head to the \"Quick start\" guide in the docs. If you've used unstyled libraries before, you'll feel at home.",
    id: "2",
    title: "How do I get started?"
  },
  {
    content: "Of course! Base UI is free and open source.",
    id: "3",
    title: "Can I use it for my project?"
  }
]

const ignore = { Toggled: () => undefined }

interface EffectFaq {
  readonly value: ReadonlyArray<string>
  readonly multiple?: boolean
  readonly disabled?: boolean
  readonly keepMounted?: boolean
  readonly hiddenUntilFound?: boolean
  readonly orientation?: "vertical" | "horizontal"
  readonly disabledItem?: string
  readonly rootClass?: string
}

const effectFaq = (h: Html.H<never>, faq: EffectFaq) =>
  Accordion(h, {
    props: {
      value: faq.value,
      ...(faq.multiple === undefined ? {} : { multiple: faq.multiple }),
      ...(faq.disabled === undefined ? {} : { disabled: faq.disabled }),
      ...(faq.keepMounted === undefined ? {} : { keepMounted: faq.keepMounted }),
      ...(faq.hiddenUntilFound === undefined ? {} : { hiddenUntilFound: faq.hiddenUntilFound }),
      ...(faq.orientation === undefined ? {} : { orientation: faq.orientation })
    },
    onEmit: ignore,
    view: (accordion) =>
      AccordionRoot(h, accordion, { class: faq.rootClass ?? "w-full" }).children(
        items.map((entry) =>
          AccordionItem(h, {
            key: entry.id,
            props: { value: entry.id, ...(faq.disabledItem === entry.id ? { disabled: true } : {}) },
            view: (item) =>
              AccordionItemRoot(h, item).children(
                AccordionTrigger(h, item).children(entry.title),
                AccordionPanel(h, item)?.children(entry.content)
              )
          })
        )
      )
  })

describe("accordion", () => {
  it("one item open by default", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full" defaultValue={["3"]}>
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: ["3"] })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("all closed", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full">
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: [] })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("multiple items open", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full" multiple defaultValue={["1", "2"]}>
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: ["1", "2"], multiple: true })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("disabled accordion", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full" disabled defaultValue={["1"]}>
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: ["1"], disabled: true })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("one disabled item", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full">
          {items.map((item) => (
            <CossAccordionItem disabled={item.id === "2"} key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: [], disabledItem: "2" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("closed panels kept mounted", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full" keepMounted defaultValue={["2"]}>
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: ["2"], keepMounted: true })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("closed panels hidden until found", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full" hiddenUntilFound>
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: [], hiddenUntilFound: true })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("horizontal orientation", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="flex w-full" orientation="horizontal" defaultValue={["1"]}>
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: ["1"], orientation: "horizontal", rootClass: "flex w-full" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("classes on every part, and AccordionContent", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="max-w-md" defaultValue={["a"]}>
          <CossAccordionItem className="border-b-2" value="a">
            <CossAccordionTrigger className="py-2 text-base">Profile</CossAccordionTrigger>
            <CossAccordionContent className="pb-6 text-foreground">Your name is shown to everyone.</CossAccordionContent>
          </CossAccordionItem>
          <CossAccordionItem className="border-b-2" value="b">
            <CossAccordionTrigger className="py-2 text-base">Security</CossAccordionTrigger>
            <CossAccordionContent className="pb-6 text-foreground">Two-factor sign-in is on.</CossAccordionContent>
          </CossAccordionItem>
        </CossAccordion>
      ),
      effect: (h) =>
        Accordion(h, {
          props: { value: ["a"] },
          onEmit: ignore,
          view: (accordion) =>
            AccordionRoot(h, accordion, { class: "max-w-md" }).children(
              [
                { id: "a", title: "Profile", body: "Your name is shown to everyone." },
                { id: "b", title: "Security", body: "Two-factor sign-in is on." }
              ].map((entry) =>
                AccordionItem(h, {
                  key: entry.id,
                  props: { value: entry.id },
                  view: (item) =>
                    AccordionItemRoot(h, item, { class: "border-b-2" }).children(
                      AccordionTrigger(h, item, { class: "py-2 text-base" }).children(entry.title),
                      AccordionContent(h, item, { class: "pb-6 text-foreground" })?.children(entry.body)
                    )
                })
              )
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("trigger focused from the keyboard", async () => {
    const result = await parity({
      reference: (
        <CossAccordion className="w-full">
          {items.map((item) => (
            <CossAccordionItem key={item.id} value={item.id}>
              <CossAccordionTrigger>{item.title}</CossAccordionTrigger>
              <CossAccordionPanel>{item.content}</CossAccordionPanel>
            </CossAccordionItem>
          ))}
        </CossAccordion>
      ),
      effect: (h) => effectFaq(h, { value: [] }),
      interact: (body) => {
        body.querySelector<HTMLElement>("[data-slot=accordion-trigger]")!.focus({ focusVisible: true } as FocusOptions)
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
