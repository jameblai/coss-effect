import { Label as CossLabel } from "@coss/ui/components/label"
import type { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { page } from "vitest/browser"
import { Label } from "#ui/label"
import { parity } from "../support/parity.tsx"

describe("label", () => {
  afterEach(() => page.viewport(1280, 800))

  it("default, pointing at a control", async () => {
    const result = await parity({
      reference: (
        <div className="flex flex-col gap-2">
          <CossLabel htmlFor="email">Email</CossLabel>
          <input id="email" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-2").children(Label(h).attr("for", "email").children("Email"), h.input.attr("id", "email"))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("with a required mark", async () => {
    const result = await parity({
      reference: (
        <CossLabel htmlFor="message">
          Message <span className="text-destructive">*</span>
        </CossLabel>
      ),
      effect: (h) =>
        Label(h).attr("for", "message").children("Message ", h.span.class("text-destructive").children("*"))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("drawn as a span, with a class", async () => {
    const result = await parity({
      reference: (
        <div className="inline-flex w-full items-center justify-between gap-2">
          <CossLabel htmlFor="email">Email</CossLabel>
          <CossLabel className="font-normal text-muted-foreground" render={<span />}>
            Optional
          </CossLabel>
        </div>
      ),
      effect: (h) =>
        h.div.class("inline-flex w-full items-center justify-between gap-2").children(
          Label(h).attr("for", "email").children("Email"),
          Label(h, { class: "font-normal text-muted-foreground", element: h.span }).children("Optional")
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a class on the element and the option", async () => {
    const result = await parity({
      reference: <CossLabel className="text-foreground" render={<span className="cursor-pointer" />}>Name</CossLabel>,
      effect: (h) =>
        Label(h, { class: "text-foreground", element: h.span.class("cursor-pointer") }).children("Name")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const theme of ["light", "dark"]) {
    it(`480px wide, ${theme}`, async () => {
      await page.viewport(480, 800)
      const result = await parity({
        reference: (
          <div className={theme}>
            <CossLabel htmlFor="email">Email</CossLabel>
          </div>
        ),
        effect: (h) => h.div.class(theme).children(Label(h).attr("for", "email").children("Email"))
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })
  }

  it("is a plain builder: its text is chained, not passed in a call", () => {
    const called = (h: Html.H<never>) =>
      // @ts-expect-error
      Label(h)("Email")
    expect(called).toBeTypeOf("function")
  })
})
