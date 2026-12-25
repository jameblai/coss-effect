import { AnchoredToastProvider, ToastProvider } from "#ui/toast"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Particle as Event } from "../../docs/src/particles/p-toast-1.ts"
import { Particle as Deduplicated } from "../../docs/src/particles/p-toast-10.ts"
import { Particle as SaveButton } from "../../docs/src/particles/p-toast-12.ts"
import { Particle as Status } from "../../docs/src/particles/p-toast-2.ts"
import { Particle as Loading } from "../../docs/src/particles/p-toast-3.ts"
import { Particle as Undo } from "../../docs/src/particles/p-toast-4.ts"
import { Particle as Load } from "../../docs/src/particles/p-toast-5.ts"
import { Particle as Heights } from "../../docs/src/particles/p-toast-6.ts"
import { Particle as CopyButton } from "../../docs/src/particles/p-toast-7.ts"
import { Particle as Submit } from "../../docs/src/particles/p-toast-8.ts"
import { mount, type Mounted } from "../support/mount.ts"

type Particle = <Msg>(h: Html.H<Msg>, options: {}) => unknown

let mounted: Mounted | undefined
afterEach(async () => {
  vi.restoreAllMocks()
  await mounted?.unmount()
  mounted = undefined
})

/** Mounts a particle under the two providers, as the page says to draw them. */
const show = async (particle: unknown) => {
  const App = Html.component({
    name: "App",
    model: Schema.Null,
    message: Schema.Never
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      ToastProvider(h, {
        children: [
          AnchoredToastProvider(h, {
            children: [
              h.main.class("flex h-96 items-center justify-center").children((particle as Particle)(h, {}) as never)
            ]
          })
        ]
      })
  })
  // The leave of a toast waits for its animations, which are paused without motion.
  mounted = await mount(App, {}, { motion: true })
}

const button = (name: string) => page.getByRole("button", { name })
const toast = (name: string) => page.getByRole("dialog", { name })
const iconOf = (name: string) => toast(name).element().querySelector("svg")!.classList

/** Where an anchored toast stands: the pixels between it and the button under it, and between their middles. */
const placeOver = (name: string, trigger: string) => {
  const box = toast(name).element().getBoundingClientRect()
  const anchor = button(trigger).element().getBoundingClientRect()
  return {
    above: Math.round(anchor.top - box.bottom),
    aside: Math.abs(box.left + box.width / 2 - anchor.left - anchor.width / 2)
  }
}

describe("the examples of the toast page", () => {
  it("p-toast-1: each press stacks another toast", async () => {
    await show(Event)
    await button("Default Toast").click()
    await expect.element(toast("Event has been created")).toHaveTextContent(
      "Event has been createdMonday, January 3rd at 6:00pm"
    )
    await button("Default Toast").click()
    await expect.poll(() => toast("Event has been created").elements().length).toBe(2)
  })

  it("p-toast-2: each button shows a toast with the icon of its status", async () => {
    await show(Status)
    for (
      const [label, title, icon] of [
        ["Success Toast", "Success!", "circle-check"],
        ["Error Toast", "Uh oh! Something went wrong.", "circle-alert"],
        ["Info Toast", "Heads up!", "info"],
        ["Warning Toast", "Warning!", "triangle-alert"]
      ] as const
    ) {
      await button(label).click()
      await expect.element(toast(title)).toBeVisible()
      expect(iconOf(title)).toContain(`lucide-${icon}`)
    }
  })

  it("p-toast-3: shows a spinning icon", async () => {
    await show(Loading)
    await button("Loading Toast").click()
    await expect.element(toast("Loading…")).toBeVisible()
    expect(getComputedStyle(toast("Loading…").element().querySelector("svg")!).animationName).toBe("spin")
  })

  it("p-toast-4: Undo closes its own toast, and says that the action is undone", async () => {
    await show(Undo)
    const performed = () => toast("Action performed").elements().length
    const undone = () => toast("Action undone").elements().length
    await button("Perform Action").click()
    await button("Perform Action").click()
    await expect.poll(performed).toBe(2)
    await button("Undo").first().click()
    await expect.poll(performed).toBe(1)
    await expect.poll(undone).toBe(1)
    await button("Undo").click()
    await expect.poll(performed).toBe(0)
    await expect.poll(undone).toBe(2)
  })

  it.each([
    ["succeeds", 0.9, "This is a success toast!", "circle-check"],
    ["fails", 0.1, "Something went wrong", "circle-alert"]
  ])("p-toast-5: the loading toast turns into the answer when the command %s", async (_, random, title, icon) => {
    vi.spyOn(Math, "random").mockReturnValue(random)
    await show(Load)
    await button("Run Command").click()
    await expect.element(toast("Loading…")).toBeVisible()
    const loading = toast("Loading…").element()
    await expect.element(toast(title), { timeout: 8000 }).toBeVisible()
    expect(toast(title).element()).toBe(loading)
    expect(iconOf(title)).toContain(`lucide-${icon}`)
  })

  it("p-toast-6: toasts of several heights are one height in the stack, and their own under the pointer", async () => {
    await show(Heights)
    const heights = () =>
      page.getByRole("dialog").elements().map((element) => Math.round((element as HTMLElement).offsetHeight))
    for (let index = 1; index <= 3; index++) await button("With Varying Heights").click()
    await expect.poll(() => new Set(heights()).size === 1 && heights().length === 3).toBe(true)
    await toast("Toast 3 created").hover()
    await expect.poll(() => {
      const [third, second, first] = heights()
      return third! > second! && second! >= first!
    }).toBe(true)
  })

  it("p-toast-7: says over the button that it copied, and can copy again", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await show(CopyButton)
    await button("Copy link").hover()
    await expect.element(page.getByText("Copy to clipboard")).toBeVisible()
    await button("Copy link").click()
    await expect.element(toast("Copied!")).toBeVisible()
    expect(write).toHaveBeenCalledExactlyOnceWith("https://coss.com")
    await expect.element(button("Copy link")).toBeDisabled()
    await expect.element(page.getByText("Copy to clipboard")).not.toBeVisible()
    await expect.poll(() => placeOver("Copied!", "Copy link").above).toBe(4)
    expect(placeOver("Copied!", "Copy link").aside).toBeLessThanOrEqual(1)
    await userEvent.hover(document.querySelector("main")!, { position: { x: 5, y: 5 } })
    await expect.element(button("Copy link"), { timeout: 8000 }).toBeEnabled()
    await expect.element(toast("Copied!"), { timeout: 8000 }).not.toBeInTheDocument()
  })

  it("p-toast-8: loads, then shows the error over the button until the next submit", async () => {
    await show(Submit)
    await button("Submit").click()
    await expect.element(button("Loading Submitting…")).toBeDisabled()
    await expect.element(toast("Error submitting form"), { timeout: 8000 }).toBeVisible()
    await expect.poll(() => placeOver("Error submitting form", "Submit").above).toBe(4)
    await button("Submit").click()
    await expect.element(toast("Error submitting form")).not.toBeInTheDocument()
  })

  it("p-toast-10: another press updates the toast instead of stacking one", async () => {
    await show(Deduplicated)
    await button("One Success Toast").click()
    await expect.element(toast("Saved")).toBeVisible()
    const saved = toast("Saved").element()
    await button("One Success Toast").click()
    await expect.poll(() => saved.className).toContain("animate-toast-success")
    expect(toast("Saved").elements()).toEqual([saved])
  })

  it("p-toast-12: another press updates the toast over the button", async () => {
    await show(SaveButton)
    await button("Save").click()
    await expect.poll(() => placeOver("Draft saved", "Save").above).toBe(6)
    const saved = toast("Draft saved").element()
    await button("Save").click()
    await expect.poll(() => saved.className).toContain("animate-toast-success")
    expect(toast("Draft saved").elements()).toEqual([saved])
  })
})
