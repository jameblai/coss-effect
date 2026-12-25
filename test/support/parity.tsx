/**
 * The parity harness: renders a coss ui (React + Base UI) tree and its
 * Effect UI port in the same browser, under one Tailwind stylesheet
 * (`parity.css`), and reports how what the two draw differs.
 *
 * The port is kit-first: its elements, attributes and structure are the
 * kit's. What must be the same is the picture. Two lists say whether it is,
 * and every test asserts both:
 *
 * - `pixels`: a screenshot of the port's page against one of the
 *   reference's, the whole viewport, top layer included. Empty, or one line
 *   with how many pixels differ and where. Always empty:
 *   `expect(result.pixels).toEqual([])`. An edge smoothed differently is the
 *   same edge, and an element drawn less than a pixel from the reference's,
 *   at the same size, is lined up with it before the photograph (the kit
 *   places popups on whole pixels). `await result.saveShots("name")` writes
 *   both pictures and their difference to `__shots__/` for you to look at.
 * - `rendered`: for the elements that stand for each other, every computed
 *   style property of the element, its `::before` and its `::after`, and
 *   its box on the screen. Elements pair by position where the two trees
 *   have the same shape, and by `data-slot`, in document order, where they
 *   part. Empty: `expect(result.rendered).toEqual([])`, or pinned with
 *   `toMatchInlineSnapshot` when every line is something the kit owns and a
 *   user cannot see. It catches what a screenshot doesn't: a cursor, a
 *   colour a shade off, an element one pixel out of place, what is covered
 *   or scrolled out of view. A box of the same size less than a pixel off
 *   is not listed. An element with no counterpart on the other side is not
 *   compared here at all: only `pixels` sees it. The list stops at 40 lines
 *   with `… and N more`: a snapshot never holds that line, split the case.
 *
 * Two more lists are there to read while debugging, and are not asserted:
 * `design` (a `class`, a `data-slot`, a text node or the shape of the tree
 * that differs) and `deviations` (every other attribute, tag and inline
 * style that differs).
 *
 * The reference's `interact` runs inside React's `act`: its state updates and
 * effects are flushed when `interact` returns, not during it. Wait there for
 * an event, not for the DOM it leads to, and drive behaviour that takes
 * several steps in a behaviour test.
 */
import "./parity.css"
import { Effect, Exit, Schema, Scope } from "effect"
import { BrowserHost, Html } from "effect/ui/html"
import type { ReactNode } from "react"
import { act } from "react"
import { createRoot } from "react-dom/client"
import { commands, page } from "vitest/browser"
import { parkPointer } from "./pointer.ts"
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

export interface ParityOptions {
  /** The coss ui tree, as its docs would write it. */
  readonly reference: ReactNode
  /** The same tree drawn with this library. Message type is `never`: pass no `onPress` and return `undefined` from `onEmit`. */
  readonly effect: (h: Html.H<never>) => unknown
  /**
   * Narrows `rendered` to these subtrees (the first match of each selector
   * on both sides) instead of the whole document. `pixels` always compares
   * the whole page.
   */
  readonly scope?: string | ReadonlyArray<string> | undefined
  /** Runs after both sides have mounted, on each side's `document.body`, to click or type before the comparison. */
  readonly interact?: ((body: HTMLElement) => void | Promise<void>) | undefined
  /** Waits, on each side after `interact`, for what comes later: a popup that opens after a hover. Fails after 5 seconds. */
  readonly until?: ((body: HTMLElement) => boolean) | undefined
  /** Elements replaced by their children before comparing. Every hit is listed in `deviations`. */
  readonly unwrap?: { readonly reference?: ReadonlyArray<string>; readonly effect?: ReadonlyArray<string> } | undefined
  /** Elements dropped before comparing. Every hit is listed in `deviations`. */
  readonly remove?: { readonly reference?: ReadonlyArray<string>; readonly effect?: ReadonlyArray<string> } | undefined
}

export interface ParityResult {
  /** Differences in class, `data-slot`, text or tree shape. For debugging. */
  readonly design: ReadonlyArray<string>
  /** Every other difference in attributes, tags and inline styles. For debugging. */
  readonly deviations: ReadonlyArray<string>
  /** Differences in computed styles and boxes between paired elements. Empty, or pinned when the kit owns every line. */
  readonly rendered: ReadonlyArray<string>
  /**
   * Where a screenshot of the port differs from one of the reference: empty,
   * or one line. Must be empty. An element the port draws less than a pixel
   * away from the reference's, at the same size, is moved onto it first (the
   * kit places popups on whole pixels): `rendered` still lists its box.
   */
  readonly pixels: ReadonlyArray<string>
  /**
   * For debugging: writes both screenshots and their difference (in red, over
   * the reference greyed out) to `__shots__/<name>-{reference,effect,diff}.png`
   * in the project folder. Look at them, then take the call out again.
   */
  readonly saveShots: (name: string) => Promise<void>
  /** The reference document's HTML, for debugging. */
  readonly referenceHtml: string
  /** The Effect UI document's HTML, for debugging. */
  readonly effectHtml: string
}

const settle = async (): Promise<void> => {
  for (let index = 0; index < 3; index++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
  }
}

/** Waits for `until`, a few frames at a time, so React can draw between them. */
const waitFor = async (until: ParityOptions["until"], frames: () => Promise<void>): Promise<void> => {
  if (until === undefined) return
  const deadline = performance.now() + 5000
  while (!until(document.body)) {
    if (performance.now() > deadline) throw new Error("What `until` waits for didn't come")
    await frames()
  }
}

const freshContainer = async (): Promise<HTMLElement> => {
  document.documentElement.removeAttribute("data-motion")
  document.body.innerHTML = ""
  await parkPointer()
  for (const attribute of Array.from(document.body.attributes)) document.body.removeAttribute(attribute.name)
  const container = document.createElement("div")
  container.id = "root"
  document.body.append(container)
  return container
}

const snapshot = (): HTMLElement => document.body.cloneNode(true) as HTMLElement

// --- measuring ----------------------------------------------------------------

interface Measure {
  /** The box on the screen: `x,y width×height`, in CSS pixels. */
  readonly box: string
  readonly rect: DOMRect
  /** Computed styles of the element, its `::before` and its `::after` (when they are drawn). */
  readonly styles: Readonly<Record<"" | "::before" | "::after", ReadonlyMap<string, string> | undefined>>
}

const measureAttribute = "data-parity-node"
// On an element that isn't drawn: a closed popup the kit keeps in the page.
const undrawnAttribute = "data-parity-undrawn"

// Not differences. The first three are set by `parity.css` so nothing is caught
// mid-transition. `anchor-name` is a name for other rules to use and draws nothing:
// what it places shows in that element's own box.
const unmeasured = new Set(["transition-duration", "transition-delay", "animation-play-state", "anchor-name"])

const computed = (element: Element, pseudo: "" | "::before" | "::after"): ReadonlyMap<string, string> | undefined => {
  const style = getComputedStyle(element, pseudo === "" ? null : pseudo)
  if (pseudo !== "" && (style.content === "none" || style.content === "normal")) return undefined
  const out = new Map<string, string>()
  // The browser lists an element's variables in an order that changes from run to run: by name, after the rest.
  const variables: Array<string> = []
  for (let index = 0; index < style.length; index++) {
    const property = style[index]!
    if (property.startsWith("--")) variables.push(property)
    else if (!unmeasured.has(property)) out.set(property, style.getPropertyValue(property))
  }
  for (const property of variables.sort()) out.set(property, style.getPropertyValue(property))
  return out
}

const round = (value: number): number => Math.round(value * 100) / 100

/** Tags every element of the document and records what the browser drew for it. */
const measure = (): ReadonlyArray<Measure> =>
  Array.from(document.body.querySelectorAll("*")).map((element, index) => {
    element.setAttribute(measureAttribute, String(index))
    if (!element.checkVisibility() && getComputedStyle(element).display !== "contents") {
      element.setAttribute(undrawnAttribute, "")
    }
    const rect = element.getBoundingClientRect()
    return {
      rect,
      box: `${round(rect.x)},${round(rect.y)} ${round(rect.width)}×${round(rect.height)}`,
      styles: {
        "": computed(element, ""),
        "::before": computed(element, "::before"),
        "::after": computed(element, "::after")
      }
    }
  })

interface Rendered {
  readonly body: HTMLElement
  readonly html: string
  readonly measures: ReadonlyArray<Measure>
  readonly shot: ImageData
}

/**
 * What is on the screen now, as pixels: the whole viewport, top layer
 * included. The text caret is hidden. The picture is taken of a transparent
 * box over the viewport, outside `<body>`, so the page is not scrolled to
 * whatever is photographed.
 */
const screenshot = async (): Promise<ImageData> => {
  const viewport = document.createElement("div")
  viewport.style.cssText = "position: fixed; inset: 0; pointer-events: none"
  document.documentElement.append(viewport)
  const base64 = await page.screenshot({ element: viewport, save: false }).finally(() => viewport.remove())
  const image = new Image()
  image.src = `data:image/png;base64,${base64}`
  await image.decode()
  const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight)
  const context = canvas.getContext("2d", { willReadFrequently: true })!
  context.drawImage(image, 0, 0)
  return context.getImageData(0, 0, canvas.width, canvas.height)
}

// A channel may be off by this much before a pixel counts as different.
const channelTolerance = 4

const differs = (expected: Uint8ClampedArray, actual: Uint8ClampedArray, index: number): boolean =>
  Math.abs(expected[index]! - actual[index]!) > channelTolerance ||
  Math.abs(expected[index + 1]! - actual[index + 1]!) > channelTolerance ||
  Math.abs(expected[index + 2]! - actual[index + 2]!) > channelTolerance

/** Whether a pixel's colour lies between the darkest and the lightest of the other picture's pixels around the same place. */
const nearby = (pixel: Uint8ClampedArray, other: ImageData, x: number, y: number, index: number): boolean => {
  for (let channel = 0; channel < 3; channel++) {
    let low = 255
    let high = 0
    for (let dy = -1; dy <= 1; dy++) {
      const row = y + dy
      if (row < 0 || row >= other.height) continue
      for (let dx = -1; dx <= 1; dx++) {
        const column = x + dx
        if (column < 0 || column >= other.width) continue
        const value = other.data[(row * other.width + column) * 4 + channel]!
        if (value < low) low = value
        if (value > high) high = value
      }
    }
    const value = pixel[index + channel]!
    if (value < low - channelTolerance || value > high + channelTolerance) return false
  }
  return true
}

const pngOf = async (image: ImageData): Promise<string> => {
  const canvas = new OffscreenCanvas(image.width, image.height)
  canvas.getContext("2d")!.putImageData(image, 0, 0)
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer())
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

const saveShots = (reference: ImageData, effect: ImageData) => async (name: string): Promise<void> => {
  const diff = new ImageData(new Uint8ClampedArray(reference.data), reference.width, reference.height)
  const same = reference.width === effect.width && reference.height === effect.height
  for (let index = 0; index < diff.data.length; index += 4) {
    const x = (index / 4) % reference.width
    const y = Math.floor(index / 4 / reference.width)
    if (
      same && differs(reference.data, effect.data, index) &&
      !(nearby(reference.data, effect, x, y, index) && nearby(effect.data, reference, x, y, index))
    ) {
      diff.data.set([255, 0, 0, 255], index)
    } else {
      const grey = 255 - (255 - (diff.data[index]! + diff.data[index + 1]! + diff.data[index + 2]!) / 3) / 4
      diff.data.set([grey, grey, grey, 255], index)
    }
  }
  for (const [kind, image] of [["reference", reference], ["effect", effect], ["diff", diff]] as const) {
    await commands.writeFile(`__shots__/${name}-${kind}.png`, await pngOf(image), "base64")
  }
}

/**
 * Compares two screenshots: nothing, or one line with how many pixels differ
 * and where. A pixel differs when its colour is not found, nor lies between
 * those found, within one pixel of the same place in the other picture: an
 * edge that is smoothed differently is the same edge.
 */
const comparePixels = (reference: ImageData, effect: ImageData): ReadonlyArray<string> => {
  if (reference.width !== effect.width || reference.height !== effect.height) {
    return [`screenshot ${reference.width}×${reference.height} is ${effect.width}×${effect.height}`]
  }
  const expected = reference.data
  const actual = effect.data
  let count = 0
  let left = Infinity
  let top = Infinity
  let right = -1
  let bottom = -1
  for (let index = 0; index < expected.length; index += 4) {
    if (!differs(expected, actual, index)) continue
    const x = (index / 4) % reference.width
    const y = Math.floor(index / 4 / reference.width)
    if (nearby(expected, effect, x, y, index) && nearby(actual, reference, x, y, index)) continue
    count++
    if (x < left) left = x
    if (x > right) right = x
    if (y < top) top = y
    if (y > bottom) bottom = y
  }
  return count === 0
    ? []
    : [`${count} pixels differ, within ${right - left + 1}×${bottom - top + 1} at ${left},${top}`]
}

// Form state and the focus live in properties, which a clone and `innerHTML` lose: write them down as attributes first.
const recordProperties = (): void => {
  // Which element has the focus is state too: the two sides must have it on the same one.
  const focused = document.activeElement
  if (focused !== null && focused !== document.body) focused.setAttribute("prop:focused", "true")
  for (const element of Array.from(document.body.querySelectorAll("input, textarea, select"))) {
    const field = element as HTMLInputElement
    if (field.type === "checkbox" || field.type === "radio") {
      field.setAttribute("prop:checked", String(field.checked))
    } else if (field.type !== "hidden" && field.type !== "file") {
      field.setAttribute("prop:value", field.value)
    }
  }
}

const renderReference = async (
  node: ReactNode,
  { interact, until }: ParityOptions
): Promise<Rendered> => {
  const container = await freshContainer()
  const root = createRoot(container)
  try {
    await act(async () => {
      root.render(node)
    })
    await act(settle)
    if (interact !== undefined) {
      await act(async () => {
        await interact(document.body)
      })
      await act(settle)
    }
    await waitFor(until, () => act(settle))
    const html = document.body.innerHTML
    const shot = await screenshot()
    recordProperties()
    const measures = measure()
    return { body: snapshot(), html, measures, shot }
  } finally {
    await act(async () => {
      root.unmount()
    })
  }
}

const renderEffect = async (
  view: ParityOptions["effect"],
  { interact, until }: ParityOptions,
  beforeShot: (body: HTMLElement, measures: ReadonlyArray<Measure>) => void
): Promise<Rendered> => {
  const container = await freshContainer()
  const Host = Html.component({
    name: "Host",
    model: Schema.Struct({}),
    message: Schema.Never
  }).make({
    init: () => ({}),
    update: ($) => $.model,
    view: (h) => view(h as never) as never
  })
  const scope = Effect.runSync(Scope.make())
  try {
    await Effect.runPromise(
      BrowserHost.mountEffect(Host as never, {} as never, container, { head: false }).pipe(
        Scope.provide(scope)
      ) as Effect.Effect<unknown>
    )
    await settle()
    if (interact !== undefined) {
      await interact(document.body)
      await settle()
    }
    await waitFor(until, settle)
    const html = document.body.innerHTML
    recordProperties()
    const measures = measure()
    const body = snapshot()
    beforeShot(body, measures)
    return { body, html, measures, shot: await screenshot() }
  } finally {
    await Effect.runPromise(Scope.close(scope, Exit.void))
  }
}

// --- normalising ------------------------------------------------------------

type Side = "reference" | "effect"

const describe = (element: Element): string => {
  const attributes = Array.from(element.attributes)
    .filter((attribute) => attribute.name !== "class" && attribute.name !== "style" && attribute.name !== "id")
    .filter((attribute) => !attribute.name.startsWith("data-base-ui-") && attribute.name !== measureAttribute)
    .map((attribute) => (attribute.value === "" ? attribute.name : `${attribute.name}="${shorten(attribute.value)}"`))
  return `<${[element.tagName.toLowerCase(), ...attributes].join(" ")}>`
}

const shorten = (value: string): string =>
  generatedId.test(value) ? "…" : value.length > 40 ? `${value.slice(0, 40)}…` : value

const generatedId = /(^|[\s"])(base-ui-)?_r_\w+_|_1b_Host/

/**
 * Nodes that only carry behaviour, never looks: they are dropped from both
 * sides, silently, so trees line up.
 */
const isPlumbing = (element: Element): boolean => {
  const tag = element.tagName.toLowerCase()
  if (tag === "input" && element.getAttribute("type") === "hidden") return true
  // Base UI's visually hidden native control next to a custom one.
  if (
    (tag === "input" || tag === "select" || tag === "textarea") && element.getAttribute("aria-hidden") === "true"
  ) return true
  if (element.hasAttribute("data-base-ui-focus-guard")) return true
  // A transparent layer over the page that takes presses: Base UI's internal backdrop, the kit's blocker.
  if (
    element.getAttribute("role") === "presentation" && element.childNodes.length === 0 &&
    !element.hasAttribute("class") && !element.hasAttribute("data-slot") &&
    /position:\s*fixed/.test(element.getAttribute("style") ?? "") &&
    /inset:\s*0/.test(element.getAttribute("style") ?? "")
  ) return true
  return false
}

const prepare = (
  body: HTMLElement,
  side: Side,
  options: ParityOptions,
  deviations: Array<string>
): void => {
  for (const element of Array.from(body.querySelectorAll("*"))) {
    if (isPlumbing(element)) element.remove()
  }
  // A textarea's text child is its initial value, which `prop:value` already holds.
  for (const textarea of Array.from(body.querySelectorAll("textarea"))) textarea.textContent = ""
  for (const selector of options.remove?.[side] ?? []) {
    for (const element of Array.from(body.querySelectorAll(selector))) {
      deviations.push(`${side} only: ${describe(element)} (removed by "${selector}")`)
      element.remove()
    }
  }
  for (const selector of options.unwrap?.[side] ?? []) {
    for (const element of Array.from(body.querySelectorAll(selector))) {
      deviations.push(`${side} only: wrapper ${describe(element)} (unwrapped by "${selector}")`)
      element.replaceWith(...Array.from(element.childNodes))
    }
  }
  const walker = body.ownerDocument.createTreeWalker(body, 128 /* NodeFilter.SHOW_COMMENT */)
  const comments: Array<Node> = []
  while (walker.nextNode() !== null) comments.push(walker.currentNode)
  for (const comment of comments) comment.parentNode?.removeChild(comment)
  body.normalize()
}

const label = (element: Element): string => {
  const slot = element.getAttribute("data-slot")
  const name = slot ?? element.tagName.toLowerCase()
  const parent = element.parentElement
  if (parent === null) return name
  const same = Array.from(parent.children).filter((sibling) =>
    (sibling.getAttribute("data-slot") ?? sibling.tagName.toLowerCase()) === name
  )
  return same.length > 1 ? `${name}[${same.indexOf(element) + 1}]` : name
}

const pathOf = (element: Element, root: Element): string => {
  const parts: Array<string> = []
  let current: Element | null = element
  while (current !== null && current !== root && current.tagName.toLowerCase() !== "body") {
    if (current.id !== "root") parts.unshift(label(current))
    current = current.parentElement
  }
  return parts.join(" > ") || "(root)"
}

const idReferences = new Set([
  "for",
  "form",
  "list",
  "popovertarget",
  "aria-labelledby",
  "aria-describedby",
  "aria-controls",
  "aria-owns",
  "aria-activedescendant",
  "aria-details",
  "aria-errormessage"
])

const nativelyFocusable = new Set(["button", "input", "select", "textarea", "a", "summary"])

const styleOf = (value: string): string =>
  value
    .split(";")
    .map((declaration) => declaration.trim())
    .filter((declaration) => declaration !== "")
    .map((declaration) => {
      const index = declaration.indexOf(":")
      return `${declaration.slice(0, index).trim()}: ${declaration.slice(index + 1).trim()}`
    })
    .sort()
    .join("; ")

const declarationsOf = (style: string | undefined): Map<string, string> =>
  new Map(
    (style ?? "").split("; ").filter((declaration) => declaration !== "").map((declaration) => {
      const index = declaration.indexOf(": ")
      return [declaration.slice(0, index), declaration.slice(index + 2)] as const
    })
  )

type Pairs = Map<Element, Element>

const targetOf = (body: HTMLElement, token: string): Element | undefined =>
  Array.from(body.querySelectorAll("[id]")).find((candidate) => candidate.id === token)

/**
 * The attributes of an element that are compared, by name. An id reference
 * (`for`, `aria-labelledby`...) becomes the elements it points at.
 */
const attributesOf = (
  element: Element,
  body: HTMLElement
): { readonly values: Map<string, string>; readonly targets: Map<string, ReadonlyArray<Element | undefined>> } => {
  const values = new Map<string, string>()
  const targets = new Map<string, ReadonlyArray<Element | undefined>>()
  const tag = element.tagName.toLowerCase()
  for (const { name, value } of Array.from(element.attributes)) {
    if (name === "class" || name === "data-slot" || name === measureAttribute || name === undrawnAttribute) continue
    if (name.startsWith("data-base-ui-") || name.startsWith("data-floating-ui-")) continue
    if (name === "tabindex" && value === "0" && nativelyFocusable.has(tag)) continue
    if (name === "id") {
      values.set(name, "(generated)")
      continue
    }
    if (name === "style") {
      const style = styleOf(value)
      if (style !== "") values.set(name, style)
      continue
    }
    if (idReferences.has(name)) {
      const found = value.split(/\s+/).filter((token) => token !== "").map((token) => targetOf(body, token))
      targets.set(name, found)
      values.set(name, found.map((target) => (target === undefined ? "(missing)" : `@${label(target)}`)).join(" "))
      continue
    }
    // A generated id in any other attribute is one side's private bookkeeping, such as `data-dialog-trigger`.
    if (generatedId.test(value)) continue
    values.set(name, value)
  }
  return { values, targets }
}

/** The class attribute, without the private classes Base UI adds for its own injected stylesheet. */
const classOf = (element: Element): string | null => {
  const value = element.getAttribute("class")
  if (value === null) return null
  const tokens = value.split(/\s+/).filter((token) => token !== "" && !token.startsWith("base-ui-"))
  return tokens.length === 0 ? null : tokens.join(" ")
}

const signature = (node: Node): string =>
  node.nodeType === 3
    ? JSON.stringify(node.textContent)
    : label(node as Element)

const shapeOf = (element: Element): ReadonlyArray<string> => Array.from(element.childNodes).map(signature)

const slotted = (root: Element): Map<string, Array<Element>> => {
  const out = new Map<string, Array<Element>>()
  for (const element of Array.from(root.querySelectorAll("[data-slot]"))) {
    const slot = element.getAttribute("data-slot")!
    const group = out.get(slot)
    if (group === undefined) out.set(slot, [element])
    else group.push(element)
  }
  return out
}

/**
 * Walks both trees together and records which element stands for which.
 * Where the shapes agree, children pair by position. Where they part, the
 * elements below that carry the same `data-slot` still pair, in document
 * order, when both sides have as many of them.
 */
const pair = (reference: Element, effect: Element, pairs: Pairs, taken: Set<Element> = new Set()): void => {
  pairs.set(reference, effect)
  taken.add(effect)
  if (shapeOf(reference).join("\u0000") === shapeOf(effect).join("\u0000")) {
    const effectChildren = Array.from(effect.childNodes)
    Array.from(reference.childNodes).forEach((child, index) => {
      if (child.nodeType === 1) pair(child as Element, effectChildren[index] as Element, pairs, taken)
    })
    return
  }
  const others = slotted(effect)
  const drawn = (elements: ReadonlyArray<Element>) =>
    elements.filter((element) => !element.hasAttribute(undrawnAttribute))
  for (const [slot, every] of slotted(reference)) {
    let group: ReadonlyArray<Element> = every
    let other: ReadonlyArray<Element> = others.get(slot) ?? []
    // One side keeps its closed popups in the page: the drawn ones stand for each other.
    if (other.length !== group.length) {
      group = drawn(group)
      other = drawn(other)
    }
    if (other.length !== group.length) continue
    group.forEach((element, index) => {
      const match = other[index]!
      if (!pairs.has(element) && !taken.has(match)) pair(element, match, pairs, taken)
    })
  }
}

const compare = (
  reference: Element,
  effect: Element,
  roots: { readonly reference: HTMLElement; readonly effect: HTMLElement },
  pairs: Pairs,
  design: Array<string>,
  deviations: Array<string>,
  top: boolean
): void => {
  const path = pathOf(reference, roots.reference)
  if (!top) {
    const referenceTag = reference.tagName.toLowerCase()
    const effectTag = effect.tagName.toLowerCase()
    if (referenceTag !== effectTag) deviations.push(`${path}: tag <${referenceTag}> is <${effectTag}>`)
    const referenceClass = classOf(reference)
    const effectClass = classOf(effect)
    if (referenceClass !== effectClass) {
      design.push(`${path}: class differs\n  reference: ${referenceClass}\n  effect:    ${effectClass}`)
    }
    const referenceSlot = reference.getAttribute("data-slot")
    const effectSlot = effect.getAttribute("data-slot")
    if (referenceSlot !== effectSlot) {
      design.push(`${path}: data-slot differs: reference ${referenceSlot}, effect ${effectSlot}`)
    }
    const expected = attributesOf(reference, roots.reference)
    const actual = attributesOf(effect, roots.effect)
    const names = Array.from(new Set([...expected.values.keys(), ...actual.values.keys()])).sort()
    for (const name of names) {
      const expectedValue = expected.values.get(name)
      const actualValue = actual.values.get(name)
      const expectedTargets = expected.targets.get(name)
      const actualTargets = actual.targets.get(name)
      if (expectedTargets !== undefined && actualTargets !== undefined) {
        // Two references agree when they point at elements that stand for each other.
        const same = expectedTargets.length === actualTargets.length &&
          expectedTargets.every((target, index) => {
            const other = actualTargets[index]
            if (target === undefined || other === undefined) return target === other
            const paired = pairs.get(target)
            return paired === undefined ? label(target) === label(other) : paired === other
          })
        if (same) continue
      } else if (expectedValue === actualValue) continue
      const show = (value: string | undefined) => (value === undefined ? "(absent)" : JSON.stringify(value))
      if (name === "style") {
        // One line per declaration that differs.
        const expectedStyle = declarationsOf(expectedValue)
        const actualStyle = declarationsOf(actualValue)
        const properties = Array.from(new Set([...expectedStyle.keys(), ...actualStyle.keys()])).sort()
        for (const property of properties) {
          if (expectedStyle.get(property) === actualStyle.get(property)) continue
          deviations.push(
            `${path}: style ${property} ${show(expectedStyle.get(property))} is ${show(actualStyle.get(property))}`
          )
        }
        continue
      }
      deviations.push(`${path}: ${name} ${show(expectedValue)} is ${show(actualValue)}`)
    }
  }
  const referenceShape = shapeOf(reference)
  const effectShape = shapeOf(effect)
  if (referenceShape.join("\u0000") !== effectShape.join("\u0000")) {
    design.push(
      `${path}: children differ\n  reference: [${referenceShape.join(", ")}]\n  effect:    [${effectShape.join(", ")}]`
    )
    return
  }
  const effectChildren = Array.from(effect.childNodes)
  Array.from(reference.childNodes).forEach((child, index) => {
    if (child.nodeType === 1) {
      compare(child as Element, effectChildren[index] as Element, roots, pairs, design, deviations, false)
    }
  })
}

/**
 * Moves each element the port drew less than a pixel away from the
 * reference's, at the same size, onto it, in the live document, so the
 * screenshots can be compared pixel by pixel. The kit places popups on whole
 * pixels where the reference places them on fractions.
 */
const align = (
  pairs: Pairs,
  measures: { readonly reference: ReadonlyArray<Measure>; readonly effect: ReadonlyArray<Measure> }
): void => {
  const moved: Array<Element> = []
  const ordered = Array.from(pairs).sort(([, a], [, b]) =>
    a === b ? 0 : (a.compareDocumentPosition(b) & 4 /* Node.DOCUMENT_POSITION_FOLLOWING */) !== 0 ? -1 : 1
  )
  for (const [reference, effect] of ordered) {
    if (moved.some((element) => element.contains(effect))) continue
    const index = effect.getAttribute(measureAttribute)
    const expected = measures.reference[Number(reference.getAttribute(measureAttribute))]?.rect
    const actual = measures.effect[Number(index)]?.rect
    if (index === null || expected === undefined || actual === undefined) continue
    const dx = expected.x - actual.x
    const dy = expected.y - actual.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 1 / 128 || !lessThanAPixelOff(expected, actual)) continue
    const live = document.querySelector(`[${measureAttribute}="${index}"]`)
    if (!(live instanceof HTMLElement)) continue
    const style = getComputedStyle(live)
    const moves = (delta: number): boolean => Math.abs(delta) >= 1 / 128
    if (style.position === "static" || style.position === "relative") {
      // An offset in the layout is drawn as a fractional position is. A transform is not.
      const relative = style.position === "relative"
      live.style.position = "relative"
      if (moves(dx)) live.style.left = `${(relative ? Number.parseFloat(style.left) || 0 : 0) + dx}px`
      if (moves(dy)) live.style.top = `${(relative ? Number.parseFloat(style.top) || 0 : 0) + dy}px`
    } else if (style.position === "absolute" || style.position === "fixed") {
      // Its size is fixed first: a box that shrinks to fit would be laid out again in the room the margin leaves.
      live.style.width = style.width
      live.style.height = style.height
      if (moves(dx)) live.style.marginLeft = `${(Number.parseFloat(style.marginLeft) || 0) + dx}px`
      if (moves(dy)) live.style.marginTop = `${(Number.parseFloat(style.marginTop) || 0) + dy}px`
    } else continue
    moved.push(effect)
  }
}

/** The same size, and less than a pixel apart: where the kit's whole-pixel placement puts a popup. */
const lessThanAPixelOff = (expected: DOMRect, actual: DOMRect): boolean =>
  Math.abs(expected.width - actual.width) <= 0.02 && Math.abs(expected.height - actual.height) <= 0.02 &&
  Math.abs(expected.x - actual.x) < 1 && Math.abs(expected.y - actual.y) < 1

const renderedLimit = 40

/** Compares what the browser drew for every pair of elements, in document order. */
const compareRendered = (
  pairs: Pairs,
  roots: { readonly reference: HTMLElement; readonly effect: HTMLElement },
  measures: { readonly reference: ReadonlyArray<Measure>; readonly effect: ReadonlyArray<Measure> },
  within: ReadonlyArray<Element> | undefined
): ReadonlyArray<string> => {
  const out: Array<string> = []
  // What was reported for an element, so an inherited value isn't reported again for each descendant.
  const reported = new Map<Element, Set<string>>()
  const ordered = Array.from(roots.reference.querySelectorAll("*")).filter((element) =>
    pairs.has(element) && element.id !== "root" &&
    (within === undefined || within.some((scope) => scope === element || scope.contains(element)))
  )
  for (const reference of ordered) {
    const effect = pairs.get(reference)!
    const expected = measures.reference[Number(reference.getAttribute(measureAttribute))]
    const actual = measures.effect[Number(effect.getAttribute(measureAttribute))]
    if (expected === undefined || actual === undefined) continue
    // A closed popup both sides keep in the page: nobody sees it.
    if (reference.hasAttribute(undrawnAttribute) && effect.hasAttribute(undrawnAttribute)) continue
    const path = pathOf(reference, roots.reference)
    const mine = new Set<string>()
    reported.set(reference, mine)
    const inherited = reference.parentElement === null ? undefined : reported.get(reference.parentElement)
    for (const pseudo of ["", "::before", "::after"] as const) {
      const expectedStyle = expected.styles[pseudo]
      const actualStyle = actual.styles[pseudo]
      if (expectedStyle === undefined && actualStyle === undefined) continue
      if (expectedStyle === undefined || actualStyle === undefined) {
        out.push(
          `${path}${pseudo}: ${expectedStyle === undefined ? "not drawn" : "drawn"} is ${
            actualStyle === undefined ? "not drawn" : "drawn"
          }`
        )
        continue
      }
      // Properties that differ in the same way share a line: `color` and the many that follow it.
      const groups = new Map<string, Array<string>>()
      const noOutline = expectedStyle.get("outline-style") === "none" && actualStyle.get("outline-style") === "none"
      for (const [property, value] of expectedStyle) {
        const other = actualStyle.get(property)
        if (other === value) continue
        // The width, colour and offset of an outline neither side draws.
        if (noOutline && property.startsWith("outline-")) continue
        const change = `${JSON.stringify(value)} is ${JSON.stringify(other)}`
        const entry = `${property} ${change}`
        if (pseudo === "") mine.add(entry)
        // A pseudo-element inherits from its element, an element from its parent.
        if ((pseudo === "" ? inherited : mine)?.has(entry) === true) continue
        const group = groups.get(change)
        if (group === undefined) groups.set(change, [property])
        else group.push(property)
      }
      for (const [change, properties] of groups) out.push(`${path}${pseudo}: ${properties.join(", ")} ${change}`)
    }
    if (expected.box !== actual.box && !lessThanAPixelOff(expected.rect, actual.rect)) {
      out.push(`${path}: box ${expected.box} is ${actual.box}`)
    }
  }
  return out.length > renderedLimit
    ? [...out.slice(0, renderedLimit), `… and ${out.length - renderedLimit} more`]
    : out
}

/**
 * Renders both trees and compares them. See the module documentation for
 * what lands in `design` and what in `deviations`.
 */
export const parity = async (options: ParityOptions): Promise<ParityResult> => {
  const reference = await renderReference(options.reference, options)
  const design: Array<string> = []
  const deviations: Array<string> = []
  prepare(reference.body, "reference", options, deviations)
  const scopes = options.scope === undefined
    ? undefined
    : typeof options.scope === "string"
    ? [options.scope]
    : options.scope
  const pairs: Pairs = new Map()
  const found: Array<readonly [Element, Element]> = []
  const effect = await renderEffect(options.effect, options, (body, measures) => {
    prepare(body, "effect", options, deviations)
    if (scopes === undefined) {
      // The Effect view returns one node: compare what is inside the mount point on each side.
      pair(reference.body, body, pairs)
    } else {
      for (const selector of scopes) {
        const expected = reference.body.querySelector(selector)
        const actual = body.querySelector(selector)
        if (expected === null || actual === null) {
          design.push(
            `scope "${selector}": ${expected === null ? "missing in reference" : "found in reference"}, ${
              actual === null ? "missing in effect" : "found in effect"
            }`
          )
          continue
        }
        pair(expected, actual, pairs)
        found.push([expected, actual])
      }
    }
    // The whole page is photographed, whatever `scope` narrows `rendered` to.
    const page: Pairs = scopes === undefined ? pairs : new Map()
    if (scopes !== undefined) pair(reference.body, body, page)
    align(page, { reference: reference.measures, effect: measures })
  })
  const roots = { reference: reference.body, effect: effect.body }
  const measures = { reference: reference.measures, effect: effect.measures }
  if (scopes === undefined) compare(reference.body, effect.body, roots, pairs, design, deviations, true)
  else for (const [expected, actual] of found) compare(expected, actual, roots, pairs, design, deviations, false)
  return {
    design,
    deviations,
    rendered: compareRendered(
      pairs,
      roots,
      measures,
      scopes === undefined ? undefined : found.map(([expected]) => expected)
    ),
    pixels: comparePixels(reference.shot, effect.shot),
    saveShots: saveShots(reference.shot, effect.shot),
    referenceHtml: reference.html,
    effectHtml: effect.html
  }
}
