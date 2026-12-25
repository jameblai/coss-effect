/**
 * Draws an example of the docs beside coss's of the same name, each in the
 * preview frame of its own docs, and expects the same picture.
 *
 * `differences.json` names each picture that can't be the same, `p-dialog-2`
 * as it is first drawn or `p-dialog-2 open`, with the reason in one sentence.
 * The pictures of any other that differs are written to `__shots__/`.
 *
 * The day is always the same one, so an example that shows today's date draws
 * the same picture on any other.
 */
import { AnchoredToastProvider, ToastProvider } from "#ui/toast"
import type { ComponentType, ReactNode } from "react"
import { beforeEach, expect, vi } from "vitest"
import { commands } from "vitest/browser"
import { ComponentPreview } from "../../docs/src/components/ComponentPreview.ts"
import { makeExample, type Particle } from "../../docs/src/lib/example.ts"
import { parity, type ParityResult } from "../support/parity.tsx"
import differences from "./differences.json"

export interface Frame {
  readonly align?: "start" | "center" | "end" | undefined
  readonly class?: string | undefined
}

const particles = import.meta.glob<{ readonly Particle: Particle }>("../../docs/src/particles/*.ts")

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

export const differing: Readonly<Record<string, string>> = differences
/** Every example of the docs. */
export const names = Object.keys(particles).map((path) => path.replace(/^.*\/|\.ts$/g, ""))

export const alignOf = (text: string): Frame["align"] => /\balign="(start|end)"/.exec(text)?.[1] as Frame["align"]

/** How coss's docs draw the frame of an example. */
export const frameOf = (name: string): Frame => ({
  align: Object.values(cossPages)
    .flatMap((page) => page.match(/<ComponentPreview[^>]*>/g) ?? [])
    .filter((element) => element.includes(`"${name}"`))
    .map(alignOf)
    .find((align) => align !== undefined),
  class: registry.find((item) => item.name === name)?.meta?.className
})

const isVisible = (body: HTMLElement, selector: string) =>
  Array.from(body.querySelectorAll(selector)).some((element) => element.checkVisibility())

/** Something a reader does to an example. */
export interface Interaction {
  /** What it is done to: the first of these in the example. */
  readonly target: string
  readonly act: (target: Element) => Promise<unknown>
  /** What it shows, when that comes later. */
  readonly shows?: string | undefined
}

/** Draws an example on both sides, and does one thing to it. */
export const compare = async (name: string, interaction?: Interaction) => {
  const { Particle } = await particles[`../../docs/src/particles/${name}.ts`]!()
  const { default: Coss } = await cossParticles[`../../reference/apps/ui/registry/default/particles/${name}.tsx`]!()
  const frame = frameOf(name)
  const example = makeExample(Particle)
  const shows = interaction?.shows
  return parity({
    reference: <CossPreview align={frame.align} className={frame.class} component={<Coss />} source={null} />,
    effect: (h) =>
      ToastProvider(h, {
        children: [
          AnchoredToastProvider(h, {
            children: [ComponentPreview(h, {
              props: { ...frame, code: { colors: [], isSource: true, language: "ts", lines: [] } },
              slots: { example: example(h, {}) }
            })]
          })
        ]
      }),
    interact: interaction && (async (body) => {
      await interaction.act(body.querySelector(`[data-slot=preview] ${interaction.target}`)!)
    }),
    until: shows === undefined ? undefined : (body) => isVisible(body, shows)
  })
}

/** Expects the same picture, unless `differences.json` names it. */
export const check = async (picture: string, { pixels, saveShots }: ParityResult) => {
  if (picture in differing) {
    expect(pixels, `${picture} is the same picture: take it out of differences.json`).not.toEqual([])
    return
  }
  const file = picture.replaceAll(" ", "-")
  if (pixels.length > 0) await saveShots(file)
  expect(pixels, `${picture}: look at __shots__/${file}-{reference,effect,diff}.png`).toEqual([])
}

await commands.drawPhotos()

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 2, 18, 12), toFake: ["Date"] })
  // What a form answers with. The browser would hold the page until it is closed.
  vi.spyOn(window, "alert").mockImplementation(() => undefined)
  return () => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  }
})
