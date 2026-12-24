import {
  Avatar as CossAvatar,
  AvatarFallback as CossAvatarFallback,
  AvatarGroup as CossAvatarGroup,
  AvatarGroupCount as CossAvatarGroupCount,
  AvatarImage as CossAvatarImage
} from "@coss/ui/components/avatar"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import { UserIcon } from "lucide-react"
import type { Html } from "effect/ui/html"
import { Avatar, Tooltip } from "effect/ui/kit"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Icon } from "#lib/icons"
import { AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage, AvatarRoot } from "#ui/avatar"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { parity, type ParityOptions, type ParityResult } from "../support/parity.tsx"

// A picture that loads without the network: a 2×2 PNG.
const photo =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP4z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg=="

// An image that never loads.
const broken = "data:image/png;base64,AAAA"

const people = [
  { initials: "FK", name: "Frida Kahlo" },
  { initials: "NE", name: "Nadia Ekman" },
  { initials: "EW", name: "Eli Wren" }
]

const userNodes = [
  ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }],
  ["circle", { cx: "12", cy: "7", r: "4" }]
] as const

/** One effect avatar, keyed so several can share a view. */
const effectAvatar = (
  h: Html.H<never>,
  options: { readonly key?: string; readonly src?: string; readonly alt?: string; readonly class?: string; readonly fallback: string }
) =>
  Avatar(h, {
    key: options.key,
    props: options.src === undefined ? {} : { src: options.src },
    view: (avatar) =>
      AvatarRoot(h, avatar, { class: options.class }).children(
        AvatarImage(h, avatar, { alt: options.alt }),
        AvatarFallback(h, avatar)?.children(options.fallback)
      )
  })

/**
 * The pictures being loaded, in order, each settled once it has loaded or
 * failed. Both sides load a picture in an image of their own first, and only
 * draw it once that has loaded.
 */
let loading: Array<Promise<void>> = []
let side: "reference" | "effect" = "reference"

const track = (image: HTMLImageElement): void => {
  loading.push(
    new Promise((resolve) => {
      image.addEventListener("load", () => resolve())
      image.addEventListener("error", () => resolve())
    })
  )
}

/**
 * `parity` for avatars with this many pictures: compares once each side has
 * loaded all of its own. The harness then waits for the renders they cause.
 */
const parityWithPictures = (count: number, options: Pick<ParityOptions, "reference" | "effect" | "scope">) =>
  parity({
    ...options,
    effect: (h) => {
      if (side === "reference") {
        // The pictures the reference drew count for nothing here.
        side = "effect"
        loading = []
      }
      return options.effect(h)
    },
    interact: async () => {
      await expect.poll(() => loading.length).toBeGreaterThanOrEqual(count)
      await Promise.all(loading.slice(0, count))
    }
  })

/** Both sides show this many pictures. */
const expectPictures = (result: ParityResult, count: number) => {
  expect(result.referenceHtml.split("<img").length - 1).toBe(count)
  expect(result.effectHtml.split("<img").length - 1).toBe(count)
}

const ignore = { RequestedClose: () => undefined, RequestedOpen: () => undefined }

describe("avatar", () => {
  beforeEach(() => {
    loading = []
    side = "reference"
    const NativeImage = window.Image
    vi.stubGlobal(
      "Image",
      class extends NativeImage {
        constructor() {
          super()
          track(this)
        }
      }
    )
    const createElement = document.createElement.bind(document)
    vi.spyOn(document, "createElement").mockImplementation((tag: string, options?: ElementCreationOptions) => {
      const element = createElement(tag, options)
      if (element instanceof HTMLImageElement) track(element)
      return element
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("image, loaded", async () => {
    const result = await parityWithPictures(1, {
      reference: (
        <CossAvatar>
          <CossAvatarImage alt="Luke Tracy" src={photo} />
          <CossAvatarFallback>LT</CossAvatarFallback>
        </CossAvatar>
      ),
      effect: (h) => effectAvatar(h, { src: photo, alt: "Luke Tracy", fallback: "LT" })
    })
    expectPictures(result, 1)
    expect(result.referenceHtml).not.toContain("avatar-fallback")
    expect(result.effectHtml).not.toContain("avatar-fallback")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("fallback only", async () => {
    const result = await parity({
      reference: (
        <CossAvatar>
          <CossAvatarFallback>LT</CossAvatarFallback>
        </CossAvatar>
      ),
      effect: (h) => effectAvatar(h, { fallback: "LT" })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("an image that fails shows the fallback", async () => {
    const result = await parityWithPictures(1, {
      reference: (
        <CossAvatar>
          <CossAvatarImage alt="Luke Tracy" src={broken} />
          <CossAvatarFallback>LT</CossAvatarFallback>
        </CossAvatar>
      ),
      effect: (h) => effectAvatar(h, { src: broken, alt: "Luke Tracy", fallback: "LT" })
    })
    expectPictures(result, 0)
    expect(result.referenceHtml).toContain("avatar-fallback")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("an icon fallback", async () => {
    const result = await parity({
      reference: (
        <CossAvatar>
          <CossAvatarFallback>
            <UserIcon className="size-4" />
          </CossAvatarFallback>
        </CossAvatar>
      ),
      effect: (h) =>
        Avatar(h, {
          props: {},
          view: (avatar) =>
            AvatarRoot(h, avatar).children(
              AvatarFallback(h, avatar)?.children(Icon(h, "user", userNodes, { class: "size-4" }))
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("sizes, with and without the image", async () => {
    const sizes = ["4", "6", "8", "10", "12"]
    const result = await parityWithPictures(5, {
      reference: (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            {sizes.map((size) => (
              <CossAvatar className={`[--avatar-size:--spacing(${size})]`} key={size}>
                <CossAvatarImage alt="User" src={photo} />
                <CossAvatarFallback>AV</CossAvatarFallback>
              </CossAvatar>
            ))}
          </div>
          <div className="flex items-center gap-4">
            {sizes.map((size) => (
              <CossAvatar className={`[--avatar-size:--spacing(${size})]`} key={size}>
                <CossAvatarFallback>AV</CossAvatarFallback>
              </CossAvatar>
            ))}
          </div>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex flex-col gap-4").children(
          h.div.class("flex items-center gap-4").children(
            sizes.map((size) =>
              effectAvatar(h, {
                key: `image-${size}`,
                src: photo,
                alt: "User",
                class: `[--avatar-size:--spacing(${size})]`,
                fallback: "AV"
              })
            )
          ),
          h.div.class("flex items-center gap-4").children(
            sizes.map((size) =>
              effectAvatar(h, { key: `initials-${size}`, class: `[--avatar-size:--spacing(${size})]`, fallback: "AV" })
            )
          )
        )
    })
    expectPictures(result, 5)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("radius", async () => {
    const radii = ["rounded-md", "rounded-xl", "rounded-full"]
    const result = await parityWithPictures(3, {
      reference: (
        <div className="flex items-center gap-4">
          {radii.map((radius) => (
            <CossAvatar className={radius} key={radius}>
              <CossAvatarImage alt="User" src={photo} />
              <CossAvatarFallback>AV</CossAvatarFallback>
            </CossAvatar>
          ))}
        </div>
      ),
      effect: (h) =>
        h.div.class("flex items-center gap-4").children(
          radii.map((radius) => effectAvatar(h, { key: radius, src: photo, alt: "User", class: radius, fallback: "AV" }))
        )
    })
    expectPictures(result, 3)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a status dot beside it", async () => {
    const result = await parityWithPictures(1, {
      reference: (
        <div className="relative">
          <CossAvatar className="rounded-lg">
            <CossAvatarImage alt="User" src={photo} />
            <CossAvatarFallback>LT</CossAvatarFallback>
          </CossAvatar>
          <span className="sr-only">Online</span>
          <span
            aria-hidden="true"
            className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-emerald-500 outline-2 outline-background"
          />
        </div>
      ),
      effect: (h) =>
        h.div.class("relative").children(
          effectAvatar(h, { src: photo, alt: "User", class: "rounded-lg", fallback: "LT" }),
          h.span.class("sr-only").children("Online"),
          h.span
            .class("absolute -end-0.5 -top-0.5 size-2 rounded-full bg-emerald-500 outline-2 outline-background")
            .attr("aria-hidden", "true")
        )
    })
    expectPictures(result, 1)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("group, first on top, with a count", async () => {
    const result = await parityWithPictures(3, {
      reference: (
        <CossAvatarGroup>
          {people.map((person) => (
            <CossAvatar key={person.initials}>
              <CossAvatarImage alt={person.name} src={photo} />
              <CossAvatarFallback>{person.initials}</CossAvatarFallback>
            </CossAvatar>
          ))}
          <CossAvatarGroupCount>+2</CossAvatarGroupCount>
        </CossAvatarGroup>
      ),
      effect: (h) =>
        AvatarGroup(h).children(
          people.map((person) =>
            effectAvatar(h, { key: person.initials, src: photo, alt: person.name, fallback: person.initials })
          ),
          AvatarGroupCount(h).children("+2")
        )
    })
    expectPictures(result, 3)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("group, last on top, fallbacks, a size and a class on the count", async () => {
    const result = await parity({
      reference: (
        <CossAvatarGroup className="[--avatar-size:--spacing(12)]" topmost="last">
          {people.map((person) => (
            <CossAvatar key={person.initials}>
              <CossAvatarFallback>{person.initials}</CossAvatarFallback>
            </CossAvatar>
          ))}
          <CossAvatarGroupCount className="font-semibold">+9</CossAvatarGroupCount>
        </CossAvatarGroup>
      ),
      effect: (h) =>
        AvatarGroup(h, { class: "[--avatar-size:--spacing(12)]", topmost: "last" }).children(
          people.map((person) => effectAvatar(h, { key: person.initials, fallback: person.initials })),
          AvatarGroupCount(h, { class: "font-semibold" }).children("+9")
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("group of fallbacks, first on top", async () => {
    const result = await parity({
      reference: (
        <CossAvatarGroup className="[--avatar-size:--spacing(6)]">
          {people.map((person) => (
            <CossAvatar key={person.initials}>
              <CossAvatarFallback>{person.initials}</CossAvatarFallback>
            </CossAvatar>
          ))}
        </CossAvatarGroup>
      ),
      effect: (h) =>
        AvatarGroup(h, { class: "[--avatar-size:--spacing(6)]" }).children(
          people.map((person) => effectAvatar(h, { key: person.initials, fallback: person.initials }))
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("a group with a style of its own keeps the cut-outs", async () => {
    const result = await parity({
      reference: (
        <CossAvatarGroup style={{ "--avatar-size": "48px" } as never}>
          <CossAvatar>
            <CossAvatarFallback>FK</CossAvatarFallback>
          </CossAvatar>
          <CossAvatar>
            <CossAvatarFallback>NE</CossAvatarFallback>
          </CossAvatar>
          <CossAvatarGroupCount>+2</CossAvatarGroupCount>
        </CossAvatarGroup>
      ),
      effect: (h) =>
        AvatarGroup(h).style({ "--avatar-size": "48px" }).children(
          effectAvatar(h, { key: "FK", fallback: "FK" }),
          effectAvatar(h, { key: "NE", fallback: "NE" }),
          AvatarGroupCount(h).children("+2")
        )
    })
    expect(result.effectHtml).toContain("--avatar-group-cut-image")
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  const control = "cursor-pointer outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"

  it("p-avatar-17: drawn as a button", async () => {
    const result = await parityWithPictures(1, {
      reference: (
        <CossAvatar className={control} render={<button aria-label="Open Frida Kahlo's profile" type="button" />}>
          <CossAvatarImage alt="Frida Kahlo" src={photo} />
          <CossAvatarFallback>FK</CossAvatarFallback>
        </CossAvatar>
      ),
      effect: (h) =>
        Avatar(h, {
          props: { src: photo },
          view: (avatar) =>
            AvatarRoot(h, avatar, {
              class: control,
              element: h.button.attrs({ "aria-label": "Open Frida Kahlo's profile", type: "button" })
            }).children(
              AvatarImage(h, avatar, { alt: "Frida Kahlo" }),
              AvatarFallback(h, avatar)?.children("FK")
            )
        })
    })
    expectPictures(result, 1)
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("p-avatar-18: drawn as a link with classes of its own", async () => {
    const result = await parity({
      reference: (
        <CossAvatar
          className={control}
          render={<a aria-label="View Nadia Ekman's profile" className="size-20" href="#people" />}
        >
          <CossAvatarFallback>NE</CossAvatarFallback>
        </CossAvatar>
      ),
      effect: (h) =>
        Avatar(h, {
          props: {},
          view: (avatar) =>
            AvatarRoot(h, avatar, {
              class: control,
              element: h.a.class("size-20").attrs({ "aria-label": "View Nadia Ekman's profile", href: "#people" })
            }).children(AvatarFallback(h, avatar)?.children("NE"))
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("group, attributes on the count", async () => {
    const result = await parity({
      reference: (
        <CossAvatarGroup>
          <CossAvatar>
            <CossAvatarFallback>FK</CossAvatarFallback>
          </CossAvatar>
          <CossAvatarGroupCount aria-label="2 more people" id="more" title="2 more">+2</CossAvatarGroupCount>
        </CossAvatarGroup>
      ),
      effect: (h) =>
        AvatarGroup(h).children(
          effectAvatar(h, { fallback: "FK" }),
          AvatarGroupCount(h)
            .attrs({ "aria-label": "2 more people", id: "more", title: "2 more" })
            .children("+2")
        )
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toEqual([])
  })

  it("p-avatar-20: the trigger of a tooltip", async () => {
    const result = await parityWithPictures(1, {
      reference: (
        <CossTooltip>
          <CossTooltipTrigger render={<CossAvatar />}>
            <CossAvatarImage alt="Frida Kahlo" src={photo} />
            <CossAvatarFallback>FK</CossAvatarFallback>
          </CossTooltipTrigger>
          <CossTooltipPopup>Frida Kahlo</CossTooltipPopup>
        </CossTooltip>
      ),
      effect: (h) =>
        Tooltip(h, {
          props: { ...tooltipDefaults, open: false },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class("contents").children(
              Avatar(h, {
                props: { src: photo },
                view: (avatar) =>
                  AvatarRoot(h, avatar, { element: TooltipTrigger(h, tooltip) }).children(
                    AvatarImage(h, avatar, { alt: "Frida Kahlo" }),
                    AvatarFallback(h, avatar)?.children("FK")
                  )
              }),
              TooltipPopup(h, tooltip)?.children("Frida Kahlo")
            )
        }),
      scope: "[data-slot=tooltip-trigger]"
    })
    expectPictures(result, 1)
    expect(result.design).toEqual([])
    // The kit's tooltip trigger is a <button> or an <a>, where coss draws the avatar's <span>.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "tooltip-trigger: appearance "none" is "button"",
        "tooltip-trigger: cursor "auto" is "default"",
        "tooltip-trigger: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "tooltip-trigger: tag <span> is <button>",
        "tooltip-trigger: id "(generated)" is (absent)",
        "tooltip-trigger: type (absent) is "button"",
      ]
    `)
  })

  it("p-avatar-21: a group of tooltip triggers", async () => {
    const result = await parity({
      reference: (
        <CossAvatarGroup>
          {people.map((person) => (
            <CossTooltip key={person.initials}>
              <CossTooltipTrigger render={<CossAvatar />}>
                <CossAvatarFallback>{person.initials}</CossAvatarFallback>
              </CossTooltipTrigger>
              <CossTooltipPopup>{person.name}</CossTooltipPopup>
            </CossTooltip>
          ))}
          <CossAvatarGroupCount>+2</CossAvatarGroupCount>
        </CossAvatarGroup>
      ),
      // One tooltip for the row, whose trigger is a direct child of the group: the cut-outs go by siblings.
      effect: (h) =>
        Tooltip(h, {
          props: { ...tooltipDefaults, open: false },
          onEmit: ignore,
          view: (tooltip) =>
            h.div.class("contents").children(
              AvatarGroup(h).children(
                people.map((person) =>
                  Avatar(h, {
                    key: person.initials,
                    props: {},
                    view: (avatar) =>
                      AvatarRoot(h, avatar, {
                        element: TooltipTrigger(h, tooltip, { element: h.button.id(person.initials) })
                      }).children(AvatarFallback(h, avatar)?.children(person.initials))
                  })
                ),
                AvatarGroupCount(h).children("+2")
              ),
              TooltipPopup(h, tooltip)?.children("Frida Kahlo")
            )
        }),
      scope: "[data-slot=avatar-group]"
    })
    expect(result.design).toEqual([])
    // The same <button> for a <span>, once for each of the three.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "avatar-group > tooltip-trigger[1]: appearance "none" is "button"",
        "avatar-group > tooltip-trigger[1]: cursor "auto" is "default"",
        "avatar-group > tooltip-trigger[1]: text-align "start" is "center"",
        "avatar-group > tooltip-trigger[2]: appearance "none" is "button"",
        "avatar-group > tooltip-trigger[2]: cursor "auto" is "default"",
        "avatar-group > tooltip-trigger[2]: text-align "start" is "center"",
        "avatar-group > tooltip-trigger[3]: appearance "none" is "button"",
        "avatar-group > tooltip-trigger[3]: cursor "auto" is "default"",
        "avatar-group > tooltip-trigger[3]: text-align "start" is "center"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "avatar-group > tooltip-trigger[1]: tag <span> is <button>",
        "avatar-group > tooltip-trigger[1]: type (absent) is "button"",
        "avatar-group > tooltip-trigger[2]: tag <span> is <button>",
        "avatar-group > tooltip-trigger[2]: type (absent) is "button"",
        "avatar-group > tooltip-trigger[3]: tag <span> is <button>",
        "avatar-group > tooltip-trigger[3]: type (absent) is "button"",
      ]
    `)
  })
})
