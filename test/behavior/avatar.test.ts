import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const photo =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP4z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg=="
const broken = "data:image/png;base64,AAAA"

const Message = UiSchema.TaggedEnum({ OpenedProfile: {} })

const Example = Html.component({
  name: "Example",
  props: Schema.Struct({ src: Schema.String, fallbackDelay: Schema.optional(Schema.Number) }),
  model: Schema.Struct({ opened: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ opened: false }),
  update: { OpenedProfile: ($) => $.evolve({ opened: true }) },
  view: (h, model) =>
    h.div.children(
      Avatar(h, {
        props: h.props,
        view: (avatar) =>
          AvatarRoot(h, avatar, {
            element: h.button.attrs({ "aria-label": "Open profile", type: "button" }).on(
              "click",
              Message.OpenedProfile()
            )
          }).children(
            AvatarImage(h, avatar, { alt: "Ada" }),
            AvatarFallback(h, avatar)?.children("AL")
          )
      }),
      model.opened && h.output.children("opened")
    )
})

describe("avatar", () => {
  let mounted: Mounted | undefined
  /** The pictures being loaded. Each one starts, and settles, when the test calls it. */
  let started: Array<() => Promise<void>> = []
  beforeEach(() => {
    started = []
    const createElement = document.createElement.bind(document)
    vi.spyOn(document, "createElement").mockImplementation((tag: string, options?: ElementCreationOptions) => {
      const element = createElement(tag, options)
      if (element instanceof HTMLImageElement) {
        Object.defineProperty(element, "complete", { value: false })
        Object.defineProperty(element, "src", {
          configurable: true,
          set: (value: string) => {
            started.push(() =>
              new Promise((resolve) => {
                element.addEventListener("load", () => resolve())
                element.addEventListener("error", () => resolve())
                element.setAttribute("src", value)
              })
            )
          }
        })
      }
      return element
    })
  })
  afterEach(async () => {
    vi.restoreAllMocks()
    await mounted?.unmount()
    mounted = undefined
  })

  const image = () => document.querySelector<HTMLImageElement>("[data-slot=avatar-image]")
  const fallback = () => document.querySelector("[data-slot=avatar-fallback]")

  it("shows the fallback until the picture has loaded, then the picture over the whole frame", async () => {
    mounted = await mount(Example, { src: photo })
    await expect.poll(() => started.length).toBe(1)
    expect(fallback()?.textContent).toBe("AL")
    expect(image()).toBeNull()

    await started[0]!()
    await expect.poll(image).not.toBeNull()
    expect(fallback()).toBeNull()
    const frame = document.querySelector("[data-slot=avatar]")!.getBoundingClientRect()
    expect(frame.width).toBe(32)
    expect(image()!.getBoundingClientRect()).toEqual(frame)
    expect(image()!.alt).toBe("Ada")
  })

  it("keeps the fallback when the picture fails", async () => {
    mounted = await mount(Example, { src: broken })
    await expect.poll(() => started.length).toBe(1)
    await started[0]!()
    await mounted.settle()
    expect(image()).toBeNull()
    expect(fallback()?.textContent).toBe("AL")
  })

  it("holds the fallback back for its delay", async () => {
    const before = performance.now()
    mounted = await mount(Example, { src: photo, fallbackDelay: 400 })
    const early = fallback()
    if (performance.now() - before < 400) expect(early).toBeNull()
    expect(image()).toBeNull()
    await expect.poll(fallback).not.toBeNull()
    expect(performance.now() - before).toBeGreaterThanOrEqual(400)
  })

  it("drawn as a button, takes a press", async () => {
    mounted = await mount(Example, { src: photo })
    const button = document.querySelector<HTMLElement>("button[data-slot=avatar]")!
    await userEvent.click(button)
    await expect.poll(() => document.querySelector("output")?.textContent).toBe("opened")
  })
})
