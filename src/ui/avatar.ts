import { type Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Avatar, AvatarSpan } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type Styleable, styled } from "#lib/element"

/** What a kit `Avatar`'s `view` closure receives. */
export type AvatarParts = Component.Headless.Parts<typeof Avatar>

interface ClassOption {
  readonly class?: string | undefined
}

const AVATAR_GROUP_CUT =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2 2'%3E%3Ccircle cx='1' cy='1' r='1'/%3E%3C/svg%3E\")"

const root =
  "relative isolate inline-flex size-(--avatar-size,--spacing(8)) shrink-0 select-none items-center justify-center overflow-hidden rounded-full align-middle font-medium text-[calc(var(--avatar-size,--spacing(8))*0.375)]/none"

const fallback = "absolute inset-0 flex size-full items-center justify-center rounded-[inherit] bg-border"

/**
 * The round frame of a kit `Avatar`, sized by `--avatar-size` (`--spacing(8)`
 * unless set). Draw it in the avatar's `view` with the image and the fallback:
 * `AvatarRoot(h, avatar).children(AvatarImage(h, avatar, { alt: "Ada" }), AvatarFallback(h, avatar)?.children("AL"))`.
 * The image's source goes in the kit `Avatar`'s `props.src`. Pass `element`
 * to draw it as another tag, or as a part of another component:
 * `AvatarRoot(h, avatar, { element: h.a.attr("href", "/ada") })`,
 * `AvatarRoot(h, avatar, { element: TooltipTrigger(h, tooltip) })`.
 */
export function AvatarRoot<Msg>(h: Html.H<Msg>, avatar: AvatarParts, options?: ClassOption): AvatarSpan<Msg>
export function AvatarRoot<Msg, E extends Styleable>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: ClassOption & { readonly element: E }
): ReturnType<E["attr"]>
export function AvatarRoot<Msg>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: ClassOption & { readonly element?: Styleable | undefined } = {}
): unknown {
  // The kit's root part takes a `<span>` only, and adds nothing to it.
  return options.element === undefined
    ? avatar.root(styled(h.span, "avatar", root, options.class))
    : styled(options.element, "avatar", root, options.class)
}

/** The picture, over the fallback. `undefined` until it has loaded. */
export const AvatarImage = <Msg>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: ClassOption & { readonly alt?: string | undefined } = {}
) =>
  avatar.image(
    h.img
      .class(cn(
        "absolute inset-0 z-10 size-full rounded-[inherit] object-cover data-error:invisible data-loading:invisible",
        options.class
      ))
      .attr("alt", options.alt)
      .attr("data-slot", "avatar-image")
  )

/**
 * The initials or icon shown while the picture isn't loaded, or when there
 * is none. `undefined` otherwise, so chain with `?.`: `AvatarFallback(h, avatar)?.children("AL")`.
 */
export const AvatarFallback = <Msg>(h: Html.H<Msg>, avatar: AvatarParts, options: ClassOption = {}) =>
  avatar.fallback(h.span.class(cn(fallback, options.class)).attr("data-slot", "avatar-fallback"))

export interface AvatarGroupOptions extends ClassOption {
  /** Which end of the stack sits on top: `"first"` unless set. */
  readonly topmost?: "first" | "last" | undefined
}

/**
 * A row of avatars, each one overlapping the next and cut out where it
 * does. Size them all with `--avatar-size` in `class`:
 * `AvatarGroup(h, { class: "[--avatar-size:--spacing(6)]" }).children(...)`.
 * The cut-outs go by siblings, so each avatar is a child of the group itself:
 * one tooltip for all of them goes around the group, with its popup in what
 * holds the group: `Tooltip(h, { props, onEmit, view: (tooltip) => h.div.children(AvatarGroup(h).children(...), TooltipPopup(h, tooltip).children(...)) })`.
 */
export const AvatarGroup = <Msg>(h: Html.H<Msg>, options: AvatarGroupOptions = {}) => {
  const topmost = options.topmost ?? "first"
  return h.div
    .class(cn(
      "flex w-fit items-center",
      "[--avatar-group-size:var(--avatar-size,--spacing(8))]",
      "[--avatar-group-gap:var(--avatar-gap,calc(var(--avatar-group-size)/16))]",
      "[--avatar-group-overlap:var(--avatar-overlap,calc(var(--avatar-group-size)*0.3))]",
      "[--avatar-group-cut-end:calc(var(--avatar-group-size)*1.5-var(--avatar-group-overlap))]",
      "[--avatar-group-cut-radius:calc(var(--avatar-group-size)/2+var(--avatar-group-gap))]",
      "[--avatar-group-cut-start:calc(var(--avatar-group-overlap)-var(--avatar-group-size)/2)]",
      "[--avatar-group-mask-position:0_0,calc(var(--avatar-group-cut-x)-var(--avatar-group-cut-radius))_50%]",
      "[--avatar-group-mask-size:100%_100%,calc(var(--avatar-group-cut-radius)*2)_calc(var(--avatar-group-cut-radius)*2)]",
      "[--avatar-group-mask:none]",
      "supports-[mask-composite:subtract]:[--avatar-group-mask:var(--avatar-group-cut-image),var(--avatar-group-cut-image)]",
      "[--avatar-group-nudge:var(--avatar-nudge,calc((var(--avatar-group-overlap)+var(--avatar-group-gap))*0.3))]",
      "*:not-first:-ms-(--avatar-group-overlap)",
      topmost === "first"
        ? "*:not-first:mask-(--avatar-group-mask) *:not-first:mask-subtract *:not-first:mask-position-(--avatar-group-mask-position) *:not-first:mask-no-repeat *:not-first:mask-size-(--avatar-group-mask-size) [--avatar-group-cut-x:var(--avatar-group-cut-start)] *:not-first:*:data-[slot=avatar-fallback]:ps-[calc(var(--avatar-group-nudge)*2)] supports-[mask-composite:subtract]:*:not-first:rounded-none rtl:[--avatar-group-cut-x:var(--avatar-group-cut-end)]"
        : "*:not-last:mask-(--avatar-group-mask) *:not-last:mask-subtract *:not-last:mask-position-(--avatar-group-mask-position) *:not-last:mask-no-repeat *:not-last:mask-size-(--avatar-group-mask-size) [--avatar-group-cut-x:var(--avatar-group-cut-end)] *:not-last:*:data-[slot=avatar-fallback]:pe-[calc(var(--avatar-group-nudge)*2)] supports-[mask-composite:subtract]:*:not-last:rounded-none rtl:[--avatar-group-cut-x:var(--avatar-group-cut-start)]",
      options.class
    ))
    .attr("data-slot", "avatar-group")
    .attr("data-topmost", topmost)
    // The caller's own inline styles stay, after this one.
    .forward((node) =>
      node.attr(
        "style",
        [`--avatar-group-cut-image:${AVATAR_GROUP_CUT}`, node.elementAttrs["style"]].filter(Boolean).join(";")
      )
    )
}

/**
 * The avatar at the end of a group that counts the ones left out. Chain the
 * count: `AvatarGroupCount(h).children("+2")`.
 */
export const AvatarGroupCount = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(cn(root, "text-muted-foreground", options.class))
    .attr("data-slot", "avatar-group-count")
    // The frame is what the caller chains on: the count goes in a fallback inside it.
    // Typed as needing nothing, as the caller's children are counted where they are given.
    .forward((frame): View.Element<Msg> => {
      const count = h.span.class(fallback).attr("data-slot", "avatar-fallback").children(frame.content ?? [])
      return { ...View.build(frame, []), children: [View.build(count, [])] } as View.Element<Msg, any> as View.Element<Msg>
    })
