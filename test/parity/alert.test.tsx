import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "#lib/icons"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "#ui/alert"
import { Button } from "#ui/button"
import { DialogPopup, DialogTrigger } from "#ui/dialog"
import {
  Alert as CossAlert,
  AlertAction as CossAlertAction,
  AlertDescription as CossAlertDescription,
  AlertTitle as CossAlertTitle
} from "@coss/ui/components/alert"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Dialog as CossDialog,
  DialogPopup as CossDialogPopup,
  DialogTrigger as CossDialogTrigger
} from "@coss/ui/components/dialog"
import { Dialog } from "effect/ui/kit"
import {
  CircleAlertIcon as LucideCircleAlertIcon,
  CircleCheckIcon as LucideCircleCheckIcon,
  InfoIcon as LucideInfoIcon,
  TriangleAlertIcon as LucideTriangleAlertIcon
} from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { parity } from "../support/parity.tsx"

describe("alert", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("title and description", async () => {
    const result = await parity({
      reference: (
        <CossAlert>
          <CossAlertTitle>Heads up!</CossAlertTitle>
          <CossAlertDescription>
            <p>Describe what can be done about it here.</p>
          </CossAlertDescription>
        </CossAlert>
      ),
      effect: (h) =>
        Alert(h).children(
          AlertTitle(h).children("Heads up!"),
          AlertDescription(h).children(h.p.children("Describe what can be done about it here."))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with icon", async () => {
    const result = await parity({
      reference: (
        <CossAlert>
          <LucideInfoIcon />
          <CossAlertTitle>Heads up!</CossAlertTitle>
          <CossAlertDescription>Describe what can be done about it here.</CossAlertDescription>
        </CossAlert>
      ),
      effect: (h) =>
        Alert(h).children(
          InfoIcon(h),
          AlertTitle(h).children("Heads up!"),
          AlertDescription(h).children("Describe what can be done about it here.")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const withAction = async () =>
    parity({
      reference: (
        <CossAlert>
          <LucideInfoIcon />
          <CossAlertTitle>Heads up!</CossAlertTitle>
          <CossAlertDescription>Describe what can be done about it here.</CossAlertDescription>
          <CossAlertAction>
            <CossButton size="xs" variant="ghost">Dismiss</CossButton>
            <CossButton size="xs">Ok</CossButton>
          </CossAlertAction>
        </CossAlert>
      ),
      effect: (h) =>
        Alert(h).children(
          InfoIcon(h),
          AlertTitle(h).children("Heads up!"),
          AlertDescription(h).children("Describe what can be done about it here."),
          AlertAction(h).children(
            Button(h, { size: "xs", variant: "ghost" }).children("Dismiss"),
            Button(h, { size: "xs" }).children("Ok")
          )
        )
    })

  describe("with icon and action", () => {
    afterEach(async () => {
      await page.viewport(1280, 800)
    })
    it("wide screen", async () => {
      await page.viewport(1024, 768)
      const result = await withAction()
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
    it("small screen", async () => {
      await page.viewport(400, 768)
      const result = await withAction()
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  })

  it("action without icon", async () => {
    const result = await parity({
      reference: (
        <CossAlert>
          <CossAlertTitle>Heads up!</CossAlertTitle>
          <CossAlertDescription>Describe what can be done about it here.</CossAlertDescription>
          <CossAlertAction>
            <CossButton size="xs">Ok</CossButton>
          </CossAlertAction>
        </CossAlert>
      ),
      effect: (h) =>
        Alert(h).children(
          AlertTitle(h).children("Heads up!"),
          AlertDescription(h).children("Describe what can be done about it here."),
          AlertAction(h).children(Button(h, { size: "xs" }).children("Ok"))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  const cases = [
    { variant: "info", label: "Information", Reference: LucideInfoIcon, icon: InfoIcon },
    { variant: "success", label: "Success", Reference: LucideCircleCheckIcon, icon: CircleCheckIcon },
    { variant: "warning", label: "Warning", Reference: LucideTriangleAlertIcon, icon: TriangleAlertIcon },
    { variant: "error", label: "Error", Reference: LucideCircleAlertIcon, icon: CircleAlertIcon }
  ] as const

  for (
    const { icon, label, Reference, theme, variant } of cases.flatMap((one) =>
      (["light", "dark"] as const).map((theme) => ({ ...one, theme }))
    )
  ) {
    it(`variant ${variant}, ${theme}`, async () => {
      document.documentElement.classList.toggle("dark", theme === "dark")
      const result = await parity({
        reference: (
          <CossAlert variant={variant}>
            <Reference aria-label={label} role="img" />
            <CossAlertTitle>Heads up!</CossAlertTitle>
            <CossAlertDescription>Describe what can be done about it here.</CossAlertDescription>
          </CossAlert>
        ),
        effect: (h) =>
          Alert(h, { variant }).children(
            icon(h).attrs({ "aria-hidden": undefined, "aria-label": label, role: "img" }),
            AlertTitle(h).children("Heads up!"),
            AlertDescription(h).children("Describe what can be done about it here.")
          )
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("variant default, explicitly, with classes on every part", async () => {
    const result = await parity({
      reference: (
        <CossAlert className="max-w-md px-4" variant="default">
          <CossAlertTitle className="font-semibold">Heads up!</CossAlertTitle>
          <CossAlertDescription className="gap-1">Text</CossAlertDescription>
          <CossAlertAction className="gap-2">
            <CossButton size="xs">Ok</CossButton>
          </CossAlertAction>
        </CossAlert>
      ),
      effect: (h) =>
        Alert(h, { class: "max-w-md px-4", variant: "default" }).children(
          AlertTitle(h, { class: "font-semibold" }).children("Heads up!"),
          AlertDescription(h, { class: "gap-1" }).children("Text"),
          AlertAction(h, { class: "gap-2" }).children(Button(h, { size: "xs" }).children("Ok"))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("default with an icon, dark", async () => {
    document.documentElement.classList.add("dark")
    const result = await withAction()
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // The dialog is drawn inside the alert: the action it holds is not the alert's own.
  for (const icon of [false, true]) {
    it(`an alert ${icon ? "with an icon " : ""}that opens a dialog holding an alert with an action`, async () => {
      const result = await parity({
        scope: ["#outer", "#inner"],
        reference: (
          <div id="outer">
            <CossAlert>
              {icon && <LucideInfoIcon />}
              <CossAlertTitle>Payment failed</CossAlertTitle>
              <CossAlertDescription>
                <CossDialog open>
                  <CossDialogTrigger render={<CossButton size="xs" variant="outline" />}>Details</CossDialogTrigger>
                  <CossDialogPopup className="p-12">
                    <div id="inner">
                      <CossAlert variant="error">
                        <CossAlertTitle>Card expired</CossAlertTitle>
                        <CossAlertDescription>Add another one.</CossAlertDescription>
                        <CossAlertAction>
                          <CossButton size="xs">Add</CossButton>
                        </CossAlertAction>
                      </CossAlert>
                    </div>
                  </CossDialogPopup>
                </CossDialog>
              </CossAlertDescription>
            </CossAlert>
          </div>
        ),
        effect: (h) =>
          h.div.id("outer").children(
            Alert(h).children(
              icon && InfoIcon(h),
              AlertTitle(h).children("Payment failed"),
              Dialog(h, {
                props: { open: true },
                onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined },
                view: (dialog) =>
                  AlertDescription(h).children(
                    Button(h, { element: DialogTrigger(h, dialog), size: "xs", variant: "outline" }).children(
                      "Details"
                    ),
                    DialogPopup(h, dialog, { class: "p-12" })?.children(
                      h.div.id("inner").children(
                        Alert(h, { variant: "error" }).children(
                          AlertTitle(h).children("Card expired"),
                          AlertDescription(h).children("Add another one."),
                          AlertAction(h).children(Button(h, { size: "xs" }).children("Add"))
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
})
