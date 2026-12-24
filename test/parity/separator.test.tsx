import { Separator as CossSeparator } from "@coss/ui/components/separator"
import { afterEach, describe, expect, it } from "vitest"
import { Separator } from "#ui/separator"
import { parity } from "../support/parity.tsx"

describe("separator", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("dark, both ways", async () => {
    document.documentElement.classList.add("dark")
    const result = await parity({
      reference: (
        <div className="flex h-20 gap-4 p-4">
          <CossSeparator orientation="vertical" />
          <CossSeparator className="flex-1" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex h-20 gap-4 p-4").children(
          Separator(h, { props: { orientation: "vertical" } }),
          Separator(h, { class: "flex-1" })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("horizontal by default", async () => {
    const result = await parity({
      reference: <CossSeparator />,
      effect: (h) => Separator(h)
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("horizontal, explicit, with class", async () => {
    const result = await parity({
      reference: <CossSeparator className="my-4" orientation="horizontal" />,
      effect: (h) => Separator(h, { class: "my-4", props: { orientation: "horizontal" } })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("vertical stretches in a row", async () => {
    const result = await parity({
      reference: (
        <div className="flex items-center gap-4 text-sm">
          <div>Blog</div>
          <CossSeparator orientation="vertical" />
          <div>Docs</div>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-center gap-4 text-sm").children(
          h.div("Blog"),
          Separator(h, { props: { orientation: "vertical" } }),
          h.div("Docs")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("vertical with a fixed height does not stretch", async () => {
    const result = await parity({
      reference: (
        <div className="flex items-center gap-4">
          <div className="h-10">A</div>
          <CossSeparator className="h-4" orientation="vertical" />
          <div>B</div>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-center gap-4").children(
          h.div.class("h-10").children("A"),
          Separator(h, { class: "h-4", props: { orientation: "vertical" } }),
          h.div("B")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("decorative, with role none", async () => {
    const result = await parity({
      reference: <CossSeparator role="none" />,
      effect: (h) => Separator(h, { element: h.div.attr("role", "none") })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-separator-1: a heading, a rule and a row of links", async () => {
    const links = ["Blog", "Docs", "Source", "Releases"]
    const result = await parity({
      reference: (
        <div className="max-w-72">
          <div className="flex flex-col gap-1">
            <h4 className="font-medium text-sm">coss ui</h4>
            <p className="text-muted-foreground text-sm">
              Unstyled, accessible primitives for fast product UI and design systems.
            </p>
          </div>
          <CossSeparator className="my-4" />
          <div className="flex items-center gap-4 text-sm">
            <div>Blog</div>
            <CossSeparator orientation="vertical" />
            <div>Docs</div>
            <CossSeparator orientation="vertical" />
            <div>Source</div>
            <CossSeparator orientation="vertical" />
            <div>Releases</div>
          </div>
        </div>
      ),
      effect: (h) =>
        h.div.class("max-w-72").children(
          h.div.class("flex flex-col gap-1").children(
            h.h4.class("font-medium text-sm").children("coss ui"),
            h.p.class("text-muted-foreground text-sm").children(
              "Unstyled, accessible primitives for fast product UI and design systems."
            )
          ),
          Separator(h, { class: "my-4" }),
          h.div.class("flex items-center gap-4 text-sm").children(
            links.flatMap((link, index) => [
              index > 0 && Separator(h, { props: { orientation: "vertical" } }),
              h.div(link)
            ])
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
