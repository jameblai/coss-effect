import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion, AccordionItem } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"
import { mount, type Mounted } from "../support/mount.ts"

const questions = [
  { id: "what", title: "What is Base UI?", answer: "A library of unstyled components." },
  { id: "start", title: "How do I get started?", answer: "Head to the quick start guide." },
  { id: "use", title: "Can I use it for my project?", answer: "Of course! It is free and open source." }
]

const Message = UiSchema.TaggedEnum({
  ToggledQuestions: { open: Schema.Array(Schema.String) }
})

const Faq = Html.component({
  name: "Faq",
  props: Schema.Struct({ multiple: Schema.Boolean, disabledItem: Schema.optional(Schema.String) }),
  model: Schema.Struct({
    open: Schema.Array(Schema.String),
    multiple: Schema.Boolean,
    disabledItem: Schema.NullOr(Schema.String)
  }),
  message: Message
}).make({
  init: ($) => ({ open: ["use"], multiple: $.props.multiple, disabledItem: $.props.disabledItem ?? null }),
  update: {
    ToggledQuestions: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Accordion(h, {
      props: { value: model.open, multiple: model.multiple },
      onEmit: { Toggled: ({ value }) => Message.ToggledQuestions({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { class: "w-96" }).children(
          questions.map((question) =>
            AccordionItem(h, {
              key: question.id,
              props: { value: question.id, disabled: model.disabledItem === question.id },
              view: (item) =>
                AccordionItemRoot(h, item).children(
                  AccordionTrigger(h, item).children(question.title),
                  AccordionPanel(h, item)?.children(question.answer)
                )
            })
          )
        )
    })
})

describe("accordion", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const triggers = () => Array.from(document.querySelectorAll<HTMLButtonElement>("[data-slot=accordion-trigger]"))
  const panels = () => Array.from(document.querySelectorAll<HTMLElement>("[data-slot=accordion-panel]"))
  const openTitles = () =>
    triggers().filter((trigger) => trigger.hasAttribute("data-panel-open")).map((trigger) => trigger.textContent)

  it("opens one item at a time from clicks, with the panel laid out and the chevron turned", async () => {
    mounted = await mount(Faq, { multiple: false })
    expect(openTitles()).toEqual(["Can I use it for my project?"])
    expect(panels()).toHaveLength(1)

    await userEvent.click(triggers()[0]!)
    await mounted.settle()
    await mounted.settle()
    expect(openTitles()).toEqual(["What is Base UI?"])
    expect(panels()).toHaveLength(1)
    const panel = panels()[0]!
    expect(panel.textContent).toBe("A library of unstyled components.")
    expect(panel.getBoundingClientRect().height).toBeGreaterThan(20)
    expect(panel.getBoundingClientRect().width).toBeGreaterThan(300)
    expect(triggers()[0]!.getAttribute("aria-expanded")).toBe("true")
    const chevron = triggers()[0]!.querySelector("[data-slot=accordion-indicator]")!
    expect(getComputedStyle(chevron).rotate).toBe("180deg")
    expect(getComputedStyle(triggers()[1]!.querySelector("[data-slot=accordion-indicator]")!).rotate).not.toBe("180deg")

    await userEvent.click(triggers()[0]!)
    await mounted.settle()
    await mounted.settle()
    expect(openTitles()).toEqual([])
    expect(panels()).toHaveLength(0)
    expect(triggers()[0]!.getAttribute("aria-expanded")).toBe("false")
    expect(document.querySelector("[data-slot=accordion-item]")!.hasAttribute("data-hidden")).toBe(true)
  })

  it("keeps several items open with multiple", async () => {
    mounted = await mount(Faq, { multiple: true })
    await userEvent.click(triggers()[0]!)
    await mounted.settle()
    await userEvent.click(triggers()[1]!)
    await mounted.settle()
    await mounted.settle()
    expect(openTitles()).toEqual(["What is Base UI?", "How do I get started?", "Can I use it for my project?"])
    expect(panels()).toHaveLength(3)
  })

  it("toggles from the keyboard with Tab, Enter and Space", async () => {
    mounted = await mount(Faq, { multiple: false })
    await userEvent.tab()
    expect(document.activeElement).toBe(triggers()[0])
    expect(getComputedStyle(triggers()[0]!).boxShadow).not.toBe("none")
    await userEvent.keyboard("{Enter}")
    await mounted.settle()
    await mounted.settle()
    expect(openTitles()).toEqual(["What is Base UI?"])

    await userEvent.tab()
    expect(document.activeElement).toBe(triggers()[1])
    await userEvent.keyboard(" ")
    await mounted.settle()
    await mounted.settle()
    expect(openTitles()).toEqual(["How do I get started?"])
  })

  /** What each item's panel looked like on every frame, until `stop`. */
  const film = () => {
    const seen: Array<{ item: string; height: number; starting: boolean; ending: boolean }> = []
    let done = false
    const look = () => {
      for (const panel of panels()) {
        seen.push({
          item: panel.closest("[data-slot=accordion-item]")!.querySelector("button")!.textContent!,
          height: panel.getBoundingClientRect().height,
          starting: panel.hasAttribute("data-starting-style"),
          ending: panel.hasAttribute("data-ending-style")
        })
      }
      if (!done) requestAnimationFrame(look)
    }
    look()
    return { of: (item: string) => seen.filter((frame) => frame.item === item), stop: () => { done = true } }
  }

  it("grows and shrinks its panels, one opening while the other closes", async () => {
    mounted = await mount(Faq, { multiple: false }, { motion: true })
    const [first, , last] = questions
    const resting = panels()[0]!.getBoundingClientRect().height
    expect(resting).toBeGreaterThan(20)
    const between = ({ height }: { readonly height: number }) => height > 1 && height < resting - 1

    // The starting style is on the page for a frame, whether or not the film catches it.
    const started: Array<string> = []
    const observer = new MutationObserver((records) => {
      for (const { addedNodes } of records) {
        for (const node of Array.from(addedNodes)) {
          if (node instanceof HTMLElement && node.matches("[data-slot=accordion-panel][data-starting-style]")) {
            started.push(node.textContent!)
          }
        }
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })

    const swap = film()
    await userEvent.click(triggers()[0]!)
    await vi.waitFor(() => {
      expect(panels()).toHaveLength(1)
      expect(panels()[0]!.textContent).toBe(first!.answer)
      expect(panels()[0]!.getBoundingClientRect().height).toBeCloseTo(resting, 0)
      expect(panels()[0]!.getAnimations()).toHaveLength(0)
    }, { timeout: 3000 })
    swap.stop()
    observer.disconnect()
    expect(started).toEqual([first!.answer])
    const opening = swap.of(first!.title)
    const closing = swap.of(last!.title)
    expect(opening.some(between)).toBe(true)
    expect(opening.map(({ height }) => height)).toEqual(opening.map(({ height }) => height).sort((a, b) => a - b))
    const ending = closing.filter((frame) => frame.ending)
    expect(ending.some(between)).toBe(true)
    expect(ending.at(-1)!.height).toBeLessThan(ending[0]!.height)

    const close = film()
    await userEvent.click(triggers()[0]!)
    await vi.waitFor(() => expect(panels()).toHaveLength(0), { timeout: 3000 })
    close.stop()
    expect(close.of(first!.title).some((frame) => frame.ending && between(frame))).toBe(true)
  })

  it("does not open a disabled item", async () => {
    mounted = await mount(Faq, { multiple: false, disabledItem: "what" })
    expect(triggers()[0]!.disabled).toBe(true)
    expect(getComputedStyle(triggers()[0]!).opacity).toBe("0.64")
    await userEvent.click(triggers()[0]!, { force: true })
    await mounted.settle()
    expect(openTitles()).toEqual(["Can I use it for my project?"])
  })
})
