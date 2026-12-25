import { type ClassOption, type ElementOption, elementOr, type Styleable, styled } from "#lib/element"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Avatar } from "effect/ui/kit"

/** What an `Avatar`'s `view` closure receives. */
export type AvatarParts = Component.Headless.Parts<typeof Avatar>

const root =
  "relative isolate inline-flex size-(--avatar-size,--spacing(8)) shrink-0 select-none items-center justify-center overflow-hidden rounded-full align-middle font-medium text-[calc(var(--avatar-size,--spacing(8))*0.375)]/none"

const fallback = "absolute inset-0 flex size-full items-center justify-center rounded-[inherit] bg-border"

/**
 * The round frame around the image and the fallback, sized by `--avatar-size`:
 * `AvatarRoot(h, avatar, { class: "[--avatar-size:--spacing(12)]" })`.
 *
 * For an avatar that is a link pass `element: h.a.attr("href", "/ada")`, and for
 * one with a tooltip `element: TooltipTrigger(h, tooltip)`.
 */
export const AvatarRoot = <Msg, E extends Styleable = Html.H<Msg>["span"]>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: ClassOption & ElementOption<E> = {}
): ReturnType<E["attr"]> =>
  // The kit's part is a `<span>`: another tag is drawn in its place.
  styled(elementOr(options.element, avatar.root(h.span)), "avatar", root, options.class)

/** The picture, whose address is the `Avatar`'s `props.src`. `undefined` until it has loaded. */
export const AvatarImage = <Msg>(
  h: Html.H<Msg>,
  avatar: AvatarParts,
  options: ClassOption & { readonly alt?: string | undefined } = {}
) =>
  avatar.image(
    styled(
      h.img,
      "avatar-image",
      "absolute inset-0 z-10 size-full rounded-[inherit] object-cover data-error:invisible data-loading:invisible",
      options.class
    ).attr("alt", options.alt)
  )

/**
 * The initials or the icon shown while there is no picture. `undefined`
 * otherwise, so chain with `?.`: `AvatarFallback(h, avatar)?.children("AL")`.
 */
export const AvatarFallback = <Msg>(h: Html.H<Msg>, avatar: AvatarParts, options: ClassOption = {}) =>
  avatar.fallback(styled(h.span, "avatar-fallback", fallback, options.class))

const cutImage =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2 2'%3E%3Ccircle cx='1' cy='1' r='1'/%3E%3C/svg%3E\")"

/**
 * A row of overlapping avatars, each one cut out around the one on top of it.
 * Size them all at once: `AvatarGroup(h, { class: "[--avatar-size:--spacing(6)]" }).children(...)`.
 *
 * Every avatar has to be a child of the group itself: for tooltips, call one
 * `Tooltip` around the group and draw its popup beside it.
 */
export const AvatarGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    /** Which end of the row lies on top. `"first"` unless set. */
    readonly topmost?: "first" | "last" | undefined
  } = {}
) =>
  styled(
    h.div,
    "avatar-group",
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
    options.topmost === "last"
      ? "*:not-last:mask-(--avatar-group-mask) *:not-last:mask-subtract *:not-last:mask-position-(--avatar-group-mask-position) *:not-last:mask-no-repeat *:not-last:mask-size-(--avatar-group-mask-size) [--avatar-group-cut-x:var(--avatar-group-cut-end)] *:not-last:*:data-[slot=avatar-fallback]:pe-[calc(var(--avatar-group-nudge)*2)] supports-[mask-composite:subtract]:*:not-last:rounded-none rtl:[--avatar-group-cut-x:var(--avatar-group-cut-start)]"
      : "*:not-first:mask-(--avatar-group-mask) *:not-first:mask-subtract *:not-first:mask-position-(--avatar-group-mask-position) *:not-first:mask-no-repeat *:not-first:mask-size-(--avatar-group-mask-size) [--avatar-group-cut-x:var(--avatar-group-cut-start)] *:not-first:*:data-[slot=avatar-fallback]:ps-[calc(var(--avatar-group-nudge)*2)] supports-[mask-composite:subtract]:*:not-first:rounded-none rtl:[--avatar-group-cut-x:var(--avatar-group-cut-end)]",
    options.class
  )
    // Written last, so a `.style` the caller chains adds to it instead of replacing it.
    .forward((group) =>
      group.attr("style", `--avatar-group-cut-image:${cutImage};${group.elementAttrs["style"] ?? ""}`)
    )

/**
 * The count of the avatars left out, at the end of a group:
 * `AvatarGroupCount(h).children("+2")`. A `class` goes on the frame, and what
 * you chain goes on the text in it.
 */
export const AvatarGroupCount = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  styled(h.span, "avatar-fallback", fallback).forward((count) =>
    styled(h.span, "avatar-group-count", root, "text-muted-foreground", options.class).children(count)
  )
