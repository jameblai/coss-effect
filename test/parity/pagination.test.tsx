import { Button as CossButton } from "@coss/ui/components/button"
import {
  Pagination as CossPagination,
  PaginationContent as CossPaginationContent,
  PaginationEllipsis as CossPaginationEllipsis,
  PaginationItem as CossPaginationItem,
  PaginationLink as CossPaginationLink,
  PaginationNext as CossPaginationNext,
  PaginationPrevious as CossPaginationPrevious
} from "@coss/ui/components/pagination"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "#ui/pagination"
import { parity } from "../support/parity.tsx"

describe("pagination", () => {
  afterEach(() => page.viewport(1280, 800))

  it("p-pagination-1: previous, pages, the current page, an ellipsis and next", async () => {
    const result = await parity({
      reference: (
        <CossPagination>
          <CossPaginationContent>
            <CossPaginationItem>
              <CossPaginationPrevious href="#" />
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationLink href="#">1</CossPaginationLink>
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationLink href="#" isActive>
                2
              </CossPaginationLink>
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationLink href="#">3</CossPaginationLink>
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationEllipsis />
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationNext href="#" />
            </CossPaginationItem>
          </CossPaginationContent>
        </CossPagination>
      ),
      effect: (h) =>
        Pagination(h).children(
          PaginationContent(h).children(
            PaginationItem(h).children(PaginationPrevious(h).attr("href", "#")),
            PaginationItem(h).children(PaginationLink(h).attr("href", "#").children("1")),
            PaginationItem(h).children(PaginationLink(h, { isActive: true }).attr("href", "#").children("2")),
            PaginationItem(h).children(PaginationLink(h).attr("href", "#").children("3")),
            PaginationItem(h).children(PaginationEllipsis(h)),
            PaginationItem(h).children(PaginationNext(h).attr("href", "#"))
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const size of ["icon-sm", "icon-lg", "sm", "default", "lg"] as const) {
    it(`link size ${size}, active and explicitly inactive`, async () => {
      const result = await parity({
        reference: (
          <CossPaginationContent>
            <CossPaginationItem>
              <CossPaginationLink href="#1" isActive={false} size={size}>
                1
              </CossPaginationLink>
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationLink href="#2" isActive size={size}>
                2
              </CossPaginationLink>
            </CossPaginationItem>
          </CossPaginationContent>
        ),
        effect: (h) =>
          PaginationContent(h).children(
            PaginationItem(h).children(PaginationLink(h, { isActive: false, size }).attr("href", "#1").children("1")),
            PaginationItem(h).children(PaginationLink(h, { isActive: true, size }).attr("href", "#2").children("2"))
          )
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })
  }

  it("previous and next: active, sized, with classes", async () => {
    const result = await parity({
      reference: (
        <CossPagination className="justify-start">
          <CossPaginationContent className="gap-3">
            <CossPaginationItem className="list-none">
              <CossPaginationPrevious className="px-4" href="#prev" isActive size="lg" />
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationEllipsis className="min-w-9" />
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationNext className="text-primary" href="#next" size="sm" />
            </CossPaginationItem>
          </CossPaginationContent>
        </CossPagination>
      ),
      effect: (h) =>
        Pagination(h, { class: "justify-start" }).children(
          PaginationContent(h, { class: "gap-3" }).children(
            PaginationItem(h, { class: "list-none" }).children(
              PaginationPrevious(h, { class: "px-4", isActive: true, size: "lg" }).attr("href", "#prev")
            ),
            PaginationItem(h).children(PaginationEllipsis(h, { class: "min-w-9" })),
            PaginationItem(h).children(PaginationNext(h, { class: "text-primary", size: "sm" }).attr("href", "#next"))
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-pagination-2: outline buttons, the first disabled", async () => {
    const result = await parity({
      reference: (
        <CossPagination>
          <CossPaginationContent className="w-full justify-between gap-2">
            <CossPaginationItem>
              <CossButton disabled variant="outline">
                Previous
              </CossButton>
            </CossPaginationItem>
            <CossPaginationItem>
              <CossButton render={<a href="#/page/2" />} variant="outline">
                Next
              </CossButton>
            </CossPaginationItem>
          </CossPaginationContent>
        </CossPagination>
      ),
      effect: (h) =>
        Pagination(h).children(
          PaginationContent(h, { class: "w-full justify-between gap-2" }).children(
            PaginationItem(h).children(Button(h, { disabled: true, variant: "outline" }).children("Previous")),
            PaginationItem(h).children(
              Button(h, { element: h.a.attr("href", "#/page/2"), variant: "outline" }).children("Next")
            )
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-pagination-3: previous and next drawn as small outline buttons", async () => {
    const result = await parity({
      reference: (
        <CossPagination>
          <CossPaginationContent className="w-full justify-between gap-2">
            <CossPaginationItem>
              <CossPaginationPrevious
                className="sm:*:[svg]:hidden"
                render={<CossButton disabled size="sm" variant="outline" />}
              />
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationNext className="sm:*:[svg]:hidden" render={<CossButton size="sm" variant="outline" />} />
            </CossPaginationItem>
          </CossPaginationContent>
        </CossPagination>
      ),
      effect: (h) =>
        Pagination(h).children(
          PaginationContent(h, { class: "w-full justify-between gap-2" }).children(
            PaginationItem(h).children(
              PaginationPrevious(h, {
                class: "sm:*:[svg]:hidden",
                element: Button(h, { disabled: true, size: "sm", variant: "outline" })
              })
            ),
            PaginationItem(h).children(
              PaginationNext(h, {
                class: "sm:*:[svg]:hidden",
                element: Button(h, { size: "sm", variant: "outline" })
              })
            )
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a link drawn by the caller's element keeps its own classes", async () => {
    const result = await parity({
      reference: (
        <CossPaginationLink className="font-bold" isActive render={<button className="rounded border px-2" type="button" />}>
          4
        </CossPaginationLink>
      ),
      effect: (h) =>
        PaginationLink(h, {
          class: "font-bold",
          element: h.button.class("rounded border px-2").attr("type", "button"),
          isActive: true
        }).children("4")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a link while hovered", async () => {
    const result = await parity({
      reference: <CossPaginationLink href="#5">5</CossPaginationLink>,
      effect: (h) => PaginationLink(h).attr("href", "#5").children("5"),
      interact: async (body) => {
        const target = body.querySelector("[data-slot=pagination-link]")!
        await userEvent.hover(target)
        await expect.poll(() => target.matches(":hover")).toBe(true)
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("an element's class is joined with the link's as given", async () => {
    const result = await parity({
      reference: (
        <CossPaginationLink className="px-1 px-2" render={<button className="py-1 py-2" type="button" />}>
          1
        </CossPaginationLink>
      ),
      effect: (h) =>
        PaginationLink(h, { class: "px-1 px-2", element: h.button.attr("type", "button").class("py-1 py-2") }).children("1")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("an element's own attributes stay", async () => {
    const result = await parity({
      reference: (
        <div>
          <CossPaginationLink isActive render={<a aria-current="step" data-active="yes" href="#2" />}>2</CossPaginationLink>
          <CossPaginationPrevious render={<a aria-label="Back" href="#1" />} />
          <CossPaginationNext aria-label="Forward" href="#3" />
        </div>
      ),
      effect: (h) =>
        h.div.children(
          PaginationLink(h, {
            element: h.a.attrs({ "aria-current": "step", "data-active": "yes", href: "#2" }),
            isActive: true
          }).children("2"),
          PaginationPrevious(h, { element: h.a.attrs({ "aria-label": "Back", href: "#1" }) }),
          PaginationNext(h).attrs({ "aria-label": "Forward", href: "#3" })
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("on a small screen: previous and next are square, without their words", async () => {
    await page.viewport(400, 800)
    const result = await parity({
      reference: (
        <CossPagination>
          <CossPaginationContent>
            <CossPaginationItem>
              <CossPaginationPrevious href="#" />
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationLink href="#" isActive>1</CossPaginationLink>
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationEllipsis />
            </CossPaginationItem>
            <CossPaginationItem>
              <CossPaginationNext href="#" />
            </CossPaginationItem>
          </CossPaginationContent>
        </CossPagination>
      ),
      effect: (h) =>
        Pagination(h).children(
          PaginationContent(h).children(
            PaginationItem(h).children(PaginationPrevious(h).attr("href", "#")),
            PaginationItem(h).children(PaginationLink(h, { isActive: true }).attr("href", "#").children("1")),
            PaginationItem(h).children(PaginationEllipsis(h)),
            PaginationItem(h).children(PaginationNext(h).attr("href", "#"))
          )
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
