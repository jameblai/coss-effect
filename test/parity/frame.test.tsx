import {
  Frame as CossFrame,
  FrameDescription as CossFrameDescription,
  FrameFooter as CossFrameFooter,
  FrameHeader as CossFrameHeader,
  FramePanel as CossFramePanel,
  FrameTitle as CossFrameTitle
} from "@coss/ui/components/frame"
import { Separator as CossSeparator } from "@coss/ui/components/separator"
import type { Html } from "effect/ui/html"
import { describe, expect, it } from "vitest"
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "#ui/frame"
import { Separator } from "#ui/separator"
import { parity } from "../support/parity.tsx"

const CossSection = (props: { title: string }) => (
  <>
    <h2 className="font-semibold text-sm">{props.title}</h2>
    <p className="text-muted-foreground text-sm">Section description</p>
  </>
)

const section = (h: Html.H<never>, title: string) => [
  h.h2.class("font-semibold text-sm").children(title),
  h.p.class("text-muted-foreground text-sm").children("Section description")
]

describe("frame", () => {
  it("header, panel and footer", async () => {
    const result = await parity({
      reference: (
        <CossFrame className="w-full">
          <CossFrameHeader>
            <CossFrameTitle>Section header</CossFrameTitle>
            <CossFrameDescription>Brief description about the section</CossFrameDescription>
          </CossFrameHeader>
          <CossFramePanel>
            <CossSection title="Section title" />
          </CossFramePanel>
          <CossFrameFooter>
            <p className="text-muted-foreground text-sm">Footer</p>
          </CossFrameFooter>
        </CossFrame>
      ),
      effect: (h) =>
        Frame(h, { class: "w-full" }).children(
          FrameHeader(h).children(
            FrameTitle(h).children("Section header"),
            FrameDescription(h).children("Brief description about the section")
          ),
          FramePanel(h).children(section(h, "Section title")),
          FrameFooter(h).children(h.p.class("text-muted-foreground text-sm").children("Footer"))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("separated panels", async () => {
    const result = await parity({
      reference: (
        <CossFrame className="w-full">
          <CossFrameHeader>
            <CossFrameTitle>Section header</CossFrameTitle>
            <CossFrameDescription>Brief description about the section</CossFrameDescription>
          </CossFrameHeader>
          <CossFramePanel>
            <CossSection title="Separated panel" />
          </CossFramePanel>
          <CossFramePanel>
            <CossSection title="Separated panel" />
          </CossFramePanel>
        </CossFrame>
      ),
      effect: (h) =>
        Frame(h, { class: "w-full" }).children(
          FrameHeader(h).children(
            FrameTitle(h).children("Section header"),
            FrameDescription(h).children("Brief description about the section")
          ),
          FramePanel(h).children(section(h, "Separated panel")),
          FramePanel(h).children(section(h, "Separated panel"))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("stacked panel with a separator", async () => {
    const result = await parity({
      reference: (
        <CossFrame className="w-full">
          <CossFrameHeader>
            <CossFrameTitle>Section header</CossFrameTitle>
            <CossFrameDescription>Brief description about the section</CossFrameDescription>
          </CossFrameHeader>
          <CossFramePanel className="p-0">
            <div className="p-5">
              <CossSection title="Stacked panel" />
            </div>
            <CossSeparator />
            <div className="p-5">
              <CossSection title="Stacked panel" />
            </div>
          </CossFramePanel>
        </CossFrame>
      ),
      effect: (h) =>
        Frame(h, { class: "w-full" }).children(
          FrameHeader(h).children(
            FrameTitle(h).children("Section header"),
            FrameDescription(h).children("Brief description about the section")
          ),
          FramePanel(h, { class: "p-0" }).children(
            h.div.class("p-5").children(section(h, "Stacked panel")),
            Separator(h),
            h.div.class("p-5").children(section(h, "Stacked panel"))
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("classes on every part", async () => {
    const result = await parity({
      reference: (
        <CossFrame className="max-w-sm p-2">
          <CossFrameHeader className="flex-row items-center justify-between px-2 py-2">
            <CossFrameTitle className="text-base">Title</CossFrameTitle>
            <CossFrameDescription className="text-xs">Description</CossFrameDescription>
          </CossFrameHeader>
          <CossFramePanel className="p-3">Panel</CossFramePanel>
          <CossFrameFooter className="px-2">Footer</CossFrameFooter>
        </CossFrame>
      ),
      effect: (h) =>
        Frame(h, { class: "max-w-sm p-2" }).children(
          FrameHeader(h, { class: "flex-row items-center justify-between px-2 py-2" }).children(
            FrameTitle(h, { class: "text-base" }).children("Title"),
            FrameDescription(h, { class: "text-xs" }).children("Description")
          ),
          FramePanel(h, { class: "p-3" }).children("Panel"),
          FrameFooter(h, { class: "px-2" }).children("Footer")
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
