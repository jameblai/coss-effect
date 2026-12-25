import { Skeleton } from "#ui/skeleton"
import { Skeleton as CossSkeleton } from "@coss/ui/components/skeleton"
import { afterEach, describe, expect, it } from "vitest"
import { parity } from "../support/parity.tsx"

describe("skeleton", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("default", async () => {
    const result = await parity({
      reference: <CossSkeleton className="h-4 w-32" />,
      effect: (h) => Skeleton(h, { class: "h-4 w-32" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it.each(["light", "dark"])("user card placeholder, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const result = await parity({
      reference: (
        <div className="flex w-full max-w-92 items-center gap-4">
          <CossSkeleton className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col">
            <CossSkeleton className="my-0.5 h-4 max-w-54" />
            <div className="flex max-w-54 items-center gap-1">
              <CossSkeleton className="my-0.5 h-4 w-1/2" />
              <CossSkeleton className="my-0.5 h-4 w-1/2" />
            </div>
          </div>
          <CossSkeleton className="h-6 w-17" />
        </div>
      ),
      effect: (h) =>
        h.div.class("flex w-full max-w-92 items-center gap-4").children(
          Skeleton(h, { class: "size-10 rounded-full" }),
          h.div.class("flex flex-1 flex-col").children(
            Skeleton(h, { class: "my-0.5 h-4 max-w-54" }),
            h.div.class("flex max-w-54 items-center gap-1").children(
              Skeleton(h, { class: "my-0.5 h-4 w-1/2" }),
              Skeleton(h, { class: "my-0.5 h-4 w-1/2" })
            )
          ),
          Skeleton(h, { class: "h-6 w-17" })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("responsive sizes", async () => {
    const result = await parity({
      reference: <CossSkeleton className="h-7 w-19 sm:h-6 sm:w-17" />,
      effect: (h) => Skeleton(h, { class: "h-7 w-19 sm:h-6 sm:w-17" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
