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
  { text: "😃", label: "smiley", keywords: ["smile", "happy", "joy"] },
  { text: "😄", label: "smile", keywords: ["happy", "joy", "laugh"] },
  { text: "😁", label: "grin", keywords: ["smile", "teeth"] },
  { text: "😆", label: "laughing", keywords: ["lol", "happy"] },
  { text: "😅", label: "sweat_smile", keywords: ["relief", "phew"] },
  { text: "🤣", label: "rofl", keywords: ["laugh", "lol", "floor"] },
  { text: "🙂", label: "slightly_smiling_face", keywords: ["smile"] },
  { text: "🙃", label: "upside_down_face", keywords: ["silly"] },
  { text: "😉", label: "wink", keywords: ["flirt", "joke"] },
  { text: "😊", label: "blush", keywords: ["smile", "shy", "happy"] },
  { text: "😇", label: "innocent", keywords: ["angel", "halo"] },
  { text: "🥰", label: "smiling_face_with_hearts", keywords: ["love"] },
  { text: "😍", label: "heart_eyes", keywords: ["love", "crush"] },
  { text: "🤩", label: "star_struck", keywords: ["wow", "amazing"] },
  { text: "😘", label: "kissing_heart", keywords: ["kiss", "love"] },
  { text: "😋", label: "yum", keywords: ["tasty", "delicious"] },
  { text: "😛", label: "stuck_out_tongue", keywords: ["tongue"] },
  { text: "🤪", label: "zany_face", keywords: ["crazy", "goofy"] },
  { text: "🤗", label: "hugs", keywords: ["hug", "embrace"] },
  { text: "🤫", label: "shushing_face", keywords: ["quiet", "shh"] },
  { text: "🤔", label: "thinking", keywords: ["hmm", "think"] },
  { text: "🤨", label: "raised_eyebrow", keywords: ["suspicious"] },
  { text: "😐", label: "neutral_face", keywords: ["meh"] },
  { text: "😏", label: "smirk", keywords: ["smug", "sly"] },
  { text: "😒", label: "unamused", keywords: ["meh", "annoyed"] },
  { text: "🙄", label: "roll_eyes", keywords: ["eyeroll", "whatever"] },
  { text: "😬", label: "grimacing", keywords: ["awkward", "eek"] },
  { text: "😌", label: "relieved", keywords: ["calm", "peace"] },
  { text: "😔", label: "pensive", keywords: ["sad", "thoughtful"] },
  { text: "😴", label: "sleeping", keywords: ["zzz", "tired"] },
  { text: "😷", label: "mask", keywords: ["sick", "ill"] },
  { text: "🤯", label: "exploding_head", keywords: ["mind_blown"] },
  { text: "🥳", label: "partying_face", keywords: ["party", "birthday"] },
  { text: "😎", label: "sunglasses", keywords: ["cool"] },
  { text: "🤓", label: "nerd_face", keywords: ["geek", "glasses"] },
  { text: "😕", label: "confused", keywords: ["unsure"] },
  { text: "😟", label: "worried", keywords: ["nervous", "concern"] },
  { text: "😲", label: "astonished", keywords: ["shocked", "wow"] },
  { text: "😳", label: "flushed", keywords: ["embarrassed"] },
  { text: "🥺", label: "pleading_face", keywords: ["please", "puppy"] },
  { text: "😢", label: "cry", keywords: ["sad", "tear"] },
  { text: "😭", label: "sob", keywords: ["cry", "sad", "tears"] },
  { text: "😱", label: "scream", keywords: ["fear", "shocked"] },
  { text: "😤", label: "triumph", keywords: ["huff", "proud"] },
  { text: "😡", label: "rage", keywords: ["angry", "mad"] },
  { text: "😠", label: "angry", keywords: ["mad", "annoyed"] },
  { text: "💀", label: "skull", keywords: ["dead", "lol"] },
  { text: "💩", label: "poop", keywords: ["poo", "crap"] },
  { text: "👻", label: "ghost", keywords: ["boo", "halloween"] },
  { text: "🤖", label: "robot", keywords: ["bot", "ai"] },
  { text: "👋", label: "wave", keywords: ["hello", "hi", "bye"] },
  { text: "✋", label: "raised_hand", keywords: ["high_five", "stop"] },
  { text: "👌", label: "ok_hand", keywords: ["ok", "perfect"] },
  { text: "✌️", label: "v", keywords: ["peace", "victory"] },
  { text: "🤞", label: "crossed_fingers", keywords: ["luck", "hope"] },
  { text: "🤘", label: "metal", keywords: ["rock", "horns"] },
  { text: "👈", label: "point_left", keywords: ["left"] },
  { text: "👉", label: "point_right", keywords: ["right"] },
  { text: "👆", label: "point_up_2", keywords: ["up", "this"] },
  { text: "👇", label: "point_down", keywords: ["down"] },
  { text: "✊", label: "fist", keywords: ["power", "solidarity"] },
  { text: "👊", label: "punch", keywords: ["fist_bump", "bro"] },
  { text: "🙌", label: "raised_hands", keywords: ["hooray", "yay"] },
  { text: "🤝", label: "handshake", keywords: ["deal", "agree"] },
  { text: "🙏", label: "pray", keywords: ["please", "thanks"] },
  { text: "💪", label: "muscle", keywords: ["strong", "flex"] },
  { text: "👀", label: "eyes", keywords: ["look", "see", "watch"] },
  { text: "🧠", label: "brain", keywords: ["smart", "think"] },
  { text: "🫡", label: "saluting_face", keywords: ["salute", "yes"] },
  { text: "🫶", label: "heart_hands", keywords: ["love", "thanks"] },
  { text: "💛", label: "yellow_heart", keywords: ["love"] },
  { text: "💚", label: "green_heart", keywords: ["love"] },
  { text: "💙", label: "blue_heart", keywords: ["love"] },
  { text: "💜", label: "purple_heart", keywords: ["love"] },
  { text: "💔", label: "broken_heart", keywords: ["sad", "heartbreak"] },
  { text: "💕", label: "two_hearts", keywords: ["love"] },
  { text: "💯", label: "100", keywords: ["hundred", "perfect", "score"] },
  { text: "🔥", label: "fire", keywords: ["lit", "hot", "flame"] },
  { text: "✨", label: "sparkles", keywords: ["shiny", "new", "magic"] },
  { text: "⭐", label: "star", keywords: ["favorite"] },
  { text: "⚡", label: "zap", keywords: ["lightning", "fast"] },
  { text: "💥", label: "boom", keywords: ["explode", "collision"] },
  { text: "💬", label: "speech_balloon", keywords: ["comment", "chat"] },
  { text: "💡", label: "bulb", keywords: ["idea", "light"] },
  { text: "🚀", label: "rocket", keywords: ["ship", "launch"] },
  { text: "🎯", label: "dart", keywords: ["target", "goal"] },
  { text: "🏆", label: "trophy", keywords: ["win", "award"] },
  { text: "🎁", label: "gift", keywords: ["present", "birthday"] },
  { text: "🎂", label: "birthday", keywords: ["cake", "party"] },
  { text: "🍕", label: "pizza", keywords: ["food"] },
  { text: "🍔", label: "hamburger", keywords: ["burger", "food"] },
  { text: "🍿", label: "popcorn", keywords: ["movie", "snack"] },
  { text: "🍪", label: "cookie", keywords: ["sweet", "snack"] },
  { text: "☕", label: "coffee", keywords: ["cafe", "espresso"] },
  { text: "🍺", label: "beer", keywords: ["drink", "cheers"] },
  { text: "🥂", label: "clinking_glasses", keywords: ["cheers"] },
  { text: "🐶", label: "dog", keywords: ["puppy", "pet"] },
  { text: "🐱", label: "cat", keywords: ["kitten", "pet"] },
  { text: "🦄", label: "unicorn", keywords: ["magic"] },
  { text: "🐛", label: "bug", keywords: ["insect", "issue"] },
  { text: "🙈", label: "see_no_evil", keywords: ["monkey", "oops"] },
  { text: "🌈", label: "rainbow", keywords: ["pride"] },
  { text: "☀️", label: "sunny", keywords: ["sun", "weather"] },
  { text: "❄️", label: "snowflake", keywords: ["cold", "winter"] },
  { text: "🌱", label: "seedling", keywords: ["plant", "grow"] },
  { text: "✅", label: "white_check_mark", keywords: ["done", "yes"] },
  { text: "❌", label: "x", keywords: ["no", "cross", "wrong"] },
  { text: "⚠️", label: "warning", keywords: ["caution", "alert"] },
  { text: "❓", label: "question", keywords: ["what", "help"] },
  { text: "❗", label: "exclamation", keywords: ["important"] },
  { text: "🚧", label: "construction", keywords: ["wip", "work"] },
  { text: "🚨", label: "rotating_light", keywords: ["alert", "siren"] },
  { text: "📌", label: "pushpin", keywords: ["pin", "location"] },
  { text: "📅", label: "date", keywords: ["calendar", "schedule"] },
  { text: "📝", label: "memo", keywords: ["note", "write"] },
  { text: "📈", label: "chart_with_upwards_trend", keywords: ["up"] },
  { text: "📉", label: "chart_with_downwards_trend", keywords: ["down"] },
  { text: "💻", label: "computer", keywords: ["laptop", "code"] },
  { text: "📱", label: "iphone", keywords: ["phone", "mobile"] },
  { text: "🔒", label: "lock", keywords: ["secure", "private"] },
  { text: "🔑", label: "key", keywords: ["password", "access"] },
  { text: "🔗", label: "link", keywords: ["url", "chain"] },
  { text: "🔔", label: "bell", keywords: ["notification"] },
  { text: "📣", label: "mega", keywords: ["announcement"] },
  { text: "🏠", label: "house", keywords: ["home"] },
  { text: "✈️", label: "airplane", keywords: ["travel", "flight"] },
  { text: "👑", label: "crown", keywords: ["king", "queen"] },
  { text: "🎵", label: "musical_note", keywords: ["music", "song"] },
  { text: "🎮", label: "video_game", keywords: ["game", "play"] }
].map((item) => ({ ...item, id: item.label, type: "text" as const }))

/** Up to eight emoji: names that start with the text, then keywords that do, then either that holds it. */
const searchEmoji = (query: string) => {
  const text = query.trim().toLowerCase().replaceAll(/\s+/g, "_")
  if (text.length < 2) return []
  const byName = emoji.filter(({ label }) => label.startsWith(text))
  const byKeyword = emoji.filter(({ keywords }) => keywords.some((keyword) => keyword.startsWith(text)))
  const within = emoji.filter(({ keywords, label }) => [label, ...keywords].some((word) => word.includes(text)))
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
