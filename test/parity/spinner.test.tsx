import { Button } from "#ui/button"
import { Spinner } from "#ui/spinner"
import { Button as CossButton } from "@coss/ui/components/button"
import { Spinner as CossSpinner } from "@coss/ui/components/spinner"
import { describe, expect, it } from "vitest"
import { parity } from "../support/parity.tsx"

describe("spinner", () => {
  it("p-spinner-1", async () => {
    const result = await parity({
      reference: <CossSpinner />,
      effect: (h) => Spinner(h)
    })
    expect(result.effectHtml).toContain(`role="status"`)
    expect(result.effectHtml).toContain(`aria-label="Loading"`)
    expect(result.effectHtml).not.toContain("aria-hidden")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("sized, stopped and coloured by a class", async () => {
    const result = await parity({
      reference: <CossSpinner className="size-6 animate-none text-destructive" />,
      effect: (h) => Spinner(h, { class: "size-6 animate-none text-destructive" })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("p-button-18: inside a button, which sizes it", async () => {
    const result = await parity({
      reference: (
        <CossButton disabled size="lg">
          <CossSpinner />
          Loading...
        </CossButton>
      ),
      effect: (h) => Button(h, { props: { disabled: true }, size: "lg" }).children(Spinner(h), "Loading...")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
