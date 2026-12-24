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
import type { Html } from "effect/ui/html"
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
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const theme of ["light", "dark"] as const) {
    for (const isActive of [false, true]) {
      const pair = {
        reference: (
          <div className="p-4">
            <CossPaginationLink href="#5" isActive={isActive}>5</CossPaginationLink>
          </div>
        ),
        effect: (h: Html.H<never>) =>
          h.div.class("p-4").children(PaginationLink(h, { isActive }).attr("href", "#5").children("5"))
      }
      const name = `${isActive ? "the current page's link" : "a link"}, ${theme}`

      it(`${name}, hovered`, async () => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        const result = await parity({
          ...pair,
          interact: async (body) => {
            const target = body.querySelector("[data-slot=pagination-link]")!
            await userEvent.hover(target)
            await expect.poll(() => target.matches(":hover")).toBe(true)
          }
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })

      it(`${name}, focused`, async () => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        const result = await parity({
          ...pair,
          interact: async (body) => {
            await userEvent.tab()
            expect(body.querySelector("[data-slot=pagination-link]")!.matches(":focus-visible")).toBe(true)
          }
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }
  }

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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
