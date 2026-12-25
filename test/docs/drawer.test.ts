import { afterEach, describe, expect, it } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { Particle as Notifications } from "../../docs/src/particles/p-drawer-1.ts"
import { Particle as MobileMenu } from "../../docs/src/particles/p-drawer-11.ts"
import { Particle as ResponsiveDialog } from "../../docs/src/particles/p-drawer-12.ts"
import { Particle as ResponsiveMenu } from "../../docs/src/particles/p-drawer-13.ts"
import { Particle as Chat } from "../../docs/src/particles/p-drawer-15.ts"
import { Particle as Inset } from "../../docs/src/particles/p-drawer-4.ts"
import { Particle as Straight } from "../../docs/src/particles/p-drawer-5.ts"
import { Particle as Scrollable } from "../../docs/src/particles/p-drawer-6.ts"
import { Particle as Nested } from "../../docs/src/particles/p-drawer-7.ts"
import { Particle as SnapPoints } from "../../docs/src/particles/p-drawer-9.ts"
import { mount, type Mounted } from "../support/mount.ts"

let mounted: Mounted | undefined
const { innerHeight, innerWidth } = window
afterEach(async () => {
  await mounted?.unmount()
  mounted = undefined
  await page.viewport(innerWidth, innerHeight)
})

const button = (name: string) => page.getByRole("button", { name })
const drawer = (name: string) => page.getByRole("dialog", { name })
const field = (name: string) => page.getByRole("textbox", { name })
const box = (name: string) => drawer(name).element().getBoundingClientRect()

/** Drags the drawer by its bar, `by` pixels down, slowly enough that only the distance counts. */
const dragBar = async (by: number) => {
  const bar = document.querySelector("[data-slot=drawer-bar]")!.getBoundingClientRect()
  const frame = window.frameElement!.getBoundingClientRect()
  const scale = frame.width / window.innerWidth
  const send = (type: "mouseMoved" | "mousePressed" | "mouseReleased", moved: number) =>
    cdp().send("Input.dispatchMouseEvent", {
      type,
      x: frame.x + (bar.x + bar.width / 2) * scale,
      y: frame.y + (bar.y + bar.height / 2 + moved) * scale,
      button: "left",
      buttons: type === "mouseReleased" ? 0 : 1,
      clickCount: 1
    })
  await send("mousePressed", 0)
  for (let step = 1; step <= 20; step++) {
    await send("mouseMoved", by * step / 20)
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
  await send("mouseReleased", by)
}

describe("the examples of the drawer page", () => {
  it("p-drawer-1: opens at the bottom, and closes on its button", async () => {
    mounted = await mount(Notifications)
    await button("Open drawer").click()
    await expect.element(drawer("Notifications")).toBeVisible()
    await expect.poll(() => box("Notifications").bottom).toBe(window.innerHeight)
    await button("Close").click()
    await expect.element(drawer("Notifications")).not.toBeInTheDocument()
  })

  it.each([["p-drawer-4", Inset, 16], ["p-drawer-5", Straight, 0]])(
    "%s: each button opens the drawer of its edge",
    async (_name, Particle, gap) => {
      mounted = await mount(Particle)
      for (const edge of ["Right", "Left", "Top", "Bottom"] as const) {
        await button(edge).click()
        await expect.element(page.getByText(`Content from the ${edge.toLowerCase()}.`)).toBeVisible()
        await expect
          .poll(() => {
            const { bottom, left, right, top } = box(edge)
            return { Bottom: window.innerHeight - bottom, Left: left, Right: window.innerWidth - right, Top: top }[edge]
          })
          .toBe(gap)
        await userEvent.keyboard("{Escape}")
        await expect.element(drawer(edge)).not.toBeInTheDocument()
      }
    }
  )

  it("p-drawer-6: scrolls between its title and its button", async () => {
    mounted = await mount(Scrollable)
    await button("Scrollable content").click()
    const boxes = drawer("Scrollable content").element().querySelectorAll<HTMLElement>(
      "[data-slot=drawer-panel] .bg-muted"
    )
    expect(boxes).toHaveLength(48)
    await expect.element(boxes[47]!).not.toBeInViewport()
    await userEvent.keyboard("{End}")
    await expect.element(boxes[47]!).toBeInViewport()
    await expect.element(page.getByRole("heading", { name: "Scrollable content" })).toBeInViewport()
    await expect.element(button("Close")).toBeInViewport()
  })

  it("p-drawer-7: goes on to the third step, and back one at a time", async () => {
    mounted = await mount(Nested)
    await button("Nested drawers").click()
    await drawer("First step").getByRole("button", { name: "Continue" }).click()
    await drawer("Second step").getByRole("button", { name: "Continue" }).click()
    await expect.element(drawer("Third step")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect.element(drawer("Third step")).not.toBeInTheDocument()
    await button("Back").click()
    await expect.element(drawer("Second step")).not.toBeInTheDocument()
    await expect.element(drawer("First step")).toBeVisible()
    await button("Cancel").click()
    await expect.element(drawer("First step")).not.toBeInTheDocument()
  })

  it("p-drawer-9: is dragged from a peek to its full height, and peeks again the next time", async () => {
    mounted = await mount(SnapPoints)
    const top = () => box("Snap Points").top
    await button("With snap points").click()
    await expect.poll(top).toBe(window.innerHeight - 300)
    await dragBar(-(window.innerHeight - 340))
    await expect.poll(top).toBeLessThan(20)
    await userEvent.keyboard("{Escape}")
    await expect.element(drawer("Snap Points")).not.toBeInTheDocument()
    await button("With snap points").click()
    await expect.poll(top).toBe(window.innerHeight - 300)
  })

  it("p-drawer-11: a link closes the menu", async () => {
    mounted = await mount(MobileMenu)
    await button("Open menu").click()
    await page.getByRole("link", { name: "Settings" }).click()
    await expect.element(drawer("Menu")).not.toBeInTheDocument()
  })

  it.each([["a dialog on a wide screen", 1280, "dialog-popup"], ["a drawer on a small one", 390, "drawer-popup"]])(
    "p-drawer-12: is %s, and saves what is typed",
    async (_name, width, slot) => {
      await page.viewport(width, 800)
      mounted = await mount(ResponsiveDialog)
      await button("Open").click()
      await expect.element(drawer("Edit profile")).toHaveAttribute("data-slot", slot)
      await userEvent.fill(field("Name"), "Maggie Welsh")
      await button("Save").click()
      await expect.element(drawer("Edit profile")).not.toBeInTheDocument()
      await button("Open").click()
      await expect.element(field("Name")).toHaveValue("Maggie Welsh")
      await button("Cancel").click()
      await expect.element(drawer("Edit profile")).not.toBeInTheDocument()
    }
  )

  it("p-drawer-13: a menu on a wide screen, whose choices are in the drawer of a small one", async () => {
    await page.viewport(1280, 900)
    mounted = await mount(ResponsiveMenu)
    await button("Open menu").click()
    await page.getByRole("menuitemcheckbox", { name: "Repeat" }).click()
    await expect.element(page.getByRole("menuitemcheckbox", { name: "Repeat" })).toBeChecked()
    await page.getByRole("menuitemradio", { name: "Album" }).click()
    await expect.element(page.getByRole("menuitemradio", { name: "Album" })).toBeChecked()
    await expect.element(page.getByRole("menuitemradio", { name: "Artist" })).not.toBeChecked()

    await page.getByRole("menuitem", { name: "Add to Playlist" }).click()
    await page.getByRole("menuitem", { name: "Rock", exact: true }).click()
    await page.getByRole("menuitem", { name: "Grunge" }).click()
    await expect.element(page.getByRole("menuitem")).not.toBeInTheDocument()

    await page.viewport(390, 800)
    await expect.element(button("Open menu")).toHaveAttribute("data-slot", "drawer-trigger")
    await button("Open menu").click()
    const actions = drawer("Actions")
    await expect.element(actions.getByRole("checkbox", { name: "Repeat" })).toBeChecked()
    await expect.element(actions.getByRole("radio", { name: "Album" })).toBeChecked()
    await actions.getByRole("checkbox", { name: "Auto save" }).click()
    await expect.element(actions.getByRole("checkbox", { name: "Auto save" })).toBeChecked()
    await actions.getByRole("radio", { name: "Title" }).click()
    await expect.element(actions.getByRole("radio", { name: "Title" })).toBeChecked()

    await button("Add to Playlist").click()
    await drawer("Add to Playlist").getByRole("button", { name: "Rock" }).click()
    await drawer("Rock").getByRole("button", { name: "Grunge" }).click()
    await expect.element(drawer("Rock")).not.toBeInTheDocument()
    await button("Jazz").click()
    await expect.element(drawer("Add to Playlist")).not.toBeInTheDocument()
    await button("Delete").click()
    await expect.element(actions).not.toBeInTheDocument()
  })

  it("p-drawer-15: sends a message with a mention, and stays open", async () => {
    mounted = await mount(Chat)
    await button("Open chat drawer").click()
    await expect.element(button("Send message")).toBeDisabled()
    await field("Message").click()
    await userEvent.keyboard("Hi @al")
    await expect.element(page.getByRole("option", { name: "Alex Morgan" })).toBeVisible()
    await userEvent.keyboard("{Enter}")
    await expect.poll(() => field("Message").element().textContent).toContain("@Alex Morgan")
    await button("Send message").click()
    await expect.element(field("Message")).toHaveTextContent("")
    await expect.element(drawer("Chat")).toBeVisible()
  })
})
