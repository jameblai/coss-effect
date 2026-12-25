import {
  anchoredToastManager,
  AnchoredToastProvider,
  type ToastData,
  toastManager,
  ToastProvider,
  type ToastProviderProps
} from "#ui/toast"
import {
  anchoredToastManager as cossAnchoredToastManager,
  AnchoredToastProvider as CossAnchoredToastProvider,
  toastManager as cossToastManager,
  ToastProvider as CossToastProvider
} from "@coss/ui/components/toast"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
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
      expect(positioner.style.left).not.toBe("")
    }
    if (expanded) expect(viewport.hasAttribute("data-expanded")).toBe(true)
  }, { timeout: 5000 })
}

const corner = { position: { x: 2, y: 2 } }

const interactWith =
  (count: number, afterwards?: (body: HTMLElement) => Promise<void> | void) => async (body: HTMLElement) => {
    await userEvent.hover(document.documentElement, corner)
    for (let index = 0; index < count; index++) {
      body.querySelector<HTMLElement>(`[data-post="${index}"]`)!.click()
      await frames()
      await portRests(body)
    }
    await afterwards?.(body)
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
  posts.map((post, index) => (
    <button
      key={index}
      type="button"
      data-post={index}
      onClick={() => cossPost(manager, post)}
    />
  ))

/** Text styles that must not reach a toast from around its provider. */
const styledText =
  "font-mono text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums"

interface Case {
  readonly posts: ReadonlyArray<Post>
  readonly options?: Omit<ToastProviderProps<never>, "children">
  readonly afterwards?: (body: HTMLElement) => Promise<void> | void
  /** Classes of an element around the provider. */
  readonly around?: string
}

const stacked = ({ around = "contents", options = {}, posts, afterwards }: Case) =>
  parity({
    reference: (
      <div className={around}>
        <CossToastProvider timeout={0} {...(options as object)}>
          {reference(cossToastManager, posts)}
        </CossToastProvider>
      </div>
    ),
    effect: (h) =>
      h.div.class(around).children(
        ToastProvider(h, { timeout: 0, ...options, children: [StackedPoster(h, { props: { posts } })] })
      ),
    interact: interactWith(posts.length, afterwards)
  })

const event = { id: "event", title: "Event has been created", description: "Monday, January 3rd at 6:00pm" }

const hoverFront = async (body: HTMLElement) => {
  await userEvent.hover(body.querySelector<HTMLElement>("[data-slot=toast-title]")!)
  await portRests(body, true)
}

/**
 * What the snapshots of `rendered` pin. None of it can be seen:
 *
 * - The viewport is a popover in the top layer (`overlay`), with the text
 *   colour and background a browser gives one. It has no height, and every
 *   toast sets its own colours.
 */
describe("toast: stacked", () => {
  afterEach(async () => {
    await page.viewport(1280, 800)
    document.documentElement.classList.remove("dark")
  })

  it("both providers leave the layout of the app to what is around them", async () => {
    const result = await parity({
      reference: (
        <div className="flex gap-2">
          <CossToastProvider>
            <CossAnchoredToastProvider>
              <div className="size-10 bg-primary" />
              <div className="size-10 grow bg-primary" />
            </CossAnchoredToastProvider>
          </CossToastProvider>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex gap-2").children(
          ToastProvider(h, {
            children: [
              AnchoredToastProvider(h, {
                children: [h.div.class("size-10 bg-primary"), h.div.class("size-10 grow bg-primary")]
              })
            ]
          })
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,40 1280×0 is 0,0 1280×0",
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("no toasts", async () => {
    const result = await stacked({ posts: [] })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("a title and a description, at the bottom right by default", async () => {
    const result = await stacked({ posts: [event] })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  const three = [event, { id: "second", title: "Second" }, { id: "third", title: "Third", type: "info" }]

  it("top-left: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "top-left" } })
    expect(collapsed.pixels).toEqual([])
    expect(collapsed.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "top-left" }, afterwards: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.pixels).toEqual([])
    expect(expanded.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("top-center: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "top-center" } })
    expect(collapsed.pixels).toEqual([])
    expect(collapsed.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "top-center" }, afterwards: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.pixels).toEqual([])
    expect(expanded.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("top-right: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "top-right" } })
    expect(collapsed.pixels).toEqual([])
    expect(collapsed.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "top-right" }, afterwards: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.pixels).toEqual([])
    expect(expanded.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("bottom-left: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "bottom-left" } })
    expect(collapsed.pixels).toEqual([])
    expect(collapsed.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "bottom-left" }, afterwards: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.pixels).toEqual([])
    expect(expanded.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("bottom-center: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "bottom-center" } })
    expect(collapsed.pixels).toEqual([])
    expect(collapsed.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "bottom-center" }, afterwards: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.pixels).toEqual([])
    expect(expanded.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("bottom-right: three toasts stacked, then expanded", async () => {
    const collapsed = await stacked({ posts: three, options: { position: "bottom-right" } })
    expect(collapsed.pixels).toEqual([])
    expect(collapsed.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const expanded = await stacked({ posts: three, options: { position: "bottom-right" }, afterwards: hoverFront })
    expect(expanded.referenceHtml).toContain("data-expanded")
    expect(expanded.pixels).toEqual([])
    expect(expanded.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  for (const type of ["success", "error", "info", "warning", "loading", "custom"]) {
    it(`type ${type}`, async () => {
      const result = await stacked({ posts: [{ ...event, type }] })
      expect(result.referenceHtml.includes("toast-icon")).toBe(type !== "custom")
      expect(result.pixels).toEqual([])
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
          "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
          "toast-portal > toast-viewport: overlay "none" is "auto"",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("a title alone, and a description alone", async () => {
    const title = await stacked({ posts: [{ id: "a", title: "Saved" }] })
    expect(title.pixels).toEqual([])
    expect(title.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const description = await stacked({ posts: [{ id: "a", description: "Your draft was updated." }] })
    expect(description.pixels).toEqual([])
    expect(description.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("past the limit, and a limit of one", async () => {
    const posts = ["one", "two", "three", "four", "five"].map((id) => ({ id, title: `Toast ${id}` }))
    const three = await stacked({ posts })
    expect(three.referenceHtml.match(/ data-limited=""/g)).toHaveLength(2)
    expect(three.pixels).toEqual([])
    expect(three.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    const one = await stacked({ posts, options: { limit: 1 }, afterwards: hoverFront })
    expect(one.referenceHtml.match(/ data-limited=""/g)).toHaveLength(4)
    expect(one.pixels).toEqual([])
    expect(one.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("varying heights, collapsed to the front one and expanded to their own", async () => {
    const posts = [
      "An even longer description that should span multiple lines so we can verify the clamped collapsed height and smooth expansion animation when hovering or focusing the viewport.",
      "Short message.",
      "A bit longer message that spans two lines, or so it is said."
    ].map((description, index) => ({ id: `toast-${index}`, title: `Toast ${index + 1} created`, description }))
    for (const afterwards of [undefined, hoverFront]) {
      const result = await stacked({ posts, ...(afterwards && { afterwards }) })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
          "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
          "toast-portal > toast-viewport: overlay "none" is "auto"",
        ]
      `)
    }
  })

  it("added again and updated: replays its animation, by turns and by type", async () => {
    for (const type of ["success", "error"]) {
      for (const count of [2, 3]) {
        const result = await stacked({ posts: Array.from({ length: count }, () => ({ ...event, type })) })
        expect(result.referenceHtml).toContain(`animate-toast-${type}-${count === 2 ? "odd" : "even"}`)
        expect(result.pixels).toEqual([])
        expect(result.rendered).toMatchInlineSnapshot(`
          [
            "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
            "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
            "toast-portal > toast-viewport: overlay "none" is "auto"",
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
    expect(updated.pixels).toEqual([])
    expect(updated.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("closed: the rest move up", async () => {
    const result = await stacked({ posts: [event, { id: "second", title: "Second" }, { close: "second" }] })
    expect(result.referenceHtml).not.toContain("Second")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("inside an element with text styles of its own", async () => {
    const posts = [{ ...event, type: "success", actionProps: { children: "Undo" } }]
    const result = await stacked({ posts, around: styledText })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("high priority", async () => {
    const result = await stacked({ posts: [{ ...event, priority: "high" }] })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("rootProps", async () => {
    const result = await stacked({
      posts: [{ ...event, data: { rootProps: { "data-testid": "event-toast", "aria-label": "Event" } } }]
    })
    expect(result.referenceHtml).toContain("event-toast")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })

  it("in the dark theme: three toasts stacked, then expanded", async () => {
    document.documentElement.classList.add("dark")
    for (const afterwards of [undefined, hoverFront]) {
      const result = await stacked({ posts: three, ...(afterwards && { afterwards }) })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
          "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.97 0 none)" is "rgb(0, 0, 0)"",
          "toast-portal > toast-viewport: overlay "none" is "auto"",
        ]
      `)
    }
  })

  it("on a small screen, and in the dark theme", async () => {
    await page.viewport(375, 700)
    const small = await stacked({ posts: [event, { ...event, id: "again", type: "warning" }] })
    expect(small.pixels).toEqual([])
    expect(small.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
    document.documentElement.classList.add("dark")
    const dark = await stacked({ posts: [event, { ...event, id: "again", type: "error" }] })
    expect(dark.pixels).toEqual([])
    expect(dark.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal > toast-viewport: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal > toast-viewport: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.97 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal > toast-viewport: overlay "none" is "auto"",
      ]
    `)
  })
})

const anchored = (posts: ReadonlyArray<Post>, around = "contents") =>
  parity({
    reference: (
      <div className={around}>
        <CossAnchoredToastProvider timeout={0}>
          <div className="flex h-96 items-center justify-center">
            {/* Even numbers, so a centred toast lands on a whole pixel on both sides. */}
            <button type="button" id="anchor" className="size-10" />
            {reference(cossAnchoredToastManager, posts)}
          </div>
        </CossAnchoredToastProvider>
      </div>
    ),
    effect: (h) =>
      h.div.class(around).children(
        AnchoredToastProvider(h, {
          timeout: 0,
          children: [
            h.div.class("flex h-96 items-center justify-center").children(
              h.button.attrs({ id: "anchor", class: "size-10" }),
              AnchoredPoster(h, { props: { posts } })
            )
          ]
        })
      ),
    interact: interactWith(posts.length)
  })

/**
 * What the snapshots of `rendered` pin on top of the stacked ones. None of it
 * can be seen:
 *
 * - The viewport is a strip with no height at the page's origin (its position,
 *   its `box` and the background of a browser's popover), where the
 *   reference's is an empty box in the flow.
 * - A positioner stands where the reference's does by `left` and `top` instead
 *   of a `transform`.
 * - The variables of a toast's place in the list and of its swipe, which no
 *   class of an anchored toast reads, aren't set.
 */
describe("toast: anchored", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("no toasts, and a toast without an anchor", async () => {
    const empty = await anchored([])
    expect(empty.pixels).toEqual([])
    expect(empty.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
      ]
    `)
    const adrift = await anchored([{ id: "adrift", title: "No anchor" }])
    expect(adrift.referenceHtml).not.toContain("No anchor")
    expect(adrift.pixels).toEqual([])
    expect(adrift.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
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
    expect(result.pixels).toEqual([])
    // The `box` lines: the kit centres a toast by its width in whole pixels (59 of 59.38), so one of a fractional width
    // can land on the next pixel. No class or prop of the kit's changes how it measures.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "774px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "142px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1220.62px" is "609.625px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "611px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 610, 142)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: box 610,142 59.38×26 is 611,142 59.38×26",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: box 610,142 59.38×26 is 611,142 59.38×26",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup > div: box 611,143 57.38×24 is 612,143 57.38×24",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup > div > toast-title: box 619,147 41.38×16 is 620,147 41.38×16",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "712px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "80px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1024px" is "512px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "512px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 512, 80)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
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
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-166px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "116px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "507.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 116)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("top center, 6px away, with an action", async () => {
    const result = await placed("top", "center")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-166px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "116px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "563.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "564px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 564, 116)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --transform-origin "75.99999999999997px calc(100% + 6px)" is "76px calc(100% + 6px)"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("top end, 6px away, with an action", async () => {
    const result = await placed("top", "end")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-166px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "116px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "619.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "508px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 508, 116)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("bottom start, 6px away, with an action", async () => {
    const result = await placed("bottom", "start")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-268px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "218px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "507.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 218)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("bottom center, 6px away, with an action", async () => {
    const result = await placed("bottom", "center")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-268px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "218px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "563.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "564px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 564, 218)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --transform-origin "75.99999999999997px -6px" is "76px -6px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("bottom end, 6px away, with an action", async () => {
    const result = await placed("bottom", "end")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-268px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "218px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "619.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "508px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 508, 218)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("left start, 6px away, with an action", async () => {
    const result = await placed("left", "start")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-222px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "172px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "665.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "462px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 462, 172)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("left center, 6px away, with an action", async () => {
    const result = await placed("left", "center")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-217px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "167px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "665.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "462px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 462, 167)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("left end, 6px away, with an action", async () => {
    const result = await placed("left", "end")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-212px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "162px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "665.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "462px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 462, 162)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("right start, 6px away, with an action", async () => {
    const result = await placed("right", "start")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-222px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "172px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "461.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 666, 172)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("right center, 6px away, with an action", async () => {
    const result = await placed("right", "center")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-217px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "167px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "461.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 666, 167)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("right end, 6px away, with an action", async () => {
    const result = await placed("right", "end")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "750px" is "-212px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "162px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1127.72px" is "461.719px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "666px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 666, 162)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  for (const type of ["success", "error", "info", "warning", "loading"]) {
    it(`type ${type}`, async () => {
      const result = await anchored([{ id: "a", title: "Status", type, positionerProps: { anchor: "anchor" } }])
      expect(result.referenceHtml).toContain("toast-icon")
      expect(result.pixels).toEqual([])
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
          "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
          "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
          "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
          "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
          "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
          "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "754px" is "-168px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "122px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1186.3px" is "593.297px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "593px"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 593, 122)" is "none"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --transform-origin "46.99999999999997px calc(100% + 4px)" is "47px calc(100% + 4px)"",
          "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
        ]
      `)
    })
  }

  it("tooltip style, inside an element with text styles of its own", async () => {
    const result = await anchored([{
      id: "copied",
      title: "Copied!",
      data: { tooltipStyle: true },
      positionerProps: { anchor: "anchor", align: "start" }
    }], styledText)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "774px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "142px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1220.62px" is "600.625px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 142)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("with an action, inside an element with text styles of its own", async () => {
    const result = await anchored([{
      ...event,
      type: "success",
      actionProps: { children: "Undo" },
      positionerProps: { anchor: "anchor", align: "start" }
    }], styledText)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "712px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "80px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1024px" is "404px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 80)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })

  it("in the dark theme", async () => {
    document.documentElement.classList.add("dark")
    const result = await anchored([{
      ...event,
      type: "warning",
      actionProps: { children: "Undo" },
      positionerProps: { anchor: "anchor", align: "start" }
    }])
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.97 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: bottom, inset-block-end "712px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-block-start, top "0px" is "80px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-end, right "1024px" is "404px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: transform "matrix(1, 0, 0, 1, 620, 80)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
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
      {
        id: "a",
        title: "Above again",
        data: { tooltipStyle: true },
        positionerProps: { anchor: "anchor", align: "start" }
      }
    ])
    expect(result.referenceHtml).toContain("animate-toast-success-odd")
    expect(result.pixels).toEqual([])
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "toast-portal-anchored > toast-viewport-anchored: background-color "rgba(0, 0, 0, 0)" is "rgb(255, 255, 255)"",
        "toast-portal-anchored > toast-viewport-anchored: bottom, inset-block-end "auto" is "800px"",
        "toast-portal-anchored > toast-viewport-anchored: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "oklch(0.269 0 none)" is "rgb(0, 0, 0)"",
        "toast-portal-anchored > toast-viewport-anchored: inset-block-start, inset-inline-end, inset-inline-start, left, right, top "auto" is "0px"",
        "toast-portal-anchored > toast-viewport-anchored: overlay "none" is "auto"",
        "toast-portal-anchored > toast-viewport-anchored: position "static" is "absolute"",
        "toast-portal-anchored > toast-viewport-anchored: box 0,384 1280×0 is 0,0 1280×0",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[1]: bottom, inset-block-end "754px" is "-262px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[1]: inset-block-start, top "0px" is "216px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[1]: inset-inline-end, right "1187.86px" is "567.859px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[1]: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[1]: transform "matrix(1, 0, 0, 1, 620, 216)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[1]: --toast-index "0" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[1] > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[2]: bottom, inset-block-end "774px" is "-168px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[2]: inset-block-start, top "0px" is "142px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[2]: inset-inline-end, right "1195.27px" is "575.266px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[2]: inset-inline-start, left "0px" is "620px"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[2]: transform "matrix(1, 0, 0, 1, 620, 142)" is "none"",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[2]: --toast-index "1" is undefined",
        "toast-portal-anchored > toast-viewport-anchored > toast-positioner[2] > toast-popup: --toast-swipe-movement-x, --toast-swipe-movement-y "0px" is undefined",
      ]
    `)
  })
})
