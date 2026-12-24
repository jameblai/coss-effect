import { Alert as CossAlert, AlertAction as CossAlertAction, AlertDescription as CossAlertDescription, AlertTitle as CossAlertTitle } from "@coss/ui/components/alert"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  CircleAlertIcon as LucideCircleAlertIcon,
  CircleCheckIcon as LucideCircleCheckIcon,
  InfoIcon as LucideInfoIcon,
  TriangleAlertIcon as LucideTriangleAlertIcon
} from "lucide-react"
import { page } from "vitest/browser"
import { afterEach, describe, expect, it } from "vitest"
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "#lib/icons"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "#ui/alert"
import { Button } from "#ui/button"
import { parity } from "../support/parity.tsx"

describe("alert", () => {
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
      await page.viewport(414, 896)
    })
    it("wide screen", async () => {
      await page.viewport(1024, 768)
      const result = await withAction()
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })
    it("small screen", async () => {
      await page.viewport(400, 768)
      const result = await withAction()
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  const cases = [
    { variant: "info", label: "Information", Reference: LucideInfoIcon, icon: InfoIcon },
    { variant: "success", label: "Success", Reference: LucideCircleCheckIcon, icon: CircleCheckIcon },
    { variant: "warning", label: "Warning", Reference: LucideTriangleAlertIcon, icon: TriangleAlertIcon },
    { variant: "error", label: "Error", Reference: LucideCircleAlertIcon, icon: CircleAlertIcon }
  ] as const

  for (const { icon, label, Reference, variant } of cases) {
    it(`variant ${variant}`, async () => {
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
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
