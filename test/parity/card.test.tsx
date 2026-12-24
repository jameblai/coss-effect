import { Button as CossButton } from "@coss/ui/components/button"
import {
  Card as CossCard,
  CardAction as CossCardAction,
  CardContent as CossCardContent,
  CardDescription as CossCardDescription,
  CardFooter as CossCardFooter,
  CardFrame as CossCardFrame,
  CardFrameAction as CossCardFrameAction,
  CardFrameDescription as CossCardFrameDescription,
  CardFrameFooter as CossCardFrameFooter,
  CardFrameHeader as CossCardFrameHeader,
  CardFrameTitle as CossCardFrameTitle,
  CardHeader as CossCardHeader,
  CardPanel as CossCardPanel,
  CardTitle as CossCardTitle
} from "@coss/ui/components/card"
import {
  Empty as CossEmpty,
  EmptyDescription as CossEmptyDescription,
  EmptyHeader as CossEmptyHeader,
  EmptyMedia as CossEmptyMedia,
  EmptyTitle as CossEmptyTitle
} from "@coss/ui/components/empty"
import { Frame as CossFrame, FrameDescription as CossFrameDescription, FrameFooter as CossFrameFooter, FrameHeader as CossFrameHeader, FrameTitle as CossFrameTitle } from "@coss/ui/components/frame"
import type { Html } from "effect/ui/html"
import { CircleAlertIcon as LucideCircleAlertIcon, PlusIcon as LucidePlusIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { CircleAlertIcon, PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameFooter,
  CardFrameHeader,
  CardFrameTitle,
  CardHeader,
  CardPanel,
  CardTitle
} from "#ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import { Frame, FrameDescription, FrameFooter, FrameHeader, FrameTitle } from "#ui/frame"
import { parity } from "../support/parity.tsx"

const formClass = "flex w-full flex-col gap-4"
const inputClass = "h-9 w-full rounded-lg border px-3 text-sm"

const CossForm = (props: { button: string }) => (
  <form className={formClass}>
    <input className={inputClass} placeholder="Name of your project" type="text" />
    <CossButton className="w-full" type="submit">{props.button}</CossButton>
  </form>
)

const form = (h: Html.H<never>, button: string) =>
  h.form.class(formClass).children(
    h.input.attrs({ placeholder: "Name of your project", type: "text" }).class(inputClass),
    Button(h, { class: "w-full", type: "submit" }).children(button)
  )

const CossNote = () => (
  <div className="flex gap-1 text-muted-foreground text-xs">
    <LucideCircleAlertIcon className="size-3 h-lh shrink-0" />
    <p>This will take a few seconds to complete.</p>
  </div>
)

const note = (h: Html.H<never>) =>
  h.div.class("flex gap-1 text-muted-foreground text-xs").children(
    CircleAlertIcon(h, { class: "size-3 h-lh shrink-0" }),
    h.p.children("This will take a few seconds to complete.")
  )

describe("card", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it.each(["light", "dark"])("header, panel and footer, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const result = await parity({
      reference: (
        <CossCard className="w-full max-w-xs">
          <CossCardHeader>
            <CossCardTitle>Create project</CossCardTitle>
            <CossCardDescription>Deploy your new project in one-click.</CossCardDescription>
          </CossCardHeader>
          <CossCardPanel>
            <CossForm button="Deploy" />
          </CossCardPanel>
          <CossCardFooter>
            <CossNote />
          </CossCardFooter>
        </CossCard>
      ),
      effect: (h) =>
        Card(h, { class: "w-full max-w-xs" }).children(
          CardHeader(h).children(
            CardTitle(h).children("Create project"),
            CardDescription(h).children("Deploy your new project in one-click.")
          ),
          CardPanel(h).children(form(h, "Deploy")),
          CardFooter(h).children(note(h))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("header action as a link", async () => {
    const result = await parity({
      reference: (
        <CossCard className="w-full max-w-xs">
          <CossCardHeader>
            <CossCardTitle>Login to your account</CossCardTitle>
            <CossCardAction>
              <a className="text-muted-foreground text-sm leading-4.5 hover:underline" href="#signup">Sign up</a>
            </CossCardAction>
          </CossCardHeader>
          <CossCardPanel>
            <CossForm button="Login" />
          </CossCardPanel>
        </CossCard>
      ),
      effect: (h) =>
        Card(h, { class: "w-full max-w-xs" }).children(
          CardHeader(h).children(
            CardTitle(h).children("Login to your account"),
            CardAction(h).children(
              h.a.attr("href", "#signup").class("text-muted-foreground text-sm leading-4.5 hover:underline").children("Sign up")
            )
          ),
          CardPanel(h).children(form(h, "Login"))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("bordered header and footer", async () => {
    const result = await parity({
      reference: (
        <CossCard className="w-full max-w-xs">
          <CossCardHeader className="border-b">
            <CossCardTitle>Login to your account</CossCardTitle>
            <CossCardDescription>Enter email and password to login</CossCardDescription>
          </CossCardHeader>
          <CossCardPanel>
            <CossForm button="Login" />
          </CossCardPanel>
          <CossCardFooter className="border-t">
            <CossNote />
          </CossCardFooter>
        </CossCard>
      ),
      effect: (h) =>
        Card(h, { class: "w-full max-w-xs" }).children(
          CardHeader(h, { class: "border-b" }).children(
            CardTitle(h).children("Login to your account"),
            CardDescription(h).children("Enter email and password to login")
          ),
          CardPanel(h).children(form(h, "Login")),
          CardFooter(h, { class: "border-t" }).children(note(h))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("panel alone, as CardContent", async () => {
    const result = await parity({
      reference: (
        <CossCard>
          <CossCardContent>Only content</CossCardContent>
        </CossCard>
      ),
      effect: (h) => Card(h).children(CardContent(h).children("Only content"))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("header and footer without a panel", async () => {
    const result = await parity({
      reference: (
        <CossCard>
          <CossCardHeader>
            <CossCardTitle>Title</CossCardTitle>
          </CossCardHeader>
          <CossCardFooter>Footer</CossCardFooter>
        </CossCard>
      ),
      effect: (h) =>
        Card(h).children(CardHeader(h).children(CardTitle(h).children("Title")), CardFooter(h).children("Footer"))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("card frame with a card and a frame footer", async () => {
    const result = await parity({
      reference: (
        <CossCardFrame className="w-full max-w-xs">
          <CossCard>
            <CossCardHeader>
              <CossCardTitle>Create project</CossCardTitle>
              <CossCardDescription>Deploy your new project in one-click.</CossCardDescription>
            </CossCardHeader>
            <CossCardPanel>
              <CossForm button="Deploy" />
            </CossCardPanel>
          </CossCard>
          <CossCardFrameFooter>
            <CossNote />
          </CossCardFrameFooter>
        </CossCardFrame>
      ),
      effect: (h) =>
        CardFrame(h, { class: "w-full max-w-xs" }).children(
          Card(h).children(
            CardHeader(h).children(
              CardTitle(h).children("Create project"),
              CardDescription(h).children("Deploy your new project in one-click.")
            ),
            CardPanel(h).children(form(h, "Deploy"))
          ),
          CardFrameFooter(h).children(note(h))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it.each(["light", "dark"])("card frame with header, card and footer; the card overrides its radius, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const result = await parity({
      reference: (
        <CossCardFrame className="w-full max-w-xs">
          <CossCardFrameHeader>
            <CossCardFrameTitle>Create project</CossCardFrameTitle>
            <CossCardFrameDescription>Deploy your new project in one-click.</CossCardFrameDescription>
          </CossCardFrameHeader>
          <CossCard className="rounded-b-none!">
            <CossCardPanel>
              <CossForm button="Deploy" />
            </CossCardPanel>
          </CossCard>
          <CossCardFrameFooter>
            <CossNote />
          </CossCardFrameFooter>
        </CossCardFrame>
      ),
      effect: (h) =>
        CardFrame(h, { class: "w-full max-w-xs" }).children(
          CardFrameHeader(h).children(
            CardFrameTitle(h).children("Create project"),
            CardFrameDescription(h).children("Deploy your new project in one-click.")
          ),
          Card(h, { class: "rounded-b-none!" }).children(CardPanel(h).children(form(h, "Deploy"))),
          CardFrameFooter(h).children(note(h))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("card frame with header action and an empty state", async () => {
    const result = await parity({
      reference: (
        <CossCardFrame className="w-full">
          <CossCardFrameHeader>
            <CossCardFrameTitle>Project</CossCardFrameTitle>
            <CossCardFrameDescription>Manage your projects</CossCardFrameDescription>
            <CossCardFrameAction>
              <CossButton variant="outline">
                <LucidePlusIcon aria-hidden="true" />
                Add
              </CossButton>
            </CossCardFrameAction>
          </CossCardFrameHeader>
          <CossCard>
            <CossCardPanel>
              <CossEmpty>
                <CossEmptyHeader>
                  <CossEmptyMedia variant="icon">
                    <LucidePlusIcon aria-hidden="true" />
                  </CossEmptyMedia>
                  <CossEmptyTitle>No projects yet</CossEmptyTitle>
                  <CossEmptyDescription>Get started by adding your first project.</CossEmptyDescription>
                </CossEmptyHeader>
              </CossEmpty>
            </CossCardPanel>
          </CossCard>
        </CossCardFrame>
      ),
      effect: (h) =>
        CardFrame(h, { class: "w-full" }).children(
          CardFrameHeader(h).children(
            CardFrameTitle(h).children("Project"),
            CardFrameDescription(h).children("Manage your projects"),
            CardFrameAction(h).children(Button(h, { variant: "outline" }).children(PlusIcon(h), "Add"))
          ),
          Card(h).children(
            CardPanel(h).children(
              Empty(h).children(
                EmptyHeader(h).children(
                  EmptyMedia(h, { variant: "icon" }).children(PlusIcon(h)),
                  EmptyTitle(h).children("No projects yet"),
                  EmptyDescription(h).children("Get started by adding your first project.")
                )
              )
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("card frame with two cards", async () => {
    const result = await parity({
      reference: (
        <CossCardFrame className="w-full max-w-xs">
          <CossCard>
            <CossCardPanel>First</CossCardPanel>
          </CossCard>
          <CossCard>
            <CossCardPanel>Second</CossCardPanel>
          </CossCard>
        </CossCardFrame>
      ),
      effect: (h) =>
        CardFrame(h, { class: "w-full max-w-xs" }).children(
          Card(h).children(CardPanel(h).children("First")),
          Card(h).children(CardPanel(h).children("Second"))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("card inside a frame with header and footer", async () => {
    const result = await parity({
      reference: (
        <CossFrame className="w-full max-w-xs">
          <CossFrameHeader>
            <CossFrameTitle>Create project</CossFrameTitle>
            <CossFrameDescription>Deploy your new project in one-click.</CossFrameDescription>
          </CossFrameHeader>
          <CossCard>
            <CossCardPanel>
              <CossForm button="Deploy" />
            </CossCardPanel>
          </CossCard>
          <CossFrameFooter>
            <CossNote />
          </CossFrameFooter>
        </CossFrame>
      ),
      effect: (h) =>
        Frame(h, { class: "w-full max-w-xs" }).children(
          FrameHeader(h).children(
            FrameTitle(h).children("Create project"),
            FrameDescription(h).children("Deploy your new project in one-click.")
          ),
          Card(h).children(CardPanel(h).children(form(h, "Deploy"))),
          FrameFooter(h).children(note(h))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("every part drawn as another element, with classes on the element and the options", async () => {
    const result = await parity({
      reference: (
        <CossCardFrame className="max-w-sm" render={<section className="mx-2" />}>
          <CossCardFrameHeader render={<header />}>
            <CossCardFrameTitle render={<h2 />}>Frame</CossCardFrameTitle>
            <CossCardFrameDescription render={<p />}>Frame text</CossCardFrameDescription>
            <CossCardFrameAction render={<span />}>Action</CossCardFrameAction>
          </CossCardFrameHeader>
          <CossCard className="gap-1" render={<article className="px-1" />}>
            <CossCardHeader render={<header data-slot="custom-header" />}>
              <CossCardTitle className="text-base" render={<h3 />}>Card</CossCardTitle>
              <CossCardDescription render={<p />}>Card text</CossCardDescription>
              <CossCardAction render={<span />}>Act</CossCardAction>
            </CossCardHeader>
            <CossCardPanel render={<section />}>Panel</CossCardPanel>
            <CossCardFooter render={<footer />}>Footer</CossCardFooter>
          </CossCard>
          <CossCardFrameFooter render={<footer />}>Frame footer</CossCardFrameFooter>
        </CossCardFrame>
      ),
      effect: (h) =>
        CardFrame(h, { class: "max-w-sm", element: h.section.class("mx-2") }).children(
          CardFrameHeader(h, { element: h.header }).children(
            CardFrameTitle(h, { element: h.h2 }).children("Frame"),
            CardFrameDescription(h, { element: h.p }).children("Frame text"),
            CardFrameAction(h, { element: h.span }).children("Action")
          ),
          Card(h, { class: "gap-1", element: h.article.class("px-1") }).children(
            CardHeader(h, { element: h.header.attr("data-slot", "custom-header") }).children(
              CardTitle(h, { class: "text-base", element: h.h3 }).children("Card"),
              CardDescription(h, { element: h.p }).children("Card text"),
              CardAction(h, { element: h.span }).children("Act")
            ),
            CardPanel(h, { element: h.section }).children("Panel"),
            CardFooter(h, { element: h.footer }).children("Footer")
          ),
          CardFrameFooter(h, { element: h.footer }).children("Frame footer")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a card drawn as a link, focused", async () => {
    const result = await parity({
      reference: (
        <div className="p-4">
          <CossCard render={<a href="#project" />}>
            <CossCardPanel>Project</CossCardPanel>
          </CossCard>
        </div>
      ),
      effect: (h) =>
        h.div.class("p-4").children(
          Card(h, { element: h.a.attr("href", "#project") }).children(CardPanel(h).children("Project"))
        ),
      interact: async (body) => {
        await userEvent.tab()
        expect(body.querySelector("[data-slot=card]")!.matches(":focus-visible")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
