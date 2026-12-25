import { Slider, SliderValue } from "#ui/slider"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, userEvent } from "vitest/browser"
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

/** A slider in a form, each thumb's input with a form name of its own. */
const PriceForm = Html.component({
  name: "PriceForm",
  model: Schema.Struct({ price: Schema.Array(Schema.Number) }),
  message: Message
}).make({
  init: () => ({ price: [20, 80] }),
  update: {
    MovedPriceRange: ($, { value }) => $.evolve({ price: value }),
    MovedVolume: ($) => $.model,
    MovedLevel: ($) => $.model
  },
  view: (h, model) =>
    h.form.children(
      Slider(h, {
        props: { value: model.price },
        input: (index) =>
          h.input.attrs({ "aria-label": index === 0 ? "Minimum price" : "Maximum price", name: "price" }),
        onEmit: { Moved: ({ value }) => typeof value === "number" ? undefined : Message.MovedPriceRange({ value }) }
      })
    )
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
    const values = () =>
      Array.from(document.querySelectorAll<HTMLInputElement>("input[type=range]"), (node) => Number(node.value))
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

    // A held thumb is a fifth larger and kept inside the control, so near an end its centre is up to 1.6px further in.
    const underPointer = (index: number, point: { x: number; y: number }, axis: "x" | "y" = "x") =>
      expect(Math.abs(centreOf(index)[axis] - point[axis])).toBeLessThan(
        thumbOf(`Thumb ${index}`).hasAttribute("data-dragging") ? 2 : 1
      )

    // The scale runs between the thumb's two extremes: half a thumb at each end of the control is off it.
    it.each([[4, 0], [44, 23], [88, 50], [132, 78], [172, 100]])(
      "a press at %ipx sets %i, under the pointer",
      async (offset, value) => {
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
      }
    )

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
      expect(thumbOf("Thumb 0").getBoundingClientRect().right).toBeCloseTo(control().getBoundingClientRect().right, 1)
      await moveTo(at(8))
      expect(values()).toEqual([0])
      expect(thumbOf("Thumb 0").getBoundingClientRect().left).toBeCloseTo(control().getBoundingClientRect().left, 1)
      expect(committed()).toBe("")
      await moveTo(at(48))
      await release(at(48))
      expect(committed()).toBe("25")
      expect(thumbOf("Thumb 0").hasAttribute("data-dragging")).toBe(false)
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

    it("ignores the pointer while disabled", async () => {
      mounted = await mount(Draggable, { value: [25, 75], disabled: true })
      await press(at(100))
      await moveTo(at(160))
      await release(at(160))
      expect(values()).toEqual([25, 75])
      expect(committed()).toBe("")
      expect(document.querySelector("[data-dragging]")).toBeNull()
    })
  })

  it.each(["horizontal", "vertical"])("raises the focused thumb above the one it overlaps, %s", async (orientation) => {
    mounted = await mount(Draggable, { value: [50, 51], orientation })
    const onTop = () => {
      const [first, second] = [0, 1].map((index) => thumbOf(`Thumb ${index}`).getBoundingClientRect())
      const hit = document.elementFromPoint((second!.left + first!.right) / 2, (second!.top + first!.bottom) / 2)
      return hit?.closest<HTMLElement>("[data-slot=slider-thumb]")?.dataset["index"]
    }
    expect(onTop()).toBe("1")
    input("Thumb 0").focus()
    expect(onTop()).toBe("0")
    input("Thumb 1").focus()
    expect(onTop()).toBe("1")
  })

  it("submits each thumb's value under the name on its input, which keeps its own label", async () => {
    mounted = await mount(PriceForm)
    expect(new FormData(document.querySelector("form")!).getAll("price")).toEqual(["20", "80"])
    input("Maximum price").focus()
    await userEvent.keyboard("{ArrowLeft}")
    await mounted.settle()
    expect(new FormData(document.querySelector("form")!).getAll("price")).toEqual(["20", "79"])
  })

  // Sizes are read at rest, once the thumb has shrunk back.
  it.each([["start", 4], ["end", 172]] as const)(
    "a press near the %s rests the thumb on the control's edge",
    async (edge, offset) => {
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
    }
  )

  it("grows and shrinks a dragged thumb with a transition", async () => {
    mounted = await mount(Draggable, { value: [50] }, { motion: true })
    const thumb = thumbOf("Thumb 0")
    const ran: Array<string> = []
    thumb.addEventListener(
      "transitionend",
      (event) => ran.push(`${event.propertyName} ${getComputedStyle(thumb).scale}`)
    )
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
