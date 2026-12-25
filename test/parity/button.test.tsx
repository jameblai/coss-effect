import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "#lib/icons"
import { AvatarFallback, AvatarRoot } from "#ui/avatar"
import { Badge } from "#ui/badge"
import { Button, type ButtonSize, type ButtonVariant, buttonVariants } from "#ui/button"
import { Kbd, KbdGroup } from "#ui/kbd"
import { Spinner } from "#ui/spinner"
import { Avatar as CossAvatar, AvatarFallback as CossAvatarFallback } from "@coss/ui/components/avatar"
import { Badge as CossBadge } from "@coss/ui/components/badge"
import { Button as CossButton, buttonVariants as cossButtonVariants } from "@coss/ui/components/button"
import { Kbd as CossKbd, KbdGroup as CossKbdGroup } from "@coss/ui/components/kbd"
import { Spinner as CossSpinner } from "@coss/ui/components/spinner"
import { Avatar } from "effect/ui/kit"
import {
  ChevronDownIcon as LucideChevronDown,
  ChevronLeftIcon as LucideChevronLeft,
  ChevronRightIcon as LucideChevronRight,
  PlusIcon as LucidePlus
} from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { parity, type ParityResult } from "../support/parity.tsx"

const variants: ReadonlyArray<ButtonVariant> = [
  "default",
  "destructive",
  "destructive-outline",
  "ghost",
  "link",
  "outline",
  "secondary"
]
const textSizes: ReadonlyArray<ButtonSize> = ["xs", "sm", "default", "lg", "xl"]
const iconSizes: ReadonlyArray<ButtonSize> = ["icon-xs", "icon-sm", "icon", "icon-lg", "icon-xl"]

const expectSame = (result: ParityResult) => {
  expect(result.pixels).toEqual([])
  expect(result.rendered).toEqual([])
}

const focusWithTab = async (body: HTMLElement) => {
  await userEvent.keyboard("{Tab}")
  expect(document.activeElement).toBe(body.querySelector("[data-slot=button]"))
  expect(document.activeElement!.matches(":focus-visible")).toBe(true)
}

/** Holds the primary button down on the button. */
const press = async (body: HTMLElement) => {
  await cdp().send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 2, y: 700, button: "left", clickCount: 1 })
  const button = body.querySelector("[data-slot=button]")!
  const box = button.getBoundingClientRect()
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await cdp().send("Input.dispatchMouseEvent", { type: "mouseMoved", ...at, button: "none" })
  await cdp().send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...at,
    button: "left",
    buttons: 1,
    clickCount: 1
  })
  await expect.poll(() => button.matches(":active")).toBe(true)
}

const hover = async (body: HTMLElement) => {
  const button = body.querySelector("[data-slot=button]")!
  await userEvent.hover(button)
  await expect.poll(() => button.matches(":hover")).toBe(true)
}

/** Every size of a variant: with a label and an icon, and with an icon alone. */
const everySize = (variant: ButtonVariant) =>
  parity({
    reference: (
      <div className="flex flex-wrap items-start gap-2">
        {textSizes.map((size) => (
          <CossButton key={size} size={size} variant={variant}>
            <LucidePlus aria-hidden="true" />
            Add
          </CossButton>
        ))}
        {iconSizes.map((size) => (
          <CossButton aria-label="Add" key={size} size={size} variant={variant}>
            <LucidePlus aria-hidden="true" />
          </CossButton>
        ))}
      </div>
    ),
    effect: (h) =>
      h.div.class("flex flex-wrap items-start gap-2").children(
        textSizes.map((size) => Button(h, { size, variant }).children(PlusIcon(h), "Add")),
        iconSizes.map((size) => Button(h, { size, variant }).attr("aria-label", "Add").children(PlusIcon(h)))
      )
  })

describe("button", () => {
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("default", async () => {
    expectSame(
      await parity({
        reference: <CossButton>Save</CossButton>,
        effect: (h) => Button(h).children("Save")
      })
    )
  })

  for (const variant of variants) {
    it(`${variant}, every size`, async () => {
      expectSame(await everySize(variant))
    })

    it(`${variant}, every size on a small screen`, async () => {
      await page.viewport(400, 800)
      expectSame(await everySize(variant))
    })

    for (const theme of ["light", "dark"]) {
      it(`${variant}, disabled, loading and pressed, ${theme}`, async () => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        expectSame(
          await parity({
            reference: (
              <div className="flex gap-2">
                <CossButton variant={variant}>Save</CossButton>
                <CossButton data-pressed="" variant={variant}>Save</CossButton>
                <CossButton disabled variant={variant}>Save</CossButton>
                <CossButton loading variant={variant}>Save</CossButton>
                <CossButton aria-label="Add" disabled loading size="icon" variant={variant}>
                  <LucidePlus aria-hidden="true" />
                </CossButton>
              </div>
            ),
            effect: (h) =>
              h.div.class("flex gap-2").children(
                Button(h, { variant }).children("Save"),
                Button(h, { variant }).attr("data-pressed", "").children("Save"),
                Button(h, { props: { disabled: true }, variant }).children("Save"),
                Button(h, { loading: true, variant }).children("Save"),
                Button(h, { props: { disabled: true }, loading: true, size: "icon", variant })
                  .attr("aria-label", "Add")
                  .children(PlusIcon(h))
              )
          })
        )
      })
    }

    it(`${variant}, held down`, async () => {
      try {
        expectSame(
          await parity({
            reference: <CossButton variant={variant}>Save</CossButton>,
            effect: (h) => Button(h, { variant }).children("Save"),
            interact: press
          })
        )
      } finally {
        await cdp().send("Input.dispatchMouseEvent", {
          type: "mouseReleased",
          x: 2,
          y: 700,
          button: "left",
          clickCount: 1
        })
      }
    })

    it(`${variant}, hovered`, async () => {
      expectSame(
        await parity({
          reference: <CossButton variant={variant}>Save</CossButton>,
          effect: (h) => Button(h, { variant }).children("Save"),
          interact: hover
        })
      )
    })

    it(`${variant}, focused with the keyboard`, async () => {
      expectSame(
        await parity({
          reference: <CossButton variant={variant}>Save</CossButton>,
          effect: (h) => Button(h, { variant }).children("Save"),
          interact: focusWithTab
        })
      )
    })
  }

  it("loading outline sm with class", async () => {
    expectSame(
      await parity({
        reference: <CossButton className="w-full px-8" loading size="sm" variant="outline">Save</CossButton>,
        effect: (h) =>
          Button(h, { loading: true, variant: "outline", size: "sm", class: "w-full px-8" }).children("Save")
      })
    )
  })

  it("p-button-17: a link, plain, hovered with a class, and focused", async () => {
    const link = (interact?: (body: HTMLElement) => Promise<void>) =>
      parity({
        reference: <CossButton className="rounded-full" render={<a href="#home" />} variant="link">Link</CossButton>,
        effect: (h) =>
          Button(h, { class: "rounded-full", element: h.a.attr("href", "#home"), variant: "link" }).children("Link"),
        interact
      })
    expectSame(await link())
    expectSame(await link(hover))
    expectSame(await link(focusWithTab))
  })

  it("a link that is disabled, and one that is loading", async () => {
    expectSame(
      await parity({
        reference: (
          <div>
            <CossButton disabled render={<a href="#home" />}>Home</CossButton>
            <CossButton loading render={<a href="#home" />} variant="outline">Home</CossButton>
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Button(h, { props: { disabled: true }, element: h.a.attr("href", "#home") }).children("Home"),
            Button(h, { element: h.a.attr("href", "#home"), loading: true, variant: "outline" }).children("Home")
          )
      })
    )
  })

  it("a type from the option and the element, and other attributes chained", async () => {
    const result = await parity({
      reference: (
        <div>
          <CossButton type="submit">A</CossButton>
          <CossButton render={<button type="reset" />}>C</CossButton>
          <CossButton aria-label="Label" data-slot="other">D</CossButton>
          <CossButton disabled variant="outline">E</CossButton>
          <CossButton className="rounded-none px-8">F</CossButton>
          <CossButton data-slot="menu-trigger">G</CossButton>
        </div>
      ),
      effect: (h) =>
        h.div.children(
          Button(h, { props: { type: "submit" } }).children("A"),
          Button(h, { element: h.button.attr("type", "reset") }).children("C"),
          Button(h).attrs({ "aria-label": "Label", "data-slot": "other" }).children("D"),
          Button(h, { element: h.button.disabled(true), variant: "outline" }).children("E"),
          Button(h, { class: "rounded-full", element: h.button.class("rounded-none px-8") }).children("F"),
          Button(h, { element: h.button.attr("data-slot", "menu-trigger") }).children("G")
        )
    })
    expectSame(result)
    // The slots a part brings stay: the selectors of a group and of a popup's own trigger go by them.
    expect(result.effectHtml).toContain(`data-slot="menu-trigger"`)
  })

  it("p-button-18, 19, 20: a spinner, a trailing icon, a leading icon", async () => {
    expectSame(
      await parity({
        reference: (
          <div>
            <CossButton disabled>
              <CossSpinner />
              Loading...
            </CossButton>
            <CossButton className="gap-1" variant="ghost">
              Show more
              <LucideChevronDown aria-hidden="true" className="-me-1" />
            </CossButton>
            <CossButton variant="link">
              <LucideChevronLeft aria-hidden="true" />
              Go back
            </CossButton>
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Button(h, { props: { disabled: true } }).children(Spinner(h), "Loading..."),
            Button(h, { class: "gap-1", variant: "ghost" }).children(
              "Show more",
              ChevronDownIcon(h, { class: "-me-1" })
            ),
            Button(h, { variant: "link" }).children(ChevronLeftIcon(h), "Go back")
          )
      })
    )
  })

  it("p-button-21: two lines and an icon that moves while hovered", async () => {
    expectSame(
      await parity({
        reference: (
          <CossButton className="h-auto! gap-4 px-4 py-3 text-left" variant="outline">
            <div className="flex flex-col gap-0.5">
              <h3>Talent Agency</h3>
              <p className="whitespace-break-spaces font-normal text-muted-foreground">Matches for your roster</p>
            </div>
            <LucideChevronRight
              aria-hidden="true"
              className="in-[[data-slot=button]:hover]:translate-x-0.5 transition-transform"
            />
          </CossButton>
        ),
        effect: (h) =>
          Button(h, { class: "h-auto! gap-4 px-4 py-3 text-left", variant: "outline" }).children(
            h.div.class("flex flex-col gap-0.5").children(
              h.h3("Talent Agency"),
              h.p.class("whitespace-break-spaces font-normal text-muted-foreground").children("Matches for your roster")
            ),
            ChevronRightIcon(h, { class: "in-[[data-slot=button]:hover]:translate-x-0.5 transition-transform" })
          ),
        interact: hover
      })
    )
  })

  it("p-button-23, 31, 32: a count, a shortcut and a badge inside", async () => {
    const count =
      "relative ms-1 px-3 font-medium text-muted-foreground text-xs before:absolute before:inset-0 before:left-0 before:w-px before:bg-input"
    expectSame(
      await parity({
        reference: (
          <div>
            <CossButton className="pe-0" variant="outline">
              <LucidePlus aria-hidden="true" />
              Like
              <span className={count}>86</span>
            </CossButton>
            <CossButton variant="outline">
              Print
              <CossKbdGroup className="-me-1">
                <CossKbd>⌘</CossKbd>
                <CossKbd>P</CossKbd>
              </CossKbdGroup>
            </CossButton>
            <CossButton variant="outline">
              Messages
              <CossBadge className="-me-1" variant="outline">18</CossBadge>
            </CossButton>
          </div>
        ),
        effect: (h) =>
          h.div.children(
            Button(h, { class: "pe-0", variant: "outline" }).children(
              PlusIcon(h),
              "Like",
              h.span.class(count).children("86")
            ),
            Button(h, { variant: "outline" }).children(
              "Print",
              KbdGroup(h, { class: "-me-1" }).children(Kbd(h).children("⌘"), Kbd(h).children("P"))
            ),
            Button(h, { variant: "outline" }).children(
              "Messages",
              Badge(h, { class: "-me-1", variant: "outline" }).children("18")
            )
          )
      })
    )
  })

  it("p-button-28: a pill with an avatar", async () => {
    expectSame(
      await parity({
        reference: (
          <CossButton className="rounded-full ps-1">
            <CossAvatar className="[--avatar-size:--spacing(6)]">
              <CossAvatarFallback>LT</CossAvatarFallback>
            </CossAvatar>
            @georgelucas
          </CossButton>
        ),
        effect: (h) =>
          Button(h, { class: "rounded-full ps-1" }).children(
            Avatar(h, {
              props: {},
              view: (avatar) =>
                AvatarRoot(h, avatar, { class: "[--avatar-size:--spacing(6)]" }).children(
                  AvatarFallback(h, avatar)?.children("LT")
                )
            }),
            "@georgelucas"
          )
      })
    )
  })

  it("loading, the spinner over an avatar and a badge", async () => {
    expectSame(
      await parity({
        reference: (
          <div className="flex gap-2">
            <CossButton aria-label="Account" loading size="icon" variant="ghost">
              <CossAvatar className="[--avatar-size:--spacing(6)]">
                <CossAvatarFallback>LT</CossAvatarFallback>
              </CossAvatar>
            </CossButton>
            <CossButton loading variant="outline">
              <CossBadge>New</CossBadge>
            </CossButton>
          </div>
        ),
        effect: (h) =>
          h.div.class("flex gap-2").children(
            Button(h, { loading: true, size: "icon", variant: "ghost" }).attr("aria-label", "Account").children(
              Avatar(h, {
                props: {},
                view: (avatar) =>
                  AvatarRoot(h, avatar, { class: "[--avatar-size:--spacing(6)]" }).children(
                    AvatarFallback(h, avatar)?.children("LT")
                  )
              })
            ),
            Button(h, { loading: true, variant: "outline" }).children(Badge(h).children("New"))
          )
      })
    )
  })

  it("p-button-37: pressed, the icon turned", async () => {
    const icon =
      "in-[[aria-pressed=true]]:rotate-[135deg] transition-transform duration-500 ease-[cubic-bezier(0.68,-0.6,0.32,1.6)]"
    expectSame(
      await parity({
        reference: (
          <CossButton
            aria-label="Toggle"
            aria-pressed
            className="rounded-full before:rounded-full"
            data-pressed=""
            size="icon"
            variant="outline"
          >
            <LucidePlus aria-hidden="true" className={icon} />
          </CossButton>
        ),
        effect: (h) =>
          Button(h, { class: "rounded-full before:rounded-full", size: "icon", variant: "outline" })
            .attrs({ "aria-label": "Toggle", "aria-pressed": "true", "data-pressed": "" })
            .children(PlusIcon(h, { class: icon }))
      })
    )
  })

  it("buttonVariants gives the same string", () => {
    for (const variant of [undefined, ...variants]) {
      for (const size of [undefined, ...textSizes, ...iconSizes]) {
        for (const extra of [undefined, "h-20 rounded-full"]) {
          expect(buttonVariants({ class: extra, size, variant })).toBe(
            cossButtonVariants({ className: extra, size, variant })
          )
        }
      }
    }
  })
})
