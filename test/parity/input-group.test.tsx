import { Badge as CossBadge } from "@coss/ui/components/badge"
import { Button as CossButton } from "@coss/ui/components/button"
import { Field as CossField, FieldError as CossFieldError, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import {
  InputGroup as CossInputGroup,
  InputGroupAddon as CossInputGroupAddon,
  InputGroupInput as CossInputGroupInput,
  InputGroupText as CossInputGroupText,
  InputGroupTextarea as CossInputGroupTextarea
} from "@coss/ui/components/input-group"
import { Kbd as CossKbd } from "@coss/ui/components/kbd"
import { Label as CossLabel } from "@coss/ui/components/label"
import { NumberField as CossNumberField, NumberFieldInput as CossNumberFieldInput } from "@coss/ui/components/number-field"
import { Spinner as CossSpinner } from "@coss/ui/components/spinner"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { Html } from "effect/ui/html"
import { Field, NumberField, Tooltip } from "effect/ui/kit"
import {
  ArrowRightIcon as LucideArrowRightIcon,
  InfoIcon as LucideInfoIcon,
  MailIcon as LucideMailIcon,
  PlusIcon as LucidePlusIcon,
  SearchIcon as LucideSearchIcon,
  XIcon as LucideXIcon
} from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Icon, InfoIcon, PlusIcon, SearchIcon, XIcon } from "#lib/icons"
import { Badge } from "#ui/badge"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea
} from "#ui/input-group"
import { Kbd } from "#ui/kbd"
import { Label } from "#ui/label"
import { NumberFieldInput, NumberFieldRoot } from "#ui/number-field"
import { Spinner } from "#ui/spinner"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { parity } from "../support/parity.tsx"

const ArrowRightIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "arrow-right", [["path", { d: "M5 12h14" }], ["path", { d: "m12 5 7 7-7 7" }]])
const MailIcon = <Msg,>(h: Html.H<Msg>) =>
  Icon(h, "mail", [
    ["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" }],
    ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }]
  ])

const focusControl = (body: HTMLElement) => body.querySelector<HTMLElement>("input, textarea")!.focus()

const looks = [
  { width: 480, theme: "light" },
  { width: 480, theme: "dark" },
  { width: 1280, theme: "dark" }
] as const

describe("input-group", () => {
  afterEach(() => page.viewport(1280, 800))

  it("search icon at the start", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Search" placeholder="Search" type="search" />
          <CossInputGroupAddon>
            <LucideSearchIcon aria-hidden="true" />
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
          InputGroupAddon(h).children(SearchIcon(h))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("addon before the input", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupAddon>
            <LucideSearchIcon aria-hidden="true" />
          </CossInputGroupAddon>
          <CossInputGroupInput aria-label="Search" placeholder="Search" type="search" />
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupAddon(h).children(SearchIcon(h)),
          InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("icon at the end", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Email" placeholder="Email" type="email" />
          <CossInputGroupAddon align="inline-end">
            <LucideMailIcon aria-hidden="true" />
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ "aria-label": "Email", placeholder: "Email", type: "email" }),
          InputGroupAddon(h, { align: "inline-end" }).children(MailIcon(h))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("text on both sides, with a class on the input", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput
            aria-label="Enter your domain"
            className="*:[input]:px-0!"
            placeholder="coss"
            type="text"
          />
          <CossInputGroupAddon>
            <CossInputGroupText>https://</CossInputGroupText>
          </CossInputGroupAddon>
          <CossInputGroupAddon align="inline-end">
            <CossInputGroupText>.com</CossInputGroupText>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { class: "*:[input]:px-0!" }).attrs({
            "aria-label": "Enter your domain",
            placeholder: "coss",
            type: "text"
          }),
          InputGroupAddon(h).children(InputGroupText(h).children("https://")),
          InputGroupAddon(h, { align: "inline-end" }).children(InputGroupText(h).children(".com"))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("small", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Search" placeholder="Search" size="sm" type="search" />
          <CossInputGroupAddon>
            <LucideSearchIcon aria-hidden="true" />
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { size: "sm" }).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
          InputGroupAddon(h).children(SearchIcon(h))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("small, addon at the end", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Search" placeholder="Search" size="sm" type="search" />
          <CossInputGroupAddon align="inline-end">
            <LucideSearchIcon aria-hidden="true" />
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { size: "sm" }).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
          InputGroupAddon(h, { align: "inline-end" }).children(SearchIcon(h))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("large", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Search" placeholder="Search" size="lg" type="search" />
          <CossInputGroupAddon>
            <LucideSearchIcon aria-hidden="true" />
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { size: "lg" }).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
          InputGroupAddon(h).children(SearchIcon(h))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a button at the end", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput placeholder="Type to search…" type="search" />
          <CossInputGroupAddon align="inline-end">
            <CossButton size="xs" variant="secondary">
              Search
            </CossButton>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ placeholder: "Type to search…", type: "search" }),
          InputGroupAddon(h, { align: "inline-end" }).children(
            Button(h, { size: "xs", variant: "secondary" }).children("Search")
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("an icon button at the start", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup className="[--radius-lg:9999px] [--radius:9999rem]">
          <CossInputGroupAddon>
            <CossButton aria-label="Connection information" size="icon-xs" variant="secondary">
              <LucideInfoIcon />
            </CossButton>
          </CossInputGroupAddon>
          <CossInputGroupAddon className="pl-1.5 text-muted-foreground">https://</CossInputGroupAddon>
          <CossInputGroupInput aria-label="Url" className="*:[input]:ps-1!" type="text" />
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h, { class: "[--radius-lg:9999px] [--radius:9999rem]" }).children(
          InputGroupAddon(h).children(
            Button(h, { size: "icon-xs", variant: "secondary" }).attr("aria-label", "Connection information").children(
              InfoIcon(h)
            )
          ),
          InputGroupAddon(h, { class: "pl-1.5 text-muted-foreground" }).children("https://"),
          InputGroupInput(h, { class: "*:[input]:ps-1!" }).attrs({ "aria-label": "Url", type: "text" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a badge at the end", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput placeholder="Type to search…" type="search" />
          <CossInputGroupAddon align="inline-end">
            <CossBadge variant="info">Badge</CossBadge>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ placeholder: "Type to search…", type: "search" }),
          InputGroupAddon(h, { align: "inline-end" }).children(Badge(h, { variant: "info" }).children("Badge"))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a key at the end", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Search" placeholder="Search…" type="search" />
          <CossInputGroupAddon align="inline-end">
            <CossKbd>⌘K</CossKbd>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Search…", type: "search" }),
          InputGroupAddon(h, { align: "inline-end" }).children(Kbd(h).children("⌘K"))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("disabled, with a spinner", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput disabled placeholder="Processing…" type="search" />
          <CossInputGroupAddon align="inline-end">
            <CossSpinner />
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { props: { disabled: true } }).attrs({ placeholder: "Processing…", type: "search" }),
          InputGroupAddon(h, { align: "inline-end" }).children(Spinner(h))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("disabled, with a disabled button", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Subscribe to our newsletter" disabled placeholder="Your best email" type="email" />
          <CossInputGroupAddon align="inline-end">
            <CossButton aria-label="Subscribe" disabled size="icon-xs" variant="ghost">
              <LucideArrowRightIcon aria-hidden="true" />
            </CossButton>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { props: { disabled: true } }).attrs({
            "aria-label": "Subscribe to our newsletter",
            placeholder: "Your best email",
            type: "email"
          }),
          InputGroupAddon(h, { align: "inline-end" }).children(
            Button(h, { disabled: true, size: "icon-xs", variant: "ghost" }).attr("aria-label", "Subscribe").children(
              ArrowRightIcon(h)
            )
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a clear button, with a value", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Text input with clear button" placeholder="Enter text" readOnly type="text" value="Clear me" />
          <CossInputGroupAddon align="inline-end">
            <CossButton aria-label="Clear input" size="icon-xs" variant="ghost">
              <LucideXIcon aria-hidden="true" />
            </CossButton>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { props: { value: "Clear me" } }).attrs({
            "aria-label": "Text input with clear button",
            placeholder: "Enter text",
            readonly: "",
            type: "text"
          }),
          InputGroupAddon(h, { align: "inline-end" }).children(
            Button(h, { size: "icon-xs", variant: "ghost" }).attr("aria-label", "Clear input").children(XIcon(h))
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a live counter", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Username" maxLength={14} placeholder="Enter username" type="text" />
          <CossInputGroupAddon align="inline-end">
            <CossInputGroupText aria-live="polite" className="text-xs tabular-nums" role="status">
              0/14
            </CossInputGroupText>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ "aria-label": "Username", maxlength: "14", placeholder: "Enter username", type: "text" }),
          InputGroupAddon(h, { align: "inline-end" }).children(
            InputGroupText(h, { class: "text-xs tabular-nums" })
              .attrs({ "aria-live": "polite", role: "status" })
              .children("0/14")
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a label above the input", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput id="email-1" placeholder="team@coss.com" type="email" />
          <CossInputGroupAddon align="block-start">
            <CossLabel className="text-foreground" htmlFor="email-1">
              Email
            </CossLabel>
            <CossButton aria-label="Email information" className="-m-1 ml-auto" size="icon-xs" variant="ghost">
              <LucideInfoIcon />
            </CossButton>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ id: "email-1", placeholder: "team@coss.com", type: "email" }),
          InputGroupAddon(h, { align: "block-start" }).children(
            Label(h, { class: "text-foreground" }).attr("for", "email-1").children("Email"),
            Button(h, { class: "-m-1 ml-auto", size: "icon-xs", variant: "ghost" })
              .attr("aria-label", "Email information")
              .children(InfoIcon(h))
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("small input under a block addon", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Note" size="sm" />
          <CossInputGroupAddon align="block-end">
            <CossInputGroupText>Markdown</CossInputGroupText>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h, { size: "sm" }).attr("aria-label", "Note"),
          InputGroupAddon(h, { align: "block-end" }).children(InputGroupText(h).children("Markdown"))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("textarea with a toolbar below", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupTextarea placeholder="Ask, Search or Chat…" />
          <CossInputGroupAddon align="block-end">
            <CossButton aria-label="Add files" className="rounded-full" size="icon-sm" variant="ghost">
              <LucidePlusIcon />
            </CossButton>
            <CossInputGroupText className="ml-auto">78% used</CossInputGroupText>
            <CossButton aria-label="Send" className="rounded-full" size="icon-sm" variant="default">
              <LucideArrowRightIcon />
            </CossButton>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupTextarea(h).attr("placeholder", "Ask, Search or Chat…"),
          InputGroupAddon(h, { align: "block-end" }).children(
            Button(h, { class: "rounded-full", size: "icon-sm", variant: "ghost" })
              .attr("aria-label", "Add files")
              .children(PlusIcon(h)),
            InputGroupText(h, { class: "ml-auto" }).children("78% used"),
            Button(h, { class: "rounded-full", size: "icon-sm", variant: "default" })
              .attr("aria-label", "Send")
              .children(ArrowRightIcon(h))
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("textarea with a toolbar above, with rows and a class", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupTextarea className="font-mono" placeholder="Paste your code here…" rows={6} />
          <CossInputGroupAddon align="block-start" className="justify-between rounded-t-lg border-b bg-muted/72 p-2!">
            <CossInputGroupText>JavaScript</CossInputGroupText>
            <CossButton aria-label="Copy code" disabled size="icon-sm" variant="ghost">
              <LucidePlusIcon />
            </CossButton>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupTextarea(h, { class: "font-mono" }).attrs({ placeholder: "Paste your code here…", rows: "6" }),
          InputGroupAddon(h, {
            align: "block-start",
            class: "justify-between rounded-t-lg border-b bg-muted/72 p-2!"
          }).children(
            InputGroupText(h).children("JavaScript"),
            Button(h, { disabled: true, size: "icon-sm", variant: "ghost" }).attr("aria-label", "Copy code").children(
              PlusIcon(h)
            )
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("focused", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupInput aria-label="Search" placeholder="Search" type="search" />
          <CossInputGroupAddon>
            <LucideSearchIcon aria-hidden="true" />
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupInput(h).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
          InputGroupAddon(h).children(SearchIcon(h))
        ),
      interact: focusControl
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > input-control > input: id "(generated)" is (absent)",
      ]
    `)
  })

  it("textarea focused and invalid", async () => {
    const result = await parity({
      reference: (
        <CossInputGroup>
          <CossInputGroupTextarea aria-invalid aria-label="Message" />
          <CossInputGroupAddon align="block-end">
            <CossInputGroupText>Required</CossInputGroupText>
          </CossInputGroupAddon>
        </CossInputGroup>
      ),
      effect: (h) =>
        InputGroup(h).children(
          InputGroupTextarea(h).attrs({ "aria-invalid": "true", "aria-label": "Message" }),
          InputGroupAddon(h, { align: "block-end" }).children(InputGroupText(h).children("Required"))
        ),
      interact: focusControl
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "input-group > textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  it("in an invalid field", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossFieldLabel>Subscribe</CossFieldLabel>
          <CossInputGroup>
            <CossInputGroupInput placeholder="Your best email" type="email" />
            <CossInputGroupAddon align="inline-end">
              <CossButton aria-label="Subscribe" size="icon-xs" variant="ghost">
                <LucideArrowRightIcon aria-hidden="true" />
              </CossButton>
            </CossInputGroupAddon>
          </CossInputGroup>
          <CossFieldError match>Please enter a valid email address.</CossFieldError>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              FieldLabel(h, field).children("Subscribe"),
              InputGroup(h).children(
                InputGroupInput(h, { element: field.control(h.input) }).attrs({
                  placeholder: "Your best email",
                  type: "email"
                }),
                InputGroupAddon(h, { align: "inline-end" }).children(
                  Button(h, { size: "icon-xs", variant: "ghost" }).attr("aria-label", "Subscribe").children(
                    ArrowRightIcon(h)
                  )
                )
              ),
              FieldError(h, field)?.children("Please enter a valid email address.")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > field-label: id "(generated)" is (absent)",
        "field > input-group > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  for (const { width, theme } of looks) {
    for (const size of ["sm", "default", "lg"] as const) {
      it(`every addon place, size ${size}, ${width}px wide, ${theme}`, async () => {
        await page.viewport(width, 1200)
        const result = await parity({
          reference: (
            <div className={theme}>
              <CossInputGroup>
                <CossInputGroupInput aria-label="Search" placeholder="Search" size={size} type="search" />
                <CossInputGroupAddon>
                  <LucideSearchIcon aria-hidden="true" />
                </CossInputGroupAddon>
                <CossInputGroupAddon align="inline-end">
                  <CossInputGroupText>
                    <LucideInfoIcon aria-hidden="true" /> 12 results
                  </CossInputGroupText>
                </CossInputGroupAddon>
              </CossInputGroup>
              <CossInputGroup>
                <CossInputGroupInput aria-invalid aria-label="Domain" size={size} />
                <CossInputGroupAddon align="block-start" className="border-b">
                  <CossInputGroupText>Domain</CossInputGroupText>
                </CossInputGroupAddon>
              </CossInputGroup>
              <CossInputGroup>
                <CossInputGroupInput aria-label="Note" disabled size={size} />
                <CossInputGroupAddon align="block-end">
                  <CossKbd>K</CossKbd>
                </CossInputGroupAddon>
              </CossInputGroup>
              <CossInputGroup>
                <CossInputGroupTextarea aria-label="Message" placeholder="Message" size={size} />
                <CossInputGroupAddon align="block-end" className="border-t">
                  <CossInputGroupText>0/280</CossInputGroupText>
                </CossInputGroupAddon>
              </CossInputGroup>
            </div>
          ),
          effect: (h) =>
            h.div.class(theme).children(
              InputGroup(h).children(
                InputGroupInput(h, { size }).attrs({ "aria-label": "Search", placeholder: "Search", type: "search" }),
                InputGroupAddon(h).children(SearchIcon(h)),
                InputGroupAddon(h, { align: "inline-end" }).children(
                  InputGroupText(h).children(InfoIcon(h), " 12 results")
                )
              ),
              InputGroup(h).children(
                InputGroupInput(h, { size }).attrs({ "aria-invalid": "true", "aria-label": "Domain" }),
                InputGroupAddon(h, { align: "block-start", class: "border-b" }).children(
                  InputGroupText(h).children("Domain")
                )
              ),
              InputGroup(h).children(
                InputGroupInput(h, { size, props: { disabled: true } }).attr("aria-label", "Note"),
                InputGroupAddon(h, { align: "block-end" }).children(Kbd(h).children("K"))
              ),
              InputGroup(h).children(
                InputGroupTextarea(h, { size }).attrs({ "aria-label": "Message", placeholder: "Message" }),
                InputGroupAddon(h, { align: "block-end", class: "border-t" }).children(
                  InputGroupText(h).children("0/280")
                )
              )
            )
        })
        expect(result.design).toEqual([])
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "div > input-group[1] > input-control > input: id "(generated)" is (absent)",
            "div > input-group[2] > input-control > input: id "(generated)" is (absent)",
            "div > input-group[3] > input-control > input: id "(generated)" is (absent)",
            "div > input-group[4] > textarea-control > textarea: id "(generated)" is (absent)",
          ]
        `)
      })
    }
  }

  it("a disabled attribute chained on the input and on the textarea", async () => {
    const result = await parity({
      reference: (
        <div>
          <CossInputGroup>
            <CossInputGroupInput aria-label="Note" disabled />
          </CossInputGroup>
          <CossInputGroup>
            <CossInputGroupTextarea aria-label="Message" disabled />
          </CossInputGroup>
        </div>
      ),
      effect: (h) =>
        h.div.children(
          InputGroup(h).children(InputGroupInput(h).attrs({ "aria-label": "Note", disabled: "" })),
          InputGroup(h).children(InputGroupTextarea(h).attrs({ "aria-label": "Message", disabled: "" }))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > input-group[1] > input-control > input: id "(generated)" is (absent)",
        "div > input-group[2] > textarea-control > textarea: id "(generated)" is (absent)",
      ]
    `)
  })

  const copyTooltip = (open: boolean) => ({
    reference: (
      <div className="flex h-96 w-80 items-center">
        <CossInputGroup>
          <CossInputGroupInput aria-label="Url" defaultValue="https://coss.com" type="text" />
          <CossInputGroupAddon align="inline-end">
            <CossTooltip open={open}>
              <CossTooltipTrigger render={<CossButton aria-label="Copy" size="icon-xs" variant="ghost" />}>
                <LucideInfoIcon />
              </CossTooltipTrigger>
              <CossTooltipPopup align="start">
                <p>Copy to clipboard</p>
              </CossTooltipPopup>
            </CossTooltip>
          </CossInputGroupAddon>
        </CossInputGroup>
      </div>
    ),
    effect: (h: Html.H<never>) =>
      h.div.class("flex h-96 w-80 items-center").children(
        InputGroup(h).children(
          InputGroupInput(h).attrs({ "aria-label": "Url", type: "text", value: "https://coss.com" }),
          Tooltip(h, {
            props: { ...tooltipDefaults, align: "start", open },
            onEmit: () => undefined,
            view: (tooltip) =>
              InputGroupAddon(h, { align: "inline-end" }).children(
                Button(h, { element: TooltipTrigger(h, tooltip), size: "icon-xs", variant: "ghost" })
                  .attr("aria-label", "Copy")
                  .children(InfoIcon(h)),
                TooltipPopup(h, tooltip).children(h.p.children("Copy to clipboard"))
              )
          })
        )
      )
  })

  it("a button with a tooltip in an addon", async () => {
    const result = await parity({ ...copyTooltip(false), scope: "[data-slot=input-group]" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > input-group > input-control > input: id "(generated)" is (absent)",
        "div > input-group > input-group-addon > tooltip-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("a button with a tooltip in an addon, open", async () => {
    const result = await parity({
      ...copyTooltip(true),
      scope: "[data-slot=input-group]",
      remove: { effect: ["[data-slot=tooltip-positioner]"] }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div data-slot="tooltip-positioner" data-open data-side="top" data-align="start" role="presentation" popover="manual"> (removed by "[data-slot=tooltip-positioner]")",
        "div > input-group > input-control > input: id "(generated)" is (absent)",
        "div > input-group > input-group-addon > tooltip-trigger: id "(generated)" is (absent)",
      ]
    `)
  })

  it("the tooltip of an addon's button, free of the addon's text styles", async () => {
    const result = await parity({ ...copyTooltip(true), scope: "[data-slot=tooltip-popup] p" })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const width of [1280, 480]) {
    it(`a number field between two texts, ${width}px wide`, async () => {
      await page.viewport(width, 800)
      const result = await parity({
        reference: (
          <CossInputGroup>
            <CossNumberField defaultValue={10}>
              <CossNumberFieldInput aria-label="Enter the amount" className="text-left" />
            </CossNumberField>
            <CossInputGroupAddon>
              <CossInputGroupText>€</CossInputGroupText>
            </CossInputGroupAddon>
            <CossInputGroupAddon align="inline-end">
              <CossInputGroupText>EUR</CossInputGroupText>
            </CossInputGroupAddon>
          </CossInputGroup>
        ),
        effect: (h) =>
          InputGroup(h).children(
            NumberField(h, {
              props: { value: 10 },
              onEmit: { Updated: () => undefined, Committed: () => undefined },
              view: (numberField) =>
                NumberFieldRoot(h, numberField).children(
                  NumberFieldInput(h, numberField, { class: "text-left" }).attr("aria-label", "Enter the amount")
                )
            }),
            InputGroupAddon(h).children(InputGroupText(h).children("€")),
            InputGroupAddon(h, { align: "inline-end" }).children(InputGroupText(h).children("EUR"))
          )
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })
  }
})
