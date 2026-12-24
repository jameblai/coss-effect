import {
  ScrollArea as CossScrollArea,
  ScrollAreaPrimitive as CossScrollAreaPrimitive,
  ScrollBar as CossScrollBar
} from "@coss/ui/components/scroll-area"
import { ScrollArea as KitScrollArea } from "effect/ui/kit"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { ScrollArea, type ScrollAreaOptions, ScrollBar } from "#ui/scroll-area"
import { parity, type ParityResult } from "../support/parity.tsx"

type H = Html.H<never>

const tags = Array.from({ length: 50 }, (_, index) => `v1.0.0-alpha.${index}`)

const cossTags = (
  <div className="px-4 py-2">
    <h4 className="mb-2 font-medium text-sm">Tags</h4>
    <div className="flex flex-col gap-1">
      {tags.map((tag) => <div className="text-sm" key={tag}>{tag}</div>)}
    </div>
  </div>
)
const tagList = (h: H) =>
  h.div.class("px-4 py-2").children(
    h.h4.class("mb-2 font-medium text-sm").children("Tags"),
    h.div.class("flex flex-col gap-1").children(tags.map((tag) => h.div.class("text-sm").children(tag)))
  )

const items = Array.from({ length: 20 }, (_, index) => `Item ${index + 1}`)
const itemClass = "flex h-20 w-32 shrink-0 items-center justify-center rounded-md bg-muted"

const cossItems = (
  <div className="flex w-max gap-4 p-4">
    {items.map((item) => (
      <div className={itemClass} key={item}>
        <span className="font-medium text-sm">{item}</span>
      </div>
    ))}
  </div>
)
const itemRow = (h: H) =>
  h.div.class("flex w-max gap-4 p-4").children(
    items.map((item) => h.div.class(itemClass).children(h.span.class("font-medium text-sm").children(item)))
  )

const story = "Just as suddenly as it had begun, the sensation stopped, leaving Alice feeling slightly disoriented. ".repeat(12)
  .trim()
const cossStory = <p className="min-w-100 p-4">{story}</p>
const storyText = (h: H) => h.p.class("min-w-100 p-4").children(story)

const viewportOf = (body: HTMLElement) => body.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")!

const hover = async (body: HTMLElement) => {
  await userEvent.hover(viewportOf(body), { position: { x: 20, y: 20 } })
}
/**
 * Scrolls, then hovers. A scroll by code before the pointer comes doesn't count
 * as the user's, which would mark the area as scrolling for half a second: a
 * state one side could still be in when the other is not.
 */
const scrollTo = (options: ScrollToOptions) => async (body: HTMLElement) => {
  const viewport = viewportOf(body)
  const before = [viewport.scrollLeft, viewport.scrollTop].join()
  const heard = new Promise((resolve) => viewport.addEventListener("scroll", resolve, { once: true }))
  viewport.scrollTo({ behavior: "instant", ...options })
  if ([viewport.scrollLeft, viewport.scrollTop].join() !== before) await heard
  await hover(body)
}

// The kit hides the native scrollbar inline, where Base UI has a class of its own for it, and writes a
// fallback for the corner's size, which it keeps in the variables.
const overflowsDown = [
  `div > scroll-area-viewport: style scrollbar-width (absent) is "none"`,
  `div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"`
]
const overflowsBothWays = [
  `div > scroll-area-viewport: style scrollbar-width (absent) is "none"`,
  `div > scroll-area-scrollbar[1]: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"`,
  `div > scroll-area-scrollbar[2]: style inset-inline-end "var(--scroll-area-corner-width)" is "var(--scroll-area-corner-width,0px)"`,
  `div > scroll-area-corner: style height "6px" is "var(--scroll-area-corner-height,0px)"`,
  `div > scroll-area-corner: style width "6px" is "var(--scroll-area-corner-width,0px)"`
]

const expectSame = (result: ParityResult) => {
  expect(result.design).toEqual([])
  expect(result.rendered).toEqual([])
}
const count = (html: string, slot: string) => html.split(`data-slot="${slot}"`).length - 1

/** Both sides draw this many scrollbars. */
const expectScrollbars = (result: ParityResult, expected: number) => {
  expect(count(result.referenceHtml, "scroll-area-scrollbar")).toBe(expected)
  expect(count(result.effectHtml, "scroll-area-scrollbar")).toBe(expected)
}

describe("scroll-area", () => {
  it("content that fits draws no scrollbar", async () => {
    const result = await parity({
      reference: <CossScrollArea className="h-64"><p>Long text</p></CossScrollArea>,
      effect: (h) => ScrollArea(h, { class: "h-64", children: [h.p("Long text")] })
    })
    expectScrollbars(result, 0)
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })

  it("p-scroll-area-1: a list that overflows downwards", async () => {
    const result = await parity({
      reference: <CossScrollArea className="h-64 rounded-lg border">{cossTags}</CossScrollArea>,
      effect: (h) => ScrollArea(h, { class: "h-64 rounded-lg border", children: [tagList(h)] })
    })
    expectScrollbars(result, 1)
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("p-scroll-area-1: hovered", async () => {
    const result = await parity({
      reference: <CossScrollArea className="h-64 rounded-lg border">{cossTags}</CossScrollArea>,
      effect: (h) => ScrollArea(h, { class: "h-64 rounded-lg border", children: [tagList(h)] }),
      interact: hover
    })
    expect(result.effectHtml).toContain("data-hovering")
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("p-scroll-area-2: a row that overflows sideways", async () => {
    const result = await parity({
      reference: <CossScrollArea className="max-w-96 rounded-lg border">{cossItems}</CossScrollArea>,
      effect: (h) => ScrollArea(h, { class: "max-w-96 rounded-lg border", children: [itemRow(h)] })
    })
    expectScrollbars(result, 1)
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > scroll-area-scrollbar: style inset-inline-end "var(--scroll-area-corner-width)" is "var(--scroll-area-corner-width,0px)"",
      ]
    `)
  })

  it("p-scroll-area-3: both ways, scrolled, with the corner", async () => {
    const result = await parity({
      reference: <CossScrollArea className="h-80 max-w-80 rounded-lg border">{cossStory}</CossScrollArea>,
      effect: (h) => ScrollArea(h, { class: "h-80 max-w-80 rounded-lg border", children: [storyText(h)] }),
      interact: scrollTo({ left: 30, top: 60 })
    })
    expectScrollbars(result, 2)
    expect(count(result.effectHtml, "scroll-area-corner")).toBe(1)
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > scroll-area-scrollbar[1]: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        "div > scroll-area-scrollbar[2]: style inset-inline-end "var(--scroll-area-corner-width)" is "var(--scroll-area-corner-width,0px)"",
        "div > scroll-area-corner: style height "6px" is "var(--scroll-area-corner-height,0px)"",
        "div > scroll-area-corner: style width "6px" is "var(--scroll-area-corner-width,0px)"",
      ]
    `)
  })

  for (const top of [0, 100, 100_000]) {
    it(`p-scroll-area-4: scrollFade, scrolled to ${top}`, async () => {
      const result = await parity({
        reference: <CossScrollArea className="h-64 rounded-lg border" scrollFade>{cossTags}</CossScrollArea>,
        effect: (h) => ScrollArea(h, { class: "h-64 rounded-lg border", scrollFade: true, children: [tagList(h)] }),
        interact: scrollTo({ top })
      })
      expectSame(result)
      expect(result.deviations).toEqual(overflowsDown)
    })
  }

  it("p-scroll-area-5: scrollbarGutter", async () => {
    const result = await parity({
      reference: <CossScrollArea className="max-w-96 rounded-lg border" scrollbarGutter>{cossItems}</CossScrollArea>,
      effect: (h) =>
        ScrollArea(h, { class: "max-w-96 rounded-lg border", scrollbarGutter: true, children: [itemRow(h)] })
    })
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > scroll-area-scrollbar: style inset-inline-end "var(--scroll-area-corner-width)" is "var(--scroll-area-corner-width,0px)"",
      ]
    `)
  })

  const options: ReadonlyArray<
    readonly [
      name: string,
      props: { fill?: boolean; overscrollContain?: boolean; clampContentMinWidth?: boolean; scrollbarGutter?: boolean; scrollFade?: boolean },
      coss: ReactNode,
      children: (h: H) => View.Content<never>
    ]
  > = [
    ["fill", { fill: true }, cossTags, tagList],
    ["overscrollContain, both ways", { overscrollContain: true }, cossStory, storyText],
    ["clampContentMinWidth off", { clampContentMinWidth: false }, cossStory, storyText],
    ["every option", {
      clampContentMinWidth: false,
      fill: true,
      overscrollContain: true,
      scrollbarGutter: true,
      scrollFade: true
    }, cossStory, storyText]
  ]
  for (const [name, props, coss, children] of options) {
    it(name, async () => {
      const result = await parity({
        reference: <CossScrollArea className="h-64 max-w-80" {...props}>{coss}</CossScrollArea>,
        effect: (h) =>
          ScrollArea(h, { class: "h-64 max-w-80", ...props, children: [children(h)] } as ScrollAreaOptions<never, any>)
      })
      expectSame(result)
      expect(result.deviations).toEqual(coss === cossStory ? overflowsBothWays : overflowsDown)
    })
  }

  it("the viewport focused with the keyboard", async () => {
    const result = await parity({
      reference: <CossScrollArea className="h-64 rounded-lg border">{cossTags}</CossScrollArea>,
      effect: (h) => ScrollArea(h, { class: "h-64 rounded-lg border", children: [tagList(h)] }),
      interact: async (body) => {
        await userEvent.keyboard("{Tab}")
        expect(document.activeElement).toBe(viewportOf(body))
      }
    })
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "div > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("a root with attributes of its own", async () => {
    const result = await parity({
      reference: (
        <CossScrollArea aria-label="Messages" className="h-64" data-slot="message-list" id="messages">
          {cossTags}
        </CossScrollArea>
      ),
      effect: (h) =>
        ScrollArea(h, {
          class: "h-64",
          element: h.div.attrs({ "aria-label": "Messages", "data-slot": "message-list", id: "messages" }),
          children: [tagList(h)]
        })
    })
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "message-list > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        "message-list > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
      ]
    `)
  })

  it("scrollbars drawn by hand, always there, with a class", async () => {
    const result = await parity({
      reference: (
        <CossScrollAreaPrimitive.Root className="h-40 w-64">
          <CossScrollAreaPrimitive.Viewport className="h-full">
            <CossScrollAreaPrimitive.Content>{cossTags}</CossScrollAreaPrimitive.Content>
          </CossScrollAreaPrimitive.Viewport>
          <CossScrollBar className="opacity-100" keepMounted />
          <CossScrollBar className="opacity-100" keepMounted orientation="horizontal" />
        </CossScrollAreaPrimitive.Root>
      ),
      effect: (h) =>
        KitScrollArea(h, {
          view: (scrollArea) =>
            scrollArea.root(h.div.class("h-40 w-64")).children(
              scrollArea.viewport(h.div.class("h-full")).children(scrollArea.content(h.div).children(tagList(h))),
              ScrollBar(h, scrollArea, { class: "opacity-100", keepMounted: true }),
              ScrollBar(h, scrollArea, { class: "opacity-100", keepMounted: true, orientation: "horizontal" })
            )
        })
    })
    expectScrollbars(result, 2)
    expectSame(result)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > div: style scrollbar-width (absent) is "none"",
        "div > scroll-area-scrollbar[1]: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        "div > scroll-area-scrollbar[2]: style inset-inline-end "var(--scroll-area-corner-width)" is "var(--scroll-area-corner-width,0px)"",
      ]
    `)
  })
})
