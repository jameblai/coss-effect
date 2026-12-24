import { Avatar as CossAvatar, AvatarFallback as CossAvatarFallback } from "@coss/ui/components/avatar"
import { Badge as CossBadge } from "@coss/ui/components/badge"
import { Button as CossButton } from "@coss/ui/components/button"
import {
  Composer as CossComposer,
  ComposerActionGroup as CossComposerActionGroup,
  ComposerActions as CossComposerActions,
  ComposerInput as CossComposerInput,
  ComposerItem as CossComposerItem,
  type ComposerItemValue as CossComposerItemValue,
  ComposerList as CossComposerList,
  ComposerPopup as CossComposerPopup,
  type ComposerProps as CossComposerProps,
  ComposerStatus as CossComposerStatus,
  ComposerSubmit as CossComposerSubmit,
  ComposerToken as CossComposerToken,
  type ComposerTokenPart as CossComposerTokenPart,
  type ComposerValue as CossComposerValue,
  useComposerContext as useCossComposerContext
} from "@coss/ui/components/composer"
import {
  Drawer as CossDrawer,
  DrawerHeader as CossDrawerHeader,
  DrawerPanel as CossDrawerPanel,
  DrawerPopup as CossDrawerPopup,
  DrawerTitle as CossDrawerTitle
} from "@coss/ui/components/drawer"
import { Kbd as CossKbd } from "@coss/ui/components/kbd"
import { Spinner as CossSpinner } from "@coss/ui/components/spinner"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Avatar, Drawer } from "effect/ui/kit"
import {
  ArrowUpIcon as CossArrowUpIcon,
  PaperclipIcon as CossPaperclipIcon,
  PlusIcon as CossPlusIcon,
  SparklesIcon as CossSparklesIcon,
  UserRoundIcon as CossUserRoundIcon,
  UsersRoundIcon as CossUsersRoundIcon
} from "lucide-react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Icon, PlusIcon } from "#lib/icons"
import { AvatarFallback, AvatarRoot } from "#ui/avatar"
import { Badge } from "#ui/badge"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  type ComposerItemValue,
  ComposerList,
  type ComposerParts,
  ComposerPopup,
  type ComposerPopupProps,
  ComposerStatus,
  ComposerSubmit,
  ComposerToken,
  type ComposerTrigger,
  useComposerFilter
} from "#ui/composer"
import { DrawerHeader, DrawerPanel, DrawerPopup, DrawerTitle, drawerDefaults } from "#ui/drawer"
import { Kbd } from "#ui/kbd"
import { Spinner } from "#ui/spinner"
import { parity, type ParityOptions } from "../support/parity.tsx"

type H = Html.H<never>
type Options = { readonly class?: string }

const ArrowUpIcon = (h: H, options: Options = {}) =>
  Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]], options)
const PaperclipIcon = (h: H) =>
  Icon(h, "paperclip", [
    ["path", { d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" }]
  ])
const SparklesIcon = (h: H, options: Options = {}) =>
  Icon(h, "sparkles", [
    ["path", {
      d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
    }],
    ["path", { d: "M20 2v4" }],
    ["path", { d: "M22 4h-4" }],
    ["circle", { cx: "4", cy: "20", r: "2" }]
  ], options)
const UserRoundIcon = (h: H, options: Options = {}) =>
  Icon(h, "user-round", [["circle", { cx: "12", cy: "8", r: "5" }], ["path", { d: "M20 21a8 8 0 0 0-16 0" }]], options)
const UsersRoundIcon = (h: H, options: Options = {}) =>
  Icon(h, "users-round", [
    ["path", { d: "M18 21a8 8 0 0 0-16 0" }],
    ["circle", { cx: "10", cy: "8", r: "5" }],
    ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" }]
  ], options)

const people = [
  { id: "alex", label: "Alex Morgan", kind: "person", description: "Design" },
  { id: "sam", label: "Sam Rivera", kind: "person", description: "Engineering" }
]
const teams = [
  { id: "design", label: "Design team", kind: "team", description: "4 people" },
  { id: "engineering", label: "Engineering team", kind: "team", description: "9 people", disabled: true }
]
const actions = [
  { id: "summarize", label: "Summarize", type: "action" as const },
  { id: "rewrite", label: "Rewrite", type: "action" as const }
]
const mentionTriggers: Array<ComposerTrigger & NonNullable<CossComposerProps["triggers"]>[number]> = [
  { character: "@", items: [...people, ...teams] },
  { character: "/", items: actions }
]

const alex: CossComposerTokenPart = { type: "mention", id: "alex", label: "Alex Morgan", trigger: "@", kind: "person" }
const summarize: CossComposerTokenPart = { type: "action", id: "summarize", label: "Summarize", trigger: "/" }
const tokenDraft: CossComposerValue = [
  { type: "text", text: "Hi " },
  alex,
  { type: "text", text: " " },
  summarize,
  { type: "text", text: " it" }
]
const textDraft = (text: string): CossComposerValue => [{ type: "text", text }]
const longText = "A message that is long enough to need more than the one line it is given beside the controls, whatever the width"

// The text a screen reader hears is a sibling of the frame there, and inside it here: a view has one root.
// The rest every case pins, none of it to be seen: the frame's `id`, which the popup is anchored to, the kit's own
// name for `data-base-ui-swipe-ignore`, and the scroll area's inline styles.
const announcement = {
  reference: ["[data-slot=composer] + span[role=status]"],
  effect: ["[data-slot=composer] > span[role=status]"]
}
// The kit places it with `inset` and keeps `sideOffset` as its padding, where Base UI has a transform and a gap: the
// positioner itself draws nothing, and the popup in it and all it holds are the same, to the pixel. Its text color is
// the frame's, which it inherits; the popup has a text color of its own.
// Base UI moves the positioner to the end of <body>. The kit's portal is a popover in place, inside the frame.
const openScope = [
  "[data-slot=composer-scroll-area]",
  "[data-slot=composer-actions]",
  "[data-slot=composer-positioner]"
]
const frameClass = "flex w-full max-w-xl flex-col gap-3 pt-96"

const cossSubmit = (
  <CossComposerActionGroup align="end">
    <CossComposerSubmit
      render={
        <CossButton aria-label="Send message" size="icon">
          <CossArrowUpIcon aria-hidden="true" />
        </CossButton>
      }
    />
  </CossComposerActionGroup>
)
const effectSubmit = (h: H, composer: ComposerParts) =>
  ComposerActionGroup(h, { align: "end" }).children(
    Button(h, { element: ComposerSubmit(h, composer), size: "icon" })
      .attr("aria-label", "Send message")
      .children(ArrowUpIcon(h))
  )

interface Case {
  /** Props of the reference, which are the options here. */
  readonly props?: Pick<
    CossComposerProps,
    | "allowEmpty"
    | "defaultValue"
    | "disabled"
    | "layout"
    | "name"
    | "readOnly"
    | "submitDisabled"
    | "value"
  > & { readonly triggers?: typeof mentionTriggers }
  readonly reference?: ReactNode
  readonly effect?: (h: H, composer: ComposerParts) => View.Children<never>
  readonly className?: string
  /** Draws the frame as a `<div>`. */
  readonly div?: boolean
  /** Marks the frame as invalid. */
  readonly invalid?: boolean
  /** Compares only these, instead of the frame, or the parts of an open popup. */
  readonly compares?: Pick<ParityOptions, "remove" | "scope">
  readonly interact?: ParityOptions["interact"]
  readonly open?: boolean
  /** Classes for the box around the frame, beside `frameClass`. */
  readonly around?: string
}

const compare = (c: Case) =>
  parity({
    reference: (
      <div className={`${frameClass} ${c.around ?? ""}`}>
        <CossComposer {...c.props} {...(c.className === undefined ? {} : { className: c.className })} {...(c.div === true ? { render: <div /> } : {})} {...(c.invalid === true ? { "aria-invalid": true } : {})}>
          {c.reference ?? (
            <>
              <CossComposerInput aria-label="Message" placeholder="Write a message…" />
              <CossComposerActions>{cossSubmit}</CossComposerActions>
            </>
          )}
        </CossComposer>
      </div>
    ),
    effect: (h) =>
      h.div.class(`${frameClass} ${c.around ?? ""}`).children(
        Composer<never, View.Children<never>>(h, {
          ...c.props,
          class: c.className,
          element: c.div === true ? h.div : c.invalid === true ? h.form.attr("aria-invalid", "true") : undefined,
          children: (composer) =>
            c.effect?.(h, composer) ?? [
              ComposerInput(h, composer, {
                element: h.div.attr("aria-label", "Message"),
                placeholder: "Write a message…"
              }),
              ComposerActions(h).children(effectSubmit(h, composer))
            ]
        })
      ),
    ...(c.compares ?? (c.open === true ? { scope: openScope } : { remove: announcement })),
    interact: c.interact
  })

const input = (body: HTMLElement) => body.querySelector<HTMLElement>("[data-slot=composer-input]")!
const typing = (keys: string) => async (body: HTMLElement) => {
  input(body).focus()
  await userEvent.keyboard(keys)
  await expect.poll(() => (input(body) as HTMLTextAreaElement).value ?? input(body).textContent).not.toBe("")
}

const cossItemIcon = (item: CossComposerItemValue) =>
  item.type === "action"
    ? <CossSparklesIcon aria-hidden="true" className="size-4 opacity-80" />
    : item.kind === "team"
    ? <CossUsersRoundIcon aria-hidden="true" className="size-4 opacity-80" />
    : <CossUserRoundIcon aria-hidden="true" className="size-4 opacity-80" />
const itemIcon = (h: H, item: ComposerItemValue) => {
  const options = { class: "size-4 opacity-80" }
  return item.type === "action"
    ? SparklesIcon(h, options)
    : item.kind === "team"
    ? UsersRoundIcon(h, options)
    : UserRoundIcon(h, options)
}

const cossActions = <CossComposerActions>{cossSubmit}</CossComposerActions>
const effectActions = (h: H, composer: ComposerParts) => ComposerActions(h).children(effectSubmit(h, composer))
const labelled = (h: H) => h.div.attr("aria-label", "Message")

/** The input, a popup and the send button, as every particle with suggestions has them. */
const withPopup = (
  triggers: typeof mentionTriggers,
  popup: { readonly reference: ReactNode; readonly effect: (h: H, composer: ComposerParts) => View.Children<never> },
  options: {
    readonly popup?: ComposerPopupProps<never, []>
    readonly busy?: boolean
    readonly props?: Case["props"]
  } = {}
): Case => {
  const { align, alignOffset, class: className, positionerClass, portalProps, side, sideOffset } = options.popup ?? {}
  const cossPopup = {
    ...(options.busy === true ? { "aria-busy": true } : {}),
    ...(className === undefined ? {} : { className }),
    ...(portalProps === undefined ? {} : { portalProps: { keepMounted: true } }),
    ...(positionerClass === undefined ? {} : { positionerClassName: positionerClass }),
    ...(side === undefined ? {} : { side }),
    ...(align === undefined ? {} : { align }),
    ...(sideOffset === undefined ? {} : { sideOffset }),
    ...(alignOffset === undefined ? {} : { alignOffset })
  }
  return {
    open: true,
    interact: typing("@"),
    props: { triggers, ...options.props },
    reference: (
      <>
        <CossComposerInput aria-label="Message" placeholder="Write a message…" />
        <CossComposerPopup {...cossPopup}>{popup.reference}</CossComposerPopup>
        {cossActions}
      </>
    ),
    effect: (h, composer) => [
      ComposerInput(h, composer, { element: labelled(h), placeholder: "Write a message…" }),
      ComposerPopup(h, composer, {
        ...options.popup,
        element: options.busy === true ? h.div.attr("aria-busy", "true") : undefined,
        children: popup.effect(h, composer)
      }),
      effectActions(h, composer)
    ]
  }
}

/** Items with an icon and a label, as in coss's first and sixth particles. */
const iconItems = {
  reference: (
    <CossComposerList>
      {(item: CossComposerItemValue) => (
        <CossComposerItem key={item.id} value={item}>
          {cossItemIcon(item)}
          <span className="truncate">{item.label}</span>
        </CossComposerItem>
      )}
    </CossComposerList>
  ),
  effect: (h: H, composer: ComposerParts) => [
    ComposerList(h, composer, {
      children: (item) =>
        ComposerItem(h, composer, { value: item }).children(
          itemIcon(h, item),
          h.span.class("truncate").children(item.label)
        )
    })
  ]
}

const highlight = (keys: string, label: string) => async (body: HTMLElement) => {
  await typing(keys)(body)
  await expect.poll(() => body.querySelector("[data-slot=composer-item][data-highlighted]")?.textContent ?? "")
    .toContain(label)
}

afterEach(async () => {
  await page.viewport(1280, 800)
  document.documentElement.classList.remove("dark")
})

const check = async (c: Case) => {
  const result = await compare(c)
  expect(result.design).toEqual([])
  return result
}

describe("composer", () => {
  describe("the frame", () => {
    it("empty", async () => {
      const result = await check({ className: "max-w-xl" })
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("with a draft the user typed", async () => {
      const result = await check({ interact: typing("Hello"), props: { name: "message" } })
      expect(result.referenceHtml).toContain('value="Hello"')
      expect(result.effectHtml).toContain('value="Hello"')
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("in every state", async () => {
      const deviations: Record<string, unknown> = {}
      for (const [name, props] of Object.entries<NonNullable<Case["props"]>>({
        disabled: { disabled: true, name: "message", defaultValue: textDraft("Sent") },
        "disabled, empty": { disabled: true },
        "read-only": { readOnly: true, defaultValue: textDraft("Sent") },
        "submit disabled": { submitDisabled: true, defaultValue: textDraft("Wait") },
        "allow empty": { allowEmpty: true }
      })) {
        const result = await compare({ props })
        expect(result.design, name).toEqual([])
        expect(result.rendered, name).toEqual([])
        deviations[name] = result.deviations
      }
      expect(deviations).toMatchInlineSnapshot(`
        {
          "allow empty": [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
          "disabled": [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
          "disabled, empty": [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
          "read-only": [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
          "submit disabled": [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
        }
      `)
    })

    it("as a div in another form", async () => {
      const result = await check({ div: true, props: { value: textDraft("Hello") } })
      expect(result.effectHtml).not.toContain("<form")
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("in dark mode and on a phone", async () => {
      document.documentElement.classList.add("dark")
      await page.viewport(390, 800)
      const result = await check({ props: { defaultValue: tokenDraft } })
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("scrolls a draft of more rows than it shows", async () => {
      const result = await check({ props: { defaultValue: textDraft("line\n".repeat(12)) } })
      expect(result.effectHtml).toContain("data-has-overflow-y")
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div > composer > composer-scroll-area > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        ]
      `)
    })
  })

  describe("tokens", () => {
    it("as text", async () => {
      const result = await check({ props: { defaultValue: tokenDraft } })
      expect(result.effectHtml).toContain('data-variant="default"')
      // The trigger and the label are two text nodes there and one here, as the runtime joins them: 1/64 of a pixel.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[1]: box 29.34,397 95×17 is 29.34,397 94.98×17",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[1] > composer-token-renderer: box 29.34,397 95×17 is 29.34,397 94.98×17",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[1] > composer-token-renderer > composer-token: box 29.34,397 95×17 is 29.34,397 94.98×17",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[1] > composer-token-renderer > composer-token > composer-token-label: box 29.34,397 95×17 is 29.34,397 94.98×17",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[2]: box 128.14,397 78.08×17 is 128.13,397 78.06×17",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[2] > composer-token-renderer: box 128.14,397 78.08×17 is 128.13,397 78.06×17",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[2] > composer-token-renderer > composer-token: box 128.14,397 78.08×17 is 128.13,397 78.06×17",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input > span[2] > composer-token-renderer > composer-token > composer-token-label: box 128.14,397 78.08×17 is 128.13,397 78.06×17",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("as chips with an icon", async () => {
      const result = await check({
        props: { defaultValue: tokenDraft },
        reference: (
          <>
            <CossComposerInput
              aria-label="Message"
              renderToken={(token) => (
                <CossComposerToken
                  icon={token.type === "action"
                    ? <CossSparklesIcon aria-hidden="true" />
                    : <CossUserRoundIcon aria-hidden="true" />}
                  token={token}
                  variant="chip"
                />
              )}
            />
            {cossActions}
          </>
        ),
        effect: (h, composer) => [
          ComposerInput(h, composer, {
            element: labelled(h),
            renderToken: (h, token) =>
              ComposerToken(h, {
                icon: token.type === "action" ? SparklesIcon(h) : UserRoundIcon(h),
                token,
                variant: "chip"
              })
          }),
          effectActions(h, composer)
        ]
      })
      expect(result.effectHtml).toContain("composer-token-icon")
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("on their own, with other content and a class", async () => {
      const dot = "inline-block size-2 shrink-0 rounded-full bg-sky-500"
      const result = await parity({
        reference: (
          <div className="p-4">
            <CossComposerToken className="font-bold" token={alex} />
            <CossComposerToken token={alex} variant="chip">{alex.trigger}{alex.label}</CossComposerToken>
            <CossComposerToken icon={<span className={dot} />} token={summarize} variant="chip" />
            <CossComposerToken icon={<span className={dot} />} token={summarize} variant="default" />
          </div>
        ),
        effect: (h) =>
          h.div.class("p-4").children(
            ComposerToken(h, { class: "font-bold", token: alex }),
            ComposerToken(h, { token: alex, variant: "chip", children: [alex.trigger, alex.label] }),
            ComposerToken(h, { icon: h.span.class(dot), token: summarize, variant: "chip" }),
            ComposerToken(h, { icon: h.span.class(dot), token: summarize, variant: "default" })
          )
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`[]`)
    })
  })

  describe("a textarea", () => {
    const plain = (props: Case["props"] = {}, interact?: Case["interact"]): Case => ({
      props,
      interact,
      reference: (
        <>
          <CossComposerInput render={<textarea aria-label="Plain message" placeholder="Write a message…" />} />
          <CossComposerActions>
            <CossComposerActionGroup>
              <CossButton aria-label="Attach a file" size="icon" type="button" variant="ghost">
                <CossPaperclipIcon aria-hidden="true" />
              </CossButton>
            </CossComposerActionGroup>
            {cossSubmit}
          </CossComposerActions>
        </>
      ),
      effect: (h, composer) => [
        ComposerInput(h, composer, {
          element: h.textarea.attrs({ "aria-label": "Plain message", placeholder: "Write a message…" })
        }),
        ComposerActions(h).children(
          ComposerActionGroup(h).children(
            Button(h, { size: "icon", variant: "ghost" }).attr("aria-label", "Attach a file").children(PaperclipIcon(h))
          ),
          effectSubmit(h, composer)
        )
      ]
    })

    it("stacked", async () => {
      const result = await check(plain())
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
      const typed = await check(plain({}, typing("Hello{Shift>}{Enter}{/Shift}there")))
      expect(typed.rendered).toEqual([])
      expect(typed.deviations).toEqual(result.deviations)
    })

    it("adaptive, on one line and on more", async () => {
      const one = await check(plain({ layout: "adaptive", defaultValue: tokenDraft }))
      expect(one.effectHtml).not.toContain('data-multiline=""')
      expect(one.rendered).toEqual([])
      expect(one.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
      const more = await check(plain({ layout: "adaptive", defaultValue: textDraft(longText) }))
      expect(more.effectHtml).toContain('data-multiline=""')
      expect(more.rendered).toEqual([])
      expect(more.deviations).toEqual(one.deviations)
    })
  })

  describe("the adaptive layout", () => {
    const adaptive = (
      defaultValue: CossComposerValue,
      classes: { className?: string; input?: string; actions?: string; button?: string; plus?: boolean } = {}
    ): Case => {
      const button = classes.button === undefined ? {} : { className: classes.button }
      return {
        className: classes.className ?? "w-full",
        props: { layout: "adaptive", defaultValue },
        reference: (
          <>
            <CossComposerInput
              aria-label="Message"
              placeholder="Write a message…"
              {...(classes.input === undefined ? {} : { className: classes.input })}
            />
            <CossComposerActions {...(classes.actions === undefined ? {} : { className: classes.actions })}>
              {classes.plus !== false && (
                <CossComposerActionGroup>
                  <CossButton aria-label="Add an attachment" size="icon" type="button" variant="ghost" {...button}>
                    <CossPlusIcon aria-hidden="true" />
                  </CossButton>
                </CossComposerActionGroup>
              )}
              <CossComposerActionGroup align="end">
                <CossComposerSubmit
                  render={<CossButton aria-label="Send message" size="icon" {...button}>
                    <CossArrowUpIcon aria-hidden="true" />
                  </CossButton>}
                />
              </CossComposerActionGroup>
            </CossComposerActions>
          </>
        ),
        effect: (h, composer) => [
          ComposerInput(h, composer, {
            class: classes.input,
            element: labelled(h),
            placeholder: "Write a message…"
          }),
          ComposerActions(h, { class: classes.actions }).children(
            classes.plus !== false &&
              ComposerActionGroup(h).children(
                Button(h, { class: classes.button, size: "icon", variant: "ghost" })
                  .attr("aria-label", "Add an attachment")
                  .children(PlusIcon(h))
              ),
            ComposerActionGroup(h, { align: "end" }).children(
              Button(h, { class: classes.button, element: ComposerSubmit(h, composer), size: "icon" })
                .attr("aria-label", "Send message")
                .children(ArrowUpIcon(h))
            )
          )
        ]
      }
    }
    // coss's ninth and eleventh particles.
    const rounded = {
      className:
        "rounded-[calc(--spacing(6.5)+1px)] before:rounded-[--spacing(6.5)] sm:rounded-[calc(--spacing(6)+1px)] sm:before:rounded-[--spacing(6)]",
      button: "rounded-full"
    }
    const small = {
      className:
        "rounded-[calc(--spacing(5.5)+1px)] [--composer-padding:--spacing(1)] before:rounded-[--spacing(5.5)] data-[layout=adaptive]:not-data-multiline:px-[calc(--spacing(1)-1px)] sm:rounded-[calc(--spacing(5)+1px)] sm:before:rounded-[--spacing(5)]",
      input: "px-2",
      actions: "mx-[calc(--spacing(1)-1px)]",
      button: "rounded-full",
      plus: false
    }

    it("puts the actions beside one line, and below more", async () => {
      const deviations = []
      for (const classes of [{}, rounded, small]) {
        for (const draft of [[], textDraft("Hello"), textDraft(longText), textDraft("Hello\n")]) {
          const result = await check(adaptive(draft, classes))
          expect(result.rendered).toEqual([])
          deviations.push(result.deviations)
        }
      }
      // An empty draft first, then one with text: the same for every class and length.
      for (const deviation of deviations) expect(deviations.slice(0, 2)).toContainEqual(deviation)
      expect(deviations.slice(0, 2)).toMatchInlineSnapshot(`
        [
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
        ]
      `)
    })

    it("on a phone", async () => {
      await page.viewport(390, 800)
      for (const draft of [[], textDraft(longText)]) {
        const result = await check(adaptive(draft, small))
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ]
        `)
      }
    })

    it("with suggestions open", async () => {
      const result = await check({
        ...withPopup(mentionTriggers, iconItems, { props: { layout: "adaptive" } }),
        interact: highlight("@", "Alex Morgan")
      })
      expect(result.effectHtml).toContain('data-layout="adaptive"')
      // The positioner's own box and inherited color, as in "suggestions" below.
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "122px" is "126px"",
          "div[2] > composer-positioner: bottom, inset-block-end "678px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "258px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 61px" is "288px 63px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 258)" is "none"",
          "div[2] > composer-positioner: box 5,258 576×122 is 5,258 576×126",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "258px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 258px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })
  })

  describe("invalid", () => {
    const invalidInput: Pick<Case, "reference" | "effect"> = {
      reference: (
        <>
          <CossComposerInput aria-invalid aria-label="Message" placeholder="Write a message…" />
          {cossActions}
        </>
      ),
      effect: (h, composer) => [
        ComposerInput(h, composer, {
          element: labelled(h).attr("aria-invalid", "true"),
          placeholder: "Write a message…"
        }),
        effectActions(h, composer)
      ]
    }

    for (const theme of ["light", "dark"] as const) {
      it(`by its input, ${theme}`, async () => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        const result = await check(invalidInput)
        expect(result.rendered).toEqual([])
        expect(result.deviations).toMatchInlineSnapshot(`
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ]
        `)
        const focused = await check({
          ...invalidInput,
          interact: async (body) => {
            await typing("Hello")(body)
            expect(input(body).matches(":focus-visible")).toBe(true)
          }
        })
        expect(focused.rendered).toEqual([])
        expect(focused.deviations).toEqual(result.deviations)
      })
    }

    it("by its frame, between a smallest and a largest number of rows", async () => {
      const className = "[--composer-min-rows:3] [--composer-max-rows:5]"
      const nine = textDraft(Array.from({ length: 9 }, (_, index) => `Line ${index + 1}`).join("\n"))
      const deviations = []
      for (const layout of ["stacked", "adaptive"] as const) {
        for (const defaultValue of [[], nine]) {
          const result = await check({ className, invalid: true, props: { defaultValue, layout } })
          expect(result.effectHtml).toMatch(/<form[^>]*aria-invalid="true"/)
          expect(result.rendered).toEqual([])
          deviations.push(result.deviations)
        }
      }
      expect(deviations).toMatchInlineSnapshot(`
        [
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
            "div > composer > composer-scroll-area > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
          ],
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          ],
          [
            "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
            "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
            "div > composer: data-swipe-ignore (absent) is """,
            "div > composer: id (absent) is "(generated)"",
            "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
            "div > composer > composer-scroll-area > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
          ],
        ]
      `)
    })
  })

  describe("suggestions", () => {
    it("mentions, with the first one highlighted", async () => {
      const result = await check({
        ...withPopup(mentionTriggers, iconItems),
        interact: highlight("@", "Alex Morgan")
      })
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "122px" is "126px"",
          "div[2] > composer-positioner: bottom, inset-block-end "678px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "258px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 61px" is "288px 63px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 258)" is "none"",
          "div[2] > composer-positioner: box 5,258 576×122 is 5,258 576×126",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "258px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 258px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("in styled text, whose styles stop at the popup", async () => {
      const result = await check({
        ...withPopup(mentionTriggers, iconItems),
        around:
          "text-xl font-bold italic uppercase tracking-widest text-right whitespace-nowrap leading-none cursor-text select-none tabular-nums",
        compares: { scope: "[data-slot=composer-popup]" },
        interact: highlight("@", "Alex Morgan")
      })
      expect(result.rendered).toEqual([])
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("the frame around an open popup", async () => {
      const result = await check({
        ...withPopup(mentionTriggers, iconItems, { props: { name: "message" } }),
        compares: {
          scope: "[data-slot=composer]",
          // What marks the popup's place: a span that owns the portal there, the portal itself here.
          remove: {
            reference: ["[data-slot=composer] > span[aria-owns]"],
            effect: ["[data-slot=composer] > div:has(> [data-slot=composer-positioner])", ...announcement.effect]
          }
        },
        interact: highlight("Hi @", "Alex Morgan")
      })
      for (const html of [result.referenceHtml, result.effectHtml]) {
        expect(html).toContain('value="Hi @"')
        expect(html).toContain("aria-activedescendant")
        // The fourth person can't be picked.
        expect(html).toContain("3 suggestions available. Use the up and down arrow keys to navigate.")
      }
      expect(result.rendered).toEqual([])
      // The two "(missing)" references point into the popup this case removes: the cases that keep it compare it.
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span aria-owns="…"> (removed by "[data-slot=composer] > span[aria-owns]")",
          "effect only: <div data-dialog-portal="…" popover="manual"> (removed by "[data-slot=composer] > div:has(> [data-slot=composer-positioner])")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input: aria-activedescendant "@composer-item[1]" is "(missing)"",
          "div > composer > composer-scroll-area > scroll-area-viewport > scroll-area-content > composer-input: aria-controls "@composer-list" is "(missing)"",
        ]
      `)
    })

    it("closed, kept in the page", async () => {
      const result = await check({
        ...withPopup(mentionTriggers, iconItems, { popup: { portalProps: { keepMounted: true } } }),
        interact: undefined
      })
      expect(result.effectHtml).toContain("composer-popup")
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, inset-inline-start, left, top "0px" is "auto"",
          "div[2] > composer-positioner: opacity "0" is "1"",
          "div[2] > composer-positioner: pointer-events "none" is "auto"",
          "div[2] > composer-positioner: position "fixed" is "absolute"",
          "div[2] > composer-positioner > composer-popup: interactivity "auto" is "inert"",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "auto"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style opacity "0" is (absent)",
          "div[2] > composer-positioner: style pointer-events "none" is (absent)",
          "div[2] > composer-positioner: style position "fixed" is "absolute"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner > composer-popup: inert (absent) is """,
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("a status drawn as another tag", async () => {
      const result = await check(withPopup(
        [{ character: "@", items: [], showEmpty: true }],
        {
          reference: <CossComposerStatus render={<p className="italic" role="alert" />}>No results</CossComposerStatus>,
          effect: (h) => [
            ComposerStatus(h, { element: h.p.class("italic").attr("role", "alert") }).children("No results")
          ]
        }
      ))
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "34px" is "38px"",
          "div[2] > composer-positioner: bottom, inset-block-end "766px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "346px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 17px" is "288px 19px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 346)" is "none"",
          "div[2] > composer-positioner: box 5,346 576×34 is 5,346 576×38",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "346px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 346px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
        ]
      `)
    })

    it("actions, with another one highlighted", async () => {
      const result = await check({
        ...withPopup(mentionTriggers, iconItems),
        interact: highlight("Please /{ArrowDown}", "Rewrite")
      })
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "66px" is "70px"",
          "div[2] > composer-positioner: bottom, inset-block-end "734px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "314px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 33px" is "288px 35px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 314)" is "none"",
          "div[2] > composer-positioner: box 5,314 576×66 is 5,314 576×70",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "314px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 314px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("on a phone, in dark mode", async () => {
      document.documentElement.classList.add("dark")
      await page.viewport(390, 800)
      const result = await check({
        ...withPopup(mentionTriggers, iconItems),
        interact: highlight("@", "Alex Morgan")
      })
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "138px" is "142px"",
          "div[2] > composer-positioner: bottom, inset-block-end "662px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.97 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "242px"",
          "div[2] > composer-positioner: inset-inline-end, right "0px" is "-395px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "195px 69px" is "195px 71px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 242)" is "none"",
          "div[2] > composer-positioner: box 5,242 390×138 is 5,242 390×142",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "242px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 242px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("placed and styled by its options", async () => {
      const below = await check({
        ...withPopup(mentionTriggers, iconItems, {
          popup: { align: "end", class: "max-w-64 rounded-none", positionerClass: "z-10", side: "bottom", sideOffset: 12 }
        }),
        interact: highlight("@", "Alex Morgan")
      })
      expect(below.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "122px" is "134px"",
          "div[2] > composer-positioner: bottom, inset-block-end "678px" is "-614px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "480px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-start, padding-top "0px" is "12px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 61px" is "288px 67px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 492)" is "none"",
          "div[2] > composer-positioner: box 5,492 576×122 is 5,480 576×134",
        ]
      `)
      expect(below.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "480px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-top (absent) is "12px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 492px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
      const centered = await check({
        ...withPopup(mentionTriggers, iconItems, {
          popup: { align: "center", alignOffset: 8, class: "w-64", side: "top" }
        }),
        interact: highlight("@", "Alex Morgan")
      })
      expect(centered.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "122px" is "126px"",
          "div[2] > composer-positioner: bottom, inset-block-end "678px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "258px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-584px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "8px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 61px" is "288px 63px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 8, 258)" is "none"",
          "div[2] > composer-positioner: box 8,258 576×122 is 8,258 576×126",
        ]
      `)
      expect(centered.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "258px auto auto 8px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(8px, 258px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("with a second line, and a filter of the trigger's own", async () => {
      const descriptions = {
        reference: (
          <CossComposerList className="gap-1">
            {(item: CossComposerItemValue) => (
              <CossComposerItem className="py-2" key={item.id} value={item}>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{item.label}</span>
                  <span className="truncate text-muted-foreground text-xs">{item.description}</span>
                </span>
              </CossComposerItem>
            )}
          </CossComposerList>
        ),
        effect: (h: H, composer: ComposerParts) => [
          ComposerList(h, composer, {
            class: "gap-1",
            children: (item) =>
              ComposerItem(h, composer, { class: "py-2", value: item }).children(
                h.span.class("flex min-w-0 flex-col").children(
                  h.span.class("truncate").children(item.label),
                  h.span.class("truncate text-muted-foreground text-xs").children(item.description)
                )
              )
          })
        ]
      }
      const result = await check({
        ...withPopup(
          [{ character: "@", items: people, filter: (item, query) => useComposerFilter().startsWith(item.label, query) }],
          descriptions
        ),
        interact: highlight("@s", "Sam Rivera")
      })
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "62px" is "66px"",
          "div[2] > composer-positioner: bottom, inset-block-end "738px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "318px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 31px" is "288px 33px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 318)" is "none"",
          "div[2] > composer-positioner: box 5,318 576×62 is 5,318 576×66",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "318px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 318px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("while they load", async () => {
      const result = await check(withPopup(
        [{ character: "@", items: [], filter: null, status: "loading" }],
        {
          reference: (
            <>
              <CossComposerStatus>
                <span className="flex items-center justify-between gap-2 text-muted-foreground">
                  Searching...
                  <CossSpinner className="size-4.5 sm:size-4" />
                </span>
              </CossComposerStatus>
              <CossComposerList>{() => null}</CossComposerList>
            </>
          ),
          effect: (h, composer) => [
            ComposerStatus(h).children(
              h.span.class("flex items-center justify-between gap-2 text-muted-foreground").children(
                "Searching...",
                Spinner(h, { class: "size-4.5 sm:size-4" })
              )
            ),
            ComposerList(h, composer, { children: () => null })
          ]
        },
        { busy: true }
      ))
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "34px" is "38px"",
          "div[2] > composer-positioner: bottom, inset-block-end "766px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "346px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 17px" is "288px 19px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 346)" is "none"",
          "div[2] > composer-positioner: box 5,346 576×34 is 5,346 576×38",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "346px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 346px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    })

    it("with nothing found", async () => {
      const result = await check(withPopup(
        [{ character: "@", items: [], showEmpty: true }],
        {
          reference: <CossComposerStatus className="text-muted-foreground">No results</CossComposerStatus>,
          effect: (h) => [ComposerStatus(h, { class: "text-muted-foreground" }).children("No results")]
        }
      ))
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "34px" is "38px"",
          "div[2] > composer-positioner: bottom, inset-block-end "766px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "346px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 17px" is "288px 19px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 346)" is "none"",
          "div[2] > composer-positioner: box 5,346 576×34 is 5,346 576×38",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "346px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 346px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
        ]
      `)
    })

    it("in sections longer than the list, with avatars, badges and a footer", async () => {
      const members: Array<CossComposerItemValue & ComposerItemValue> = [
        ["Alex Morgan", "Design"],
        ["Sam Rivera", "Engineering"],
        ["Taylor Kim", "Product"],
        ["Jordan Lee", "Marketing"],
        ["Casey Chen", "Support"]
      ].map(([label, description]) => ({ id: `member:${label}`, kind: "member", label: label!, description: description! }))
      const contacts: Array<CossComposerItemValue & ComposerItemValue> = [
        { id: "contact:sarah", kind: "contact", label: "Sarah Lim", description: "sarah.lim@example.com" }
      ]
      const tagItems: Array<CossComposerItemValue & ComposerItemValue> = [
        { id: "tag:clients", kind: "tag", label: "Clients", description: "5 people" }
      ]
      const sections = [
        { kind: "member", label: "Team members", items: members },
        { kind: "contact", label: "Contacts", items: contacts },
        { kind: "tag", label: "Tags", items: tagItems }
      ]
      const dot = (size: string) => `shrink-0 rounded-full bg-sky-500 ${size}`
      const initials = (label: string) => label.split(" ").map((word) => word[0]).join("")
      const result = await check({
        ...withPopup(
          [{ character: "@", filter: null, items: [...members, ...contacts, ...tagItems] }],
          {
            reference: (
              <>
                <CossComposerList>
                  {sections.map((section) => (
                    <div
                      aria-labelledby={`section-${section.kind}`}
                      className="[[role=group]+&]:mt-1.5"
                      key={section.kind}
                      role="group"
                    >
                      <div
                        className="px-2 py-1.5 font-medium text-muted-foreground text-xs"
                        id={`section-${section.kind}`}
                      >
                        {section.label}
                      </div>
                      {section.items.map((item) => (
                        <CossComposerItem data-id={item.id} key={item.id} value={item}>
                          {item.kind === "tag"
                            ? (
                              <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center">
                                <span className={dot("size-2")} />
                              </span>
                            )
                            : (
                              <CossAvatar
                                aria-hidden="true"
                                className="mt-0.5 self-start [--avatar-size:--spacing(5)] sm:mt-0"
                              >
                                <CossAvatarFallback>{initials(item.label)}</CossAvatarFallback>
                              </CossAvatar>
                            )}
                          <span
                            className={`flex min-w-0 flex-auto ${
                              item.kind === "tag" ? "items-baseline gap-2" : "flex-col"
                            }`}
                          >
                            <span className="max-w-full shrink-0 truncate">{item.label}</span>
                            <span className="min-w-0 truncate text-muted-foreground text-xs">{item.description}</span>
                          </span>
                          {item.kind === "contact" && (
                            <span className="flex flex-wrap items-center justify-end gap-1">
                              <CossBadge variant="outline">
                                <span className={dot("size-1.5")} />
                                Clients
                              </CossBadge>
                            </span>
                          )}
                        </CossComposerItem>
                      ))}
                    </div>
                  ))}
                </CossComposerList>
                <div
                  aria-hidden="true"
                  className="flex pointer-coarse:hidden items-center gap-1.5 border-t px-3 py-2 text-muted-foreground text-xs"
                >
                  Hold <CossKbd>Shift</CossKbd> to mention several
                </div>
              </>
            ),
            effect: (h, composer) => [
              ComposerList(h, composer, {
                children: sections.map((section) =>
                  h.div
                    .class("[[role=group]+&]:mt-1.5")
                    .attrs({ "aria-labelledby": `section-${section.kind}`, role: "group" })
                    .children(
                      h.div
                        .class("px-2 py-1.5 font-medium text-muted-foreground text-xs")
                        .attr("id", `section-${section.kind}`)
                        .children(section.label),
                      section.items.map((item) =>
                        ComposerItem(h, composer, { value: item }).attr("data-id", item.id).children(
                          item.kind === "tag"
                            ? h.span
                              .class("flex size-5 shrink-0 items-center justify-center")
                              .attr("aria-hidden", "true")
                              .children(h.span.class(dot("size-2")))
                            : Avatar(h, {
                              key: item.id,
                              props: {},
                              view: (avatar) =>
                                AvatarRoot(h, avatar, {
                                  class: "mt-0.5 self-start [--avatar-size:--spacing(5)] sm:mt-0"
                                }).attr("aria-hidden", "true").children(
                                  AvatarFallback(h, avatar)?.children(initials(item.label))
                                )
                            }),
                          h.span
                            .class(`flex min-w-0 flex-auto ${item.kind === "tag" ? "items-baseline gap-2" : "flex-col"}`)
                            .children(
                              h.span.class("max-w-full shrink-0 truncate").children(item.label),
                              h.span.class("min-w-0 truncate text-muted-foreground text-xs").children(item.description)
                            ),
                          item.kind === "contact" &&
                            h.span.class("flex flex-wrap items-center justify-end gap-1").children(
                              Badge(h, { variant: "outline" }).children(h.span.class(dot("size-1.5")), "Clients")
                            )
                        )
                      )
                    )
                )
              }),
              h.div
                .class(
                  "flex pointer-coarse:hidden items-center gap-1.5 border-t px-3 py-2 text-muted-foreground text-xs"
                )
                .attr("aria-hidden", "true")
                .children("Hold ", Kbd(h).children("Shift"), " to mention several")
            ]
          }
        ),
        interact: highlight("@", "Alex Morgan")
      })
      expect(result.effectHtml).toContain("data-has-overflow-y")
      expect(result.rendered).toMatchInlineSnapshot(`
        [
          "div[2] > composer-positioner: block-size, height "295px" is "299px"",
          "div[2] > composer-positioner: bottom, inset-block-end "505px" is "-384px"",
          "div[2] > composer-positioner: caret-color, color, column-rule-color, row-rule-color, text-decoration-color, text-emphasis-color, -webkit-text-fill-color, -webkit-text-stroke-color "rgb(0, 0, 0)" is "oklch(0.269 0 none)"",
          "div[2] > composer-positioner: inset-block-start, top "0px" is "85px"",
          "div[2] > composer-positioner: inset-inline-end, right "704px" is "-581px"",
          "div[2] > composer-positioner: inset-inline-start, left "0px" is "5px"",
          "div[2] > composer-positioner: padding-block-end, padding-bottom "0px" is "4px"",
          "div[2] > composer-positioner: perspective-origin, transform-origin "288px 147.5px" is "288px 149.5px"",
          "div[2] > composer-positioner: transform "matrix(1, 0, 0, 1, 5, 85)" is "none"",
          "div[2] > composer-positioner: box 5,85 576×295 is 5,85 576×299",
        ]
      `)
      expect(result.deviations).toMatchInlineSnapshot(`
        [
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner: id (absent) is "(generated)"",
          "div[2] > composer-positioner: style (absent) is the text styles of a child of <body> (popupInBody)",
          "div[2] > composer-positioner: style inset (absent) is "85px auto auto 5px"",
          "div[2] > composer-positioner: style left "0px" is (absent)",
          "div[2] > composer-positioner: style margin (absent) is "0px"",
          "div[2] > composer-positioner: style padding-bottom (absent) is "4px"",
          "div[2] > composer-positioner: style top "0px" is (absent)",
          "div[2] > composer-positioner: style transform "translate(5px, 85px)" is (absent)",
          "div[2] > composer-positioner > composer-popup: style --nested-dialogs (absent) is "0"",
          "div[2] > composer-positioner > composer-popup > div[1] > scroll-area-viewport: style scrollbar-width (absent) is "none"",
          "div[2] > composer-positioner > composer-popup > div[1] > scroll-area-scrollbar: style bottom "var(--scroll-area-corner-height)" is "var(--scroll-area-corner-height,0px)"",
        ]
      `)
    })
  })

  // coss's tenth particle, with the button's context there and the `children` closure's parts here.
  it("buttons that type a trigger", async () => {
    const CossTrigger = () => {
      const { disabled, insertTrigger } = useCossComposerContext()
      return (
        <CossButton
          aria-label="Mention someone"
          disabled={disabled}
          onClick={() => insertTrigger("@")}
          size="icon"
          type="button"
          variant="ghost"
        >
          <CossPlusIcon aria-hidden="true" />
        </CossButton>
      )
    }
    for (const disabled of [false, true]) {
      const result = await check({
        props: { disabled, triggers: mentionTriggers },
        reference: (
          <>
            <CossComposerInput aria-label="Message" />
            <CossComposerActions>
              <CossComposerActionGroup className="gap-2"><CossTrigger /></CossComposerActionGroup>
              <CossComposerActionGroup align="end">
                <CossComposerSubmit className="underline">Send</CossComposerSubmit>
                <CossComposerSubmit disabled={false}>Send now</CossComposerSubmit>
              </CossComposerActionGroup>
            </CossComposerActions>
          </>
        ),
        effect: (h, composer) => [
          ComposerInput(h, composer, { element: labelled(h) }),
          ComposerActions(h).children(
            ComposerActionGroup(h, { class: "gap-2" }).children(
              Button(h, {
                disabled: composer.disabled,
                element: composer.insertTrigger(h.button, "@"),
                size: "icon",
                variant: "ghost"
              }).attr("aria-label", "Mention someone").children(PlusIcon(h))
            ),
            ComposerActionGroup(h, { align: "end" }).children(
              ComposerSubmit(h, composer, { class: "underline" }).children("Send"),
              ComposerSubmit(h, composer, { disabled: false }).children("Send now")
            )
          )
        ],
        interact: disabled ? undefined : (body) => body.querySelector<HTMLElement>("[aria-label='Mention someone']")!.click()
      })
      for (const html of [result.referenceHtml, result.effectHtml]) expect(html.includes(">@<")).toBe(!disabled)
      expect(result.rendered, `disabled: ${disabled}`).toEqual([])
      if (disabled) expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
      else expect(result.deviations).toMatchInlineSnapshot(`
        [
          "reference only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] + span[role=status]")",
          "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
          "div > composer: data-swipe-ignore (absent) is """,
          "div > composer: id (absent) is "(generated)"",
          "div > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
        ]
      `)
    }
  })

  // coss's third particle.
  it("in a drawer", async () => {
    const popup = "[--drawer-height:calc(100dvh-3rem)]"
    const result = await parity({
      reference: (
        <CossDrawer open>
          <CossDrawerPopup className={popup} showBar>
            <CossDrawerHeader><CossDrawerTitle>Chat</CossDrawerTitle></CossDrawerHeader>
            <div className="min-h-0 flex-1"><CossDrawerPanel>Messages</CossDrawerPanel></div>
            <CossComposer className="mx-3 mb-3">
              <CossComposerInput aria-label="Message" placeholder="Write a message…" />
              {cossActions}
            </CossComposer>
          </CossDrawerPopup>
        </CossDrawer>
      ),
      effect: (h) =>
        Drawer(h, {
          props: { open: true, ...drawerDefaults() },
          onEmit: () => undefined,
          view: (drawer) =>
            DrawerPopup(h, drawer, { class: popup, showBar: true })?.children(
              DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Chat")),
              h.div.class("min-h-0 flex-1").children(DrawerPanel(h, drawer, { children: ["Messages"] })),
              Composer(h, {
                class: "mx-3 mb-3",
                children: (composer) => [
                  ComposerInput(h, composer, { element: labelled(h), placeholder: "Write a message…" }),
                  effectActions(h, composer)
                ]
              })
            ) ?? h.text("")
        }),
      scope: "[data-slot=composer]",
      remove: { effect: announcement.effect }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "effect only: <span role="status" aria-atomic="true"> (removed by "[data-slot=composer] > span[role=status]")",
        "div[2] > drawer-viewport > drawer-popup > composer: data-swipe-ignore (absent) is """,
        "div[2] > drawer-viewport > drawer-popup > composer: id (absent) is "(generated)"",
        "div[2] > drawer-viewport > drawer-popup > composer > composer-scroll-area > scroll-area-viewport: style scrollbar-width (absent) is "none"",
      ]
    `)
  })
})
