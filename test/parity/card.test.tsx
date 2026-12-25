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
import { DialogPopup, DialogTrigger } from "#ui/dialog"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import { Frame, FrameDescription, FrameFooter, FrameHeader, FrameTitle } from "#ui/frame"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Table, TableBody, TableCell, TableRow } from "#ui/table"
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
  Dialog as CossDialog,
  DialogPopup as CossDialogPopup,
  DialogTrigger as CossDialogTrigger
} from "@coss/ui/components/dialog"
import {
  Empty as CossEmpty,
  EmptyDescription as CossEmptyDescription,
  EmptyHeader as CossEmptyHeader,
  EmptyMedia as CossEmptyMedia,
  EmptyTitle as CossEmptyTitle
} from "@coss/ui/components/empty"
import {
  Frame as CossFrame,
  FrameDescription as CossFrameDescription,
  FrameFooter as CossFrameFooter,
  FrameHeader as CossFrameHeader,
  FrameTitle as CossFrameTitle
} from "@coss/ui/components/frame"
import {
  Select as CossSelect,
  SelectItem as CossSelectItem,
  SelectPopup as CossSelectPopup,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import {
  Table as CossTable,
  TableBody as CossTableBody,
  TableCell as CossTableCell,
  TableRow as CossTableRow
} from "@coss/ui/components/table"
import type { Html } from "effect/ui/html"
import { Dialog, Select } from "effect/ui/kit"
import { CircleAlertIcon as LucideCircleAlertIcon, PlusIcon as LucidePlusIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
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
    Button(h, { class: "w-full", props: { type: "submit" } }).children(button)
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
              h.a.attr("href", "#signup").class("text-muted-foreground text-sm leading-4.5 hover:underline").children(
                "Sign up"
              )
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

  it.each(["light", "dark"])(
    "card frame with header, card and footer; the card overrides its radius, %s",
    async (theme) => {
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
    }
  )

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

  const ignore = { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined }

  // A dialog opened from a card is drawn inside it: neither card is spaced by the parts of the other.
  for (const border of ["", "border-b"]) {
    it(`a dialog holding a card with ${border === "" ? "a plain" : "a bordered"} header, opened from another card's footer`, async () => {
      const result = await parity({
        scope: ["#outer", "#inner"],
        reference: (
          <div id="outer">
            <CossCard>
              <CossCardHeader>
                <CossCardTitle>Project</CossCardTitle>
                <CossCardDescription>One header without an action</CossCardDescription>
              </CossCardHeader>
              <CossCardPanel>Panel</CossCardPanel>
              <CossCardFooter>
                <CossDialog open>
                  <CossDialogTrigger render={<CossButton variant="outline" />}>Open</CossDialogTrigger>
                  <CossDialogPopup className="p-12">
                    <div id="inner">
                      <CossCard>
                        <CossCardHeader className={border}>
                          <CossCardTitle>Member</CossCardTitle>
                          <CossCardAction>
                            <CossButton size="xs">Edit</CossButton>
                          </CossCardAction>
                        </CossCardHeader>
                        <CossCardPanel>No footer under it</CossCardPanel>
                      </CossCard>
                      <CossCard>
                        <CossCardHeader>Header</CossCardHeader>
                        <CossCardFooter>No panel over it</CossCardFooter>
                      </CossCard>
                    </div>
                  </CossDialogPopup>
                </CossDialog>
              </CossCardFooter>
            </CossCard>
          </div>
        ),
        effect: (h) =>
          h.div.id("outer").children(
            Card(h).children(
              CardHeader(h).children(
                CardTitle(h).children("Project"),
                CardDescription(h).children("One header without an action")
              ),
              CardPanel(h).children("Panel"),
              Dialog(h, {
                props: { open: true },
                onEmit: ignore,
                view: (dialog) =>
                  CardFooter(h).children(
                    Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open"),
                    DialogPopup(h, dialog, { class: "p-12" })?.children(
                      h.div.id("inner").children(
                        Card(h).children(
                          CardHeader(h, { class: border }).children(
                            CardTitle(h).children("Member"),
                            CardAction(h).children(Button(h, { size: "xs" }).children("Edit"))
                          ),
                          CardPanel(h).children("No footer under it")
                        ),
                        Card(h).children(
                          CardHeader(h).children("Header"),
                          CardFooter(h).children("No panel over it")
                        )
                      )
                    )
                  )
              })
            )
          )
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("dialogs opened from headers, holding headers with an action, and from a frame, holding a table", async () => {
    const result = await parity({
      scope: ["#outer", "#inner"],
      reference: (
        <div id="outer">
          <CossCardFrame>
            <CossCardFrameHeader>
              <CossCardFrameTitle>Frame</CossCardFrameTitle>
              <CossCardFrameDescription>No action</CossCardFrameDescription>
            </CossCardFrameHeader>
            <CossCard>
              <CossCardHeader>
                <CossCardTitle>Card</CossCardTitle>
                <CossCardDescription>
                  <CossDialog open>
                    <CossDialogTrigger>Open</CossDialogTrigger>
                    <CossDialogPopup className="p-12">
                      <div id="inner">
                        <CossCardFrame>
                          <CossCardFrameHeader>
                            <CossCardFrameTitle>Inner frame</CossCardFrameTitle>
                            <CossCardFrameAction>Act</CossCardFrameAction>
                          </CossCardFrameHeader>
                          <CossCard>
                            <CossCardHeader>
                              <CossCardTitle>Inner</CossCardTitle>
                              <CossCardAction>Act</CossCardAction>
                            </CossCardHeader>
                          </CossCard>
                          <CossTable variant="card">
                            <CossTableBody>
                              <CossTableRow>
                                <CossTableCell>One</CossTableCell>
                              </CossTableRow>
                            </CossTableBody>
                          </CossTable>
                        </CossCardFrame>
                      </div>
                    </CossDialogPopup>
                  </CossDialog>
                </CossCardDescription>
              </CossCardHeader>
            </CossCard>
          </CossCardFrame>
        </div>
      ),
      effect: (h) =>
        h.div.id("outer").children(
          CardFrame(h).children(
            CardFrameHeader(h).children(
              CardFrameTitle(h).children("Frame"),
              CardFrameDescription(h).children("No action")
            ),
            Card(h).children(
              CardHeader(h).children(
                CardTitle(h).children("Card"),
                Dialog(h, {
                  props: { open: true },
                  onEmit: ignore,
                  view: (dialog) =>
                    CardDescription(h).children(
                      DialogTrigger(h, dialog).children("Open"),
                      DialogPopup(h, dialog, { class: "p-12" })?.children(
                        h.div.id("inner").children(
                          CardFrame(h).children(
                            CardFrameHeader(h).children(
                              CardFrameTitle(h).children("Inner frame"),
                              CardFrameAction(h).children("Act")
                            ),
                            Card(h).children(
                              CardHeader(h).children(CardTitle(h).children("Inner"), CardAction(h).children("Act"))
                            ),
                            Table(h, { variant: "card" }).children(
                              TableBody(h).children(TableRow(h).children(TableCell(h).children("One")))
                            )
                          )
                        )
                      )
                    )
                })
              )
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const theme of ["light", "dark"] as const) {
    it(`a select in a card's footer, open, ${theme}`, async () => {
      document.documentElement.classList.toggle("dark", theme === "dark")
      const items = [{ label: "Next.js", value: "next" }, { label: "Vite", value: "vite" }]
      const result = await parity({
        // The popup's own boxes and styles are the select's test.
        scope: "#outer",
        reference: (
          <div className="h-120 pt-40" id="outer">
            <CossCard className="font-mono uppercase">
              <CossCardPanel>Panel</CossCardPanel>
              <CossCardFooter>
                <CossSelect items={items} open value="next">
                  <CossSelectTrigger aria-label="Framework">
                    <CossSelectValue />
                  </CossSelectTrigger>
                  <CossSelectPopup>
                    {items.map(({ label, value }) => (
                      <CossSelectItem key={value} value={value}>{label}</CossSelectItem>
                    ))}
                  </CossSelectPopup>
                </CossSelect>
              </CossCardFooter>
            </CossCard>
          </div>
        ),
        effect: (h) =>
          h.div.id("outer").class("h-120 pt-40").children(
            Card(h, { class: "font-mono uppercase" }).children(
              CardPanel(h).children("Panel"),
              Select(h, {
                props: { ...selectDefaults, items, open: true, value: "next" },
                onEmit: () => undefined,
                view: (select) =>
                  CardFooter(h).children(
                    SelectTrigger(h, select).attr("aria-label", "Framework").children(SelectValue(h, select)),
                    SelectPopup(h, select).children(
                      items.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                    )
                  )
              })
            )
          ),
        interact: async (body) => {
          const item = body.querySelector("[data-slot=select-item]")!
          await userEvent.hover(item)
          await expect.poll(() => item.matches(":hover")).toBe(true)
        }
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("a frame around a table, with a dialog that holds another table open from a cell", async () => {
    const result = await parity({
      scope: "#outer",
      reference: (
        <div id="outer">
          <CossCardFrame>
            <CossTable variant="card">
              <CossTableBody>
                <CossTableRow>
                  <CossTableCell>
                    <CossDialog open>
                      <CossDialogTrigger>Open</CossDialogTrigger>
                      <CossDialogPopup className="p-12">
                        <CossTable>
                          <CossTableBody>
                            <CossTableRow>
                              <CossTableCell>One</CossTableCell>
                            </CossTableRow>
                          </CossTableBody>
                        </CossTable>
                      </CossDialogPopup>
                    </CossDialog>
                  </CossTableCell>
                </CossTableRow>
              </CossTableBody>
            </CossTable>
          </CossCardFrame>
        </div>
      ),
      effect: (h) =>
        h.div.id("outer").children(
          CardFrame(h).children(
            Table(h, { variant: "card" }).children(
              TableBody(h).children(
                TableRow(h).children(
                  Dialog(h, {
                    props: { open: true },
                    onEmit: ignore,
                    view: (dialog) =>
                      TableCell(h).children(
                        DialogTrigger(h, dialog).children("Open"),
                        DialogPopup(h, dialog, { class: "p-12" })?.children(
                          Table(h).children(TableBody(h).children(TableRow(h).children(TableCell(h).children("One"))))
                        )
                      )
                  })
                )
              )
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
