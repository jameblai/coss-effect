import { ChevronDownIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { CollapsibleContent, CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Collapsible as CossCollapsible,
  CollapsibleContent as CossCollapsibleContent,
  CollapsiblePanel as CossCollapsiblePanel,
  CollapsibleTrigger as CossCollapsibleTrigger
} from "@coss/ui/components/collapsible"
import type { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"
import { ChevronDownIcon as CossChevronDownIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const ignore = { Toggled: () => undefined, Settled: () => undefined }

const keys = ["4829-1735-6621", "9182-6407-5532", "3051-7924-9018"]

const triggerClass = "inline-flex items-center gap-2 font-medium text-sm data-panel-open:[&_svg]:rotate-180"
const listClass = "flex flex-col gap-1 py-2 text-muted-foreground text-sm"
const keyClass = "rounded-sm bg-muted px-2 py-1 font-mono"

const CossRecoveryKeys = (
  props: { open?: boolean; disabled?: boolean; keepMounted?: boolean; hiddenUntilFound?: boolean }
) => (
  <CossCollapsible
    {...(props.open === undefined ? {} : { defaultOpen: props.open })}
    {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
  >
    <CossCollapsibleTrigger className={triggerClass}>
      Show recovery keys
      <CossChevronDownIcon className="size-4" />
    </CossCollapsibleTrigger>
    <CossCollapsiblePanel
      {...(props.keepMounted === undefined ? {} : { keepMounted: props.keepMounted })}
      {...(props.hiddenUntilFound === undefined ? {} : { hiddenUntilFound: props.hiddenUntilFound })}
    >
      <ul className={listClass}>
        {keys.map((key) => <li className={keyClass} key={key}>{key}</li>)}
      </ul>
    </CossCollapsiblePanel>
  </CossCollapsible>
)

const recoveryKeys = (
  h: Html.H<never>,
  props: { open: boolean; disabled?: boolean; keepMounted?: boolean; hiddenUntilFound?: boolean }
) =>
  Collapsible(h, {
    props,
    onEmit: ignore,
    view: (collapsible) =>
      CollapsibleRoot(h, collapsible).children(
        CollapsibleTrigger(h, collapsible, { class: triggerClass }).children(
          "Show recovery keys",
          ChevronDownIcon(h, { class: "size-4" })
        ),
        CollapsiblePanel(h, collapsible)?.children(
          h.ul.class(listClass).children(keys.map((key) => h.li.class(keyClass).children(key)))
        )
      )
  })

/** Draws a case in the dark theme. */
const inTheDark = () => document.documentElement.classList.add("dark")
afterEach(() => document.documentElement.classList.remove("dark"))

describe("collapsible", () => {
  it("closed", async () => {
    const result = await parity({
      reference: <CossRecoveryKeys />,
      effect: (h) => recoveryKeys(h, { open: false })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open", async () => {
    const result = await parity({
      reference: <CossRecoveryKeys open />,
      effect: (h) => recoveryKeys(h, { open: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("disabled", async () => {
    const result = await parity({
      reference: <CossRecoveryKeys disabled />,
      effect: (h) => recoveryKeys(h, { open: false, disabled: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("closed panel kept mounted", async () => {
    const result = await parity({
      reference: <CossRecoveryKeys keepMounted />,
      effect: (h) => recoveryKeys(h, { open: false, keepMounted: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("closed panel hidden until found", async () => {
    const result = await parity({
      reference: <CossRecoveryKeys hiddenUntilFound />,
      effect: (h) => recoveryKeys(h, { open: false, hiddenUntilFound: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("trigger drawn as a button, CollapsibleContent with a class", async () => {
    const result = await parity({
      reference: (
        <CossCollapsible className="w-full max-w-sm" defaultOpen>
          <CossCollapsibleTrigger render={<CossButton variant="outline" />}>Details</CossCollapsibleTrigger>
          <CossCollapsibleContent className="duration-300">
            <p className="py-2 text-sm">Standard shipping takes 3 to 5 days.</p>
          </CossCollapsibleContent>
        </CossCollapsible>
      ),
      effect: (h) =>
        Collapsible(h, {
          props: { open: true },
          onEmit: ignore,
          view: (collapsible) =>
            CollapsibleRoot(h, collapsible, { class: "w-full max-w-sm" }).children(
              Button(h, { element: CollapsibleTrigger(h, collapsible), variant: "outline" }).children("Details"),
              CollapsibleContent(h, collapsible, { class: "duration-300" })?.children(
                h.p.class("py-2 text-sm").children("Standard shipping takes 3 to 5 days.")
              )
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("open, in the dark theme", async () => {
    inTheDark()
    const result = await parity({
      reference: <CossRecoveryKeys open />,
      effect: (h) => recoveryKeys(h, { open: true })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("trigger focused from the keyboard", async () => {
    const result = await parity({
      reference: <CossRecoveryKeys />,
      effect: (h) => recoveryKeys(h, { open: false }),
      interact: () => userEvent.keyboard("{Tab}")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
