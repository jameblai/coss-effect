import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import { popoverDefaults, PopoverPopup, PopoverTrigger } from "#ui/popover"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Empty as CossEmpty,
  EmptyContent as CossEmptyContent,
  EmptyDescription as CossEmptyDescription,
  EmptyHeader as CossEmptyHeader,
  EmptyMedia as CossEmptyMedia,
  EmptyTitle as CossEmptyTitle
} from "@coss/ui/components/empty"
import {
  Popover as CossPopover,
  PopoverPopup as CossPopoverPopup,
  PopoverTrigger as CossPopoverTrigger
} from "@coss/ui/components/popover"
import type { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"
import { FolderIcon as LucideFolderIcon, RouteIcon as LucideRouteIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const RouteIcon = (h: Html.H<never>, options: { class?: string } = {}) =>
  Icon(h, "route", [
    ["circle", { cx: "6", cy: "19", r: "3" }],
    ["path", { d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" }],
    ["circle", { cx: "18", cy: "5", r: "3" }]
  ], options)

const FolderIcon = (h: Html.H<never>) =>
  Icon(h, "folder", [
    ["path", {
      d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
    }]
  ])

describe("empty", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it.each(["light", "dark"])("icon media, title, description and content, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const result = await parity({
      reference: (
        <CossEmpty>
          <CossEmptyHeader>
            <CossEmptyMedia variant="icon">
              <LucideRouteIcon aria-hidden="true" />
            </CossEmptyMedia>
            <CossEmptyTitle>No upcoming meetings</CossEmptyTitle>
            <CossEmptyDescription>Create a meeting to get started.</CossEmptyDescription>
          </CossEmptyHeader>
          <CossEmptyContent>
            <div className="flex gap-2">
              <CossButton size="sm">Create meeting</CossButton>
              <CossButton size="sm" variant="outline">View docs</CossButton>
            </div>
          </CossEmptyContent>
        </CossEmpty>
      ),
      effect: (h) =>
        Empty(h).children(
          EmptyHeader(h).children(
            EmptyMedia(h, { variant: "icon" }).children(RouteIcon(h)),
            EmptyTitle(h).children("No upcoming meetings"),
            EmptyDescription(h).children("Create a meeting to get started.")
          ),
          EmptyContent(h).children(
            h.div.class("flex gap-2").children(
              Button(h, { size: "sm" }).children("Create meeting"),
              Button(h, { size: "sm", variant: "outline" }).children("View docs")
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("default media", async () => {
    const result = await parity({
      reference: (
        <CossEmptyHeader>
          <CossEmptyMedia>
            <LucideFolderIcon aria-hidden="true" className="size-8" />
          </CossEmptyMedia>
          <CossEmptyTitle>No projects yet</CossEmptyTitle>
        </CossEmptyHeader>
      ),
      effect: (h) =>
        EmptyHeader(h).children(
          EmptyMedia(h).children(Icon(h, "folder", [
            ["path", {
              d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
            }]
          ], { class: "size-8" })),
          EmptyTitle(h).children("No projects yet")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("default media, explicitly", async () => {
    const result = await parity({
      reference: (
        <CossEmptyMedia variant="default">
          <img alt="" className="size-12 rounded-full bg-muted" />
        </CossEmptyMedia>
      ),
      effect: (h) =>
        EmptyMedia(h, { variant: "default" }).children(h.img.attrs({ alt: "" }).class("size-12 rounded-full bg-muted"))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("icon media with a class: on the wrapper, the box and the cards behind it", async () => {
    const result = await parity({
      reference: (
        <CossEmptyMedia className="mb-4 size-12" variant="icon">
          <LucideFolderIcon aria-hidden="true" />
        </CossEmptyMedia>
      ),
      effect: (h) => EmptyMedia(h, { class: "mb-4 size-12", variant: "icon" }).children(FolderIcon(h))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("description with a link, classes on every part", async () => {
    const result = await parity({
      reference: (
        <CossEmpty className="py-8">
          <CossEmptyHeader className="max-w-md">
            <CossEmptyTitle className="text-lg">Nothing here</CossEmptyTitle>
            <CossEmptyDescription className="text-xs">
              Read <a href="#docs">the docs</a> to start.
            </CossEmptyDescription>
          </CossEmptyHeader>
          <CossEmptyContent className="gap-2">
            <CossButton>Add Project</CossButton>
          </CossEmptyContent>
        </CossEmpty>
      ),
      effect: (h) =>
        Empty(h, { class: "py-8" }).children(
          EmptyHeader(h, { class: "max-w-md" }).children(
            EmptyTitle(h, { class: "text-lg" }).children("Nothing here"),
            EmptyDescription(h, { class: "text-xs" }).children(
              "Read ",
              h.a.attr("href", "#docs").children("the docs"),
              " to start."
            )
          ),
          EmptyContent(h, { class: "gap-2" }).children(Button(h).children("Add Project"))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a hovered link in the description", async () => {
    const result = await parity({
      reference: (
        <CossEmptyDescription>
          Read <a href="#docs">the docs</a>
        </CossEmptyDescription>
      ),
      effect: (h) => EmptyDescription(h).children("Read ", h.a.attr("href", "#docs").children("the docs")),
      interact: async (body) => {
        const link = body.querySelector("a")!
        await userEvent.hover(link)
        await expect.poll(() => link.matches(":hover")).toBe(true)
      }
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("a popover with an icon, opened from the icon media", async () => {
    const result = await parity({
      // The popup's own boxes and styles are the popover's test. The icon in it isn't the media's.
      scope: ["[data-slot=empty-media]", "[data-slot=popover-popup] svg"],
      reference: (
        <CossPopover open>
          <CossEmptyMedia variant="icon">
            <CossPopoverTrigger aria-label="Folder">
              <LucideFolderIcon aria-hidden="true" />
            </CossPopoverTrigger>
          </CossEmptyMedia>
          <CossPopoverPopup>
            <LucideFolderIcon aria-hidden="true" />
          </CossPopoverPopup>
        </CossPopover>
      ),
      effect: (h) =>
        Popover(h, {
          props: { open: true, ...popoverDefaults },
          onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined },
          view: (popover) =>
            EmptyMedia(h, { variant: "icon" }).children(
              PopoverTrigger(h, popover).attr("aria-label", "Folder").children(FolderIcon(h)),
              PopoverPopup(h, popover)?.children(FolderIcon(h))
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
