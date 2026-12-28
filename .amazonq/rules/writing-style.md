---
title: Writing style (ASD-STE100)
summary: The Simplified Technical English rules and the glossary for all English text in Signal Lights.
---

# Writing style (ASD-STE100)

All English text in this project follows **ASD-STE100 Simplified Technical English**
(STE): user docs (`README.md`, `CHANGELOG.md`, `docs/`, `website/docs/intro.md`),
user-facing strings (`strings.json`, `services.yaml`, `translations/en.json`, the
text in the card, logs and exceptions), code comments, PR text and review replies, and chat replies.

Another language is a translation. It does not follow STE. Keep its placeholders and
keys the same as the English source.

## The rules

### Words

- Use one approved word for one thing, and one meaning for one word. Do not use synonyms
  for variety. The project names are in the glossary below.
- Use the shortest common word. Write "start", not "initiate". Write "use", not
  "utilize". Write "show", not "surface" or "expose".
- Do not use slang, idiom, or metaphor. No "side door", "on the floor", "reach for",
  "under the hood".
- Do not use contractions. Write numbers as numerals ("3 lights"), except at the start
  of a sentence.
- Use "must" for a requirement. Use "can" for a possibility. Do not use "may",
  "might", "should", or "could".
- Use "if" for a condition and "when" for a point in time. Write "make sure that", not
  "ensure".
- Do not put more than 3 nouns in a row. Write "the list of signals that are active", not
  "the active signal service list summary view".
- **Name the noun.** Do not write "nothing", "anything", or "something" where a real
  noun fits. Write "a signal that matches no light", not "a signal that
  matches nothing".
- **Say what a thing does, not what it does not do.** Write "Preview only reports what
  would change", not "Preview reports what would change and writes nothing". Use a
  negative only when the absence *is* the point, such as a limitation.

### Sentences

- Keep a sentence to 20 words or fewer in instructions, and to 25 words or fewer in
  descriptive text.
- Give one instruction or one idea per sentence.
- Use the simple present tense for descriptions. Use the imperative for instructions.
- Do not use a verb form that ends in "-ing" as the main verb. Write "before you
  start the container", not "before starting the container". As a noun it is
  acceptable: "the scanning of a shelf".
- Do not omit articles. Write "open the tab", not "open tab".
- **A product or platform name takes no article.** Write "on iPhone", not "on an
  iPhone". The same goes for Android, Home Assistant and HACS. The article
  still belongs to a common noun that the name modifies: "An
  Android channel keeps its settings" is correct.
- Do not omit "that" after "make sure", "confirm", and "check".
- Put a condition before its instruction. Write "If the copy has a value, the tab
  shows it", not "The tab shows it if the copy has a value".
- Do not use parentheses for a second thought. Write it as a separate sentence, or
  remove it.
- Do not use em dashes, semicolons in prose, or rhetorical questions.

### Paragraphs and structure

- Keep a paragraph to 6 sentences or fewer and 1 topic. Start with the topic sentence.
- Use a numbered list for steps in sequence. Use a bulleted list for items with no
  sequence. Do not put more than 2 items in a series inside one sentence. Use a
  list instead.
- Put a warning before the step it applies to. Write it as a command.
- Use a table for data with 2 or more attributes per row. Do not put full
  sentences in a table cell if a short phrase is enough.
- Write a heading as a noun phrase or a command: "Admin operations", "Install the panel".

### Voice

- State the fact first. Start a feature section with what the software supports or
  does: "Signal Lights supports a list of signals in priority order."
  Then say what it is useful for. Do not open with a problem statement or a scene from daily life.
- Write about the software and the configuration, not about people.
- Do not personify the software. It does not carry, know, want, learn, remember,
  or refuse. It supports, stores, reads, writes, adds, removes, and marks.
- Do not describe the UI. The user can see it. Do not describe a rail, a dot, a
  color, a layout, or how a page looks on a phone. Write what the user does and
  what the software does in response: "Select a signal in the list."
- Do not invent a reason for a behavior. Write why only if the maintainer stated the
  reason. "The card shows no edit button" is a fact. "Because users do not edit on a
  dashboard" is an invented reason.
- Do not invent context that the software does not have.
- Use the active voice when the reader is the actor: "select a signal". The passive
  voice is acceptable when the actor is obvious or is the software: "the signal is
  marked active".

### Tone

- Do not write for effect. Do not use "simply", "just", "note that", or
  "it is important to note".
- **Cut the empty subject and verb.** Write "No signals", not "There are no signals".
  Write "Value: 40", not "It has a value of 40". This applies to UI text, help text,
  and a short line that states a value. A full sentence is still correct in
  documentation, where the subject names a real thing.
- Do not tell a story. Do not repeat a point in different words.
- **Do not write mannered prose.** This rule is strict for `CHANGELOG.md` and all user
  documentation. Write each fact as a plain statement. Do not use these forms:
  - A contrast formula such as "not X, but Y" or "X, not Y". Write Y.
  - A colon that sets up a reveal, such as "The fix is simple: one field."
  - An aphorism, or a line written to sound neat, such as "The URL is the state."
  - A dramatic fragment, such as "No setup. No automation."
  - Quotation marks around a name that you made up.
  - A stock phrase such as "worth noting", "in short", or "out of the box".
  - Alliteration, wordplay, or a pun.

### Vale

- The `STE` style in `styles/STE/` enforces these rules next to `ai-tells`. Add a token
  there when review finds a new banned word. If STE and `ai-tells` disagree, STE wins.
  Disable the vale rule for that line with an inline comment.
- Vale reads a whole list as one block, and its regexes cross sentence ends. Keep
  commas out of list items. Do not start 2 sentences in a row with the same word, or
  `StackedAnaphora` fires.
- Do not start a list item with a bold noun phrase and a colon, such as
  "**The dashboard card**: ...". `LabelAndExplain` fires on "The X:" and "A X:".
  A bold UI name with no article, such as "**Two-way sync**: turn this off", is
  acceptable.
- The `vale` job in `.github/workflows/lint.yml` runs on the added lines of a PR. It uses
  a pinned Vale binary that is stricter than a local one. A clean local run does not prove
  that CI is clean.

## Glossary of approved names

Use these names and no others for these things.

| Use this | Not this | Note |
| --- | --- | --- |
| light | lamp, bulb, output | A Home Assistant `light` entity that Signal Lights controls. |
| signal | alert, notification, rule | 1 named color with a trigger and a place in the priority list. |
| event signal | one-shot signal | A signal that turns on when its template becomes true. It stays on for its duration. |
| condition signal | state signal | A signal that stays on while its template is true. |
| trigger | rule, condition (alone) | The part of a signal that says when it turns on. |
| trigger mode | trigger type (for the 4 modes) | The way a user sets a trigger: entity equals state, entity is on, numeric threshold or template. |
| number helper | number input, slider | An `input_number` entity of Home Assistant. |
| template | expression | A Jinja2 template that a signal uses to decide if it is true. |
| priority | rank, weight | The place of a signal in the list. The first signal has the highest priority. |
| active signal | winning signal, current signal | The signal with the highest priority among the signals that are on. |
| dismiss | clear, acknowledge | Turn off an active signal by hand. |
| light filter | target list | The lights that one signal applies to. An empty filter means all lights. |
| cycle interval | rotation time | The seconds that each active signal shows when the lights cycle through signals. |
| notification | alert | A persistent notification or a mobile notification that shows the active signal. |
| setup | instance, hub | 1 config entry of Signal Lights. |
| card | dashboard card, Lovelace card | The Signal Lights card on a dashboard. |
| admin | administrator, owner | |
| user | member | A Home Assistant user. "non-admin user" is permitted. |
| Home Assistant | HA | `HA` is permitted in code comments and PR text. |
| service | action | A `signal_lights.*` service of Home Assistant. Home Assistant renamed services to actions. This project keeps "service". |
| websocket command | ws command, socket call | |
| config entry | integration entry, entry | |
| AI agent | assistant, AI assistant, chatbot, LLM, model | Any tool a user asks to write or read data for them. |

Service and code names keep their identifiers. `add_signal` stays `add_signal` in code and
in a code span. Add a row when a new name appears. A name in this table is a technical
name, so it can be a noun or a verb as listed, and it can appear in a heading.

## Length budgets

- **CHANGELOG bullets** follow the rules in
  [AGENTS.md](../../AGENTS.md#changelog-conventions).
- **`services.yaml` descriptions** stay at 1 or 2 sentences. The first sentence says
  what the service does. The second says a constraint, if there is one.
- **UI labels** in `strings.json` and the card are 1 to 4 words. A tooltip
  or help text is 1 sentence.

## Checklist before you commit prose

1. Count the words in each sentence. Split any sentence over the limit.
2. Replace every "-ing" verb, "may", "should", "ensure", contraction, and glossary synonym.
3. Remove or split every parenthesis, em dash, and semicolon.
4. Rewrite every contrast formula, colon reveal, aphorism, and dramatic fragment.
5. Cut the subject and verb from each sentence that opens with "it", "this", or "there".
6. Check that every instruction is a command in the active voice.
7. Run `vale <file>` on a documentation file.
