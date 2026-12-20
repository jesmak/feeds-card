# Feeds card

Home Assistant dashboard card for RSS and Atom feeds, each a list of its own, with the items you haven't seen gathered
above them.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/feeds-card/main/docs/images/new-light.png#gh-light-mode-only" width="400" alt="Three new items from two feeds on a panel above the feeds' folded panels, each with its date, its feed, a button that opens it and one that marks it read">
<img src="https://raw.githubusercontent.com/jesmak/feeds-card/main/docs/images/new-dark.png#gh-dark-mode-only" width="400" alt="Three new items from two feeds on a panel above the feeds' folded panels, each with its date, its feed, a button that opens it and one that marks it read">
<img src="https://raw.githubusercontent.com/jesmak/feeds-card/main/docs/images/nothing-new-light.png#gh-light-mode-only" width="400" alt="Nothing new, a line with the date of the latest item and two folded feeds">
<img src="https://raw.githubusercontent.com/jesmak/feeds-card/main/docs/images/nothing-new-dark.png#gh-dark-mode-only" width="400" alt="Nothing new, a line with the date of the latest item and two folded feeds">
</p>

## What is it?

A custom card for news, notices and advisories that come as RSS or Atom feeds. Each feed is a list of its own that
folds away, so a feed that posts twice a year isn't buried under one that posts every day. The items you haven't seen
yet, from every feed, are gathered into one list at the top, newest first. Most of the time that list is empty, and the
card is a title and a line per feed. A card with only one feed is simply that feed's list, always open.

What you have seen is kept in Home Assistant for each user, not in the browser, so an item read on the desktop isn't new
again on the phone. An item is seen once it has been on screen for a moment, or once you mark it read, as you choose.
Opening an item's link marks it seen either way. The card sends no notifications.

It reads a feed sensor's `entries` attribute, the format the [Feed entries](https://github.com/jesmak/feed_entries)
and [feedparser](https://github.com/custom-components/feedparser) integrations write, and works with either. It isn't
tied to them. Any sensor with a list of entries in that shape will do, such as a template sensor of your own, and
`attribute` reads the list from another attribute ([Data](#data)).

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for Feeds card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/feeds-card.js` from the source code of the [latest release][releases] and copy it to the `config/www`
   folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/feeds-card.js` and type JavaScript
4. Refresh your browser

The card needs feed sensors to show. [Feed entries](https://github.com/jesmak/feed_entries) makes one per feed from its
setup form.

## Options

| Name             | Type    | Description                                                                                                                                                                                                             | Default                                   |
| ---------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `type`           | string  | `custom:feeds-card`                                                                                                                                                                                                     | required                                  |
| `entities`       | list    | The feed sensors, each a list of its own. An entity id, or an object with `entity`, `name` to replace the sensor's name and `color` for the feed, one of Home Assistant's colour names such as `red`, or any CSS colour | required                                  |
| `title`          | string  | Shown at the top of the card, with the number of new items beside it. Set to a space, the card has no title and the number of new items takes its place                                                                 | Feeds, translated, or an only feed's name |
| `icon`           | string  | An icon before the title                                                                                                                                                                                                |                                           |
| `mark`           | string  | What makes an item seen. `auto` once it has been on screen for a moment, `manual` with a button on each item and one for them all                                                                                       | `auto`                                    |
| `items`          | number  | How many items a feed's list shows. The rest open from a line under them                                                                                                                                                | `5`                                       |
| `titles`         | string  | How an item's title is shown. `clamp` cuts it to two lines and a tap opens it, `full` shows it whole                                                                                                                    | `clamp`                                   |
| `attribute`      | string  | The sensor attribute that holds the entries                                                                                                                                                                             | `entries`                                 |
| `group_look`     | string  | How the feeds are drawn. `panel` sets each on a panel of its own, `plain` shows only their headings, with a line between them                                                                                           | `panel`                                   |
| `scroll`         | string  | What scrolls when the card has less room than its content. `section` scrolls the open feed under the headings, which stay in view, `list` scrolls the whole list                                                        | `section`                                 |
| `list_rows`      | number  | The greatest height of what scrolls, in rows of a sections view, 1 or more, while the card's height follows its content ([Sizes](#sizes))                                                                               | `4`                                       |
| `hide_scrollbar` | boolean | Hides the scrollbar of what scrolls. Its edge still fades where there is more                                                                                                                                           | `false`                                   |
| `rows`           | number  | Holds the card to this many rows of a sections view, where there is no layout tab ([Sizes](#sizes))                                                                                                                     |                                           |
| `height`         | number  | Holds the card to this many pixels, for a dashboard fitted by the pixel. `rows` wins over it                                                                                                                            |                                           |

Every option is in the visual editor, except `hide_scrollbar`, `rows` and `height`, which are set in YAML. The editor
leaves `list_rows` out on a card held by `rows` or `height`, and `group_look` and `scroll` on a card with only one feed,
where they do nothing. In a sections view the layout tab sets the card's rows. `rows` and `height` are for where there is no layout tab, such as a masonry or panel view, or a stack or
other card the card is inside, even in a sections view. A feed without a colour of its own gets one from the theme's
palette, in the order the feeds are given.

## What it shows

Under the title come the new items, then each feed, its heading with the feed's colour, its name, how
many items its own list has and, when some of its items are among the new ones, how many. One of these is open at a
time, and opening another folds it. While there are new items, their list is open, and their number is beside the
title. Each item has its date in a frame, the day with the month under it and the year only when it isn't this year's,
a line in its feed's colour, its title, and a button that opens its link. A new item's date has a coloured frame, and
the item also names its feed, as the list mixes them.

A title longer than two lines is cut there with an ellipsis. A tap on it, or on the chevron at the item's end, shows
the whole title, and another cuts it again. With `titles: full` every title is shown whole.

A feed's list shows its items newest first, up to `items`, and a line under them opens the rest. Items in the new list
aren't repeated in their feed's.

When nothing is new, there is no list of new items, and a line under the title gives the date of the latest item of
all.

A feed that can't be read says so on its heading, and opened, why. The sensor may be missing, hold no feed or be
unavailable right now.

### Only one feed

With one feed in `entities` there is nothing to keep apart, so the card is one list that is always open. It has no
heading to fold it by, and the feed's name is the card's title unless `title` gives another. New items are in their
places among the others, with the coloured frame on their dates, and the list is longer than `items` when that is what
it takes to show every new one.

### Marking items seen

With `mark: auto`, an item is seen once most of it has been on screen for a second and a half, while the page is in
view. Its date's frame loses its colour and it is no longer counted as new, and the item stays where it is until the
card is next loaded, such as when you come back to the view, so the list doesn't move under you while you read. An item
scrolled away inside the card or in a folded list isn't on screen.

<img src="https://raw.githubusercontent.com/jesmak/feeds-card/main/docs/images/seen-light.png#gh-light-mode-only" width="490" alt="Three items in the new list with plain date frames and no count beside the title, seen and waiting to move to their feeds">
<img src="https://raw.githubusercontent.com/jesmak/feeds-card/main/docs/images/seen-dark.png#gh-dark-mode-only" width="490" alt="Three items in the new list with plain date frames and no count beside the title, seen and waiting to move to their feeds">

With `mark: manual`, each new item has a button that marks it read, and a marked item moves to its feed at once. On a
card narrower than 400 pixels that button is under the one that opens the link.

Mark all read, on the new list's heading, marks every new item and empties the list, in both modes. On a card narrower
than 300 pixels it is an icon. With only one feed it is beside the card's title while something is new, as an icon on a
card narrower than 400 pixels, and a marked item stays in its place.

The first time you load a feed, everything already in it counts as seen, so the new list starts empty rather than
holding the whole feed. Each Home Assistant user has their own seen items, kept per feed sensor, so two cards showing
the same feed agree.

### Sizes

In a sections view the card takes 12 columns by default, which is also its greatest width, and at least 9. Below 400
pixels the card's padding is smaller.

The card's height follows its content, as long as nothing holds it. With nothing open it is its title and the feeds'
headings. The open feed grows to `list_rows` rows of a sections view, four by default, and scrolls from there on,
under the headings. With `scroll: list` the whole list scrolls instead, headings included, and `list_rows` is the
list's greatest height. An only feed's list is always open, so the card is as tall as that list needs, up to the same
`list_rows`. In a sections view the card always ends on a whole row.

The card is held to a height by rows set in the layout tab of a sections view, or by `rows` where there is no layout
tab. Then it is that tall whatever it shows, and what scrolls has the room the rest leaves. The fewest rows fit the
title, every heading and one item, so they grow with the number of feeds, and are three for one feed and five for two. Outside a sections
view a row is 56 pixels with 8 pixels between two, so five rows are 312 pixels. `height` holds the card in pixels
instead, from the height of its fewest rows up. A card held lower than its fewest rows, as `grid_options` in YAML can
hold it, scrolls its whole list, as the open feed would have no room under the headings.

The title and the headings keep to one line each, cut short with an ellipsis when they are longer, with the whole text
as a tooltip. An item's title takes at most two lines until it is opened. With `titles: full` a long one makes its list
taller.

## Upgrading from 1.x

A card with `height_mode`, `max_height`, `row_step` or `scroll_indicator` shows an error that names them until they are
removed.

- **`height_mode: max` with `max_height`** becomes `list_rows`, the open feed's greatest height in rows of 64 pixels.
  The card still follows its content.
- **`height_mode: fixed` with `height`** keeps its `height` once `height_mode` is removed. Rows in the layout tab of a
  sections view, or `rows` elsewhere, do the same in whole rows, where a row is 64 pixels less the last one's 8. A card
  that had `height: 312` is as tall with `rows: 5`.
- **`height_mode: auto`** is simply removed. The card follows its content, the open feed up to `list_rows` rows.
- **`row_step`** has nothing in its place. The card ends on whole rows.
- **`scroll_indicator: fade`** becomes `hide_scrollbar: true`. The other two values have nothing in their place, as
  what scrolls now always fades its edge and shows its scrollbar.

Each feed is now drawn on a panel. `group_look: plain` brings back the bare headings. An item's title is no longer a
link, and a button at the item's end opens it. A title longer than two lines is cut, and `titles: full` shows them
whole as before. Mark all read is there in the automatic mode too. A card with only one
feed no longer folds, and without a `title` it shows the feed's name.

## Examples

### Two feeds

```yaml
type: custom:feeds-card
title: Riverside
icon: mdi:newspaper-variant-outline
entities:
  - entity: sensor.city_notices
    name: City notices
  - entity: sensor.security_advisories
    name: Security advisories
    color: red
```

### Marked read by hand, with longer lists

```yaml
type: custom:feeds-card
mark: manual
items: 10
entities:
  - sensor.project_releases
```

## Data

The card reads a list of entries from an attribute of each sensor, `entries` unless `attribute` says otherwise, in the
shape the Feed entries and feedparser integrations write. Each entry is an object, of which the card reads these
fields.

| Field       | What the card does with it                                                                                              |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| `title`     | The item's title. An entry without one is titled by its link                                                            |
| `link`      | What the item's button opens, when it is an http or https address. An entry with neither a title nor a link is left out |
| `id`        | What the item is remembered by. Without it the link, and without that the title                                         |
| `published` | The item's date, or `updated` when there is none. ISO 8601, RFC 822 as in RSS, or seconds or milliseconds since 1970    |

A date without a four-digit year is left out, as a browser would make up a year of its own for it. feedparser's
default `date_format` has none, so with feedparser set `date_format: "%Y-%m-%dT%H:%M:%S%z"` for each feed. Feed entries
writes its dates as ISO 8601. A feed whose entries all have dates is shown newest first, and one with an entry without
a date in its own order.

What each user has seen is kept in Home Assistant's own store for the user, one key per feed sensor, named
`feeds-card.<entity id>`. The card fetches nothing itself.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and uses
it when Home Assistant is set to that language. A text left out falls back to English. The feeds' own titles are shown
as they are.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/feeds-card.js`, which is the file
the Marketplace installs and is committed to the repository.

| Path                       | What it contains                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------- |
| `src/feeds-card.ts`        | The card itself                                                                        |
| `src/editor.ts`            | The visual editor                                                                      |
| `src/feeds.ts`             | Reading a feed sensor's entries and their dates                                        |
| `src/seen.ts`              | Keeping what each user has seen in Home Assistant                                      |
| `src/types.ts`             | The card's options and the shapes of what it shows                                     |
| `src/const.ts`             | Defaults, timings and the feeds' colours                                               |
| `src/hass.ts`              | The few Home Assistant types the card needs                                            |
| `src/list-size.ts`         | The card's height in the rows of a sections view, shared with the author's other cards |
| `src/look.ts`              | The header and the scrollbar, shared with the author's other cards                     |
| `src/fade.ts`              | The fading edges of what scrolls, shared with the author's other cards                 |
| `src/localize/localize.ts` | Finding the viewer's language and its texts                                            |
| `scripts/build.mjs`        | The esbuild build                                                                      |
| `src/localize/languages/`  | The card's texts, one JSON file per language                                           |
| `docs/screenshots.json`    | The made-up data the README's screenshots are taken from                               |
| `tests/`                   | Tests, run with vitest                                                                 |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/feeds-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/feeds-card?style=for-the-badge
[releases]: https://github.com/jesmak/feeds-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/feeds-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=feeds-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/feeds-card.svg?style=for-the-badge
