import {
  AnchoredToastProvider as CossAnchoredToastProvider,
  anchoredToastManager as cossAnchoredToastManager,
  ToastProvider as CossToastProvider,
  toastManager as cossToastManager
} from "@coss/ui/components/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import {
  AnchoredToastProvider,
  type AnchoredToastProviderProps,
  anchoredToastManager,
  type ToastData,
  ToastProvider,
  type ToastProviderProps,
  toastManager
} from "#ui/toast"
import { parity } from "../support/parity.tsx"

const Message = UiSchema.TaggedEnum({ ClickedPost: { index: Schema.Number } })

type Post = ToastData | { readonly close: string } | { readonly update: ToastData }

const request = (post: Post) =>
  "close" in post
    ? { _tag: "RequestedClose" as const, id: post.close }
    : "update" in post
    ? { _tag: "RequestedUpdate" as const, ...post.update }
    : { _tag: "RequestedAdd" as const, toast: post }

const PosterProps = Schema.Struct({ posts: Schema.Array(Schema.Any) })
const StackedPoster = Html.component({
  name: "StackedPoster",
  props: PosterProps,
  model: Schema.Null,
  message: Message
}).make({
  init: () => null,
  update: ($, { index }) => $.send(toastManager, request($.props.posts[index])),
  view: (h) =>
    h.div.class("contents").children(
      h.props.posts.map((_, index) =>
        h.button.attr("data-post", String(index)).on("click", Message.ClickedPost({ index }))
      )
    )
})
const AnchoredPoster = Html.component({
  name: "AnchoredPoster",
  props: PosterProps,
  model: Schema.Null,
  message: Message
}).make({
  init: () => null,
  update: ($, { index }) => $.send(anchoredToastManager, request($.props.posts[index])),
  view: (h) =>
    h.div.class("contents").children(
      h.props.posts.map((_, index) =>
        h.button.attr("data-post", String(index)).on("click", Message.ClickedPost({ index }))
      )
    )
})

const frames = async () => {
  for (let index = 0; index < 3; index++) await new Promise((resolve) => requestAnimationFrame(resolve))
}

/**
 * Waits until the port has measured and placed what it shows. Not for the
 * reference: `act` holds its effects back until `interact` returns.
 */
const portRests = async (body: HTMLElement, expanded = false) => {
  const viewport = body.querySelector("[data-slot^=toast-viewport][popover]")
  if (viewport === null) return
  await vi.waitFor(() => {
    expect(viewport.querySelector("[data-starting-style], [data-ending-style]")).toBeNull()
    for (const positioner of viewport.querySelectorAll<HTMLElement>("[data-slot=toast-positioner]")) {
      expect(positioner.style.inset).not.toBe("")
    }
    if (expanded) expect(viewport.hasAttribute("data-expanded")).toBe(true)
  }, { timeout: 5000 })
}

const corner = { position: { x: 2, y: 2 } }

const interactWith = (count: number, then?: (body: HTMLElement) => Promise<void> | void) => async (body: HTMLElement) => {
  await userEvent.hover(document.documentElement, corner)
  for (let index = 0; index < count; index++) {
    body.querySelector<HTMLElement>(`[data-post="${index}"]`)!.click()
    await frames()
    await portRests(body)
  }
  await then?.(body)
}

const cossPost = (manager: typeof cossToastManager, post: Post) => {
  if ("close" in post) return manager.close(post.close)
  const toCoss = ({ positionerProps, ...toast }: ToastData): any => ({
    ...toast,
    ...(positionerProps === undefined
      ? {}
      : {
        positionerProps: {
          ...positionerProps,
          anchor: document.getElementById(positionerProps.anchor as string)
        }
      })
  })
  if ("update" in post) return manager.update(post.update.id, toCoss(post.update))
  manager.add(toCoss(post))
}

const reference = (manager: typeof cossToastManager, posts: ReadonlyArray<Post>) =>
  posts.map((post, index) => <button key={index} type="button" data-post={index} onClick={() => cossPost(manager, post)} />)

/** Several toasts deviate alike: one line for all of them, without the toast's place in the list. */
const distinct = (lines: ReadonlyArray<string>) =>
  Array.from(new Set(lines.map((line) => line.replace(/(div|toast-positioner)\[\d\]/, "$1"))))

/** Text styles that must not reach a toast from around its provider. */
const styledText =
  "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

interface Case {
  readonly posts: ReadonlyArray<Post>
  readonly options?: Omit<ToastProviderProps<never>, "children">
  readonly then?: (body: HTMLElement) => Promise<void> | void
  /** Classes of an element around the port's provider. The reference's toasts are in `<body>` whatever is around it. */
  readonly around?: string
}

// The kit keeps its live region for urgent toasts inside the viewport: visually hidden, always there.
const remove = { effect: ["[data-slot^=toast-viewport] > [aria-live=assertive]"] }

const stacked = ({ around, options = {}, posts, then }: Case) => {
  const { portalProps, ...props } = options
  const { class: className, ...attributes } = portalProps ?? {}
  return parity({
    reference: (
      <CossToastProvider
        timeout={0}
        {...(props as object)}
        {...(portalProps === undefined ? {} : { portalProps: { ...attributes, className } as never })}
      >
        {reference(cossToastManager, posts)}
      </CossToastProvider>
    ),
    effect: (h) => {
      const provider = ToastProvider(h, { timeout: 0, ...options, children: [StackedPoster(h, { props: { posts } })] })
      return around === undefined ? provider : h.div.class(around).children(provider)
    },
    interact: interactWith(posts.length, then),
    // The port's portal is an element without text in the wrapper. What shows is the viewport.
    scope: around === undefined ? "[data-slot=toast-portal]" : "[data-slot=toast-viewport]",
    remove
  })
}

const event = { id: "event", title: "Event has been created", description: "Monday, January 3rd at 6:00pm" }

const hoverFront = async (body: HTMLElement) => {
  await userEvent.hover(body.querySelector<HTMLElement>("[data-slot=toast-title]")!)
  await portRests(body, true)
}

/**
 * What every snapshot of stacked toasts pins, and why the port can't avoid it:
 *
 * - The kit's viewport is a popover in the top layer (`popover`, `overlay`),
 *   so the port undoes the box a browser gives one (`background`, `color`,
 *   `overflow` and the two sides the classes leave alone) and the text styles
 *   of the element it is drawn in (`popupInBody`).
 * - The kit keeps its live region for urgent toasts in the viewport.
 * - The kit writes a swipe's movement on a toast only while it is swiped, so
 *   the viewport holds the resting `0px` that the classes read.
 * - The kit keeps the browser from panning under a finger with `touch-action`,
 *   where the reference cancels `touchmove`.
 * - The reference's portal has an `id` nothing refers to.
 */
describe("toast: stacked", () => {
  afterEach(async () => {
    await page.viewport(1280, 800)
    document.documentElement.classList.remove("dark")
  })

  it("no toasts", async () => {
    const result = await stacked({ posts: [] })
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
      ]
    `)
  })

  it("a title and a description, at the bottom right by default", async () => {
    const result = await stacked({ posts: [event] })
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  const three = [event, { id: "second", title: "Second" }, { id: "third", title: "Third", type: "info" }]

  it("top-left: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "top-left" } })
    expect(collapsed.design).toEqual([])
    expect(distinct(collapsed.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(collapsed.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style bottom (absent) is "auto"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "top-left" }, then: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.design).toEqual([])
    expect(distinct(expanded.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(expanded.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style bottom (absent) is "auto"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("top-center: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "top-center" } })
    expect(collapsed.design).toEqual([])
    expect(distinct(collapsed.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "pan-x"",
      ]
    `)
    expect(distinct(collapsed.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style bottom (absent) is "auto"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "pan-x"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "top-center" }, then: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.design).toEqual([])
    expect(distinct(expanded.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "pan-x"",
      ]
    `)
    expect(distinct(expanded.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style bottom (absent) is "auto"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "pan-x"",
      ]
    `)
  })

  it("top-right: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "top-right" } })
    expect(collapsed.design).toEqual([])
    expect(distinct(collapsed.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(collapsed.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style bottom (absent) is "auto"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "top-right" }, then: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.design).toEqual([])
    expect(distinct(expanded.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(expanded.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style bottom (absent) is "auto"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("bottom-left: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "bottom-left" } })
    expect(collapsed.design).toEqual([])
    expect(distinct(collapsed.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(collapsed.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "bottom-left" }, then: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.design).toEqual([])
    expect(distinct(expanded.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(expanded.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("bottom-center: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "bottom-center" } })
    expect(collapsed.design).toEqual([])
    expect(distinct(collapsed.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "pan-x"",
      ]
    `)
    expect(distinct(collapsed.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "pan-x"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "bottom-center" }, then: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.design).toEqual([])
    expect(distinct(expanded.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "pan-x"",
      ]
    `)
    expect(distinct(expanded.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style right (absent) is "auto"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "pan-x"",
      ]
    `)
  })

  it("bottom-right: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "bottom-right" } })
    expect(collapsed.design).toEqual([])
    expect(distinct(collapsed.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(collapsed.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "bottom-right" }, then: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.design).toEqual([])
    expect(distinct(expanded.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(expanded.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  for (const type of ["success", "error", "info", "warning", "loading", "custom"]) {
    it(`type ${type}`, async () => {
      const result = await stacked({ posts: [{ ...event, type }] })
      expect(result.referenceHtml.includes("toast-icon")).toBe(type !== "custom")
      expect(result.design).toEqual([])
      expect(distinct(result.rendered)).toMatchInlineSnapshot(`
        [
          "toast-portal > toast-viewport: overlay "none" is "auto"",
          "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
        ]
      `)
      expect(distinct(result.deviations)).toMatchInlineSnapshot(`
        [
          "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
          "toast-portal: id "(generated)" is (absent)",
          "toast-portal > toast-viewport: popover (absent) is "manual"",
          "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
          "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
          "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
          "toast-portal > toast-viewport: style background (absent) is "none"",
          "toast-portal > toast-viewport: style color (absent) is "inherit"",
          "toast-portal > toast-viewport: style left (absent) is "auto"",
          "toast-portal > toast-viewport: style overflow (absent) is "visible"",
          "toast-portal > toast-viewport: style top (absent) is "auto"",
          "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
          "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
          "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
        ]
      `)
    })
  }

  it("an action button", async () => {
    const result = await stacked({
      posts: [{
        id: "done",
        title: "Action performed",
        description: "You can undo this action.",
        type: "success",
        actionProps: { children: "Undo" }
      }]
    })
    expect(result.referenceHtml).toContain("Undo")
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("a title alone, and a description alone", async () => {
    const title = await stacked({ posts: [{ id: "a", title: "Saved" }] })
    expect(title.design).toEqual([])
    expect(title.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(title.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    const description = await stacked({ posts: [{ id: "a", description: "Your draft was updated." }] })
    expect(description.design).toEqual([])
    expect(description.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(description.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("past the limit, and a limit of one", async () => {
    const posts = ["one", "two", "three", "four", "five"].map((id) => ({ id, title: `Toast ${id}` }))
    const three = await stacked({ posts })
    expect(three.referenceHtml.match(/ data-limited=""/g)).toHaveLength(2)
    expect(three.design).toEqual([])
    expect(distinct(three.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(three.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    const one = await stacked({ posts, options: { limit: 1 }, then: hoverFront })
    expect(one.referenceHtml.match(/ data-limited=""/g)).toHaveLength(4)
    expect(one.design).toEqual([])
    expect(distinct(one.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(one.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("varying heights, collapsed to the front one and expanded to their own", async () => {
    const posts = [
      "An even longer description that should span multiple lines so we can verify the clamped collapsed height and smooth expansion animation when hovering or focusing the viewport.",
      "Short message.",
      "A bit longer message that spans two lines, or so it is said."
    ].map((description, index) => ({ id: `toast-${index}`, title: `Toast ${index + 1} created`, description }))
    for (const then of [undefined, hoverFront]) {
      const result = await stacked({ posts, ...(then && { then }) })
      expect(result.design).toEqual([])
      expect(distinct(result.rendered)).toMatchInlineSnapshot(`
        [
          "toast-portal > toast-viewport: overlay "none" is "auto"",
          "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
        ]
      `)
      expect(distinct(result.deviations)).toMatchInlineSnapshot(`
        [
          "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
          "toast-portal: id "(generated)" is (absent)",
          "toast-portal > toast-viewport: popover (absent) is "manual"",
          "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
          "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
          "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
          "toast-portal > toast-viewport: style background (absent) is "none"",
          "toast-portal > toast-viewport: style color (absent) is "inherit"",
          "toast-portal > toast-viewport: style left (absent) is "auto"",
          "toast-portal > toast-viewport: style overflow (absent) is "visible"",
          "toast-portal > toast-viewport: style top (absent) is "auto"",
          "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
          "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
          "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
        ]
      `)
    }
  })

  it("added again and updated: replays its animation, by turns and by type", async () => {
    for (const type of ["success", "error"]) {
      for (const count of [2, 3]) {
        const result = await stacked({ posts: Array.from({ length: count }, () => ({ ...event, type })) })
        expect(result.referenceHtml).toContain(`animate-toast-${type}-${count === 2 ? "odd" : "even"}`)
        expect(result.design).toEqual([])
        expect(distinct(result.rendered)).toMatchInlineSnapshot(`
          [
            "toast-portal > toast-viewport: overlay "none" is "auto"",
            "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
          ]
        `)
        expect(distinct(result.deviations)).toMatchInlineSnapshot(`
          [
            "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
            "toast-portal: id "(generated)" is (absent)",
            "toast-portal > toast-viewport: popover (absent) is "manual"",
            "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
            "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
            "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
            "toast-portal > toast-viewport: style background (absent) is "none"",
            "toast-portal > toast-viewport: style color (absent) is "inherit"",
            "toast-portal > toast-viewport: style left (absent) is "auto"",
            "toast-portal > toast-viewport: style overflow (absent) is "visible"",
            "toast-portal > toast-viewport: style top (absent) is "auto"",
            "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
            "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
            "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
          ]
        `)
      }
    }
    const updated = await stacked({
      posts: [
        { id: "report", title: "Generating report…", type: "loading", actionProps: { children: "Cancel" } },
        { update: { id: "report", title: "Download started", type: "success", actionProps: undefined } }
      ]
    })
    expect(updated.referenceHtml).toContain("Download started")
    expect(updated.referenceHtml).not.toContain("Cancel")
    expect(updated.design).toEqual([])
    expect(distinct(updated.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(updated.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("closed: the rest move up", async () => {
    const result = await stacked({ posts: [event, { id: "second", title: "Second" }, { close: "second" }] })
    expect(result.referenceHtml).not.toContain("Second")
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("inside an element with text styles of its own", async () => {
    const posts = [{ ...event, type: "success", actionProps: { children: "Undo" } }]
    const result = await stacked({ posts, around: styledText })
    expect(result.effectHtml).toContain(styledText)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual((await stacked({ posts })).rendered)
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
  })

  it("high priority", async () => {
    const result = await parity({
      reference: (
        <CossToastProvider timeout={0}>
          {reference(cossToastManager, [{ ...event, priority: "high" }])}
        </CossToastProvider>
      ),
      effect: (h) =>
        ToastProvider(h, {
          timeout: 0,
          children: [StackedPoster(h, { props: { posts: [{ ...event, priority: "high" }] } })]
        }),
      interact: interactWith(1),
      scope: "[data-slot=toast-viewport]",
      remove
    })
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: aria-hidden "true" is (absent)",
        "toast-portal > toast-viewport > div: aria-live (absent) is "off"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    // Outside its focused viewport, the reference hides an urgent toast from screen readers and announces a copy
    // of it. The kit announces a copy too, and keeps the toast itself readable.
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: aria-hidden "true" is (absent)",
        "toast-portal > toast-viewport > div: aria-live (absent) is "off"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("rootProps and portalProps", async () => {
    const result = await stacked({
      posts: [{ ...event, data: { rootProps: { "data-testid": "event-toast", "aria-label": "Event" } } }],
      options: { portalProps: { class: "isolate", "data-testid": "toasts" } }
    })
    expect(result.referenceHtml).toContain("event-toast")
    expect(result.referenceHtml).toContain("isolate")
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })

  it("on a small screen, and in the dark theme", async () => {
    await page.viewport(375, 700)
    const small = await stacked({ posts: [event, { ...event, id: "again", type: "warning" }] })
    expect(small.design).toEqual([])
    expect(distinct(small.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(small.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
    document.documentElement.classList.add("dark")
    const dark = await stacked({ posts: [event, { ...event, id: "again", type: "error" }] })
    expect(dark.design).toEqual([])
    expect(distinct(dark.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: overlay "none" is "auto"",
        "toast-portal > toast-viewport > div: touch-action "auto" is "none"",
      ]
    `)
    expect(distinct(dark.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal: id "(generated)" is (absent)",
        "toast-portal > toast-viewport: popover (absent) is "manual"",
        "toast-portal > toast-viewport: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal > toast-viewport: style --toast-swipe-movement-x (absent) is "0px"",
        "toast-portal > toast-viewport: style --toast-swipe-movement-y (absent) is "0px"",
        "toast-portal > toast-viewport: style background (absent) is "none"",
        "toast-portal > toast-viewport: style color (absent) is "inherit"",
        "toast-portal > toast-viewport: style left (absent) is "auto"",
        "toast-portal > toast-viewport: style overflow (absent) is "visible"",
        "toast-portal > toast-viewport: style top (absent) is "auto"",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-x "0px" is (absent)",
        "toast-portal > toast-viewport > div: style --toast-swipe-movement-y "0px" is (absent)",
        "toast-portal > toast-viewport > div: style touch-action (absent) is "none"",
      ]
    `)
  })
})

const anchored = (
  posts: ReadonlyArray<Post>,
  options: Omit<AnchoredToastProviderProps<never>, "children"> = {},
  // Even numbers, so a centred toast lands on a whole pixel on both sides.
  anchorClass = "size-10",
  around?: string
) => {
  const { portalProps, ...props } = options
  return parity({
    reference: (
      <CossAnchoredToastProvider timeout={0} {...(props as object)} {...(portalProps && { portalProps: portalProps as never })}>
        <div className="flex h-96 items-center justify-center">
          <button type="button" id="anchor" className={anchorClass} />
          {reference(cossAnchoredToastManager, posts)}
        </div>
      </CossAnchoredToastProvider>
    ),
    effect: (h) => {
      const provider = AnchoredToastProvider(h, {
        timeout: 0,
        ...options,
        children: [
          h.div.class("flex h-96 items-center justify-center").children(
            h.button.attrs({ id: "anchor", class: anchorClass }),
            AnchoredPoster(h, { props: { posts } })
          )
        ]
      })
      return around === undefined ? provider : h.div.class(around).children(provider)
    },
    interact: interactWith(posts.length),
    // The port's portal is an element without text in the wrapper. What shows is the viewport.
    scope: around === undefined ? "[data-slot=toast-portal-anchored]" : "[data-slot=toast-viewport-anchored]",
    remove
  })
}

/**
 * What every snapshot of anchored toasts pins on top of the stacked ones: the
 * viewport is a strip with no height at the page's origin, where the
 * reference's is an empty box in the flow, and the positioners stand where the
 * reference's do by `inset`, instead of `left`, `top` and a `transform`. No
 * positioner or toast has a `box` line of its own.
 */
describe("toast: anchored", () => {
  it("no toasts, and a toast without an anchor", async () => {
    const empty = await anchored([])
    expect(empty.design).toEqual([])
    expect(empty.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
      ]
    `)
    expect(empty.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
      ]
    `)
    const adrift = await anchored([{ id: "adrift", title: "No anchor" }])
    expect(adrift.referenceHtml).not.toContain("No anchor")
    expect(adrift.design).toEqual([])
    expect(adrift.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
      ]
    `)
    expect(adrift.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
      ]
    `)
  })

  it("tooltip style: the title only", async () => {
    const result = await anchored([{
      id: "copied",
      title: "Copied!",
      description: "Not shown",
      type: "success",
      data: { tooltipStyle: true },
      positionerProps: { anchor: "anchor" }
    }])
    expect(result.referenceHtml).not.toContain("Not shown")
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "774px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "142px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1218.06px" is "609.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "609px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 609, 142)" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "142px auto auto 609px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(609px, 142px)" is (absent)",
      ]
    `)
  })

  it("an error with a title and a description", async () => {
    const result = await anchored([{
      id: "error",
      title: "Error submitting form",
      description: "The server is not responding. Please try again later.",
      type: "error",
      positionerProps: { anchor: "anchor", sideOffset: 4 }
    }])
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "712px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "80px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1024px" is "512px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "512px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 512, 80)" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "80px auto auto 512px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(512px, 80px)" is (absent)",
      ]
    `)
  })

  const placed = (side: "top" | "bottom" | "left" | "right", align: "start" | "center" | "end") =>
    anchored([{
      id: "saved",
      title: "Draft saved",
      actionProps: { children: "Undo" },
      positionerProps: { anchor: "anchor", side, align, sideOffset: 6 }
    }])

  it("top start, 6px away, with an action", async () => {
    const result = await placed("top", "start")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-166px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "116px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "501.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 116)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "116px auto auto 620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(620px, 116px)" is (absent)",
      ]
    `)
  })

  it("top center, 6px away, with an action", async () => {
    const result = await placed("top", "center")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-166px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "116px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "560.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "561px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 561, 116)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --transform-origin "79.50000000000006px calc(100% + 6px)" is "79.5px calc(100% + 6px)"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style --transform-origin "79.50000000000006px calc(100% + 6px)" is "79.5px calc(100% + 6px)"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "116px auto auto 561px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(561px, 116px)" is (absent)",
      ]
    `)
  })

  it("top end, 6px away, with an action", async () => {
    const result = await placed("top", "end")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-166px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "116px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "620.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "501px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 501, 116)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "116px auto auto 501px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(501px, 116px)" is (absent)",
      ]
    `)
  })

  it("bottom start, 6px away, with an action", async () => {
    const result = await placed("bottom", "start")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-268px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "218px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "501.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 218)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "218px auto auto 620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(620px, 218px)" is (absent)",
      ]
    `)
  })

  it("bottom center, 6px away, with an action", async () => {
    const result = await placed("bottom", "center")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-268px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "218px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "560.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "561px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 561, 218)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --transform-origin "79.50000000000006px -6px" is "79.5px -6px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style --transform-origin "79.50000000000006px -6px" is "79.5px -6px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "218px auto auto 561px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(561px, 218px)" is (absent)",
      ]
    `)
  })

  it("bottom end, 6px away, with an action", async () => {
    const result = await placed("bottom", "end")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-268px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "218px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "620.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "501px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 501, 218)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "218px auto auto 501px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(501px, 218px)" is (absent)",
      ]
    `)
  })

  it("left start, 6px away, with an action", async () => {
    const result = await placed("left", "start")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-222px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "172px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "666.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "455px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 455, 172)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "172px auto auto 455px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(455px, 172px)" is (absent)",
      ]
    `)
  })

  it("left center, 6px away, with an action", async () => {
    const result = await placed("left", "center")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-217px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "167px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "666.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "455px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 455, 167)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "167px auto auto 455px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(455px, 167px)" is (absent)",
      ]
    `)
  })

  it("left end, 6px away, with an action", async () => {
    const result = await placed("left", "end")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-212px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "162px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "666.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "455px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 455, 162)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "162px auto auto 455px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(455px, 162px)" is (absent)",
      ]
    `)
  })

  it("right start, 6px away, with an action", async () => {
    const result = await placed("right", "start")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-222px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "172px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "455.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 666, 172)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "172px auto auto 666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(666px, 172px)" is (absent)",
      ]
    `)
  })

  it("right center, 6px away, with an action", async () => {
    const result = await placed("right", "center")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-217px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "167px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "455.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 666, 167)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "167px auto auto 666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(666px, 167px)" is (absent)",
      ]
    `)
  })

  it("right end, 6px away, with an action", async () => {
    const result = await placed("right", "end")
    expect(result.design).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-212px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "162px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1121.06px" is "455.062px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 666, 162)" is "none"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "162px auto auto 666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(666px, 162px)" is (absent)",
      ]
    `)
  })

  for (const type of ["success", "error", "info", "warning", "loading"]) {
    it(`type ${type}`, async () => {
      const result = await anchored([{ id: "a", title: "Status", type, positionerProps: { anchor: "anchor" } }])
      expect(result.referenceHtml).toContain("toast-icon")
      expect(result.design).toEqual([])
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
          "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
          "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
          "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
          "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "754px" is "-168px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "122px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1183.36px" is "591.359px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "592px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 592, 122)" is "none"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --transform-origin "48.49999999999997px calc(100% + 4px)" is "48.5px calc(100% + 4px)"",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
          "toast-portal-anchored: id "(generated)" is (absent)",
          "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
          "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
          "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
          "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
          "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
          "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
          "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
          "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
          "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style --transform-origin "48.49999999999997px calc(100% + 4px)" is "48.5px calc(100% + 4px)"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "122px auto auto 592px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(592px, 122px)" is (absent)",
        ]
      `)
    })
  }

  it("inside an element with text styles of its own", async () => {
    for (
      const toast of [
        { id: "copied", title: "Copied!", data: { tooltipStyle: true } },
        { ...event, type: "success", actionProps: { children: "Undo" } }
      ]
    ) {
      const posts = [{ ...toast, positionerProps: { anchor: "anchor", align: "start" as const } }]
      const result = await anchored(posts, {}, undefined, styledText)
      expect(result.effectHtml).toContain(styledText)
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual((await anchored(posts)).rendered)
      expect(result.rendered.filter((line) => /font|line-height|letter|text|white|cursor|user-select|box/.test(line)))
        .toEqual([expect.stringContaining("toast-viewport-anchored: box ")])
    }
  })

  it("two at once, one added again, with rootProps", async () => {
    const result = await anchored([
      { id: "a", title: "Above", positionerProps: { anchor: "anchor", align: "start" } },
      {
        id: "b",
        title: "Below",
        type: "error",
        data: { rootProps: { "data-testid": "below" } },
        positionerProps: { anchor: "anchor", align: "start", side: "bottom" }
      },
      { id: "a", title: "Above again", data: { tooltipStyle: true }, positionerProps: { anchor: "anchor", align: "start" } }
    ], { portalProps: { "data-testid": "portal" } })
    expect(result.referenceHtml).toContain("animate-toast-success-odd")
    expect(result.design).toEqual([])
    expect(distinct(result.rendered)).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "754px" is "-262px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "216px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1186.19px" is "566.188px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 216)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "774px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "142px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1192.66px" is "572.656px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 142)" is "none"",
      ]
    `)
    expect(distinct(result.deviations)).toMatchInlineSnapshot(`
      [
        "effect only: <div aria-live="assertive"> (removed by "[data-slot^=toast-viewport] > [aria-live=assertive]")",
        "toast-portal-anchored: id "(generated)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored: popover (absent) is "manual"",
        "toast-portal-anchored > toast-viewport-anchored: style (absent) is the text styles of a child of <body> (popupInBody)",
        "toast-portal-anchored > toast-viewport-anchored: style background (absent) is "none"",
        "toast-portal-anchored > toast-viewport-anchored: style color (absent) is "inherit"",
        "toast-portal-anchored > toast-viewport-anchored: style height (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: style inset (absent) is "0px 0px auto"",
        "toast-portal-anchored > toast-viewport-anchored: style overflow (absent) is "visible"",
        "toast-portal-anchored > toast-viewport-anchored: style position (absent) is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: style width (absent) is "auto"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "216px auto auto 620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style left "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style margin (absent) is "0px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style top "0px" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(620px, 216px)" is (absent)",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style inset (absent) is "142px auto auto 620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: style transform "translate(620px, 142px)" is (absent)",
      ]
    `)
  })
})
