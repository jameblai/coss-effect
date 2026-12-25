import { ScrollArea } from "#ui/scroll-area"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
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

  /** Mounts the example and waits until it has measured its overflow, which draws the scrollbar. */
  const mountMeasured = async (props: { readonly wide?: boolean } = {}, options?: { readonly motion: boolean }) => {
    const example = await mount(Example, props, options)
    mounted = example
    await expect.poll(() => document.querySelector("[data-slot=scroll-area-thumb]")?.clientHeight ?? 0).toBeGreaterThan(
      0
    )
    return example
  }

  it("shows its scrollbar while hovered, at the edge, with a thumb as long as what shows", async () => {
    await mountMeasured()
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
    await mountMeasured()
    const top = thumb().getBoundingClientRect().top
    // Written down as it happens: it is gone half a second after the last scroll.
    let shownForScroll: string | undefined
    const observer = new MutationObserver(() => {
      if (scrollbar().hasAttribute("data-scrolling")) shownForScroll ??= opacity(scrollbar())
    })
    observer.observe(scrollbar(), { attributes: true, attributeFilter: ["data-scrolling"] })
    await userEvent.wheel(viewport(), { delta: { y: 120 } })
    await expect.poll(() => shownForScroll).toBe("1")
    observer.disconnect()
    await expect.poll(() => viewport().scrollTop).toBe(120)
    await expect.poll(() => viewport().style.getPropertyValue("--scroll-area-overflow-y-start")).toBe("120px")
    await expect.poll(() => thumb().getBoundingClientRect().top).toBeGreaterThan(top)
    expect(getComputedStyle(viewport()).maskImage).toContain("linear-gradient")
    await expect.poll(() => scrollbar().hasAttribute("data-scrolling"), { timeout: 3000 }).toBe(false)
    await userEvent.unhover(viewport())
    await expect.poll(() => opacity(scrollbar())).toBe("0")
  })

  it("scrolls when its thumb is dragged and when its track is pressed", async () => {
    await mountMeasured()
    await userEvent.hover(viewport())
    await userEvent.dragAndDrop(thumb(), scrollbar(), { targetPosition: { x: 3, y: 150 } })
    await expect.poll(() => viewport().scrollTop).toBeGreaterThan(100)

    viewport().scrollTop = 0
    await expect.poll(() => thumb().getBoundingClientRect().top - scrollbar().getBoundingClientRect().top).toBeLessThan(
      1
    )
    const height = scrollbar().getBoundingClientRect().height
    await userEvent.click(scrollbar(), { position: { x: 3, y: height - 4 } })
    const end = viewport().scrollHeight - viewport().clientHeight
    await expect.poll(() => viewport().scrollTop).toBeGreaterThan(end * 0.8)
  })

  it("scrolls with the keyboard once focused", async () => {
    await mountMeasured()
    await userEvent.keyboard("{Tab}")
    await expect.poll(() => document.activeElement).toBe(viewport())
    await userEvent.keyboard("{End}")
    await expect.poll(() => viewport().scrollTop).toBeGreaterThan(100)
  })

  it("overflows both ways, each with a scrollbar, that leave the corner free", async () => {
    await mountMeasured({ wide: true })
    const cornerBox = () => document.querySelector("[data-slot=scroll-area-corner]")?.getBoundingClientRect()
    await expect.poll(() => cornerBox()?.width ?? 0).toBeGreaterThan(0)
    const corner = cornerBox()!
    expect(scrollbar("horizontal").getBoundingClientRect().right).toBeLessThanOrEqual(corner.left)
    expect(scrollbar().getBoundingClientRect().bottom).toBeLessThanOrEqual(corner.top)
  })

  it("fades its scrollbar in and out", async () => {
    await mountMeasured({}, { motion: true })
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
