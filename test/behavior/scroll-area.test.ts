import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { ScrollArea } from "#ui/scroll-area"
import { mount, type Mounted } from "../support/mount.ts"

const Example = Html.component({
  name: "Example",
  props: Schema.Struct({ wide: Schema.optional(Schema.Boolean) }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("p-8").children(
      ScrollArea(h, {
        class: "h-64 w-64",
        scrollFade: true,
        children: [
          h.div.class(h.props.wide ? "w-[1000px]" : "").children(
            Array.from({ length: 50 }, (_, index) => h.p.children(`Line ${index}`))
          )
        ]
      })
    )
})

describe("scroll-area", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const viewport = () => document.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")!
  const scrollbar = (orientation = "vertical") =>
    document.querySelector<HTMLElement>(`[data-slot=scroll-area-scrollbar][data-orientation=${orientation}]`)!
  const thumb = () => scrollbar().querySelector<HTMLElement>("[data-slot=scroll-area-thumb]")!
  const opacity = (element: HTMLElement) => getComputedStyle(element).opacity

  it("shows its scrollbar while hovered, at the edge, with a thumb as long as what shows", async () => {
    mounted = await mount(Example)
    expect(opacity(scrollbar())).toBe("0")
    await userEvent.hover(viewport())
    await expect.poll(() => opacity(scrollbar())).toBe("1")

    const area = viewport().getBoundingClientRect()
    const bar = scrollbar().getBoundingClientRect()
    expect(bar.width).toBe(6)
    expect(area.right - bar.right).toBe(4)
    const share = viewport().clientHeight / viewport().scrollHeight
    expect(thumb().getBoundingClientRect().height / bar.height).toBeCloseTo(share, 1)

    await userEvent.unhover(viewport())
    await expect.poll(() => opacity(scrollbar())).toBe("0")
  })

  it("moves the thumb and the fade with the wheel, and shows the scrollbar for it", async () => {
    mounted = await mount(Example)
    const top = thumb().getBoundingClientRect().top
    await userEvent.wheel(viewport(), { delta: { y: 120 } })
    await expect.poll(() => scrollbar().hasAttribute("data-scrolling")).toBe(true)
    expect(opacity(scrollbar())).toBe("1")
    await expect.poll(() => viewport().scrollTop).toBe(120)
    await expect.poll(() => viewport().style.getPropertyValue("--scroll-area-overflow-y-start")).toBe("120px")
    expect(thumb().getBoundingClientRect().top).toBeGreaterThan(top)
    expect(getComputedStyle(viewport()).maskImage).toContain("linear-gradient")
    await expect.poll(() => scrollbar().hasAttribute("data-scrolling"), { timeout: 3000 }).toBe(false)
    await userEvent.unhover(viewport())
    await expect.poll(() => opacity(scrollbar())).toBe("0")
  })

  it("scrolls when its thumb is dragged and when its track is pressed", async () => {
    mounted = await mount(Example)
    await userEvent.hover(viewport())
    await userEvent.dragAndDrop(thumb(), scrollbar(), { targetPosition: { x: 3, y: 150 } })
    await expect.poll(() => viewport().scrollTop).toBeGreaterThan(100)

    viewport().scrollTop = 0
    await mounted.settle()
    const height = scrollbar().getBoundingClientRect().height
    await userEvent.click(scrollbar(), { position: { x: 3, y: height - 4 } })
    const end = viewport().scrollHeight - viewport().clientHeight
    await expect.poll(() => viewport().scrollTop).toBeGreaterThan(end * 0.8)
  })

  it("scrolls with the keyboard once focused", async () => {
    mounted = await mount(Example)
    await userEvent.keyboard("{Tab}")
    expect(document.activeElement).toBe(viewport())
    await userEvent.keyboard("{End}")
    await expect.poll(() => viewport().scrollTop).toBeGreaterThan(100)
  })

  it("overflows both ways, each with a scrollbar, that leave the corner free", async () => {
    mounted = await mount(Example, { wide: true })
    const corner = document.querySelector("[data-slot=scroll-area-corner]")!.getBoundingClientRect()
    expect(corner.width).toBeGreaterThan(0)
    expect(scrollbar("horizontal").getBoundingClientRect().right).toBeLessThanOrEqual(corner.left)
    expect(scrollbar().getBoundingClientRect().bottom).toBeLessThanOrEqual(corner.top)
  })

  it("fades its scrollbar in and out", async () => {
    mounted = await mount(Example, {}, { motion: true })
    const ran: Array<string> = []
    scrollbar().addEventListener("transitionrun", (event) => ran.push(event.propertyName))
    await userEvent.hover(viewport())
    await expect.poll(() => ran).toEqual(["opacity"])
    await expect.poll(() => opacity(scrollbar())).toBe("1")
    await userEvent.unhover(viewport())
    await expect.poll(() => ran).toEqual(["opacity", "opacity"])
    await expect.poll(() => opacity(scrollbar())).toBe("0")
  })
})
