/**
 * Draws every example of the docs beside coss's of the same name, each in the
 * preview frame of its own docs, and expects the same picture. An example with
 * a trigger is compared twice: as it is first drawn, and once its first
 * trigger is pressed.
 *
 * `differences.json` names each picture that can't be the same, `p-dialog-2`
 * as it is first drawn or `p-dialog-2 open`, with the reason in one sentence.
 * The pictures of any other that differs are written to `__shots__/`.
 */
import { AnchoredToastProvider, ToastProvider } from "#ui/toast"
import type { ComponentType, ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { commands, userEvent } from "vitest/browser"
import { ComponentPreview } from "../../docs/src/components/ComponentPreview.ts"
import { makeExample, type Particle } from "../../docs/src/lib/example.ts"
import { parity, type ParityResult } from "../support/parity.tsx"
import differences from "./differences.json"

interface Frame {
  readonly align?: "start" | "center" | "end" | undefined
  readonly class?: string | undefined
}

const particles = import.meta.glob<{ readonly Particle: Particle }>("../../docs/src/particles/*.ts")
const pages = import.meta.glob<string>("../../docs/content/**/*.md", { eager: true, import: "default", query: "?raw" })

const cossParticles = import.meta.glob<{ readonly default: ComponentType }>(
  "../../reference/apps/ui/registry/default/particles/*.tsx"
)
const cossPages = import.meta.glob<string>("../../reference/apps/ui/content/docs/components/*.mdx", {
  eager: true,
  import: "default",
  query: "?raw"
})
const cossRegistry = import.meta.glob<ReadonlyArray<{ readonly name: string; readonly meta?: { className?: string } }>>(
  "../../reference/apps/ui/registry/registry-particles.ts",
  { eager: true, import: "particles" }
)
const cossFrame = import.meta.glob<
  ComponentType<{ readonly align: Frame["align"]; className: Frame["class"]; component: ReactNode; source: ReactNode }>
>("../../reference/apps/ui/components/component-preview-tabs.tsx", { eager: true, import: "ComponentPreviewTabs" })

const [registry] = Object.values(cossRegistry)
const [CossPreview] = Object.values(cossFrame)
if (registry === undefined || CossPreview === undefined) {
  throw new Error("coss's docs aren't in reference/: run pnpm reference")
}

const differing: Readonly<Record<string, string>> = differences
const names = Object.keys(particles).map((path) => path.replace(/^.*\/|\.ts$/g, ""))

const alignOf = (text: string): Frame["align"] => /\balign="(start|end)"/.exec(text)?.[1] as Frame["align"]

/** How coss's docs draw the frame of an example. */
const frameOf = (name: string): Frame => ({
  align: Object.values(cossPages)
    .flatMap((page) => page.match(/<ComponentPreview[^>]*>/g) ?? [])
    .filter((element) => element.includes(`"${name}"`))
    .map(alignOf)
    .find((align) => align !== undefined),
  class: registry.find((item) => item.name === name)?.meta?.className
})

/** Every `ComponentPreview` of our pages. */
const previews = Object.values(pages).flatMap((page) =>
  Array.from(page.matchAll(/^::ComponentPreview\{(.*)\}$/gm), ([, attributes = ""]) => ({
    align: alignOf(attributes),
    class: /\bclass="([^"]*)"/.exec(attributes)?.[1],
    name: /\bname="([^"]*)"/.exec(attributes)?.[1] ?? ""
  }))
)

// What a click opens. A tooltip and a preview card open on a hover, after a delay.
const opener = "[data-slot=preview] :is([aria-haspopup], [role=combobox], [data-slot$=-trigger])" +
  ":not(:disabled, [data-disabled], [data-slot=tooltip-trigger], [data-slot=preview-card-trigger])"

const compare = (name: string, coss: ComponentType, particle: Particle, interact?: (body: HTMLElement) => unknown) => {
  const frame = frameOf(name)
  const Coss = coss
  const example = makeExample(particle)
  return parity({
    reference: <CossPreview align={frame.align} className={frame.class} component={<Coss />} source={null} />,
    effect: (h) =>
      ToastProvider(h, {
        children: [
          AnchoredToastProvider(h, {
            children: [ComponentPreview(h, {
              props: { ...frame, code: { isSource: true, language: "ts", lines: [], raw: "" } },
              slots: { example: example(h, {}) }
            })]
          })
        ]
      }),
    interact: interact === undefined ? undefined : async (body) => void await interact(body)
  })
}

const check = async (picture: string, { pixels, saveShots }: ParityResult) => {
  if (picture in differing) {
    expect(pixels, `${picture} is the same picture: take it out of differences.json`).not.toEqual([])
    return
  }
  const file = picture.replaceAll(" ", "-")
  if (pixels.length > 0) await saveShots(file)
  expect(pixels, `${picture}: look at __shots__/${file}-{reference,effect,diff}.png`).toEqual([])
}

await commands.drawPhotos()

describe("an example is the same picture as coss's", () => {
  it.each(names)("%s", async (name) => {
    const { Particle } = await particles[`../../docs/src/particles/${name}.ts`]!()
    const { default: Coss } = await cossParticles[
      `../../reference/apps/ui/registry/default/particles/${name}.tsx`
    ]!()
    const drawn = await compare(name, Coss, Particle)
    await check(name, drawn)

    const page = new DOMParser().parseFromString(drawn.referenceHtml, "text/html")
    const slot = page.querySelector(opener)?.getAttribute("data-slot")
    if (slot === undefined) {
      expect(differing, `${name} has nothing to open`).not.toHaveProperty([`${name} open`])
      return
    }
    await check(
      `${name} open`,
      await compare(name, Coss, Particle, (body) =>
        userEvent.click(body.querySelector(opener)!, {
          button: slot === "context-menu-trigger" ? "right" : "left"
        }))
    )
  })
})

describe("the pages", () => {
  it("draw each example in the frame coss's docs give it", () => {
    for (const { name, ...frame } of previews) expect({ name, ...frame }).toEqual({ name, ...frameOf(name) })
  })

  it("show every example, and only examples that exist", () => {
    expect([...new Set(previews.map(({ name }) => name))].sort()).toEqual([...names].sort())
  })

  it("have every example that differences.json names", () => {
    expect(names).toEqual(expect.arrayContaining(Object.keys(differing).map((picture) => picture.split(" ")[0])))
  })
})
