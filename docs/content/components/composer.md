---
title: Composer
description: A composer for chat and AI assistant interfaces, with a growing input, persistent actions, and optional mentions or slash commands.
---

::ComponentPreview{name="p-composer-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

## Installation

::Installation{name="composer"}

## Choose an input

`ComposerInput` is the input surface in either case. By default it is a contenteditable `<div>`. Give it an accessible name:

::Snippet{name="composer#input"}

For a **plain-text message**, pass a native textarea as the `element` of the same `ComposerInput`:

::Snippet{name="composer#textarea"}

Both use the same composition and the same drafts. `Composer` keeps an empty draft by default. Add `triggers` and the popup parts for mentions or actions: these need the default contenteditable input. Use a textarea when the message should stay plain text. Put `value`, `defaultValue` and `onValueChange` on `Composer`, not on the textarea.

## Anatomy

`Composer` is the form and the visual frame, and hands its `children` the parts the other functions draw with. Clicking empty space inside its border focuses the input. `ComposerInput` holds a `ScrollArea`, so the action row stays outside the scrolling draft.

::Snippet{name="composer#anatomy"}

## Usage

`Composer` submits on Enter and starts a new line on Shift+Enter by default. `onSubmit` always receives a structured draft, for either input. Use `getComposerText` when your application needs a string. The submit button is disabled while the draft is empty.

::Snippet{name="composer#import"}

::Snippet{name="composer#usage"}

Leave out `value` and `onValueChange`, and the composer keeps its own draft. Submitting does not clear the message: your `update` does. With a `value`, store each draft `onValueChange` reports as it comes, since an edit you don't store is undone. Debounce fetching or saving separately.

### Submission and custom controls

Set `submitDisabled` on `Composer` while sending, or whenever your application cannot accept the message. It blocks both Enter and the submit button, and leaves the draft editable. Use `disabled` to disable the input as well, or `readOnly` to keep the text selectable without allowing edits or submission.

::Snippet{name="composer#submission"}

`allowEmpty` lets you send an attachment without text. Pass `ComposerSubmit` to a `Button` of your own as its `element`, and choose its label, icon, size and variant. The `disabled` option of `ComposerSubmit` only controls that button. Use `submitDisabled` on `Composer` for a rule that must also apply to Enter.

### Inside another form

Draw `Composer` as a `<div>` to avoid nested forms. `name` adds the plain text of the draft to the data of the form around it, for either input.

::Snippet{name="composer#form"}

Here the outer form owns saving. If you also add `ComposerSubmit` or let Enter submit, those send the composer's own `onSubmit`: they do not submit the outer form. On its own, `Composer` is a form, and the browser validates it before `onSubmit` is sent. `required` works on a textarea, and not on a contenteditable element.

Resetting the form around it brings back `defaultValue`, or an empty draft. With a `value`, `onValueChange` is called with the reason `"reset"`, and you decide whether to accept it. For a control of your own inside the composer, the parts hold the draft and `canSubmit`, and `submit`, `insertTrigger` and `reset` for its button: see [Composer parts](#composer-parts).

### Input size

Set row limits with CSS variables on `Composer`. They apply to the default input and to a textarea. By default, the input starts at one row below `md` and two rows from `md` upward. It grows to four rows below `md` and eight rows from `md` upward. Longer drafts scroll while the controls stay visible. The maximum also stays within half the viewport height. Add attachment, microphone or other buttons inside `ComposerActions`.

Use responsive classes to change the limits at each breakpoint:

::Snippet{name="composer#rows"}

Here the input shows two to three rows below `md` and three to six rows from `md` upward. Keep the minimum at or below the maximum at each breakpoint. Set these variables on `Composer`, so both the input and its scroll area inherit them.

### Controls beside a short message

Set `layout: "adaptive"` to place the controls beside a one-line draft. When the text wraps or you start a new line, the input takes the full width and the controls move below it. Both layouts use the same composition: `ComposerInput` followed by `ComposerActions`, with action groups aligned to `start` and `end`. Only the `layout` option changes.

The adaptive layout starts at one visible row. Setting `--composer-min-rows` above one keeps the controls below. Tab goes through the input, the leading actions, then the trailing actions in both layouts.

::ComponentPreview{name="p-composer-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

For a native textarea, use the same layout and pass the textarea to `ComposerInput`:

::ComponentPreview{name="p-composer-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

## Mentions and actions

The same composition supports mentions and slash actions.

::ComponentPreview{name="p-composer-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

To extend the anatomy above, pass `triggers` to `Composer` and draw these parts right after `ComposerInput`. The demo's Code tab shows the complete composition.

::Snippet{name="composer-suggestions#popup"}

::Snippet{name="composer-suggestions#triggers"}

Configure only the triggers you need. Queries can contain spaces: `@sam r` finds Sam Rivera. A space keeps the suggestions open only while a name continues past the word just typed, so `@sam` and a space still shows Sam Rivera, while `@sa` or `@sam rivera` and a space closes them. A space right after the trigger closes them too. By default, picking an item puts a token in the draft. It does not send the message or run an action. Set `onAction` to handle items with `type: "action"` as commands: the composer takes the query out of the draft and sends your message, without a token and without submitting. Your application runs the command.

To open a trigger from a button inside `ComposerActions`, make it with `composer.insertTrigger`. The trigger is typed at the caret, and opens the same suggestions:

::Snippet{name="composer-suggestions#insert-trigger"}

### Token appearance

By default, picked mentions and actions appear as `text-primary font-medium` text with their trigger (`@Sam Rivera` or `/Summarize`). To change their appearance, draw each one with the `renderToken` of `ComposerInput`. This example uses the same people, teams and actions as the one above, but gives them rounded chips with different icons.

::ComponentPreview{name="p-composer-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

The picked item's `kind` reaches `renderToken`, so a person and a team picked from the same `@` menu can have different icons or styles. The draft keeps `type`, `kind`, `id`, `label`, `trigger`, and the optional `data` and `text`. `getComposerText(value)` returns a token's `text`, or text such as `@Sam Rivera` without one, even when a chip hides the trigger. An item's `icon` is there for the list you draw, and is not kept in the draft. A textarea stays plain text and draws no tokens.

### Custom filtering

The default filter ignores case and accents. Set a trigger's `filter` to match in another way. `useComposerFilter` returns the `contains`, `startsWith` and `endsWith` it filters with.

::ComponentPreview{name="p-composer-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

### People and tags

List people and tags apart: team members first, then contacts, then tags. Each contact shows their tags next to their name, and a tag row mentions everyone who has that tag. Typing a tag name also lists its people, and once two or more letters start a tag's name, the tag moves to the top so it is highlighted first.

To mention several people in a row, the list can stay open. Enter or a click mentions the highlighted row and closes the list. Holding Shift while pressing Enter or clicking mentions it and keeps the list open on the same search. Escape then closes the list and removes the leftover query.

::ComponentPreview{name="p-composer-13" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

### Emoji

Give an item `type: "text"` to replace the query with its `text` as ordinary characters, instead of a token. This demo uses it for Slack-style emoji: typing `:thu` suggests 👍, and picking it replaces `:thu` with the emoji and a space. The emoji is plain draft text, so backspace, copy, undo and `getComposerText` treat it like any typed character.

::ComponentPreview{name="p-composer-12" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

The composer doesn't ship emoji data. The demo has a curated list of about 140 common emoji, each with a name and keywords, and ranks the matches for the query `onQueryChange` reports: names that start with it first, then keywords that do, then names and keywords that contain it, up to eight. Queries shorter than two characters return no items, so the popup stays closed. Because `:` opens only after a space or at the start of the draft, times such as `10:30` and URLs such as `https://` never open it.

::Snippet{name="composer-suggestions#emoji"}

Each item is `{ id: "thumbsup", label: "thumbsup", text: "👍", type: "text" }`, so the list can show `item.text` beside `item.label`.

### Async results

Fetch results in response to `onQueryChange`, with a `Command` your `update` runs. Use `filter: null` for results that are already filtered, and `itemsFor` for the query text they belong to. For results that depend on where the caret is, give the `key` of the `ComposerQuery` back as the trigger's `queryKey`: results for another place in the draft cannot be picked, even when the text matches. Do not store or parse the key.

A query with no matches closes the popup by default. Set `showEmpty: true` to keep it open and draw an empty state with `ComposerStatus`. `maxQueryLength` limits the query text after the trigger. While the popup is open with nothing to pick, Enter does nothing by default. `submitOnEmptySuggestions` lets Enter submit as usual then, also while results load or have failed.

::ComponentPreview{name="p-composer-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-xl"}

### Keyboard shortcuts

While suggestions are open, ↑ and ↓ navigate, Enter picks, Escape dismisses, and Tab moves the focus as usual. Shift+Enter dismisses the suggestions and starts a new line. Otherwise, Enter submits and Shift+Enter starts a new line, in either input. Set `submitOnEnter: "desktop"` to submit only with a mouse or trackpad, or `"never"` to let Enter start a new line.

To answer a key yourself, chain a `keydown` handler with `preventDefault` on the input's `element`. The composer leaves a key alone when your handler returned a message for it. The [People and tags](#people-and-tags) example does this for Shift+Enter.

## In a drawer

A bottom drawer made with `drawerDefaults()` keeps the input above the software keyboard. Place the composer after the scrolling `DrawerPanel` so it stays visible, and set the drawer's height in your composition. Leave the composer free to shrink in the drawer: its input scrolls in the remaining space while the action row stays visible.

::ComponentPreview{name="p-composer-3"}

## API Reference

:::WrappedTables

Every part comes from `#ui/composer`. `Composer` hands its `children` the `composer` that the input, the popup, the list, the items and the submit button take after `h`. All take a `class`.

### Composer

The styled frame of one input, which keeps its state. It is a form by default and works without any options.

| Option                       | Type                               | Default                                   | Description                                                                                                 |
| ---------------------------- | ---------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `children`                   | `(composer) => children`           | -                                         | What the frame holds, drawn from the composer's parts                                                       |
| `onSubmit`                   | `(value) => Msg`                   | -                                         | Sent the draft when it is submitted. Does not clear it                                                      |
| `value`                      | `ComposerValue`                    | -                                         | The draft, kept in your Model, for either input                                                             |
| `defaultValue`               | `ComposerValue`                    | `[]`                                      | The draft it starts with, and goes back to when it is reset                                                 |
| `onValueChange`              | `(value, details) => Msg`          | -                                         | Sent the next draft, with the `reason` it changed                                                           |
| `triggers`                   | `ReadonlyArray<ComposerTrigger>`   | `[]`                                      | Sources of suggestions for the default input. Leave out for plain text                                      |
| `onQueryChange`              | `(query) => Msg`                   | -                                         | Sent the active suggestion query, or `null`                                                                 |
| `onAction`                   | `(item, query) => Msg`             | -                                         | Sent a picked action, whose query is removed, without a token or submitting                                 |
| `submitOnEmptySuggestions`   | `boolean`                          | `false`                                   | Lets Enter submit while the popup is open with nothing to pick                                              |
| `submitOnEnter`              | `"desktop" \| "always" \| "never"` | `"always"`                                | Whether Enter submits, for either input                                                                     |
| `layout`                     | `"stacked" \| "adaptive"`          | `"stacked"`                               | Keep the actions below the input, or place them beside a one-line draft and below a longer one              |
| `disabled`                   | `boolean`                          | `false`                                   | Disables editing, suggestions and submission                                                                |
| `readOnly`                   | `boolean`                          | `false`                                   | Allows selecting and copying, but no editing or submission                                                  |
| `submitDisabled`             | `boolean`                          | `false`                                   | Blocks all submission while allowing editing                                                                |
| `allowEmpty`                 | `boolean`                          | `false`                                   | Allows submission without text, for example with an attachment                                              |
| `name`                       | `string`                           | -                                         | Adds the plain-text draft to the form's data                                                                |
| `getSuggestionsAnnouncement` | `(count: number) => string`        | The count and how to navigate, in English | Changes or translates what a screen reader is told of the suggestions. Return an empty string to silence it |
| `element`                    | an `h.form` or `h.div`             | `h.form`                                  | The element to draw it on. A `<div>` stands inside another form                                             |
| `key`                        | `string`                           | -                                         | Tells the composers apart when one view draws more than one                                                 |

### ComposerInput

The editable input, in a `ScrollArea`. Give it an accessible name with `aria-label` or `aria-labelledby` on its `element`. Use one `ComposerInput` in each `Composer`.

| Option        | Type                          | Default         | Description                                                        |
| ------------- | ----------------------------- | --------------- | ------------------------------------------------------------------ |
| `element`     | an `h.div` or `h.textarea`    | `h.div`         | The element to draw it on, with its name and other attributes      |
| `placeholder` | `string`                      | -               | Placeholder for the input                                          |
| `renderToken` | `(h, token) => ComposerToken` | `ComposerToken` | Draws each picked token in the default input. It sends no messages |

Set the following CSS variables on `Composer` using `class`. Row counts follow the input's actual line height, including the change from `text-base` below `md` to `text-sm` on larger screens. Vertical padding is included. A textarea does not need a `rows` attribute.

| CSS variable            | Default                                                   | Description                                                                           |
| ----------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `--composer-min-rows`   | `1` below `md`, `2` from `md`; `1` in the adaptive layout | Minimum visible text rows                                                             |
| `--composer-max-rows`   | `4` below `md`, `8` from `md`                             | Maximum visible text rows before scrolling                                            |
| `--composer-padding`    | `--spacing(2)`                                            | Top content spacing and bottom control spacing. The top spacing scrolls with the text |
| `--composer-max-height` | Calculated from maximum rows and padding                  | A CSS height that replaces the row-based maximum                                      |

The maximum height is also capped at `50dvh`. The four-row mobile default leaves more room for what is around it, such as a conversation inside a drawer.

### ComposerToken

A token for `renderToken`, or for a draft shown elsewhere. Pass the picked token and choose its appearance:

::Snippet{name="composer-suggestions#token"}

| Option     | Type                  | Default           | Description                                                 |
| ---------- | --------------------- | ----------------- | ----------------------------------------------------------- |
| `token`    | `ComposerTokenPart`   | required          | The picked token, with its trigger, label and optional kind |
| `variant`  | `"default" \| "chip"` | `"default"`       | Text with the trigger, or a rounded chip without it         |
| `icon`     | an element or text    | -                 | An icon in the chip variant                                 |
| `children` | an array of children  | the token's label | What it shows in place of the label                         |

### ComposerActions

Holds the action groups in either layout. Place it after `ComposerInput`, so the controls stay outside the scrolling draft. The stacked layout always shows a bottom row. The adaptive layout places its groups beside short drafts and below longer ones. Chain the groups as its children, with nothing around them.

### ComposerActionGroup

A group of controls in `ComposerActions`. Put the leading group first and the trailing group after it, in both layouts.

| Option  | Type               | Default   | Description                                                                                |
| ------- | ------------------ | --------- | ------------------------------------------------------------------------------------------ |
| `align` | `"start" \| "end"` | `"start"` | Places the group at the start or the end of the row, or of the input in the compact layout |

### ComposerSubmit

The button that submits the draft. It has no look of its own: pass it to a button, `Button(h, { element: ComposerSubmit(h, composer) })`, and give that its icon and accessible name. A click submits only when the composer allows it, whatever `disabled` is.

| Option                  | Type      | Default               | Description                                                                    |
| ----------------------- | --------- | --------------------- | ------------------------------------------------------------------------------ |
| `disabled`              | `boolean` | `!composer.canSubmit` | This button's own state. Use `submitDisabled` on `Composer` to block Enter too |
| `focusableWhenDisabled` | `boolean` | `false`               | Keeps the disabled button focusable                                            |

### ComposerPopup

The popup the suggestions show in, built on the kit's `Popover`. `Composer` opens and closes it, and the focus stays in the input. It is placed against the composer's frame, and as wide.

| Option            | Type                                                                       | Default   | Description                                                                     |
| ----------------- | -------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------- |
| `children`        | an array of children                                                       | `[]`      | The list, and what stands beside it                                             |
| `side`            | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"` | `"top"`   | Preferred side of the anchor                                                    |
| `align`           | `"start" \| "center" \| "end"`                                             | `"start"` | Alignment along the anchor                                                      |
| `sideOffset`      | `number`                                                                   | `4`       | Space between popup and anchor                                                  |
| `alignOffset`     | `number`                                                                   | -         | Alignment adjustment                                                            |
| `anchor`          | `string` or a rectangle                                                    | the frame | The `id` of another element to place and size it by, or a place in the viewport |
| `keepMounted`     | `boolean`                                                                  | `false`   | Keeps the closed popup in the page, hidden                                      |
| `positionerClass` | `string`                                                                   | -         | Classes added to the box that places the popup                                  |
| `element`         | an element with content                                                    | `h.div`   | The element to draw it on                                                       |

### ComposerList

The scrolling list of suggestions, a listbox to a screen reader.

| Option     | Type                                  | Default | Description                                       |
| ---------- | ------------------------------------- | ------- | ------------------------------------------------- |
| `children` | an array, or `(item, index) => child` | `[]`    | The suggestions, or how to draw each that matches |
| `element`  | an element with content               | `h.div` | The element to draw it on                         |

### ComposerItem

A button for a suggestion. Chain what it shows with `.children(...)`. A chained `click` handler that returns a message with `preventDefault` keeps the item from being picked.

| Option     | Type                | Default        | Description            |
| ---------- | ------------------- | -------------- | ---------------------- |
| `value`    | `ComposerItemValue` | required       | The item it stands for |
| `disabled` | `boolean`           | the item's own | Prevents picking it    |

### ComposerStatus

A line of text in the popup, such as "Searching...", that is also read out. Takes an `element` to draw it on another tag.

:::

## Drafts and triggers

### Draft and trigger types

`ComposerValue`, `ComposerPart`, `ComposerTokenPart`, `ComposerItemValue`, `ComposerQuery` and `ComposerTrigger` are each a type and the `Schema` of it, for the fields of your Model and your messages. A draft is an array of parts, each a run of text or a token:

::Snippet{name="composer-suggestions#draft"}

`ComposerItemValue` is a suggestion:

| Field         | Type                              | Default               | Description                                                                                          |
| ------------- | --------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------- |
| `id`          | `string`                          | required              | Unique within its trigger                                                                            |
| `label`       | `string`                          | required              | What the default filter matches, and the token shows                                                 |
| `disabled`    | `boolean`                         | `false`               | Skipped by the arrow keys, and can't be picked                                                       |
| `description` | `string`                          | -                     | For the list you draw                                                                                |
| `icon`        | an element                        | -                     | For the list you draw                                                                                |
| `type`        | `"mention" \| "action" \| "text"` | `"mention"`           | The kind of token it becomes, or `"text"` to insert plain characters                                 |
| `kind`        | `string`                          | -                     | A category of your own, such as `"person"`                                                           |
| `data`        | `string`                          | -                     | A string of your own, kept with the token                                                            |
| `text`        | `string`                          | the trigger and label | What the token reads as in plain text. For a `"text"` item, the characters to insert, or its `label` |

A picked token keeps the `id`, `label`, `kind`, `data` and `text` of its item, and the `trigger` it was picked with. `data` stays with it through editing, undo, redo, copy and paste, and is never read as HTML. Keep validation and authorization in your application.

`ComposerQuery` is what `onQueryChange` reports: the `character` of the trigger, the `text` after it, and the `key`.

`ComposerTrigger` configures one source:

| Field            | Type                                 | Default              | Description                                                                         |
| ---------------- | ------------------------------------ | -------------------- | ----------------------------------------------------------------------------------- |
| `character`      | `string`                             | required             | Trigger, such as `"@"` or `"/"`                                                     |
| `items`          | `ReadonlyArray<ComposerItemValue>`   | required             | Candidate results                                                                   |
| `filter`         | `((item, query) => boolean) \| null` | label contains query | Custom matching. `null` shows every item                                            |
| `itemsFor`       | `string`                             | -                    | The query text the fetched items belong to                                          |
| `queryKey`       | `string`                             | -                    | The `key` of the query the fetched items belong to. They are left out for any other |
| `showEmpty`      | `boolean`                            | `false`              | Keeps the popup open when nothing matches                                           |
| `maxQueryLength` | `number`                             | unlimited            | Maximum length of the query text after the trigger                                  |
| `status`         | `"ready" \| "loading" \| "error"`    | `"ready"`            | `"loading"` and `"error"` keep the popup open without items                         |

### Draft lifecycle

Copying or cutting writes a token's `text`, or its trigger and label, as plain text. It also writes the draft as `application/x-coss-composer`, so another composer keeps the tokens when it is pasted there. Anything else that is pasted or dropped becomes plain text. Clipboard data is untrusted, and never grants access to records of your application.

The default input has an undo history of its own, with picked tokens, pastes and cuts in it. Replacing the draft from your Model or resetting it starts a new history. The selection is kept, as far as the new draft goes. A draft you replace while an input method composes is shown once it has finished. A textarea keeps the browser's editing history.

The `reason` of `onValueChange` is `"input"`, `"selection"` (picking a suggestion), `"history"` (undo and redo in the default input), or `"reset"`.

### Composer parts

The `composer` your `children` are given is also what a control of your own is made from. Its type is `ComposerParts`.

::Snippet{name="composer-suggestions#reset"}

| Part                               | Description                                                                                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                            | Current `ComposerValue`                                                                                                                                   |
| `isEmpty`                          | Whether the draft contains no text or tokens                                                                                                              |
| `canSubmit`                        | Whether the draft can be submitted now                                                                                                                    |
| `disabled`                         | Whether the composer is disabled                                                                                                                          |
| `readOnly`                         | Whether it is read-only                                                                                                                                   |
| `status`                           | The active trigger's `status`                                                                                                                             |
| `open`                             | Whether the suggestions show                                                                                                                              |
| `items`                            | The suggestions that match the query                                                                                                                      |
| `submit(button)`                   | Makes a button submit the draft, after the browser has validated the form                                                                                 |
| `insertTrigger(button, character)` | Makes a button type the character of one of your triggers at the caret, apart from the words around it, and open its suggestions. Needs the default input |
| `reset(button)`                    | Makes a button bring back the first draft, or report it to `onValueChange` when you keep the `value`                                                      |
