import { CornerDownLeftIcon } from "#lib/icons"
import { Kbd, KbdGroup } from "#ui/kbd"
import { Kbd as CossKbd, KbdGroup as CossKbdGroup } from "@coss/ui/components/kbd"
import { CornerDownLeftIcon as LucideCornerDownLeftIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { parity } from "../support/parity.tsx"

describe("kbd", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it.each(["light", "dark"])("single keys and key combinations, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const singles = ["K", "⌘", "⌃", "⇧"]
    const groups = [["⌘", "K"], ["⌘", "Shift", "P"], ["Ctrl", "Alt", "Delete"]]
    const result = await parity({
      reference: (
        <div className="flex flex-col gap-4">
          <div>
            <p className="mb-2 text-muted-foreground text-sm">Single keys:</p>
            <div className="flex gap-2">
              {singles.map((key) => <CossKbd key={key}>{key}</CossKbd>)}
            </div>
          </div>
          <div>
            <p className="mb-2 text-muted-foreground text-sm">Key combinations:</p>
            <div className="flex gap-2">
              {groups.map((keys) => (
                <CossKbdGroup key={keys.join("+")}>
                  {keys.map((key) => <CossKbd key={key}>{key}</CossKbd>)}
                </CossKbdGroup>
              ))}
            </div>
          </div>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-4").children(
          h.div.children(
            h.p.class("mb-2 text-muted-foreground text-sm").children("Single keys:"),
            h.div.class("flex gap-2").children(singles.map((key) => Kbd(h).children(key)))
          ),
          h.div.children(
            h.p.class("mb-2 text-muted-foreground text-sm").children("Key combinations:"),
            h.div.class("flex gap-2").children(
              groups.map((keys) => KbdGroup(h).children(keys.map((key) => Kbd(h).children(key))))
            )
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with an icon and classes", async () => {
    const result = await parity({
      reference: (
        <CossKbdGroup className="gap-0.5">
          <CossKbd className="px-1.5">
            <LucideCornerDownLeftIcon aria-hidden="true" />
          </CossKbd>
          <CossKbd>Enter</CossKbd>
        </CossKbdGroup>
      ),
      effect: (h) =>
        KbdGroup(h, { class: "gap-0.5" }).children(
          Kbd(h, { class: "px-1.5" }).children(CornerDownLeftIcon(h)),
          Kbd(h).children("Enter")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })
})
