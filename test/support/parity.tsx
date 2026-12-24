/**
 * The parity harness: renders a coss ui (React + Base UI) tree and its
 * Effect UI port into the same DOM implementation, and reports how the two
 * documents differ.
 *
 * A comparison yields three lists:
 *
 * - `design`: differences that change how the component looks. A `class`
 *   string, a `data-slot`, a text node or the shape of the element tree.
 *   This list must always be empty: `expect(result.design).toEqual([])`.
 * - `deviations`: every other difference. A tag the kit fixes, a `role`, an
 *   `aria-*` or `data-*` attribute, an inline style, a node only one side
 *   draws. Each test pins this list with `toMatchInlineSnapshot`, so every
 *   deviation from the reference HTML is written down and reviewed.
 * - `rendered`: differences in what the browser drew, for the elements that
 *   stand for each other: any computed style property of the element or its
 *   `::before` and `::after`, and its box on the screen. Both sides are styled
 *   by one Tailwind stylesheet (`parity.css`), so with the same classes and
 *   state this list is empty: `expect(result.rendered).toEqual([])`. An entry
 *   means the port draws something else than coss ui does.
 *
 * What is never reported, because it can't be the same and can't be seen:
 * generated id values (only whether an element has an `id` is compared,
 * references are compared by the element they point at, and any other
 * attribute that only holds a generated id is one side's bookkeeping),
 * `tabindex="0"` on a natively focusable element, Base UI's and React's
 * private bookkeeping (`data-base-ui-*` attributes, `base-ui-*` classes), an
 * empty `class` attribute, and comments.
 *
 * State that lives in properties is compared as attributes named `prop:*`:
 * `prop:value` and `prop:checked` of form controls, and `prop:focused` on the
 * element that has the focus.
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
import { popupInBody } from "#lib/popup"
import { parkPointer } from "./pointer.ts"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

export interface ParityOptions {
  /** The coss ui tree, as its docs would write it. */
  readonly reference: ReactNode
  /** The same tree drawn with this library. Message type is `never`: pass no `onPress` and return `undefined` from `onEmit`. */
  readonly effect: (h: Html.H<never>) => unknown
  /**
   * Compare only these subtrees (the first match of each selector on both
   * sides) instead of the whole document. Use it when the kit and Base UI
   * place a popup differently in the document: `scope: "[data-slot=dialog-popup]"`.
   */
  readonly scope?: string | ReadonlyArray<string> | undefined
  /** Runs after both sides have mounted, on each side's `document.body`, to click or type before the comparison. */
  readonly interact?: ((body: HTMLElement) => void | Promise<void>) | undefined
  /** Elements replaced by their children before comparing. Every hit is listed in `deviations`. */
  readonly unwrap?: { readonly reference?: ReadonlyArray<string>; readonly effect?: ReadonlyArray<string> } | undefined
  /** Elements dropped before comparing. Every hit is listed in `deviations`. */
  readonly remove?: { readonly reference?: ReadonlyArray<string>; readonly effect?: ReadonlyArray<string> } | undefined
}

export interface ParityResult {
  /** Differences in class, `data-slot`, text or tree shape. Must be empty. */
  readonly design: ReadonlyArray<string>
  /** Every other difference, to pin with `toMatchInlineSnapshot`. */
  readonly deviations: ReadonlyArray<string>
  /** Differences in computed styles and boxes between paired elements. Should be empty. */
  readonly rendered: ReadonlyArray<string>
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
  /** Computed styles of the element, its `::before` and its `::after` (when they are drawn). */
  readonly styles: Readonly<Record<"" | "::before" | "::after", ReadonlyMap<string, string> | undefined>>
}

const measureAttribute = "data-parity-node"

// Set by `parity.css` so nothing is caught mid-transition: not differences.
const unmeasured = new Set(["transition-duration", "transition-delay", "animation-play-state"])

const computed = (element: Element, pseudo: "" | "::before" | "::after"): ReadonlyMap<string, string> | undefined => {
  const style = getComputedStyle(element, pseudo === "" ? null : pseudo)
  if (pseudo !== "" && (style.content === "none" || style.content === "normal")) return undefined
  const out = new Map<string, string>()
  for (let index = 0; index < style.length; index++) {
    const property = style[index]!
    if (!unmeasured.has(property)) out.set(property, style.getPropertyValue(property))
  }
  return out
}

const round = (value: number): number => Math.round(value * 100) / 100

/** Tags every element of the document and records what the browser drew for it. */
const measure = (): ReadonlyArray<Measure> =>
  Array.from(document.body.querySelectorAll("*")).map((element, index) => {
    element.setAttribute(measureAttribute, String(index))
    const rect = element.getBoundingClientRect()
    return {
      box: `${round(rect.x)},${round(rect.y)} ${round(rect.width)}×${round(rect.height)}`,
      styles: { "": computed(element, ""), "::before": computed(element, "::before"), "::after": computed(element, "::after") }
    }
  })

interface Rendered {
  readonly body: HTMLElement
  readonly html: string
  readonly measures: ReadonlyArray<Measure>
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
  interact: ParityOptions["interact"]
): Promise<Rendered> => {
  const container = await freshContainer()
  const root = createRoot(container)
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
  const html = document.body.innerHTML
  recordProperties()
  const measures = measure()
  const body = snapshot()
  await act(async () => {
    root.unmount()
  })
  return { body, html, measures }
}

const renderEffect = async (
  view: ParityOptions["effect"],
  interact: ParityOptions["interact"]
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
    const html = document.body.innerHTML
    recordProperties()
    const measures = measure()
    return { body: snapshot(), html, measures }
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
    /position:\s*fixed/.test(element.getAttribute("style") ?? "") && /inset:\s*0/.test(element.getAttribute("style") ?? "")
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

let inBodyDeclarations: Map<string, string> | undefined

/** `popupInBody` as the browser writes it in a `style` attribute. */
const inBody = (): Map<string, string> => {
  if (inBodyDeclarations === undefined) {
    const probe = document.createElement("div")
    Object.assign(probe.style, popupInBody)
    inBodyDeclarations = declarationsOf(styleOf(probe.getAttribute("style") ?? ""))
  }
  return inBodyDeclarations
}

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
    if (name === "class" || name === "data-slot" || name === measureAttribute) continue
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

/** Walks both trees together and records which element stands for which, wherever the shapes agree. */
const pair = (reference: Element, effect: Element, pairs: Pairs): void => {
  pairs.set(reference, effect)
  if (shapeOf(reference).join("\u0000") !== shapeOf(effect).join("\u0000")) return
  const effectChildren = Array.from(effect.childNodes)
  Array.from(reference.childNodes).forEach((child, index) => {
    if (child.nodeType === 1) pair(child as Element, effectChildren[index] as Element, pairs)
  })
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
        // The reset a port writes on a popup shown in place is reported as one line, not one a declaration.
        const reset = inBody()
        // A declaration the port writes over it afterwards still gets a line of its own.
        if (Array.from(reset.keys()).every((property) => actualStyle.has(property) && !expectedStyle.has(property))) {
          for (const [property, value] of reset) if (actualStyle.get(property) === value) actualStyle.delete(property)
          deviations.push(`${path}: style (absent) is the text styles of a child of <body> (popupInBody)`)
        }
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
      for (const [property, value] of expectedStyle) {
        const other = actualStyle.get(property)
        if (other === value) continue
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
    if (expected.box !== actual.box) out.push(`${path}: box ${expected.box} is ${actual.box}`)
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
  const reference = await renderReference(options.reference, options.interact)
  const effect = await renderEffect(options.effect, options.interact)
  const design: Array<string> = []
  const deviations: Array<string> = []
  prepare(reference.body, "reference", options, deviations)
  prepare(effect.body, "effect", options, deviations)
  const roots = { reference: reference.body, effect: effect.body }
  const scopes = options.scope === undefined ? undefined : typeof options.scope === "string" ? [options.scope] : options.scope
  const pairs: Pairs = new Map()
  if (scopes === undefined) {
    // The Effect view returns one node: compare what is inside the mount point on each side.
    pair(reference.body, effect.body, pairs)
    compare(reference.body, effect.body, roots, pairs, design, deviations, true)
    const measures = { reference: reference.measures, effect: effect.measures }
    return {
      design,
      deviations,
      rendered: compareRendered(pairs, roots, measures, undefined),
      referenceHtml: reference.html,
      effectHtml: effect.html
    }
  } else {
    const found: Array<readonly [Element, Element]> = []
    for (const selector of scopes) {
      const expected = reference.body.querySelector(selector)
      const actual = effect.body.querySelector(selector)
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
    for (const [expected, actual] of found) compare(expected, actual, roots, pairs, design, deviations, false)
    const measures = { reference: reference.measures, effect: effect.measures }
    return {
      design,
      deviations,
      rendered: compareRendered(pairs, roots, measures, found.map(([expected]) => expected)),
      referenceHtml: reference.html,
      effectHtml: effect.html
    }
  }
}
