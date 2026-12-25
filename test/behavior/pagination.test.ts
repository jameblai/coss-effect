import { Button } from "#ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "#ui/pagination"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const totalPages = 3

const Message = UiSchema.TaggedEnum({
  RequestedPreviousPage: {},
  RequestedNextPage: {},
  RequestedPage: { page: Schema.Number }
})

const Pager = Html.component({
  name: "Pager",
  model: Schema.Struct({ page: Schema.Number }),
  message: Message
}).make({
  init: () => ({ page: 1 }),
  update: {
    RequestedPreviousPage: ($) => $.evolve({ page: (page) => Math.max(1, page - 1) }),
    RequestedNextPage: ($) => $.evolve({ page: (page) => Math.min(totalPages, page + 1) }),
    RequestedPage: ($, { page }) => $.evolve({ page: () => page })
  },
  view: (h, model) =>
    Pagination(h).children(
      PaginationContent(h).children(
        PaginationItem(h).children(
          PaginationPrevious(h, {
            element: Button(h, {
              props: { disabled: model.page === 1 },
              onPress: Message.RequestedPreviousPage(),
              size: "sm",
              variant: "outline"
            })
          })
        ),
        [1, 2, 3].map((page) =>
          PaginationItem(h).children(
            PaginationLink(h, { isActive: model.page === page })
              .attr("role", "button")
              .attr("tabindex", "0")
              .on("click", Message.RequestedPage({ page }))
              .children(String(page))
          )
        ),
        PaginationItem(h).children(
          PaginationNext(h, {
            element: Button(h, {
              props: { disabled: model.page === totalPages },
              onPress: Message.RequestedNextPage(),
              size: "sm",
              variant: "outline"
            })
          })
        )
      )
    )
})

describe("pagination", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const previous = () => document.querySelector<HTMLButtonElement>("[aria-label='Go to previous page']")!
  const next = () => document.querySelector<HTMLButtonElement>("[aria-label='Go to next page']")!
  const current = () => document.querySelector("[aria-current=page]")?.textContent

  it("moves between pages with previous, next and the page links", async () => {
    mounted = await mount(Pager)
    expect(current()).toBe("1")
    expect(previous().disabled).toBe(true)
    expect(next().disabled).toBe(false)
    expect(next().getBoundingClientRect().height).toBeGreaterThan(20)

    await userEvent.click(next())
    await expect.poll(current).toBe("2")
    expect(previous().disabled).toBe(false)

    await userEvent.click(next())
    await expect.poll(current).toBe("3")
    expect(next().disabled).toBe(true)
    const active = document.querySelector("[aria-current=page]")!
    expect(active.getAttribute("data-active")).toBe("true")
    expect(getComputedStyle(active).borderTopColor).not.toBe(
      getComputedStyle(document.querySelector("[data-active=false]")!).borderTopColor
    )

    await userEvent.click(previous())
    await expect.poll(current).toBe("2")

    await userEvent.click(document.querySelectorAll("[data-slot=pagination-link]")[1]!)
    await expect.poll(current).toBe("1")
    expect(previous().disabled).toBe(true)
  })

  it("names previous and next, or takes a chained name", async () => {
    mounted = await mount(
      Html.component({ name: "Named", model: Schema.Struct({}), message: Message }).make({
        init: () => ({}),
        update: { RequestedPreviousPage: ($) => $, RequestedNextPage: ($) => $, RequestedPage: ($) => $ },
        view: (h) => h.div.children(PaginationPrevious(h), PaginationNext(h).attr("aria-label", "Weiter"))
      })
    )
    expect(previous().tagName).toBe("A")
    expect(document.querySelector("[aria-label=Weiter]")!.textContent).toBe("Next")
  })

  it("is laid out in one centred row, the links side by side", async () => {
    mounted = await mount(Pager)
    const items = Array.from(document.querySelectorAll("[data-slot=pagination-item]"))
    const middles = new Set(items.map((item) => {
      const box = item.getBoundingClientRect()
      return Math.round(box.top + box.height / 2)
    }))
    expect(items).toHaveLength(5)
    expect(middles.size).toBe(1)
    for (let index = 1; index < items.length; index++) {
      expect(items[index]!.getBoundingClientRect().left).toBeGreaterThan(
        items[index - 1]!.getBoundingClientRect().right - 1
      )
    }
  })
})
