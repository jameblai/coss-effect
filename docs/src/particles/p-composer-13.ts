import { Icon } from "#lib/icons"
import { AvatarFallback, AvatarImage, AvatarRoot } from "#ui/avatar"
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
  ComposerPopup,
  ComposerSubmit,
  ComposerToken,
  ComposerValue,
  useComposerFilter
} from "#ui/composer"
import { Kbd } from "#ui/kbd"
import { Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Avatar } from "effect/ui/kit"

const members = [
  { name: "Alex Morgan", team: "Design", photo: "1543610892-0b1f7e6d8ac1" },
  { name: "Sam Rivera", team: "Engineering", photo: "1507003211169-0a1dd7228f2d" },
  { name: "Taylor Kim", team: "Product", photo: "1472099645785-5658abf4ff4e" },
  { name: "Jordan Lee", team: "Marketing", photo: "1500648767791-00dcc994a43e" },
  { name: "Casey Chen", team: "Support", photo: "1494790108377-be9c29b29330" },
  { name: "Morgan Davis", team: "Operations", photo: "1655874819398-c6dfbec68ac7" },
  { name: "Jamie Wilson", team: "Finance", photo: "1438761681033-6461ffad8d80" },
  { name: "Riley Patel", team: "Research", photo: "1628157588553-5eeea00af15c" }
]

const tags = [
  {
    label: "Clients",
    color: "bg-sky-500",
    people: ["Ben Carter", "Chloe Martin", "Sarah Lim", "Tom Okafor", "Ava Novak"]
  },
  {
    label: "Newsletter",
    color: "bg-amber-500",
    people: [
      "Aiden Brooks",
      "Bella Ortiz",
      "Caleb Foster",
      "Daisy Nguyen",
      "Elijah Grant",
      "Fiona Walsh",
      "Gabriel Silva",
      "Hannah Reed",
      "Isaac Moreno",
      "Julia Hart",
      "Kai Thompson",
      "Lena Fischer",
      "Mason Clarke",
      "Nora Bennett",
      "Oscar Diaz",
      "Priya Shah",
      "Quinn Murphy",
      "Rosa Alvarez",
      "Sarah Lim",
      "Tara Quinn",
      "Umar Haddad",
      "Vera Lindqvist",
      "Wes Turner",
      "Xena Park",
      "Yusuf Demir"
    ]
  }
]

const tagsOf = (name: string) => tags.filter(({ people }) => people.includes(name))

const sections: ReadonlyArray<{ readonly label: string; readonly items: ReadonlyArray<ComposerItemValue> }> = [
  {
    label: "Team members",
    items: members.map(({ name, team }) => ({ id: name, kind: "member", label: name, description: team }))
  },
  {
    label: "Contacts",
    items: [...new Set(tags.flatMap(({ people }) => people))].sort().map((name) => ({
      id: name,
      kind: "contact",
      label: name,
      description: `${name.toLowerCase().replace(" ", ".")}@example.com`
    }))
  },
  {
    label: "Tags",
    items: tags.map(({ label, people }) => ({
      id: label,
      kind: "tag",
      label,
      description: `${people.length} people`
    }))
  }
]

const { contains, startsWith } = useComposerFilter()

/** The sections that hold a match, the tags first once two letters start the name of one. */
const search = (query: string) => {
  const startsTag = ({ kind, label }: ComposerItemValue) =>
    query.length >= 2 && kind === "tag" && startsWith(label, query)
  const matches = sections.map(({ items, label }) => ({
    label,
    items: items.filter((item) =>
      contains(item.label, query) ||
      (item.kind === "member" && contains(item.description ?? "", query)) ||
      (item.kind === "contact" && tagsOf(item.label).some((tag) => contains(tag.label, query)))
    )
  })).filter(({ items }) => items.length > 0)
  return [
    ...matches.filter(({ items }) => items.some(startsTag)),
    ...matches.filter(({ items }) => !items.some(startsTag))
  ]
}

const ParticleMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: {},
  ChangedQuery: { text: Schema.NullOr(Schema.String) },
  PressedShiftEnter: {},
  ShiftClickedItem: {},
  PressedEscape: {}
})

const ShiftClickHighlighted = Command.make("ShiftClickHighlighted", {}, () =>
  Effect.sync(() => {
    document.querySelector("[data-slot=composer-item][data-highlighted]")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true }))
    return Component.noop
  }))

// Typed as the user would, so the composer reports it and opens the list again.
const RetypeQuery = Command.make("RetypeQuery", { args: { query: Schema.String } }, ({ query }) =>
  Effect.sync(() => {
    document.execCommand("insertText", false, `@${query}`)
    return Component.noop
  }))

const DeleteQuery = Command.make("DeleteQuery", {}, () =>
  Effect.sync(() => {
    const selection = window.getSelection()
    if (selection?.anchorNode instanceof Text) {
      const { anchorNode, anchorOffset } = selection
      selection.setBaseAndExtent(
        anchorNode,
        anchorNode.data.lastIndexOf("@", anchorOffset - 1),
        anchorNode,
        anchorOffset
      )
      document.execCommand("delete")
    }
    return Component.noop
  }))

const Dot = <Msg>(h: Html.H<Msg>, label: string, options: { readonly class: string }) =>
  h.span.class("shrink-0 rounded-full").class(tags.find((tag) => tag.label === label)?.color).class(options.class)

const PersonAvatar = <Msg>(h: Html.H<Msg>, name: string) => {
  const photo = members.find((member) => member.name === name)?.photo
  return Avatar(h, {
    key: name,
    props: { src: photo && `https://images.unsplash.com/photo-${photo}?w=96&h=96&dpr=2&q=80` },
    view: (avatar) =>
      AvatarRoot(h, avatar, { class: "mt-0.5 self-start [--avatar-size:--spacing(5)] sm:mt-0" })
        .attr("aria-hidden", "true")
        .children(
          AvatarImage(h, avatar, { alt: "" }),
          AvatarFallback(h, avatar)?.children(name.split(" ").map((word) => word[0]).join(""))
        )
  })
}

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    draft: ComposerValue,
    query: Schema.String,
    /** Whether the item being picked keeps the list open. */
    keepOpen: Schema.Boolean,
    /** Whether the query was typed again after a mention, for the next one. */
    retyped: Schema.Boolean
  }),
  message: ParticleMessage
}).make({
  init: () => ({ draft: [], query: "", keepOpen: false, retyped: false }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($) => $.evolve({ draft: [] }),
    ChangedQuery: ($, { text }) => {
      if (text !== null) return $.evolve({ query: text })
      // The pick has taken the query out of the draft.
      return $.model.keepOpen
        ? $.evolve({ keepOpen: false, retyped: true }).run(RetypeQuery.make({ query: $.model.query }))
        : $.evolve({ query: "", retyped: false })
    },
    PressedShiftEnter: ($) => $.run(ShiftClickHighlighted.make()),
    ShiftClickedItem: ($) => $.evolve({ keepOpen: true }),
    PressedEscape: ($) => $.run(DeleteQuery.make())
  },
  view: (h, model) => {
    const found = search(model.query)
    return Composer(h, {
      class: "w-full max-w-xl",
      value: model.draft,
      onValueChange: (draft) => ParticleMessage.EditedDraft({ draft }),
      onSubmit: () => ParticleMessage.SubmittedDraft(),
      onQueryChange: (query) => ParticleMessage.ChangedQuery({ text: query?.text ?? null }),
      triggers: [{ character: "@", items: found.flatMap(({ items }) => items), filter: null }],
      getSuggestionsAnnouncement: (count) =>
        `${count} suggestion${
          count === 1 ? "" : "s"
        } available. Use the up and down arrow keys to navigate. Hold Shift while pressing Enter to mention several.`,
      children: (composer) => [
        ComposerInput(h, composer, {
          element: h.div.attr("aria-label", "Message").on(
            "keydown",
            ({ composing, key, shift }) => {
              if (!composer.open || composing) return undefined
              if (key === "Enter" && shift) return ParticleMessage.PressedShiftEnter()
              return key === "Escape" && model.retyped ? ParticleMessage.PressedEscape() : undefined
            },
            { preventDefault: true }
          ),
          placeholder: "Type @ to mention someone or a tag…",
          renderToken: (h, token) =>
            token.kind === "tag"
              ? ComposerToken(h, {
                token,
                variant: "chip",
                icon: Dot(h, token.label, { class: "inline-block size-2" })
              })
              : ComposerToken(h, { token, variant: "chip", children: [token.trigger, token.label] })
        }),
        ComposerPopup(h, composer, {
          children: [
            ComposerList(h, composer, {
              children: found.map(({ items, label }) => {
                const labelId = `p-composer-13-${label.toLowerCase().replace(" ", "-")}`
                return h.div.key(label).class("[[role=group]+&]:mt-1.5").attrs({
                  role: "group",
                  "aria-labelledby": labelId
                }).children(
                  h.div.id(labelId).class("px-2 py-1.5 font-medium text-muted-foreground text-xs").children(label),
                  items.map((item) =>
                    ComposerItem(h, composer, { value: item })
                      .on("click", ({ shift }) => shift ? ParticleMessage.ShiftClickedItem() : undefined)
                      .children(
                        item.kind === "tag"
                          ? h.span.class("flex size-5 shrink-0 items-center justify-center").attr("aria-hidden", "true")
                            .children(Dot(h, item.label, { class: "size-2" }))
                          : PersonAvatar(h, item.label),
                        h.span.class("flex min-w-0 flex-auto").class(
                          item.kind === "tag" ? "items-baseline gap-2" : "flex-col"
                        ).children(
                          h.span.class("max-w-full shrink-0 truncate").children(item.label),
                          h.span.class("min-w-0 truncate text-muted-foreground text-xs").children(item.description)
                        ),
                        item.kind === "contact" &&
                          h.span.class("flex flex-wrap items-center justify-end gap-1").children(
                            tagsOf(item.label).map((tag) =>
                              Badge(h, { variant: "outline" }).children(
                                Dot(h, tag.label, { class: "size-1.5" }),
                                tag.label
                              )
                            )
                          )
                      )
                  )
                )
              })
            }),
            h.div.class(
              "flex pointer-coarse:hidden items-center gap-1.5 border-t px-3 py-2 text-muted-foreground text-xs"
            )
              .attr("aria-hidden", "true")
              .children("Hold ", Kbd(h).children("Shift"), " to mention several")
          ]
        }),
        ComposerActions(h).children(
          ComposerActionGroup(h, { align: "end" }).children(
            Button(h, { element: ComposerSubmit(h, composer), size: "icon" })
              .attr("aria-label", "Send message")
              .children(Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]]))
          )
        )
      ]
    })
  }
})
