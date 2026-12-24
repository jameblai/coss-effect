import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { Slider, SliderValue } from "#ui/slider"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  MovedVolume: { value: Schema.Number },
  MovedPriceRange: { value: Schema.Array(Schema.Number) },
  MovedLevel: { value: Schema.Number }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    volume: Schema.Number,
    price: Schema.Array(Schema.Number),
    level: Schema.Number
  }),
  message: Message
}).make({
  init: () => ({ volume: 50, price: [20, 80], level: 30 }),
  update: {
    MovedVolume: ($, { value }) => $.evolve({ volume: value }),
    MovedPriceRange: ($, { value }) => $.evolve({ price: value }),
    MovedLevel: ($, { value }) => $.evolve({ level: value })
  },
  view: (h, model) =>
    h.div.class("flex w-96 flex-col gap-8 p-4").children(
      Slider(h, {
        key: "volume",
        props: { value: model.volume },
        getAriaLabel: () => "Volume",
        onEmit: { Moved: ({ value }) => typeof value === "number" ? Message.MovedVolume({ value }) : undefined },
        children: (slider) => [SliderValue(h, slider)]
      }),
      Slider(h, {
        key: "price",
        props: { value: model.price },
        getAriaLabel: (index) => (index === 0 ? "Minimum price" : "Maximum price"),
        onEmit: { Moved: ({ value }) => typeof value === "number" ? undefined : Message.MovedPriceRange({ value }) }
      }),
      h.div.class("h-48").children(
        Slider(h, {
          key: "level",
          props: { value: model.level, orientation: "vertical" },
          getAriaLabel: () => "Level",
          onEmit: { Moved: ({ value }) => typeof value === "number" ? Message.MovedLevel({ value }) : undefined }
        })
      )
    )
})

const DragMessage = UiSchema.TaggedEnum({
  MovedThumbs: { value: Schema.Array(Schema.Number) },
  CommittedThumbs: { value: Schema.Array(Schema.Number) }
})

/** One slider on a 176px control, its props from the test, with the values it moved to and committed as text. */
const Draggable = Html.component({
  name: "Draggable",
  props: Schema.Struct({
    value: Schema.Array(Schema.Number),
    dir: Schema.optional(Schema.Literals(["ltr", "rtl"])),
    orientation: Schema.optional(Schema.Literals(["horizontal", "vertical"])),
    thumbCollisionBehavior: Schema.optional(Schema.Literals(["push", "swap", "none"])),
    minStepsBetweenValues: Schema.optional(Schema.Number),
    disabled: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({ value: Schema.Array(Schema.Number), committed: Schema.Array(Schema.String) }),
  message: DragMessage
}).make({
  init: ({ props }) => ({ value: props.value, committed: [] }),
  update: {
    MovedThumbs: ($, { value }) => $.evolve({ value }),
    CommittedThumbs: ($, { value }) => $.evolve({ committed: (all) => [...all, value.join(",")] })
  },
  view: (h, model) => {
    const { dir, value: _initial, ...props } = h.props
    return h.div.class("w-fit p-8").attr("dir", dir).children(
      h.div.class("h-44 w-44").children(
        Slider(h, {
          props: { ...props, value: model.value },
          getAriaLabel: (index) => `Thumb ${index}`,
          onEmit: {
            Moved: ({ value }) => typeof value === "number" ? undefined : DragMessage.MovedThumbs({ value }),
            Committed: ({ value }) => typeof value === "number" ? undefined : DragMessage.CommittedThumbs({ value })
          }
        })
      ),
      h.p.attr("id", "committed").children(model.committed.join(" "))
    )
  }
})

let held = false
const mouse = (type: "mouseMoved" | "mousePressed" | "mouseReleased", x: number, y: number): Promise<unknown> => {
  if (type !== "mouseMoved") held = type === "mousePressed"
  return cdp().send("Input.dispatchMouseEvent", {
    type,
    x,
    y,
    button: held || type === "mouseReleased" ? "left" : "none",
    buttons: held ? 1 : 0,
    clickCount: type === "mouseMoved" ? 0 : 1
  })
}

describe("slider", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    if (held) await mouse("mouseReleased", 2, 700)
    await mounted?.unmount()
    mounted = undefined
  })

  const input = (label: string) => document.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!
  const thumbOf = (label: string) => input(label).closest<HTMLElement>("[data-slot=slider-thumb]")!
  const controlOf = (label: string) => input(label).closest<HTMLElement>("[data-slot=slider-control]")!

  /** Where the thumb's centre is expected, with the thumb kept inside the control's ends. */
  const expectedCentre = (label: string, share: number, vertical = false) => {
    const control = controlOf(label).getBoundingClientRect()
    const thumb = thumbOf(label).getBoundingClientRect()
    return vertical
      ? control.bottom - thumb.height / 2 - (control.height - thumb.height) * share
      : control.left + thumb.width / 2 + (control.width - thumb.width) * share
  }
  const centreX = (label: string) => {
    const rect = thumbOf(label).getBoundingClientRect()
    return rect.left + rect.width / 2
  }

  /** Waits until a released thumb has shrunk back. */
  const atRest = async (thumb: HTMLElement) => {
    await expect.poll(() => thumb.hasAttribute("data-dragging")).toBe(false)
    await expect.poll(() => thumb.getAnimations({ subtree: true })).toEqual([])
  }

  it("is laid out with the thumb inside the track's ends", async () => {
    mounted = await mount(Example)
    const control = controlOf("Volume").getBoundingClientRect()
    expect(control.width).toBeGreaterThan(300)
    expect(centreX("Volume")).toBeCloseTo(expectedCentre("Volume", 0.5), 0)
    const fill = document.querySelector("[data-slot=slider-indicator]")!.getBoundingClientRect()
    // The fill starts `ms-0.5` in from the track's start, so it ends 2px past the thumb's centre, as coss draws it.
    expect(fill.right - 2).toBeCloseTo(centreX("Volume"), 0)
    expect(document.querySelector("[data-slot=slider-value]")!.textContent).toBe("50")
  })

  it("moves with the arrow keys, Page keys, Home and End, and follows with its fill and value", async () => {
    mounted = await mount(Example)
    input("Volume").focus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await mounted.settle()
    expect(input("Volume").value).toBe("52")
    expect(document.querySelector("[data-slot=slider-value]")!.textContent).toBe("52")
    expect(centreX("Volume")).toBeCloseTo(expectedCentre("Volume", 0.52), 0)

    await userEvent.keyboard("{PageDown}")
    await mounted.settle()
    expect(input("Volume").value).toBe("42")

    await userEvent.keyboard("{End}")
    await mounted.settle()
    expect(input("Volume").value).toBe("100")
    const control = controlOf("Volume").getBoundingClientRect()
    expect(thumbOf("Volume").getBoundingClientRect().right).toBeCloseTo(control.right, 0)

    await userEvent.keyboard("{Home}")
    await mounted.settle()
    expect(input("Volume").value).toBe("0")
    expect(thumbOf("Volume").getBoundingClientRect().left).toBeCloseTo(control.left, 0)
  })

  it("moves each thumb of a range, and its fill spans them", async () => {
    mounted = await mount(Example)
    input("Minimum price").focus()
    await userEvent.keyboard("{ArrowRight}")
    await mounted.settle()
    input("Maximum price").focus()
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}")
    await mounted.settle()
    expect(input("Minimum price").value).toBe("21")
    expect(input("Maximum price").value).toBe("78")
    const fill = document.querySelectorAll("[data-slot=slider-indicator]")[1]!.getBoundingClientRect()
    expect(fill.left - 2).toBeCloseTo(centreX("Minimum price"), 0)
    expect(fill.right - 2).toBeCloseTo(centreX("Maximum price"), 0)
  })

  it("runs bottom to top when vertical", async () => {
    mounted = await mount(Example)
    const control = controlOf("Level").getBoundingClientRect()
    expect(control.height).toBeGreaterThan(150)
    input("Level").focus()
    await userEvent.keyboard("{ArrowUp}")
    await mounted.settle()
    expect(input("Level").value).toBe("31")
    const thumb = thumbOf("Level").getBoundingClientRect()
    expect(thumb.top + thumb.height / 2).toBeCloseTo(expectedCentre("Level", 0.31, true), 0)
  })

  describe("with the pointer", () => {
    const control = () => document.querySelector<HTMLElement>("[data-slot=slider-control]")!
    const values = () => Array.from(document.querySelectorAll<HTMLInputElement>("input[type=range]"), (node) => Number(node.value))
    const committed = () => document.querySelector("#committed")!.textContent
    const centreOf = (index: number) => {
      const rect = thumbOf(`Thumb ${index}`).getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    /** Moves the pointer to a point along the control, from its left end, or from its bottom when vertical. */
    const at = (offset: number, vertical = false) => {
      const rect = control().getBoundingClientRect()
      return vertical
        ? { x: rect.left + rect.width / 2, y: rect.bottom - offset }
        : { x: rect.left + offset, y: rect.top + rect.height / 2 }
    }
    const press = async ({ x, y }: { x: number; y: number }) => {
      await mouse("mouseMoved", x, y)
      await mouse("mousePressed", x, y)
      await mounted!.settle()
    }
    const moveTo = async ({ x, y }: { x: number; y: number }) => {
      await mouse("mouseMoved", x, y)
      await mounted!.settle()
    }
    const release = async ({ x, y }: { x: number; y: number }) => {
      await mouse("mouseReleased", x, y)
      await mounted!.settle()
    }

    // A thumb is placed while it is drawn 1.2 times as large, as in the reference: up to 1.6px off, at the ends.
    const underPointer = (index: number, point: { x: number; y: number }, axis: "x" | "y" = "x") =>
      expect(Math.abs(centreOf(index)[axis] - point[axis])).toBeLessThan(2)

    // The values the reference design gives for the same presses: the thumb's half inset at each end is off the scale.
    it.each([[4, 0], [44, 23], [88, 50], [132, 78], [172, 100]])("a press at %ipx sets %i, under the pointer", async (offset, value) => {
      mounted = await mount(Draggable, { value: [40] })
      expect(control().getBoundingClientRect().width).toBe(176)
      const point = at(offset)
      await press(point)
      expect(values()).toEqual([value])
      await release(point)
      expect(values()).toEqual([value])
      expect(committed()).toBe(String(value))
      const reachable = Math.min(Math.max(offset, 8), 168)
      underPointer(0, at(reachable))
    })

    it("a dragged thumb stays under the pointer, to both ends, and lets go on release", async () => {
      mounted = await mount(Draggable, { value: [25] })
      const track = document.querySelector<HTMLElement>("[data-slot=slider-track]")!
      const boxes = () => JSON.stringify([control(), track].map((node) => node.getBoundingClientRect()))
      const before = boxes()
      await press(centreOf(0))
      // A press on the thumb moves nothing.
      expect(values()).toEqual([25])
      expect(thumbOf("Thumb 0").hasAttribute("data-dragging")).toBe(true)
      expect(getComputedStyle(thumbOf("Thumb 0")).scale).toBe("1.2")
      expect(document.activeElement).toBe(input("Thumb 0"))
      expect(boxes()).toBe(before)
      for (const offset of [48, 60, 90, 132, 160]) {
        await moveTo(at(offset))
        underPointer(0, at(offset))
      }
      await moveTo(at(168))
      expect(values()).toEqual([100])
      await moveTo(at(400))
      expect(values()).toEqual([100])
      await moveTo(at(8))
      expect(values()).toEqual([0])
      expect(committed()).toBe("")
      await moveTo(at(48))
      await release(at(48))
      expect(committed()).toBe("25")
      expect(thumbOf("Thumb 0").hasAttribute("data-dragging")).toBe(false)
      // Nothing of the drag is left on the elements.
      expect(control().style.paddingInline).toBe("")
      expect(track.style.marginInline).toBe("")
      expect(boxes()).toBe(before)
      await moveTo(at(120))
      expect(values()).toEqual([25])
    })

    it("follows the pointer up and down when vertical", async () => {
      mounted = await mount(Draggable, { value: [50], orientation: "vertical" })
      expect(control().getBoundingClientRect().height).toBe(176)
      await press(at(44, true))
      expect(values()).toEqual([23])
      await moveTo(at(132, true))
      expect(values()).toEqual([78])
      underPointer(0, at(132, true), "y")
      await moveTo(at(169, true))
      expect(values()).toEqual([100])
      await release(at(169, true))
    })

    it("runs from the right in a right-to-left layout, the thumb under the pointer", async () => {
      mounted = await mount(Draggable, { value: [50], dir: "rtl" })
      await press(at(44))
      expect(values()).toEqual([78])
      underPointer(0, at(44))
      await moveTo(at(168))
      expect(values()).toEqual([0])
      await release(at(168))
      underPointer(0, at(168))
    })

    it("turns its thumbs around when the page's direction changes", async () => {
      mounted = await mount(Draggable, { value: [0] })
      document.documentElement.dir = "rtl"
      try {
        await expect.poll(() =>
          Math.abs(thumbOf("Thumb 0").getBoundingClientRect().right - control().getBoundingClientRect().right)
        ).toBeLessThan(1)
      } finally {
        document.documentElement.removeAttribute("dir")
      }
    })

    it.each([
      ["push", [100, 100]],
      ["none", [75, 75]],
      ["swap", [75, 100]]
    ])("a thumb dragged past the other one: %s", async (thumbCollisionBehavior, after) => {
      mounted = await mount(Draggable, { value: [25, 75], thumbCollisionBehavior })
      await press(centreOf(0))
      await moveTo(at(100))
      expect(values()[1]).toBe(75)
      await moveTo(at(168))
      expect(values()).toEqual(after)
      await release(at(168))
      expect(committed()).toBe(after.join(","))
    })

    it("keeps the steps between two thumbs that `minStepsBetweenValues` asks for", async () => {
      mounted = await mount(Draggable, { value: [25, 75], minStepsBetweenValues: 10, thumbCollisionBehavior: "none" })
      await press(centreOf(0))
      await moveTo(at(168))
      expect(values()).toEqual([65, 75])
      await release(at(168))
    })

    it("ignores the pointer and the keys while disabled", async () => {
      mounted = await mount(Draggable, { value: [25, 75], disabled: true })
      await press(at(100))
      await moveTo(at(160))
      await release(at(160))
      input("Thumb 0").focus()
      await userEvent.keyboard("{ArrowRight}")
      await mounted.settle()
      expect(values()).toEqual([25, 75])
      expect(committed()).toBe("")
      expect(document.querySelector("[data-dragging]")).toBeNull()
    })
  })

  it("moves by the large step with Shift, and commits each key", async () => {
    mounted = await mount(Draggable, { value: [25] })
    input("Thumb 0").focus()
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
    await mounted.settle()
    await userEvent.keyboard("{ArrowLeft}")
    await mounted.settle()
    expect(input("Thumb 0").value).toBe("34")
    expect(document.querySelector("#committed")!.textContent).toBe("35 34")
  })

  it("keeps the thumb used last above the other one", async () => {
    mounted = await mount(Draggable, { value: [50, 50] })
    const order = () => [0, 1].map((index) => getComputedStyle(thumbOf(`Thumb ${index}`)).zIndex)
    expect(order()).toEqual(["auto", "auto"])
    input("Thumb 1").focus()
    expect(order()).toEqual(["auto", "2"])
    input("Thumb 0").focus()
    expect(order()).toEqual(["2", "auto"])
    input("Thumb 0").blur()
    await mounted.settle()
    expect(order()).toEqual(["1", "auto"])
  })

  // Sizes are read at rest: the placing itself happens while the thumb grows and shrinks.
  it.each([["start", 4], ["end", 172]] as const)("a press near the %s rests the thumb on the control's edge", async (edge, offset) => {
    mounted = await mount(Draggable, { value: [40] }, { motion: true })
    const thumb = thumbOf("Thumb 0")
    const box = controlOf("Thumb 0").getBoundingClientRect()
    const point = [box.left + offset, box.top + box.height / 2] as const
    const gap = () => {
      const rect = thumb.getBoundingClientRect()
      return Math.abs(edge === "start" ? rect.left - box.left : rect.right - box.right)
    }
    // Released while the thumb still grows, and once it has grown.
    for (const scale of ["none", "1.2"]) {
      await mouse("mouseMoved", ...point)
      await mouse("mousePressed", ...point)
      await expect.poll(() => thumb.hasAttribute("data-dragging")).toBe(true)
      if (scale !== "none") await expect.poll(() => getComputedStyle(thumb).scale).toBe(scale)
      await mouse("mouseReleased", ...point)
      await atRest(thumb)
      expect(getComputedStyle(thumb).scale).toBe("none")
      expect(gap()).toBeLessThan(0.1)
    }
  })

  it("a press on a thumb at rest leaves it where a drag left it", async () => {
    mounted = await mount(Draggable, { value: [40] }, { motion: true })
    const thumb = thumbOf("Thumb 0")
    const box = controlOf("Thumb 0").getBoundingClientRect()
    const y = box.top + box.height / 2
    const position = () => thumb.style.getPropertyValue("--position")
    const grown = () => expect.poll(() => getComputedStyle(thumb).scale).toBe("1.2")
    const start = centreX("Thumb 0")
    await mouse("mouseMoved", start, y)
    await mouse("mousePressed", start, y)
    await grown()
    await mouse("mouseMoved", box.right, y)
    await mounted.settle()
    await mouse("mouseReleased", box.right, y)
    await atRest(thumb)
    const rest = position()
    const centre = centreX("Thumb 0")
    await mouse("mousePressed", centre, y)
    await grown()
    await mounted.settle()
    expect(position()).toBe(rest)
    await mouse("mouseReleased", centre, y)
    await atRest(thumb)
    expect(position()).toBe(rest)
  })

  it("grows and shrinks a dragged thumb with a transition", async () => {
    mounted = await mount(Draggable, { value: [50] }, { motion: true })
    const thumb = thumbOf("Thumb 0")
    const ran: Array<string> = []
    thumb.addEventListener("transitionend", (event) => ran.push(`${event.propertyName} ${getComputedStyle(thumb).scale}`))
    const rect = thumb.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    await mouse("mouseMoved", x, y)
    await mouse("mousePressed", x, y)
    await expect.poll(() => ran).toContain("scale 1.2")
    await mouse("mouseReleased", x, y)
    await expect.poll(() => ran).toContain("scale none")
  })
})
