import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  ComposerList,
  ComposerPopup,
  ComposerSubmit,
  ComposerValue,
  getComposerText
} from "#ui/composer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const emoji = [
  { text: "👍", label: "thumbsup", keywords: ["+1", "like", "yes"] },
  { text: "👎", label: "thumbsdown", keywords: ["-1", "dislike", "no"] },
  { text: "❤️", label: "heart", keywords: ["love", "like", "red"] },
  { text: "😂", label: "joy", keywords: ["laugh", "lol", "tears"] },
  { text: "😮", label: "open_mouth", keywords: ["wow", "surprise"] },
  { text: "👏", label: "clap", keywords: ["applause", "bravo"] },
  { text: "🎉", label: "tada", keywords: ["party", "celebrate"] },
  { text: "😀", label: "grinning", keywords: ["smile", "happy"] },
  { text: "😄", label: "smile", keywords: ["happy", "joy", "laugh"] },
  { text: "🤔", label: "thinking", keywords: ["hmm", "think"] },
  { text: "🙏", label: "pray", keywords: ["please", "thanks"] },
  { text: "🔥", label: "fire", keywords: ["hot", "lit"] },
  { text: "🚀", label: "rocket", keywords: ["launch", "ship"] },
  { text: "👀", label: "eyes", keywords: ["look", "see"] },
  { text: "✅", label: "white_check_mark", keywords: ["done", "yes"] },
  { text: "⚠️", label: "warning", keywords: ["caution", "alert"] }
].map((item) => ({ ...item, id: item.label, type: "text" as const }))

/** Up to eight emoji: names that start with the text, then keywords that do, then names that hold it. */
const searchEmoji = (query: string) => {
  const text = query.toLowerCase().replaceAll(" ", "_")
  if (text.length < 2) return []
  const byName = emoji.filter(({ label }) => label.startsWith(text))
  const byKeyword = emoji.filter(({ keywords }) => keywords.some((keyword) => keyword.startsWith(text)))
  const within = emoji.filter(({ label }) => label.includes(text))
  return [...new Set([...byName, ...byKeyword, ...within])].slice(0, 8)
}

const ParticleMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: { draft: ComposerValue },
  ChangedQuery: { text: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ draft: ComposerValue, notice: Schema.String, query: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ draft: [], notice: "", query: "" }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($, { draft }) => $.evolve({ draft: [], notice: `Sent: ${getComposerText(draft)}` }),
    ChangedQuery: ($, { text }) => $.evolve({ query: text })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xl flex-col gap-3").children(
      Composer(h, {
        value: model.draft,
        onValueChange: (draft) => ParticleMessage.EditedDraft({ draft }),
        onSubmit: (draft) => ParticleMessage.SubmittedDraft({ draft }),
        onQueryChange: (query) => ParticleMessage.ChangedQuery({ text: query?.text ?? "" }),
        triggers: [{ character: ":", items: searchEmoji(model.query), filter: null }],
        children: (composer) => [
          ComposerInput(h, composer, { element: h.div.attr("aria-label", "Message"), placeholder: "Type :thu for 👍" }),
          ComposerPopup(h, composer, {
            children: [ComposerList(h, composer, {
              children: (item) =>
                ComposerItem(h, composer, { value: item }).children(
                  h.span.class("shrink-0 text-xl/none").children(item.text),
                  h.span.class("truncate text-muted-foreground").children(`:${item.label}:`)
                )
            })]
          }),
          ComposerActions(h).children(
            ComposerActionGroup(h, { align: "end" }).children(
              Button(h, { element: ComposerSubmit(h, composer), size: "icon" })
                .attr("aria-label", "Send message")
                .children(Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]]))
            )
          )
        ]
      }),
      h.p.class("text-muted-foreground text-sm").attr("aria-live", "polite").children(model.notice)
    )
})
