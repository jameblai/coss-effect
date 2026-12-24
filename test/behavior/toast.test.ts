import { Deferred, Effect, Layer, Schema, Stream } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { DialogPopup, DialogTitle } from "#ui/dialog"
import {
  AnchoredToastProvider,
  AnchoredToastsRelay,
  anchoredToastManager,
  ToastData,
  ToastProvider,
  type ToastPosition,
  toastManager,
  Toasts,
  ToastsRelay
} from "#ui/toast"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ClickedNotify: {},
  ClickedClose: {},
  ClickedArchive: {},
  PressedUndo: {},
  ClickedLoad: {},
  CompletedLoad: {},
  ClickedCopy: {},
  ClickedOpenDialog: {}
})

let report = Deferred.makeUnsafe<string, string>()

class LoadReport extends Command.Service<LoadReport>()("test/LoadReport", { args: {}, success: Message }) {
  static readonly layer = this.toLayer(
    Effect.gen(function*() {
      const toasts = yield* Toasts
      return () =>
        toasts.promise("report", Deferred.await(report), {
          loading: { title: "Loading…", description: "The report is loading." },
          success: (data) => ({ title: "Report ready", description: data }),
          error: (reason) => ({ title: "Something went wrong", description: reason })
        }).pipe(Effect.ignore, Effect.as(Message.CompletedLoad()))
    })
  )
}

const Page = Html.component({
  name: "Page",
  props: Schema.Struct({ toast: ToastData, separate: Schema.Boolean }),
  model: Schema.Struct({ sent: Schema.Number, dialog: Schema.Boolean }),
  message: Message,
  reads: {
    toasts: {
      provider: toastManager,
      onChange: ({ action }) => action?.id === "archived" ? Message.PressedUndo() : undefined
    }
  }
}).make({
  init: () => ({ sent: 0, dialog: false }),
  update: {
    ClickedNotify: ($) =>
      $.evolve({ sent: $.model.sent + 1 }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: $.props.separate
          ? { ...$.props.toast, id: `toast-${$.model.sent + 1}`, title: `Toast ${$.model.sent + 1} created` }
          : $.props.toast
      }),
    ClickedClose: ($) => $.send(toastManager, { _tag: "RequestedClose", id: $.props.toast.id }),
    ClickedArchive: ($) =>
      $.send(toastManager, {
        _tag: "RequestedAdd",
        toast: { id: "archived", title: "Note archived", actionProps: { children: "Undo" } }
      }),
    PressedUndo: ($) =>
      $.send(toastManager, { _tag: "RequestedClose", id: "archived" })
        .send(toastManager, { _tag: "RequestedAdd", toast: { id: "undone", title: "Action undone", type: "info" } }),
    ClickedLoad: ($) => $.run(LoadReport.make({})),
    CompletedLoad: ($) => $.model,
    ClickedCopy: ($) =>
      $.send(anchoredToastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "copied",
          title: "Copied!",
          data: { tooltipStyle: true },
          positionerProps: { anchor: "copy", sideOffset: 6 }
        }
      }),
    ClickedOpenDialog: ($) => $.evolve({ dialog: true })
  },
  view: (h, model) =>
    h.div.class("flex h-[1600px] items-start justify-center gap-2 pt-72").children(
      h.button.id("notify").on("click", Message.ClickedNotify()).children("Notify"),
      h.button.id("close").on("click", Message.ClickedClose()).children("Close"),
      h.button.id("archive").on("click", Message.ClickedArchive()).children("Archive"),
      h.button.id("load").on("click", Message.ClickedLoad()).children("Load"),
      h.button.id("copy").on("click", Message.ClickedCopy()).children("Copy"),
      h.button.id("open-dialog").on("click", Message.ClickedOpenDialog()).children("Open"),
      Dialog(h, {
        props: { open: model.dialog },
        onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined },
        view: (dialog) => h.div(DialogPopup(h, dialog)?.children(DialogTitle(h, dialog).children("Settings")))
      })
    )
})

const ShellMessage = UiSchema.TaggedEnum({ DismissedToast: { id: Schema.String } })

const Shell = Html.component({
  name: "Shell",
  props: Schema.Struct({
    timeout: Schema.Number,
    position: Schema.String,
    toast: ToastData,
    separate: Schema.Boolean
  }),
  model: Schema.Struct({ dismissed: Schema.Array(Schema.String) }),
  message: ShellMessage
}).make({
  init: () => ({ dismissed: [] }),
  update: ($, { id }) => $.evolve({ dismissed: [...$.model.dismissed, id] }),
  view: (h, model) =>
    h.div(
      h.output(model.dismissed.join(",")),
      ToastProvider(h, {
        timeout: h.props.timeout,
        position: h.props.position as ToastPosition,
        onDismissed: (id) => ShellMessage.DismissedToast({ id }),
        children: [
          ToastsRelay(h, {}),
          AnchoredToastProvider(h, {
            timeout: h.props.timeout,
            children: [Page(h, { props: { toast: h.props.toast, separate: h.props.separate } })]
          })
        ]
      })
    )
}).pipe(Component.provide(LoadReport.layer.pipe(Layer.provideMerge(Toasts.layer))))

const saved: ToastData = { id: "saved", title: "Saved", description: "Your draft was updated.", type: "success" }

describe("toast", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    window.scrollTo(0, 0)
    report = Deferred.makeUnsafe()
  })

  const show = async (
    options: { timeout?: number; position?: ToastPosition; separate?: boolean; toast?: ToastData; motion?: boolean } = {}
  ) => {
    // The pointer rests where no toast shows.
    await userEvent.hover(document.documentElement, { position: { x: 640, y: 200 } })
    mounted = await mount(Shell, {
      timeout: options.timeout ?? 0,
      position: options.position ?? "bottom-right",
      separate: options.separate ?? false,
      toast: options.toast ?? saved
    }, { motion: options.motion })
  }

  const button = (id: string) => document.getElementById(id)!
  const press = (id: string) => userEvent.click(button(id))
  const stack = () => Array.from(document.querySelectorAll<HTMLElement>("[data-slot=toast-viewport] > [data-position]"))
  const titles = () => stack().map((toast) => toast.querySelector("[data-slot=toast-title]")?.textContent)
  const dismissed = () => document.querySelector("output")!.textContent
  const popup = () => document.querySelector<HTMLElement>("[data-slot=toast-popup]")

  it("shows a toast in its corner, updates it in place and closes it", async () => {
    // A closing toast waits for its replay animation, which a test without motion pauses.
    await show({ motion: true })
    await press("notify")
    await vi.waitFor(() => expect(titles()).toEqual(["Saved"]))
    const toast = stack()[0]!
    await vi.waitFor(() => {
      const box = toast.getBoundingClientRect()
      expect(box.width).toBe(360)
      expect(box.right).toBe(document.documentElement.clientWidth - 32)
      expect(box.bottom).toBe(window.innerHeight - 32)
    }, { timeout: 3000 })
    expect(toast.className).not.toContain("animate-toast")

    await press("notify")
    await vi.waitFor(() => expect(toast.className).toContain("animate-toast-success-odd"))
    await press("notify")
    await vi.waitFor(() => expect(toast.className).toContain("animate-toast-success-even"))
    expect(stack()).toEqual([toast])

    await press("close")
    await vi.waitFor(() => expect(stack()).toHaveLength(0), { timeout: 3000 })
    // The app closed it itself.
    expect(dismissed()).toBe("")

    // A toast that comes back is a new one: it doesn't replay.
    await press("notify")
    await vi.waitFor(() => expect(stack()).toHaveLength(1))
    expect(stack()[0]!.className).not.toContain("animate-toast")
  })

  it("stacks three toasts, hides older ones, and fans out under the pointer", async () => {
    await show({ separate: true })
    for (let index = 1; index <= 4; index++) {
      await press("notify")
      await vi.waitFor(() => expect(stack()).toHaveLength(index))
    }
    await mounted!.settle()
    expect(titles()).toEqual(["Toast 4 created", "Toast 3 created", "Toast 2 created", "Toast 1 created"])
    expect(stack().map((toast) => toast.hasAttribute("data-limited"))).toEqual([false, false, false, true])
    expect(getComputedStyle(stack()[3]!).opacity).toBe("0")
    const [front, second] = stack().map((toast) => toast.getBoundingClientRect())
    // The second peeks 12px out behind the first, a tenth smaller.
    expect(front!.top - second!.top).toBeCloseTo(12, 0)
    expect(second!.width).toBeCloseTo(front!.width * 0.9, 0)

    await userEvent.hover(stack()[0]!)
    await vi.waitFor(() => expect(stack()[1]!.hasAttribute("data-expanded")).toBe(true))
    await vi.waitFor(() => {
      const boxes = stack().map((toast) => toast.getBoundingClientRect())
      expect(boxes[1]!.width).toBe(360)
      expect(boxes[0]!.top - boxes[1]!.bottom).toBeCloseTo(12, 0)
      expect(boxes[1]!.top - boxes[2]!.bottom).toBeCloseTo(12, 0)
    })

    await userEvent.hover(button("notify"))
    await vi.waitFor(() => expect(stack()[1]!.hasAttribute("data-expanded")).toBe(false))
  })

  it("closes on its own, not while the pointer is on it", async () => {
    await show({ timeout: 400 })
    await press("notify")
    await vi.waitFor(() => expect(stack()).toHaveLength(1))
    await userEvent.hover(stack()[0]!)
    await vi.waitFor(() => expect(stack()[0]!.hasAttribute("data-expanded")).toBe(true))
    // An anchored toast with the same time to live, posted after it, comes and goes.
    button("copy").click()
    await vi.waitFor(() => expect(popup()).not.toBeNull())
    await vi.waitFor(() => expect(popup()).toBeNull(), { timeout: 3000 })
    expect(stack()).toHaveLength(1)
    await userEvent.hover(button("notify"))
    await vi.waitFor(() => expect(stack()).toHaveLength(0), { timeout: 3000 })
    expect(dismissed()).toBe("saved")
  })

  it("F6 reaches the toasts, Escape closes the focused one", async () => {
    await show({ separate: true })
    await press("notify")
    await press("notify")
    await vi.waitFor(() => expect(stack()).toHaveLength(2))
    await userEvent.keyboard("{F6}")
    await vi.waitFor(() => expect(document.activeElement?.getAttribute("data-slot")).toBe("toast-viewport"))
    await vi.waitFor(() => expect(stack()[0]!.hasAttribute("data-expanded")).toBe(true))
    await userEvent.tab()
    expect(document.activeElement).toBe(stack()[0])
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(titles()).toEqual(["Toast 1 created"]))
    expect(dismissed()).toBe("toast-2")
  })

  it("the action button answers the component that posted the toast", async () => {
    await show()
    await press("archive")
    await vi.waitFor(() => expect(titles()).toEqual(["Note archived"]))
    await userEvent.click(document.querySelector("[data-slot=toast-action]")!)
    await vi.waitFor(() => expect(titles()).toEqual(["Action undone"]))
    expect(document.querySelector("[data-slot=toast-action]")).toBeNull()

    // The same toast again, and the same press again.
    await press("archive")
    await vi.waitFor(() => expect(titles()).toContain("Note archived"))
    await userEvent.click(document.querySelector("[data-slot=toast-action]")!)
    await vi.waitFor(() => expect(titles()).toEqual(["Action undone"]))
  })

  it("the service follows an effect with one toast, to its success or its error", async () => {
    for (const outcome of ["success", "error"] as const) {
      report = Deferred.makeUnsafe()
      await show()
      await press("load")
      await vi.waitFor(() => expect(titles()).toEqual(["Loading…"]))
      const toast = stack()[0]!
      expect(toast.getAttribute("data-type")).toBe("loading")
      Effect.runSync(outcome === "success" ? Deferred.succeed(report, "3 pages") : Deferred.fail(report, "Try again."))
      await vi.waitFor(() => expect(titles()).toEqual([outcome === "success" ? "Report ready" : "Something went wrong"]))
      expect(stack()).toEqual([toast])
      expect(toast.getAttribute("data-type")).toBe(outcome)
      expect(toast.textContent).toContain(outcome === "success" ? "3 pages" : "Try again.")
      await mounted!.unmount()
    }
  })

  it("the service posts in order, and closes the toast of an effect with no result", async () => {
    const text = { loading: { title: "Loading…" }, success: () => ({}), error: () => ({}) }
    const posted = await Effect.runPromise(
      Effect.gen(function*() {
        const toasts = yield* Toasts
        yield* toasts.add({ id: "a", title: "One" })
        yield* toasts.update({ id: "a", title: "Two" })
        yield* toasts.close("a")
        yield* Effect.exit(toasts.promise("cut", Effect.interrupt, text))
        yield* Effect.exit(toasts.promise("crashed", Effect.die("no"), text))
        return yield* toasts.requests.pipe(Stream.take(7), Stream.runCollect)
      }).pipe(Effect.provide(Toasts.layer))
    )
    expect(posted).toEqual([
      { _tag: "RequestedAdd", toast: { id: "a", title: "One" } },
      { _tag: "RequestedUpdate", id: "a", title: "Two" },
      { _tag: "RequestedClose", id: "a" },
      { _tag: "RequestedAdd", toast: { id: "cut", title: "Loading…", type: "loading" } },
      { _tag: "RequestedClose", id: "cut" },
      { _tag: "RequestedAdd", toast: { id: "crashed", title: "Loading…", type: "loading" } },
      { _tag: "RequestedClose", id: "crashed" }
    ])
  })

  it("the service posts toasts next to an element, by themselves and behind an effect", async () => {
    const saved = Deferred.makeUnsafe<string>()
    class SaveDraft extends Command.Service<SaveDraft>()("test/SaveDraft", { args: {}, success: Message }) {
      static readonly layer = this.toLayer(
        Effect.gen(function*() {
          const { anchored } = yield* Toasts
          const next = { anchor: "save", side: "bottom" } as const
          return () =>
            anchored.promise("draft", Deferred.await(saved), {
              loading: { title: "Saving…", positionerProps: next },
              success: (title) => ({ title, positionerProps: next }),
              error: () => ({ title: "Not saved", positionerProps: next })
            }).pipe(Effect.as(Message.CompletedLoad()))
        })
      )
    }
    const Editor = Html.component({ name: "Editor", model: Schema.Null, message: Message }).make({
      init: () => null,
      update: ($, message) => message._tag === "ClickedLoad" ? $.run(SaveDraft.make({})) : $.model,
      view: (h) =>
        AnchoredToastProvider(h, {
          timeout: 0,
          children: [AnchoredToastsRelay(h, {}), h.button.id("save").on("click", Message.ClickedLoad()).children("Save")]
        })
    }).pipe(Component.provide(SaveDraft.layer.pipe(Layer.provideMerge(Toasts.layer))))
    mounted = await mount(Editor)
    await press("save")
    await vi.waitFor(() => expect(popup()?.textContent).toBe("Saving…"))
    const shown = popup()!
    expect(shown.getAttribute("data-type")).toBe("loading")
    Effect.runSync(Deferred.succeed(saved, "Draft saved"))
    await vi.waitFor(() => expect(popup()?.textContent).toBe("Draft saved"))
    expect(popup()).toBe(shown)
    expect(shown.getBoundingClientRect().top).toBeCloseTo(button("save").getBoundingClientRect().bottom + 4, 0)
  })

  const drag = async (toast: HTMLElement, by: { readonly x: number; readonly y: number }) => {
    const box = toast.getBoundingClientRect()
    const from = { x: Math.round(box.width - 60), y: Math.round(box.height / 2) }
    await userEvent.dragAndDrop(toast, document.documentElement, {
      sourcePosition: from,
      targetPosition: { x: box.left + from.x + by.x, y: box.top + from.y + by.y },
      force: true,
      steps: 5
    })
  }

  for (
    const [position, by, against] of [
      ["bottom-right", { x: 60, y: 0 }, { x: -60, y: 0 }],
      ["top-left", { x: -60, y: 0 }, { x: 60, y: 0 }],
      ["top-center", { x: 0, y: -45 }, { x: 60, y: 0 }],
      ["bottom-center", { x: 0, y: 45 }, { x: 0, y: -60 }]
    ] as const
  ) {
    it(`${position}: a swipe towards its edge closes the toast, another way puts it back`, async () => {
      await show({ position })
      await press("notify")
      await vi.waitFor(() => expect(stack()).toHaveLength(1))
      await mounted!.settle()
      const place = stack()[0]!.getBoundingClientRect().toJSON()
      await drag(stack()[0]!, against)
      await mounted!.settle()
      expect(dismissed()).toBe("")
      expect(stack()[0]!.getBoundingClientRect().toJSON()).toEqual(place)
      // Too short to count, however fast.
      await drag(stack()[0]!, { x: by.x / 3, y: by.y / 3 })
      await mounted!.settle()
      expect(stack()[0]!.getBoundingClientRect().toJSON()).toEqual(place)
      await drag(stack()[0]!, by)
      await vi.waitFor(() => expect(stack()).toHaveLength(0))
      expect(dismissed()).toBe("saved")
    })
  }

  it("an anchored toast sits above its element and follows it", async () => {
    await show()
    await press("copy")
    await vi.waitFor(() => expect(popup()?.textContent).toBe("Copied!"))
    await mounted!.settle()
    const check = () => {
      const box = popup()!.getBoundingClientRect()
      const anchor = button("copy").getBoundingClientRect()
      expect(box.bottom).toBeCloseTo(anchor.top - 6, 0)
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    }
    check()
    const before = popup()!.getBoundingClientRect().top
    window.scrollTo(0, 100)
    await vi.waitFor(() => {
      expect(popup()!.getBoundingClientRect().top).toBeCloseTo(before - 100, 0)
      check()
    })
    // The stacked toasts are another list.
    expect(stack()).toHaveLength(0)

    // With no room above, it flips below.
    window.scrollTo(0, button("copy").getBoundingClientRect().top + window.scrollY - 10)
    await vi.waitFor(() =>
      expect(popup()!.getBoundingClientRect().top).toBeCloseTo(button("copy").getBoundingClientRect().bottom + 6, 0)
    )
    expect(document.querySelector("[data-slot=toast-positioner]")!.getAttribute("data-side")).toBe("bottom")
  })

  it("an anchored toast closes on its own", async () => {
    await show({ timeout: 300 })
    await press("copy")
    await vi.waitFor(() => expect(popup()).not.toBeNull())
    await userEvent.hover(button("notify"))
    await vi.waitFor(() => expect(popup()).toBeNull(), { timeout: 3000 })
  })

  it("shows above an open dialog, and its button can be pressed there", async () => {
    await show()
    await press("archive")
    await vi.waitFor(() => expect(stack()).toHaveLength(1))
    await press("open-dialog")
    await vi.waitFor(() => expect(document.querySelector("[data-slot=dialog-popup]")).not.toBeNull())
    await mounted!.settle()
    await userEvent.click(document.querySelector("[data-slot=toast-action]")!)
    await vi.waitFor(() => expect(titles()).toEqual(["Action undone"]))
    expect(document.querySelector("[data-slot=dialog-popup]")).not.toBeNull()
  })

  /** What an element looked like on each frame until it left the page. */
  const film = (selector: string) => {
    const seen: Array<{ starting: boolean; ending: boolean; opacity: number; top: number; scale: string }> = []
    let done = false
    const look = () => {
      const element = document.querySelector<HTMLElement>(selector)
      if (element !== null) {
        const style = getComputedStyle(element)
        seen.push({
          starting: element.hasAttribute("data-starting-style"),
          ending: element.hasAttribute("data-ending-style"),
          opacity: Number(style.opacity),
          top: element.getBoundingClientRect().top,
          scale: style.scale
        })
      }
      if (!done) requestAnimationFrame(look)
    }
    look()
    return { seen, stop: () => { done = true } }
  }

  /** The attributes an element carried from its insertion to its removal, whether or not a frame was drawn between. */
  const watchAttribute = (name: string, matches: string) => {
    let found = false
    const observer = new MutationObserver((records) => {
      for (const { addedNodes, target } of records) {
        for (const node of [target, ...Array.from(addedNodes)]) {
          if (!(node instanceof HTMLElement)) continue
          for (const element of [node, ...Array.from(node.querySelectorAll<HTMLElement>(matches))]) {
            if (element.matches(matches) && element.hasAttribute(name)) found = true
          }
        }
      }
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeOldValue: true })
    return { found: () => found, stop: () => observer.disconnect() }
  }

  it("slides in from beyond the edge and out again, then leaves the page", async () => {
    await show({ motion: true })
    const root = "[data-slot=toast-viewport] > [data-position]"
    const starting = watchAttribute("data-starting-style", root)
    const enter = film(root)
    await press("notify")
    await vi.waitFor(() => expect(stack()).toHaveLength(1))
    const resting = window.innerHeight - 32 - stack()[0]!.offsetHeight
    await vi.waitFor(() => expect(stack()[0]!.getBoundingClientRect().top).toBe(resting), { timeout: 3000 })
    enter.stop()
    starting.stop()
    expect(starting.found()).toBe(true)
    // It started below the screen's edge and passed through what lies between.
    expect(enter.seen[0]!.top).toBeGreaterThan(resting + 40)
    expect(enter.seen.some(({ top }) => top > resting + 1 && top < resting + 40)).toBe(true)

    const leave = film(root)
    await press("close")
    await vi.waitFor(() => expect(stack()).toHaveLength(0), { timeout: 3000 })
    leave.stop()
    const ending = leave.seen.filter((frame) => frame.ending)
    expect(ending.length).toBeGreaterThan(3)
    expect(ending.some(({ opacity }) => opacity > 0 && opacity < 1)).toBe(true)
    expect(ending.at(-1)!.top).toBeGreaterThan(resting + 40)
  })

  it("a swiped toast leaves the way it was swiped", async () => {
    await show({ motion: true })
    await press("notify")
    await vi.waitFor(() => expect(stack()).toHaveLength(1))
    await vi.waitFor(() => expect(stack()[0]!.getAnimations()).toHaveLength(0), { timeout: 3000 })
    const { left, top } = stack()[0]!.getBoundingClientRect()
    const toast = stack()[0]!
    let far = { left, top }
    const follow = () => {
      if (!toast.isConnected) return
      const box = toast.getBoundingClientRect()
      far = { left: box.left, top: box.top }
      requestAnimationFrame(follow)
    }
    follow()
    await drag(toast, { x: 60, y: 0 })
    expect(toast.getAttribute("data-swipe-direction")).toBe("right")
    await vi.waitFor(() => expect(stack()).toHaveLength(0), { timeout: 3000 })
    expect(far.left).toBeGreaterThan(left + 200)
    expect(far.top).toBeCloseTo(top, 0)
  })

  it("an anchored toast fades and scales in and out", async () => {
    await show({ motion: true })
    const starting = watchAttribute("data-starting-style", "[data-slot=toast-popup]")
    const enter = film("[data-slot=toast-popup]")
    await press("copy")
    await vi.waitFor(() => {
      expect(popup()).not.toBeNull()
      expect(getComputedStyle(popup()!).opacity).toBe("1")
    }, { timeout: 3000 })
    enter.stop()
    starting.stop()
    expect(starting.found()).toBe(true)
    expect(enter.seen.some(({ opacity }) => opacity < 1)).toBe(true)
    expect(enter.seen.some(({ scale }) => Number(scale) >= 0.98 && Number(scale) < 1)).toBe(true)

    const leave = film("[data-slot=toast-popup]")
    popup()!.focus()
    await userEvent.keyboard("{Escape}")
    await vi.waitFor(() => expect(popup()).toBeNull(), { timeout: 3000 })
    leave.stop()
    expect(leave.seen.some(({ ending, opacity }) => ending && opacity > 0 && opacity < 1)).toBe(true)
  })
})
