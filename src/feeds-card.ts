/**
 * feeds-card: RSS and Atom feeds, each a list of its own, with the items the user hasn't seen gathered into one list
 * above them. What a user has seen is kept in Home Assistant per user, so it follows them from device to device. One
 * section is open at a time. With less room than its content, the open one scrolls under the headings, or the whole list
 * does, by the card's `scroll`.
 *
 * An item is seen once it has been on screen for a moment (the automatic mode) or once it is marked read (the manual
 * mode), and in both once its link is opened. In the automatic mode a seen item stays in the unseen list, marked as seen,
 * until the card is next loaded, so the list doesn't move under the reader.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { CARD_VERSION, DEFAULT_ITEMS, FEED_COLORS, SEEN_AFTER_MS, SEEN_RATIO } from "./const";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import { cssColor, feedConfigs, feedName, feedSensors, readItems } from "./feeds";
import type { HomeAssistant } from "./hass";
import {
    cardSize,
    filledHeights,
    gridRows,
    heightStyle,
    listHeight,
    removedOptions,
    rowsHeight,
    validHeight,
    validListRows,
    validRows,
    wholeRows,
} from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lookHeader, lookMessage, lookScroll, markBar, nothingToShow, problem, revealIn } from "./look";
import { SeenStore } from "./seen";
import { GROUP_LOOKS, SCROLL_MODES, TITLE_MODES } from "./types";
import type { Feed, FeedsCardConfig, Item, ScrollMode } from "./types";

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

/** The open section: the unseen list, a feed by its entity id, or none. */
type Section = string;
const UNSEEN = "unseen";
const NONE = "none";

/** An unseen item with the feed it came from. */
interface Unseen {
    feed: Feed;
    item: Item;
    /** Seen since the card was loaded, in the automatic mode, and kept in the list until the next load. */
    seen: boolean;
}

/**
 * The parts a held card always shows, measured live: its padding and border, the header with the room under it, the line
 * that says nothing is new, a section's heading on its panel, the room between two panels, and an item of two lines.
 */
const CARD_EDGES_PX = 34;
const HEADER_PX = 44;
const QUIET_PX = 14;
const HEADING_PX = 40;
const PANEL_GAP_PX = 10;
const ITEM_PX = 50;

/** Under this width the card's padding is 12 px. */
const NARROW_PX = 400;

const px = (value: string) => parseFloat(value) || 0;

/**
 * The least rows the card can be held to. They fit the header, the heading of every section, the new list's among them,
 * and one item of two lines under the open one. An item with more scrolls. An only feed has no heading, and the line that
 * says nothing is new is above its items.
 */
export function minRows(config: Pick<FeedsCardConfig, "entities">): number {
    const feeds = feedConfigs(config.entities).length;
    const above = feeds > 1 ? (feeds + 1) * HEADING_PX + feeds * PANEL_GAP_PX : QUIET_PX;
    const height = CARD_EDGES_PX + HEADER_PX + above + ITEM_PX;
    let rows = 1;
    while (rowsHeight(rows) < height) {
        rows++;
    }
    return rows;
}

/** How much taller a part gets once its folds have slid open or shut: nothing while none is sliding. */
function slideLeft(part: HTMLElement): number {
    return [...part.querySelectorAll<HTMLElement>(".fold")]
        .filter((fold) => !fold.parentElement?.closest(".fold:not(.open)"))
        .reduce((sum, fold) => {
            const full = fold.classList.contains("open") ? (fold.firstElementChild?.scrollHeight ?? 0) : 0;
            return sum + full - fold.getBoundingClientRect().height;
        }, 0);
}

export class FeedsCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** "grid" in a sections view, where the card's rows are set in its layout tab. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: FeedsCardConfig;
    @state() private open?: Section;
    @state() private showAll = new Set<string>();
    /** The items whose cut title a tap has opened, by `titleKey`. */
    @state() private openedTitles = new Set<string>();
    /** The items whose title, cut to two lines, has more to show. */
    @state() private cutTitles = new Set<string>();
    /** While a fold slides, the card's height follows it. */
    @state() private sliding = false;
    @state() private narrow = false;
    /** Held lower than its least rows, as YAML can hold it. The open feed would have no room under the headings. */
    @state() private cramped = false;

    private feeds: Feed[] = [];
    /** The dates' formatters, kept as making one is slow and every item has a date of several parts. */
    private readonly formatters = new Map<string, Intl.DateTimeFormat>();
    private unseen: Unseen[] = [];
    private hadUnseen = false;
    /** Per feed, the keys of the items that were unseen when the card was loaded, or came in after it. */
    private readonly loaded = new Map<string, Set<string>>();
    private readonly store = new SeenStore(() => this.requestUpdate());
    private seenObserver?: IntersectionObserver;
    private readonly seenTimers = new Map<Element, number>();
    private resizes?: ResizeObserver;
    /** Whether the card's size is followed, until it leaves the page. */
    private observing = false;
    private frame?: number;
    private slideTimer?: number;
    private yearTimer?: number;

    constructor() {
        super();
        // Fades the edges of what scrolls: the open section, or the whole list.
        new ScrollFade(
            this,
            () => this.renderRoot.querySelectorAll<HTMLElement>(".list.look-scroll, .sect.open > .fold .body.look-scroll"),
            () => this.config?.hide_scrollbar === true,
        );
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("feeds-card-editor");
    }

    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entities: hass ? feedSensors(hass).slice(0, 2) : [] };
    }

    public setConfig(config: FeedsCardConfig): void {
        const error = (key: string, values: Record<string, string | number> = {}) =>
            new Error(
                Object.entries(values).reduce(
                    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
                    translate(browserLanguage(), key),
                ),
            );
        // An empty list is the picker's stub when there is no feed sensor yet, and the card says so.
        const empty = Array.isArray(config?.entities) && config.entities.length === 0;
        if (!config || (!empty && feedConfigs(config.entities).length === 0)) {
            throw error("common.invalid_configuration");
        }
        // A quoted "false" would otherwise count as set, and a number as a text would fail later.
        const typed = (value: unknown, type: string) => value == null || typeof value === type;
        const feeds = feedConfigs(config.entities);
        const wrong =
            ["title", "icon", "attribute"].find((key) => !typed(config[key], "string")) ??
            (typed(config.hide_scrollbar, "boolean") ? undefined : "hide_scrollbar") ??
            (feeds.every((feed) => typed(feed.name, "string")) ? undefined : "name") ??
            (feeds.every((feed) => typed(feed.color, "string")) ? undefined : "color");
        if (wrong) {
            throw error("common.invalid_type", { option: wrong });
        }
        const entities = feeds.map((feed) => feed.entity);
        const twice = entities.find((entity, index) => entities.indexOf(entity) !== index);
        if (twice) {
            throw error("common.duplicate_entity", { entity: twice });
        }
        const removed = removedOptions(config);
        if (removed.length > 0) {
            throw error("common.removed_options", { options: removed.join(", ") });
        }
        if (config.mark != null && config.mark !== "auto" && config.mark !== "manual") {
            throw error("common.invalid_mark");
        }
        if (config.items != null && !(Number.isInteger(config.items) && config.items > 0)) {
            throw error("common.invalid_items");
        }
        if (config.titles != null && !TITLE_MODES.includes(config.titles)) {
            throw error("common.invalid_titles");
        }
        if (config.group_look != null && !GROUP_LOOKS.includes(config.group_look)) {
            throw error("common.invalid_group_look");
        }
        if (config.scroll != null && !SCROLL_MODES.includes(config.scroll)) {
            throw error("common.invalid_scroll");
        }
        const least = minRows(config);
        if (!validRows(config, least)) {
            throw error("common.invalid_rows", { min: least });
        }
        if (!validHeight(config, least)) {
            throw error("common.invalid_height", { min: rowsHeight(least) });
        }
        if (!validListRows(config)) {
            throw error("common.invalid_list_rows");
        }
        this.config = config;
    }

    public getCardSize(): number {
        return cardSize(this.config ?? {});
    }

    /**
     * With no rows or height of its own the card follows its content, which the layout tab calls automatic. Below 9
     * columns a title has too little room beside its date and its buttons.
     */
    public getGridOptions(): Record<string, unknown> {
        const rows = gridRows(this.config ?? {});
        return {
            columns: 12,
            min_columns: 9,
            max_columns: 12,
            min_rows: minRows(this.config ?? { entities: [] }),
            ...(rows === undefined ? {} : { rows }),
        };
    }

    private mode(): "auto" | "manual" {
        return this.config?.mark === "manual" ? "manual" : "auto";
    }

    /** An only feed is one open list with its new items among the others: no headings, no folds and no list of new items. */
    private single(): boolean {
        return this.feeds.length === 1;
    }

    private scrollMode(): ScrollMode {
        return this.cramped || this.single() ? "list" : (this.config?.scroll ?? "section");
    }

    public connectedCallback(): void {
        super.connectedCallback();
        // Coming back is a new load: what was seen meanwhile leaves the unseen list.
        this.loaded.clear();
        this.open = undefined;
        this.resizes = new ResizeObserver(() => this.measureSoon());
        this.watchYear();
        if (this.hasUpdated) {
            this.requestUpdate();
        }
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.store.close();
        this.seenObserver?.disconnect();
        this.seenObserver = undefined;
        this.seenTimers.forEach((timer) => window.clearTimeout(timer));
        this.seenTimers.clear();
        window.clearTimeout(this.slideTimer);
        window.clearInterval(this.yearTimer);
        this.sliding = false;
        this.resizes?.disconnect();
        this.observing = false;
        cancelAnimationFrame(this.frame ?? 0);
    }

    /** Last year's entries get their year when the year changes, with no change in any feed, so the card is drawn again then. */
    private watchYear(): void {
        window.clearInterval(this.yearTimer);
        let year = this.thisYear();
        // Asked once a minute, which holds in every time zone, where a timer set for midnight doesn't.
        this.yearTimer = window.setInterval(() => {
            const now = this.thisYear();
            if (now !== year) {
                year = now;
                this.requestUpdate();
            }
        }, 60_000);
    }

    private thisYear(): string {
        return this.format({ year: "numeric" }, Date.now());
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        // A card moved to another place starts following its size again at its next render.
        if (!this.config || !this.observing || !changed.has("hass") || changed.size > 1) {
            return true;
        }
        const previous = changed.get("hass") as HomeAssistant | undefined;
        if (!previous || !this.hass) {
            return true;
        }
        if ((previous.locale?.language ?? previous.language) !== (this.hass.locale?.language ?? this.hass.language)) {
            return true;
        }
        return feedConfigs(this.config.entities).some(({ entity }) => previous.states[entity] !== this.hass?.states[entity]);
    }

    /**
     * Reads the feeds and works out the unseen list. A feed the user has never had stored is taken as seen as it is, so the
     * list starts empty instead of holding the whole feed. Until the store answers, a feed has no unseen items.
     */
    protected willUpdate(): void {
        if (!this.hass || !this.config) {
            return;
        }
        const configs = feedConfigs(this.config.entities);
        // A card that has been removed, and is updated once more, follows nothing until it comes back.
        if (this.isConnected) {
            this.store.follow(
                this.hass,
                configs.map((c) => c.entity),
            );
        }
        this.feeds = configs.map((c, index) => {
            const state = this.hass?.states[c.entity];
            return {
                entity: c.entity,
                name: feedName(this.hass, c),
                color: cssColor(c.color) ?? FEED_COLORS[index % FEED_COLORS.length],
                items: readItems(state, this.config?.attribute),
            };
        });

        const manual = this.mode() === "manual";
        const unseen: Unseen[] = [];
        for (const feed of this.feeds) {
            const seen = this.store.seen(feed.entity);
            if (!feed.items || !seen) {
                continue;
            }
            if (this.store.isNew(feed.entity)) {
                if (feed.items.length > 0) {
                    this.store.mark(
                        feed.entity,
                        feed.items.map((item) => item.key),
                        feed.items,
                    );
                }
                continue;
            }
            const loaded = this.loaded.get(feed.entity) ?? new Set<string>();
            const keys = new Set(feed.items.map((item) => item.key));
            for (const key of loaded) {
                if (!keys.has(key)) {
                    loaded.delete(key);
                }
            }
            for (const item of feed.items) {
                if (!seen.has(item.key)) {
                    loaded.add(item.key);
                }
            }
            this.loaded.set(feed.entity, loaded);
            for (const item of feed.items) {
                if (loaded.has(item.key) && !(manual && seen.has(item.key))) {
                    unseen.push({ feed, item, seen: seen.has(item.key) });
                }
            }
        }
        // Newest first, those without a date after them in their feeds' order.
        this.unseen = unseen
            .map((entry, index) => ({ entry, index }))
            .sort((a, b) => (b.entry.item.time ?? -Infinity) - (a.entry.item.time ?? -Infinity) || a.index - b.index)
            .map(({ entry }) => entry);

        // The first unseen item to come in opens the list, whichever section was open. Later ones leave it be.
        if (!this.hadUnseen && this.unseen.length > 0) {
            this.open = undefined;
        }
        this.hadUnseen = this.unseen.length > 0;
    }

    protected updated(): void {
        if (!this.isConnected) {
            return;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card) {
            this.resizes?.observe(card);
            this.observing = true;
        }
        this.watchSeen();
        this.measureSoon();
    }

    /** The section open: the one chosen, unless it has gone (the new list emptied, a feed taken out), and otherwise the default. */
    private openSection(): Section {
        const gone =
            this.open === UNSEEN ? this.unseen.length === 0 : this.open !== NONE && !this.feeds.some((feed) => feed.entity === this.open);
        if (this.open === undefined || gone) {
            return this.unseen.length > 0 ? UNSEEN : NONE;
        }
        return this.open;
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const trouble = this.trouble();
        const open = this.openSection();
        // Set empty or to spaces, the way to have none in the editor, the card has no title, and what is new takes its
        // place beside the icon.
        const untitled = typeof this.config.title === "string" && this.config.title.trim() === "";
        const title = this.config.title ?? (this.single() ? this.feeds[0].name : this.text("common.title"));
        if (trouble) {
            return html`<ha-card style=${this.cardStyle()} class=${this.cardClass()}>
                ${untitled ? this.statusHeader(undefined) : this.header(title, undefined, undefined)}${trouble}
            </ha-card>`;
        }
        // Those seen since the card was loaded stay in the list, and are no longer counted as new.
        const fresh = this.unseen.filter((u) => !u.seen).length;
        const count = fresh === 1 ? this.text("common.unseen_one") : this.text("common.unseen", { n: fresh });
        const quiet = this.unseen.length === 0 ? this.nothingNew() : undefined;
        const single = this.single();
        const list = ["list", single || this.config.group_look === "plain" ? "plain" : "panels", `by-${this.scrollMode()}`];
        if (this.scrollMode() === "list") {
            list.push("look-scroll");
        }
        if (single) {
            list.push("single");
        }
        const markAll = single && fresh > 0;
        return html`
            <ha-card style=${this.cardStyle()} class=${this.cardClass()} @transitionend=${this.slid}>
                ${
                    untitled
                        ? this.statusHeader(fresh > 0 ? count : quiet, markAll)
                        : this.header(title, fresh > 0 ? count : undefined, quiet, markAll)
                }
                <div class=${list.join(" ")}>
                    ${
                        single
                            ? this.singleFeed(this.feeds[0])
                            : html`${this.unseen.length > 0 ? this.unseenSection(open === UNSEEN) : nothing}
                              ${this.feeds.map((feed) => this.feedSection(feed, open === feed.entity))}`
                    }
                </div>
            </ha-card>
        `;
    }

    /** What keeps the whole card from showing anything: no feeds yet, or an only feed that can't be read. */
    private trouble(): TemplateResult | undefined {
        if (this.feeds.length === 0) {
            return problem("setup", this.text("common.no_feeds"));
        }
        const [only] = this.feeds;
        if (this.feeds.length > 1 || only.items) {
            return undefined;
        }
        const { kind, text, ids } = this.unreadable(only);
        return problem(kind, text, { ids });
    }

    /** Why a feed can't be read, with the sensor that is about: there is none, it has no entries, or no data right now. */
    private unreadable({ entity }: Feed): { kind: "missing" | "unavailable"; text: string; ids: string[] } {
        const state = this.hass?.states[entity];
        if (state && ["unavailable", "unknown"].includes(state.state)) {
            return { kind: "unavailable", text: this.text("common.feed_unavailable"), ids: [] };
        }
        return { kind: "missing", text: this.text(state ? "common.wrong_sensor" : "common.sensor_missing"), ids: [entity] };
    }

    /** In place of a feed's items: why the feed can't be read, that all of them are in the new list, or that it has none. */
    private emptyNote(feed: Feed, allUnseen: boolean): TemplateResult {
        if (feed.items) {
            return nothingToShow("mdi:rss", this.text(allUnseen ? "common.all_unseen" : "common.no_items"));
        }
        const { kind, text, ids } = this.unreadable(feed);
        return html`<div class="look-message">
            <ha-icon icon=${kind === "missing" ? "mdi:help-circle-outline" : "mdi:cloud-off-outline"}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${text}</span>
                ${ids.length > 0 ? idsInfo(ids) : nothing}
            </div>
        </div>`;
    }

    private disc(): TemplateResult | typeof nothing {
        return this.config?.icon ? html`<span class="look-disc"><ha-icon icon=${this.config.icon}></ha-icon></span>` : nothing;
    }

    private markAllButton(): TemplateResult {
        const markAll = this.text("common.mark_all");
        return html`<button class="tbtn mark-all" title=${markAll} aria-label=${markAll} @click=${this.markAll}>
            <span class="mark-text">${markAll}</span><ha-icon icon="mdi:check-all"></ha-icon>
        </button>`;
    }

    /**
     * The title with the count of new items beside it, and under it the line that says nothing is new. An only feed's
     * button to mark all read is here too, as it has no heading.
     */
    private header(title: string, count: string | undefined, quiet: string | undefined, markAll = false): TemplateResult {
        return html`<div class="look-header">
                ${this.disc()}
                <div class="look-title" title=${title}>${title}</div>
                ${count ? html`<span class="pill">${count}</span>` : nothing} ${markAll ? this.markAllButton() : nothing}
            </div>
            ${quiet ? html`<div class="look-sub" title=${quiet}>${quiet}</div>` : nothing}`;
    }

    /** With no title, what is new, or that nothing is, stands in its place. With neither and no icon there is no header. */
    private statusHeader(status: string | undefined, markAll = false): TemplateResult | typeof nothing {
        if (!status && !this.config?.icon) {
            return nothing;
        }
        return html`<div class="look-header">
            ${this.disc()}
            <div class="look-title status" title=${status ?? ""}>${status ?? ""}</div>
            ${markAll ? this.markAllButton() : nothing}
        </div>`;
    }

    /** A section's content, which is what scrolls when only the open section does. */
    private body(content: unknown): TemplateResult {
        return html`<div class="body ${this.scrollMode() === "section" ? "look-scroll" : ""}">${content}</div>`;
    }

    private unseenSection(isOpen: boolean): TemplateResult {
        const label = this.text("common.unseen_section");
        // The switch covers the whole heading and the button to mark all lies over it, as buttons don't nest, so the
        // chevron can stay at the heading's end as on the feeds'.
        return html`<div class="sect ${isOpen ? "open" : ""}">
            <div class="gh">
                <button
                    class="cover"
                    aria-label=${label}
                    title=${label}
                    aria-expanded=${isOpen ? "true" : "false"}
                    @click=${() => this.switchTo(isOpen ? NONE : UNSEEN)}
                ></button>
                <span class="gh-name">${label}</span>
                ${this.markAllButton()}
                <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
            </div>
            ${this.fold(
                isOpen,
                this.body(
                    repeat(
                        this.unseen,
                        (u) => `${u.feed.entity} ${u.item.key}`,
                        (u, index) => this.itemRow(u.feed, u.item, { from: true, isNew: true, seen: u.seen, ruled: index > 0 }),
                    ),
                ),
            )}
        </div>`;
    }

    /** In place of the unseen list while it is empty: the date of the newest item of all. */
    private nothingNew(): string {
        const times = this.feeds.flatMap((feed) => feed.items ?? []).flatMap((item) => (item.time === undefined ? [] : [item.time]));
        return times.length
            ? this.text("common.nothing_new_latest", { date: this.shortDate(Math.max(...times)) })
            : this.text("common.nothing_new");
    }

    private feedSection(feed: Feed, isOpen: boolean): TemplateResult {
        const own = this.unseen.filter((u) => u.feed === feed);
        const unseenKeys = new Set(own.map((u) => u.item.key));
        const fresh = own.filter((u) => !u.seen).length;
        const items = (feed.items ?? []).filter((item) => !unseenKeys.has(item.key));
        const count = !feed.items
            ? this.text(this.hass?.states[feed.entity] ? "common.unavailable" : "common.not_found")
            : fresh > 0
              ? this.text("common.count_unseen", { n: items.length, unseen: fresh })
              : String(items.length);
        return html`<div class="sect ${isOpen ? "open" : ""}" style="--fc: ${feed.color}">
            <button class="gh" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.switchTo(isOpen ? NONE : feed.entity)}>
                <span class="dot"></span>
                <span class="gh-name" title=${feed.name}>${feed.name}</span>
                <span class="count">${count}</span>
                <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
            </button>
            ${this.fold(isOpen, this.body(items.length === 0 ? this.emptyNote(feed, unseenKeys.size > 0) : this.feedItems(feed, items)))}
        </div>`;
    }

    /** The only feed's items, every one of them, as there is no list of new items above. */
    private singleFeed(feed: Feed): TemplateResult {
        const items = feed.items ?? [];
        return html`<div class="sect open" style="--fc: ${feed.color}">
            ${items.length === 0 ? this.emptyNote(feed, false) : this.feedItems(feed, items)}
        </div>`;
    }

    /** A feed's items up to the limit, and the rest behind a line under them. A new item is never among the rest. */
    private feedItems(feed: Feed, items: Item[]): TemplateResult {
        const unseen = new Map(this.unseen.filter((u) => u.feed === feed).map((u) => [u.item.key, u]));
        const limit = Math.max(
            this.config?.items ?? DEFAULT_ITEMS,
            items.reduce((last, item, index) => (unseen.has(item.key) ? index + 1 : last), 0),
        );
        const all = this.showAll.has(feed.entity);
        const rows = (shown: Item[], first: boolean) =>
            repeat(
                shown,
                (item) => item.key,
                (item, index) =>
                    this.itemRow(feed, item, {
                        from: false,
                        isNew: unseen.has(item.key),
                        seen: unseen.get(item.key)?.seen ?? true,
                        ruled: !first || index > 0,
                    }),
            );
        return html`${rows(items.slice(0, limit), true)}
        ${
            items.length > limit
                ? html`${this.fold(all, html`<div class="rest">${rows(items.slice(limit), false)}</div>`, "rest-fold")}
                      <button class="more" aria-expanded=${all ? "true" : "false"} @click=${() => this.toggleAll(feed.entity)}>
                          ${all ? this.text("common.less") : this.text("common.more", { n: items.length - limit })}
                      </button>`
                : nothing
        }`;
    }

    /** An item. `from` names its feed, for the list that mixes them. */
    private itemRow(
        feed: Feed,
        item: Item,
        { from, isNew, seen, ruled }: { from: boolean; isNew: boolean; seen: boolean; ruled: boolean },
    ): TemplateResult {
        const key = `${feed.entity} ${item.key}`;
        const opened = this.openedTitles.has(key);
        const classes = ["item", isNew && "new", isNew && seen && "seen", ruled && "ruled", opened && "opened"].filter(Boolean).join(" ");
        const open = this.text("common.open_link");
        const read = this.text("common.mark_read");
        // The button that marks an item read is only on a new item, when they are marked by hand.
        const marks = isNew && this.mode() === "manual";
        return html`<div class=${classes} style="--fc: ${feed.color}" data-feed=${feed.entity} data-key=${item.key}>
            ${this.badge(item.time)}
            <div class="tx">
                ${from ? html`<div class="from" title=${feed.name}>${feed.name}</div>` : nothing} ${this.itemTitle(item, key)}
            </div>
            ${
                item.link || marks
                    ? html`<div class="act">
                          ${
                              item.link
                                  ? html`<a
                                        class="ibtn"
                                        href=${item.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        title=${open}
                                        aria-label=${open}
                                        @click=${() => this.markSeen(feed, [item.key])}
                                        @auxclick=${(event: MouseEvent) => event.button === 1 && this.markSeen(feed, [item.key])}
                                        ><ha-icon icon="mdi:open-in-new"></ha-icon
                                    ></a>`
                                  : nothing
                          }
                          ${
                              marks
                                  ? html`<button
                                        class="ibtn mark"
                                        title=${read}
                                        aria-label=${read}
                                        @click=${() => this.markSeen(feed, [item.key])}
                                    >
                                        <ha-icon icon="mdi:check"></ha-icon>
                                    </button>`
                                  : nothing
                          }
                      </div>`
                    : nothing
            }
            ${this.titleChevron(item, key)}
        </div>`;
    }

    /** An item's title. A tap opens one that its two lines cut, and shuts it again, as its chevron does. */
    private itemTitle(item: Item, key: string): TemplateResult {
        if (this.config?.titles === "full") {
            return html`<div class="ti">${item.title}</div>`;
        }
        const can = this.cutTitles.has(key);
        const open = this.openedTitles.has(key);
        // Selecting a part of the title to copy it ends in a click too, which leaves the title as it is.
        const toggle = can ? () => getSelection()?.toString() || this.toggleTitle(key) : undefined;
        return html`<div
            class="ti ${open ? "" : "clamp"} ${can ? "can" : ""}"
            data-title=${key}
            title=${can && !open ? item.title : nothing}
            @click=${toggle}
        >
            ${item.title}
        </div>`;
    }

    /**
     * The button that opens a cut title. While any title is cut, its room is kept on every item, so the titles line up and
     * one being cut doesn't move the others. With none cut, the items keep that room for their text.
     */
    private titleChevron(item: Item, key: string): TemplateResult | typeof nothing {
        if (this.config?.titles === "full" || this.cutTitles.size === 0) {
            return nothing;
        }
        if (!this.cutTitles.has(key)) {
            return html`<span class="chev-end title-chev"></span>`;
        }
        return html`<button
            class="chev-end title-chev"
            aria-label=${item.title}
            aria-expanded=${this.openedTitles.has(key) ? "true" : "false"}
            @click=${() => this.toggleTitle(key)}
        >
            <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
        </button>`;
    }

    private toggleTitle(key: string): void {
        const opened = new Set(this.openedTitles);
        if (!opened.delete(key)) {
            opened.add(key);
        }
        this.openedTitles = opened;
    }

    /** Finds the titles that two lines cut, as only those open on a tap. True when they changed. */
    private findCutTitles(): boolean {
        const cut = new Set(
            [...this.renderRoot.querySelectorAll<HTMLElement>(".ti.clamp")]
                .filter((title) => title.scrollHeight > title.clientHeight + 1)
                .map((title) => title.dataset.title ?? ""),
        );
        // An opened title isn't cut any more, and stays one that can be shut.
        this.openedTitles.forEach((key) => this.cutTitles.has(key) && cut.add(key));
        if (cut.size === this.cutTitles.size && [...cut].every((key) => this.cutTitles.has(key))) {
            return false;
        }
        this.cutTitles = cut;
        return true;
    }

    /** The day large, the month under it, and the year only when it isn't this year's. */
    private badge(time: number | undefined): TemplateResult {
        if (time === undefined) {
            return html`<div class="badge"><div class="day">–</div></div>`;
        }
        const part = (options: Intl.DateTimeFormatOptions) => this.format(options, time);
        const year = part({ year: "numeric" });
        return html`<div class="badge" title=${this.longDate(time)}>
            <div class="day">${part({ day: "numeric" })}</div>
            <div class="month">${part({ month: "short" })}</div>
            ${year === this.thisYear() ? nothing : html`<div class="year">${year}</div>`}
        </div>`;
    }

    private shortDate(time: number): string {
        return this.format({ day: "numeric", month: "numeric" }, time);
    }

    private longDate(time: number): string {
        return this.format({ dateStyle: "medium", timeStyle: "short" }, time);
    }

    private format(options: Intl.DateTimeFormatOptions, time: number): string {
        const language = this.language();
        const timeZone = this.timeZone();
        const key = JSON.stringify([language, timeZone, options]);
        let formatter = this.formatters.get(key);
        if (!formatter) {
            formatter = new Intl.DateTimeFormat(language, { ...options, timeZone });
            this.formatters.set(key, formatter);
        }
        return formatter.format(time);
    }

    private timeZone(): string | undefined {
        return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : undefined;
    }

    private markSeen(feed: Feed, keys: string[]): void {
        if (feed.items) {
            this.store.mark(feed.entity, keys, feed.items);
        }
    }

    /** Marks every unseen item seen and empties the list, in the automatic mode too, where a seen item otherwise stays in it. */
    private readonly markAll = (): void => {
        for (const feed of this.feeds) {
            const keys = this.unseen.filter((u) => u.feed === feed).map((u) => u.item.key);
            if (keys.length > 0) {
                this.loaded.delete(feed.entity);
                this.markSeen(feed, keys);
            }
        }
    };

    private toggleAll(entity: string): void {
        const showAll = new Set(this.showAll);
        if (!showAll.delete(entity)) {
            showAll.add(entity);
        }
        this.showAll = showAll;
        this.slide();
    }

    /**
     * In the automatic mode, an unseen item is seen once enough of it has been on screen long enough, while the page is in
     * view. An item scrolled away inside the card or in a shut section isn't on screen.
     */
    private watchSeen(): void {
        if (this.mode() !== "auto" || typeof IntersectionObserver === "undefined") {
            // Items watched before the card was set to manual are let go, with their timers.
            this.seenObserver?.disconnect();
            this.seenObserver = undefined;
            this.seenTimers.forEach((timer) => window.clearTimeout(timer));
            this.seenTimers.clear();
            return;
        }
        this.seenObserver ??= new IntersectionObserver(
            (entries) => {
                for (const { target, intersectionRatio } of entries) {
                    const timer = this.seenTimers.get(target);
                    if (intersectionRatio >= SEEN_RATIO && timer === undefined) {
                        this.seenTimers.set(
                            target,
                            window.setTimeout(() => this.seenOnScreen(target as HTMLElement), SEEN_AFTER_MS),
                        );
                    } else if (intersectionRatio < SEEN_RATIO && timer !== undefined) {
                        window.clearTimeout(timer);
                        this.seenTimers.delete(target);
                    }
                }
            },
            { threshold: [0, SEEN_RATIO] },
        );
        for (const element of this.renderRoot.querySelectorAll(".item.new:not(.seen)")) {
            this.seenObserver.observe(element);
        }
    }

    private seenOnScreen(element: HTMLElement): void {
        this.seenTimers.delete(element);
        this.seenObserver?.unobserve(element);
        if (document.visibilityState !== "visible" || !element.isConnected) {
            // Not seen after all. Watched again from the start at the next render.
            this.requestUpdate();
            return;
        }
        const feed = this.feeds.find((f) => f.entity === element.dataset.feed);
        if (feed && element.dataset.key) {
            this.markSeen(feed, [element.dataset.key]);
        }
    }

    private switchTo(target: Section): void {
        this.open = target;
        this.slide();
    }

    /** A fold set sliding, until its slide ends, or a second in case no end comes. */
    private slide(): void {
        this.sliding = true;
        window.clearTimeout(this.slideTimer);
        this.slideTimer = window.setTimeout(() => (this.sliding = false), 1000);
        // With motion reduced nothing slides and no slide ends, so what opened is shown once it is drawn.
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            const before = new Set(this.renderRoot.querySelectorAll(".fold.open"));
            void this.updateComplete.then(() =>
                requestAnimationFrame(() => {
                    this.renderRoot.querySelectorAll<HTMLElement>(".fold.open").forEach((fold) => !before.has(fold) && this.reveal(fold));
                    window.clearTimeout(this.slideTimer);
                    this.sliding = false;
                }),
            );
        }
    }

    /**
     * Scrolls what scrolls around a fold to show what it opened, as it may have opened under an edge: a whole section
     * where the whole list scrolls, from its own top so the first one stays where it is, and the rest of a feed's items
     * with the button under them.
     */
    private reveal(fold: HTMLElement): void {
        const scroller = fold.parentElement?.closest<HTMLElement>(".look-scroll");
        if (!scroller) {
            return;
        }
        if (fold.classList.contains("rest-fold")) {
            revealIn(scroller, fold, (fold.nextElementSibling as HTMLElement | null) ?? fold);
        } else {
            const section = fold.parentElement ?? fold;
            revealIn(scroller, section, section);
        }
    }

    /** A fold that has slid open is scrolled into view. */
    private readonly slid = (event: TransitionEvent): void => {
        const fold = event.target as HTMLElement;
        if (event.propertyName !== "grid-template-rows" || !fold.classList?.contains("fold")) {
            return;
        }
        if (fold.classList.contains("open")) {
            this.reveal(fold);
        }
        // Another section may still be sliding, as one reversed halfway ends before the one opening beside it.
        const moving = [...this.renderRoot.querySelectorAll(".fold")].some((f) => f !== fold && (f.getAnimations?.().length ?? 0) > 0);
        if (!moving) {
            window.clearTimeout(this.slideTimer);
            this.sliding = false;
        }
    };

    /** Content that slides open and shut. A shut one stays in the page, so the change can be animated. */
    private fold(isOpen: boolean, content: TemplateResult, kind = ""): TemplateResult {
        return html`<div class="fold ${kind} ${isOpen ? "open" : ""}" ?inert=${!isOpen}>
            <div class="fold-in">${content}</div>
        </div>`;
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
            const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
            const width = card?.offsetWidth ?? 0;
            const narrow = width > 0 && width < NARROW_PX;
            const held = heightStyle(this.config ?? {}, this.layout) !== "";
            const cramped = held && width > 0 && (card?.offsetHeight ?? 0) < rowsHeight(this.config ? minRows(this.config) : 0);
            // A layout that changes is drawn on the next render, which measures again.
            if (narrow !== this.narrow || cramped !== this.cramped) {
                this.narrow = narrow;
                this.cramped = cramped;
                return;
            }
            if (!this.findCutTitles()) {
                this.fillRows();
            }
        });
    }

    /**
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
     * that leaves over goes to the part that scrolls, when it does. The height is the one the card comes to once its
     * folds have slid, so the card slides there with them rather than a row at a time.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card) {
            return;
        }
        const list = card.querySelector<HTMLElement>(":scope > .list");
        const bodies = [...card.querySelectorAll<HTMLElement>(".body")];
        const config = this.config ?? {};
        if (this.layout !== "grid" || heightStyle(config, this.layout) !== "") {
            card.style.minHeight = "";
            [list, ...bodies].forEach((part) => part?.style.removeProperty("max-height"));
            return;
        }
        if (!list) {
            // A problem fills the card, so the card is measured without the height it was given the last time.
            card.style.minHeight = "";
            card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - 0.01)}px`;
            return;
        }
        const box = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
        const listBox = list.getBoundingClientRect();
        // The part that scrolls, the height of its content once the folds have slid, and all of the card but that.
        let scroller: HTMLElement | null = list;
        let rest = listBox.top - box.top + foot;
        let tall: number;
        if (this.scrollMode() === "list") {
            // A scroll height is a whole number, so a list that shows all of its content is measured by its box.
            tall = (list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height) + slideLeft(list);
        } else {
            const folds = [...list.querySelectorAll<HTMLElement>(":scope > .sect > .fold")];
            rest += listBox.height - folds.reduce((sum, fold) => sum + fold.getBoundingClientRect().height, 0);
            scroller = list.querySelector<HTMLElement>(":scope > .sect.open > .fold .body");
            // Its parts one by one, as the section's own box is clipped while it slides.
            tall = scroller ? [...scroller.children].reduce((sum, part) => sum + part.getBoundingClientRect().height, 0) : 0;
            tall += scroller ? slideLeft(scroller) : 0;
        }
        const fill = filledHeights(rest, tall, listHeight(config));
        card.style.minHeight = `${fill.card}px`;
        for (const part of [list, ...bodies]) {
            if (part === scroller && fill.list !== undefined) {
                part.style.maxHeight = `${fill.list}px`;
            } else {
                part.style.removeProperty("max-height");
            }
        }
    }

    /** The card's inline style: the height it is held to, or the most its scrolling part takes while it follows its content. */
    private cardStyle(): string {
        const config = this.config ?? {};
        return heightStyle(config, this.layout) || `--fc-list: ${listHeight(config)}px`;
    }

    private cardClass(): string {
        const held = heightStyle(this.config ?? {}, this.layout) !== "";
        return [held ? "held" : "follows", this.narrow && "narrow", this.sliding && "look-sliding"].filter(Boolean).join(" ");
    }

    private text(key: string, values: Record<string, string | number> = {}): string {
        return Object.entries(values).reduce(
            (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
            translate(this.language(), key),
        );
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookMessage,
            lookScroll,
            css`
                /* A column held to its rows: the header stays put, and the open section or the list scrolls. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    --fc-info: var(--info-color, #039be5);
                }

                /* Under 400 px the card's padding is 12 px, with the scrollbar in its middle. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    margin: 0;
                    padding: 0;
                    text-align: start;
                    cursor: pointer;
                }

                button:focus-visible,
                a:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                /* As wide as the card, so the outline is inside them. */
                .gh:focus-visible,
                .cover:focus-visible,
                .more:focus-visible {
                    outline-offset: -2px;
                    border-radius: 4px;
                }

                /* With no title, what is new stands in its place beside the icon, at its own size. */
                .look-title.status {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                /* The count of new items beside the title. */
                .pill {
                    flex: none;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    white-space: nowrap;
                    color: var(--fc-info);
                    background: color-mix(in srgb, var(--fc-info) 15%, transparent);
                }

                .look-sub {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /*
                 * The sections one under another. The room above them is a margin, so a scrollbar starts where the first
                 * section does. At their start they reach into the card's padding, so a focus ring there is whole.
                 */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 12px;
                    display: flex;
                    flex-direction: column;
                    margin-inline-start: -6px;
                    padding-inline-start: 6px;
                }

                .follows > .list {
                    flex: 0 1 auto;
                }

                /* The scrollbar starts and ends where the content does: at a panel's edge, a plain heading's text or a date. */
                .plain.look-scroll::-webkit-scrollbar-track {
                    margin-block: 10px;
                }

                .body.look-scroll::-webkit-scrollbar-track {
                    margin-block: 7px;
                }

                /* Following its content, the part that scrolls grows to the height the config gives it. */
                .follows > .list.by-list,
                .follows .by-section .body {
                    max-height: var(--fc-list);
                }

                /* A column, so the open section can take the room the others leave when only it scrolls. */
                .sect {
                    flex: none;
                    min-width: 0;
                    min-height: 0;
                    display: flex;
                    flex-direction: column;
                }

                .by-section > .sect.open,
                .by-section > .sect > .fold {
                    flex: 0 1 auto;
                    min-height: 0;
                }

                /* A section is a panel, its name the first line, so what belongs to a feed is plain to see. */
                .panels > .sect {
                    padding: 4px 10px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panels > .sect + .sect {
                    margin-top: 10px;
                }

                .plain > .sect {
                    padding: 4px 0;
                }

                .plain > .sect + .sect {
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                /* An only feed has no heading, so its items start at the list's top. */
                .single > .sect {
                    padding: 0;
                }

                .single.look-scroll::-webkit-scrollbar-track {
                    margin-block: 7px;
                }

                .gh {
                    flex: none;
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-sizing: border-box;
                    width: 100%;
                    min-height: 32px;
                    padding: 6px 0;
                    font-size: 14px;
                    font-weight: 600;
                    line-height: 18px;
                    color: var(--primary-text-color);
                }

                .gh-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The new list's switch, under its name and over the whole heading. */
                .cover {
                    position: absolute;
                    inset: 0;
                }

                .cover ~ .gh-name,
                .cover ~ .chev-end {
                    pointer-events: none;
                }

                .dot {
                    flex: none;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    background: var(--fc);
                }

                .count {
                    flex: none;
                    font-size: 12px;
                    font-weight: 400;
                    color: var(--secondary-text-color);
                }

                /* Points right while what it opens is shut, and turns down as it opens. */
                .chev {
                    flex: none;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }

                .sect.open > .gh .chev,
                .item.opened .chev {
                    transform: rotate(90deg);
                }

                /* A button that is only text in a colour. On a card too narrow for its text it is its icon. */
                .tbtn {
                    flex: none;
                    position: relative;
                    font-size: 12px;
                    font-weight: 400;
                    line-height: 18px;
                    color: var(--primary-color);
                    --mdc-icon-size: 20px;
                }

                .tbtn ha-icon {
                    display: none;
                }

                /* In the header the title and the count need the room sooner. */
                .narrow .look-header .mark-text {
                    display: none;
                }

                .narrow .look-header .tbtn ha-icon {
                    display: flex;
                }

                /* 300 px of card, less its narrow padding and border. */
                @container (max-width: 274px) {
                    .mark-text {
                        display: none;
                    }

                    .tbtn ha-icon {
                        display: flex;
                    }
                }

                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold.open {
                    grid-template-rows: 1fr;
                }

                /*
                 * It clips what slides, so it reaches as far as a focus ring does at its start and the scrollbar at
                 * its end. A column, so the section in it can be shorter than its content and scroll.
                 */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    margin-inline: -6px -10px;
                    padding-inline: 6px 10px;
                }

                /* Where the whole list scrolls, the list's own padding is all the room there is at its end. */
                .by-list .fold-in {
                    margin-inline-end: calc(-1 * var(--look-before-bar));
                    padding-inline-end: var(--look-before-bar);
                }

                /* The rest of a feed's items are inside what scrolls, and reach only as far as their buttons do. */
                .rest-fold > .fold-in {
                    margin-inline: 0 -3px;
                    padding-inline: 0 3px;
                }

                .by-list.panels .rest-fold > .fold-in {
                    margin-inline: 0 -6px;
                    padding-inline: 0 6px;
                }

                .fold-in > * {
                    flex: none;
                }

                .by-section .fold-in > .body {
                    flex: 0 1 auto;
                    min-height: 0;
                }

                /*
                 * On a panel the scrollbar is in the middle of the panel's 10 px, not of the card's padding, as the
                 * section ends at the panel's edge.
                 */
                .panels .body.look-scroll {
                    margin-inline-end: calc((10px + var(--look-bar, 0px)) / -2);
                    padding-inline-end: max(0px, (10px - var(--look-bar, 0px)) / 2);
                }

                .item {
                    position: relative;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                }

                /* On a panel a rule stands above each item but the first. */
                .panels .item.ruled::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                /* The date: the day, the month under it, and the year only when it isn't this one. */
                .badge {
                    flex: none;
                    position: relative;
                    width: 52px;
                    /* Whole pixels, as its lines alone come to a fraction less. */
                    min-height: 36px;
                    box-sizing: border-box;
                    margin: 7px 0;
                    text-align: center;
                    border-radius: 6px;
                    padding: 4px 0 3px;
                    line-height: 1.15;
                    box-shadow: inset 0 0 0 1px var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                /* The line beside the date, in the feed's colour, as tall as the date. */
                .badge::after {
                    content: "";
                    position: absolute;
                    left: calc(100% + 12px);
                    top: 0;
                    bottom: 0;
                    width: 2px;
                    border-radius: 999px;
                    background: var(--fc);
                }

                /* A new item. Seen since the card was loaded, it has the plain border until the next load moves it to its feed. */
                .new:not(.seen) .badge {
                    box-shadow: inset 0 0 0 1.5px var(--fc-info);
                }

                .day {
                    font-size: 14px;
                    font-weight: 500;
                    white-space: nowrap;
                }

                .month,
                .year {
                    font-size: 11px;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                    color: var(--secondary-text-color);
                }

                /* A year stands out, so a date a year old isn't read as this year's. */
                .year {
                    color: var(--warning-color, #ffa600);
                }

                /*
                 * The texts stand centred against a date of two lines, 36 px tall from 7 px down, so an item of up to
                 * two lines is 50 px tall, a title alone or with its feed's name above it. Anything more starts at the
                 * top and flows on below.
                 */
                .tx {
                    flex: 1 1 auto;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    min-width: 0;
                    min-height: 40px;
                    margin-left: 14px;
                    padding: 5px 0;
                }

                .from {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .ti {
                    line-height: 20px;
                    overflow-wrap: anywhere;
                }

                .ti.clamp {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .ti.can {
                    cursor: pointer;
                }

                /*
                 * The item's buttons, centred against the date. Their icons are smaller than the buttons, so they are
                 * pulled out towards the scrollbar, 3 px off it. A panel's own scrollbar is that close to its content
                 * already, so there they stay where they are. Where the whole list scrolls, a panel has no scrollbar in
                 * it, and the last icon ends where the texts do.
                 */
                .act {
                    flex: none;
                    display: flex;
                    margin: 9px -3px 9px 0;
                }

                .by-section.panels .act {
                    margin-right: 0;
                }

                .by-list.panels .act {
                    margin-right: -6px;
                }

                /*
                 * A fold's chevron at a row's end stands where the row's content ends, as the row's start does. The
                 * arrow is narrower than its 20 px icon, so the icon is in a box that shows 15 px of it: pointing right
                 * the arrow ends 2 px short of the box's end, pointing down at it. The box clips, so the icon's corners
                 * reach nowhere as it turns, and nothing scrolls sideways for them.
                 */
                .chev-end {
                    flex: none;
                    width: 15px;
                    height: 20px;
                    overflow: hidden;
                }

                .chev-end > .chev {
                    display: flex;
                    width: 20px;
                }

                /* On a narrow card the button that marks an item read goes under the one that opens it. */
                .narrow .act {
                    flex-direction: column;
                }

                /* The narrow card's padding leaves its scrollbar 4 px off the content, so the buttons go 1 px out. */
                .narrow .plain .act {
                    margin-right: -1px;
                }

                /*
                 * A cut title's chevron, last on the row and in line with the headings' chevrons, centred against the date
                 * as the buttons are. The buttons before it stay inside the row, and their own air is the room between.
                 */
                .title-chev {
                    display: flex;
                    align-items: center;
                    height: 32px;
                    margin-top: 9px;
                }

                .title-chev > .chev {
                    flex: none;
                }

                .act + .title-chev {
                    margin-left: -12px;
                }

                .item > .act:has(+ .title-chev) {
                    margin-right: 0;
                }

                /* A round icon button: an item's link and its mark. */
                .ibtn {
                    flex: none;
                    display: grid;
                    place-items: center;
                    box-sizing: border-box;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    cursor: pointer;
                    --mdc-icon-size: 20px;
                }

                .ibtn ha-icon {
                    display: flex;
                }

                /* The line that opens what the limit leaves out. It starts where the items' dates do. */
                .more {
                    display: block;
                    width: 100%;
                    padding: 2px 0 6px;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                /* Under a feed's heading it has about the room an item has. */
                .body > .look-message {
                    padding: 3px 0 6px;
                }

                @media (hover: hover) {
                    .ibtn:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                        color: var(--primary-text-color);
                    }

                    .more:hover,
                    button.gh:hover .chev,
                    .title-chev:hover .chev,
                    .item:has(.ti.can:hover) .chev,
                    .cover:hover ~ .chev-end .chev {
                        color: var(--primary-text-color);
                    }

                    .tbtn:hover,
                    .more:hover {
                        text-decoration: underline;
                    }
                }

                /* The card slides to its new height with the fold that changes it. */
                ha-card.look-sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }

                @media (prefers-reduced-motion: reduce) {
                    .fold,
                    .chev,
                    ha-card.look-sliding {
                        transition: none;
                    }
                }
            `,
            fadeStyles,
        ];
    }
}

// Registered only once, as another copy of the card may already be loaded.
if (!customElements.get("feeds-card")) {
    customElements.define("feeds-card", FeedsCard);
    console.info(
        `%c  FEEDS-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );
    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "feeds-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/feeds-card",
        preview: true,
    });
}

declare global {
    interface HTMLElementTagNameMap {
        "feeds-card": FeedsCard;
    }
}
