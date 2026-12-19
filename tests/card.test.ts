import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SAVE_DELAY_MS, STORE_PREFIX } from "../src/const";
import "../src/feeds-card";
import { minRows } from "../src/feeds-card";
import type { FeedsCard } from "../src/feeds-card";
import type { HassEntity, HomeAssistant } from "../src/hass";
import type { FeedsCardConfig } from "../src/types";

/** A feed sensor in feedparser's shape: the entries newest first, with ISO dates. */
function feed(entityId: string, name: string, entries: Array<[string, string]>): HassEntity {
    return {
        entity_id: entityId,
        state: String(entries.length),
        last_changed: "",
        attributes: {
            friendly_name: name,
            entries: entries.map(([id, date]) => ({ id, title: `Title ${id}`, link: `https://example.com/${id}`, published: date })),
        },
    };
}

/**
 * Home Assistant with the user's store in memory, answering the card's subscriptions and writes as core does. With
 * `answer` false, the store holds its first answers back until `answerAll` sends them.
 */
function fakeHass(states: HassEntity[], stored: Record<string, unknown> = {}, { answer = true } = {}) {
    const data: Record<string, unknown> = { ...stored };
    const listeners = new Map<string, Array<(message: { value: unknown }) => void>>();
    const writes: Array<{ key: string; value: unknown }> = [];
    const held: Array<() => void> = [];
    const subscribed: string[] = [];
    const hass: HomeAssistant = {
        states: Object.fromEntries(states.map((s) => [s.entity_id, s])),
        language: "en",
        connection: {
            subscribeMessage: <T>(callback: (message: T) => void, message: Record<string, unknown>) => {
                const key = message.key as string;
                const own = callback as unknown as (message: { value: unknown }) => void;
                subscribed.push(key);
                listeners.set(key, [...(listeners.get(key) ?? []), own]);
                const first = () => own({ value: data[key] ?? null });
                if (answer) {
                    first();
                } else {
                    held.push(first);
                }
                return Promise.resolve(async () => {
                    listeners.set(
                        key,
                        (listeners.get(key) ?? []).filter((l) => l !== own),
                    );
                });
            },
        },
        callWS: async <T>(message: Record<string, unknown>) => {
            const key = message.key as string;
            data[key] = message.value;
            writes.push({ key, value: message.value });
            for (const listener of listeners.get(key) ?? []) {
                listener({ value: message.value });
            }
            return undefined as T;
        },
    };
    const answerAll = () => held.splice(0).forEach((send) => send());
    return { hass, data, writes, subscribed, answerAll };
}

async function card(hass: HomeAssistant, config: Partial<FeedsCardConfig> = {}): Promise<FeedsCard> {
    const element = document.createElement("feeds-card") as FeedsCard;
    element.setConfig({ type: "custom:feeds-card", entities: ["sensor.warnings", "sensor.bulletins"], ...config });
    element.hass = hass;
    document.body.append(element);
    await settle(element);
    return element;
}

/** Lets the card update until it stops asking, as reading the store asks for another update. */
async function settle(element: FeedsCard): Promise<void> {
    for (let i = 0; i < 5; i++) {
        await element.updateComplete;
    }
}

function root(element: FeedsCard): ShadowRoot {
    return element.shadowRoot!;
}

/** The titles in the open section, without those the limit leaves folded away. */
function openTitles(element: FeedsCard): string[] {
    return [...root(element).querySelectorAll(".sect.open .item .ti")]
        .filter((t) => !t.closest(".fold:not(.open)"))
        .map((t) => t.textContent?.trim() ?? "");
}

function pill(element: FeedsCard): string | undefined {
    return root(element).querySelector(".look-header .pill")?.textContent?.trim();
}

function lines(element: FeedsCard): string[] {
    return [...root(element).querySelectorAll(".look-sub, .gh")].map((l) => l.textContent?.replace(/\s+/g, " ").trim() ?? "");
}

const WARNINGS = feed("sensor.warnings", "Warnings", [
    ["w2", "2026-10-01T09:00:00Z"],
    ["w1", "2025-09-09T08:00:00Z"],
]);
const BULLETINS = feed("sensor.bulletins", "Bulletins", [
    ["b3", "2026-10-21T07:00:00Z"],
    ["b2", "2026-10-14T18:00:00Z"],
    ["b1", "2026-10-13T18:00:00Z"],
]);

beforeEach(() => {
    document.body.innerHTML = "";
});

afterEach(() => {
    vi.useRealTimers();
});

describe("the card's size", () => {
    it("follows its size again after a move that also hands it a new hass", async () => {
        const observed: Element[] = [];
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe = (element: Element) => observed.push(element);
                unobserve = () => undefined;
                disconnect = () => observed.splice(0);
            },
        );
        const element = await card(fakeHass([WARNINGS, BULLETINS]).hass);
        const shown = element.shadowRoot!.querySelector("ha-card");
        expect(observed).toContain(shown);
        element.remove();
        expect(observed).toHaveLength(0);
        document.body.append(element);
        element.hass = { ...element.hass! };
        await element.updateComplete;
        expect(observed).toContain(shown);
        vi.unstubAllGlobals();
    });
});

describe("a user's first load", () => {
    it("takes every item as seen, so nothing is new and every feed is folded", async () => {
        vi.useFakeTimers();
        const { hass, data } = fakeHass([WARNINGS, BULLETINS]);
        const element = await card(hass);
        expect(lines(element)[0]).toBe("Nothing new. Latest 10/21");
        expect(root(element).querySelectorAll(".sect.open")).toHaveLength(0);
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        expect(data[`${STORE_PREFIX}sensor.warnings`]).toEqual(["w2", "w1"]);
        expect(data[`${STORE_PREFIX}sensor.bulletins`]).toEqual(["b3", "b2", "b1"]);
    });
});

describe("the unseen list", () => {
    const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1"], [`${STORE_PREFIX}sensor.bulletins`]: ["b1"] };

    it("gathers the unseen items of every feed, newest first, and is the open section", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass);
        expect(pill(element)).toBe("3 new");
        expect(lines(element)[0]).toBe("New Mark all read");
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title w2"]);
        expect([...root(element).querySelectorAll(".sect.open .from")].map((f) => f.textContent?.trim())).toEqual([
            "Bulletins",
            "Bulletins",
            "Warnings",
        ]);
    });

    it("leaves the unseen items out of their feeds' lists, and counts them on the feed's line", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass);
        expect(lines(element)).toContain("Bulletins 1 · 2 new");
        root(element).querySelectorAll<HTMLButtonElement>("button.gh")[1].click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b1"]);
    });

    it("shows a year only on an item from another year", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], {
            [`${STORE_PREFIX}sensor.bulletins`]: [],
            [`${STORE_PREFIX}sensor.warnings`]: [],
        });
        vi.useFakeTimers({ now: Date.UTC(2026, 10, 12), toFake: ["Date"] });
        const element = await card(hass);
        const years = [...root(element).querySelectorAll(".sect.open .item")].map((i) => i.querySelector(".year")?.textContent ?? "");
        expect(years).toEqual(["", "", "", "", "2025"]);
    });

    it("gives this year's items their year once the year changes, with no change in the feeds", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], {
            [`${STORE_PREFIX}sensor.bulletins`]: [],
            [`${STORE_PREFIX}sensor.warnings`]: [],
        });
        vi.useFakeTimers({ now: Date.UTC(2026, 11, 31, 21, 59), toFake: ["Date", "setInterval", "clearInterval"] });
        const element = await card({ ...hass, locale: { ...hass.locale, time_zone: "server" }, config: { time_zone: "Europe/Helsinki" } });
        const years = () => [...root(element).querySelectorAll(".sect.open .item")].map((i) => i.querySelector(".year")?.textContent ?? "");
        expect(years()).toEqual(["", "", "", "", "2025"]);
        vi.advanceTimersByTime(60_000);
        await element.updateComplete;
        expect(years()).toEqual(["2026", "2026", "2026", "2026", "2025"]);
    });
});

describe("one section open at a time", () => {
    it("folds the open section when another opens, and all of them when the open one is tapped", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], {
            [`${STORE_PREFIX}sensor.warnings`]: [],
            [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2", "b3"],
        });
        const element = await card(hass);
        const switches = () => root(element).querySelectorAll<HTMLButtonElement>(".cover, button.gh");
        expect(openTitles(element)).toEqual(["Title w2", "Title w1"]);
        switches()[2].click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title b1"]);
        expect(root(element).querySelectorAll(".sect.open")).toHaveLength(1);
        switches()[2].click();
        await settle(element);
        expect(root(element).querySelectorAll(".sect.open")).toHaveLength(0);
    });

    it("puts the rest of a long feed behind a button", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], {
            [`${STORE_PREFIX}sensor.warnings`]: ["w1", "w2"],
            [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2", "b3"],
        });
        const element = await card(hass, { items: 2 });
        root(element).querySelectorAll<HTMLButtonElement>(".cover, button.gh")[1].click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2"]);
        root(element).querySelector<HTMLButtonElement>(".sect.open .more")!.click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title b1"]);
    });
});

describe("marking by hand", () => {
    const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1"], [`${STORE_PREFIX}sensor.bulletins`]: ["b1"] };

    it("moves an item to its feed at once, and saves it a moment later", async () => {
        vi.useFakeTimers();
        const { hass, data } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass, { mark: "manual" });
        root(element).querySelector<HTMLButtonElement>(".sect.open .item .mark")!.click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b2", "Title w2"]);
        expect(data[`${STORE_PREFIX}sensor.bulletins`]).toEqual(["b1"]);
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        expect(data[`${STORE_PREFIX}sensor.bulletins`]).toEqual(["b3", "b1"]);
    });

    it("marks every item read in one write per feed, and folds everything when nothing is left", async () => {
        vi.useFakeTimers();
        const { hass, writes } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass, { mark: "manual" });
        root(element).querySelector<HTMLButtonElement>(".mark-all")!.click();
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        await settle(element);
        expect(writes.map((w) => w.key).sort()).toEqual([`${STORE_PREFIX}sensor.bulletins`, `${STORE_PREFIX}sensor.warnings`]);
        expect(lines(element)[0]).toBe("Nothing new. Latest 10/21");
        expect(root(element).querySelectorAll(".sect.open")).toHaveLength(0);
    });
});

describe("the automatic mode", () => {
    const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1", "w2"], [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2"] };

    it("keeps an item marked by opening its link in the unseen list, as seen, until the next load", async () => {
        vi.useFakeTimers();
        const { hass } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass);
        const link = root(element).querySelector<HTMLAnchorElement>(".sect.open .item a.ibtn")!;
        link.addEventListener("click", (event) => event.preventDefault());
        link.click();
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b3"]);
        expect(root(element).querySelector(".sect.open .item")!.classList.contains("seen")).toBe(true);
        expect(pill(element)).toBeUndefined();

        element.remove();
        document.body.append(element);
        await settle(element);
        expect(lines(element)[0]).toBe("Nothing new. Latest 10/21");
    });

    it("empties the unseen list from the button that marks all read", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], {
            [`${STORE_PREFIX}sensor.warnings`]: ["w1"],
            [`${STORE_PREFIX}sensor.bulletins`]: ["b1"],
        });
        const element = await card(hass);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title w2"]);
        root(element).querySelector<HTMLButtonElement>(".mark-all")!.click();
        await settle(element);
        expect(lines(element)[0]).toBe("Nothing new. Latest 10/21");
        expect(root(element).querySelectorAll(".sect.open")).toHaveLength(0);
    });

    it("brings a new item into the unseen list while the card is open", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS], { ...stored, [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2", "b3"] });
        const element = await card(hass);
        expect(lines(element)[0]).toBe("Nothing new. Latest 10/21");
        const newer = feed("sensor.bulletins", "Bulletins", [
            ["b4", "2026-11-01T07:00:00Z"],
            ...([["b3", "2026-10-21T07:00:00Z"]] as Array<[string, string]>),
        ]);
        element.hass = { ...hass, states: { ...hass.states, "sensor.bulletins": newer } };
        await settle(element);
        expect(pill(element)).toBe("1 new");
        expect(openTitles(element)).toEqual(["Title b4"]);
    });
});

describe("items without a date", () => {
    it("come after the dated ones among the new, in their feed's own order", async () => {
        const undated = feed("sensor.bulletins", "Bulletins", [
            ["u2", "sometime"],
            ["u1", ""],
            ["u0", "sometime"],
        ]);
        const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1"], [`${STORE_PREFIX}sensor.bulletins`]: ["u0"] };
        const { hass } = fakeHass([undated, WARNINGS], stored);
        const element = await card(hass, { entities: ["sensor.bulletins", "sensor.warnings"] });
        expect(openTitles(element)).toEqual(["Title w2", "Title u2", "Title u1"]);
    });
});

describe("the least rows", () => {
    // The header and edges take 78 px, each heading 40 with 10 between two, and an item 50. The new list has a heading too,
    // and an only feed has none.
    it("fit the header, a heading per feed and for the new list, and one item", () => {
        expect(minRows({ entities: ["sensor.a"] })).toBe(3);
        expect(minRows({ entities: ["sensor.a", "sensor.b"] })).toBe(5);
        expect(minRows({ entities: ["sensor.a", "sensor.b", "sensor.c", "sensor.d", "sensor.e", "sensor.f"] })).toBe(8);
    });

    it("refuse a card held lower, and say how many it needs", () => {
        const element = document.createElement("feeds-card") as FeedsCard;
        expect(() => element.setConfig({ type: "custom:feeds-card", entities: ["sensor.a", "sensor.b"], rows: 4 })).toThrow("at least 5");
        expect(() => element.setConfig({ type: "custom:feeds-card", entities: ["sensor.a", "sensor.b"], height: 300 })).toThrow(
            "at least 312",
        );
    });
});

describe("the configuration", () => {
    it("shows its picker stub with no feed sensor as a hint", async () => {
        const { hass } = fakeHass([]);
        const stub = (customElements.get("feeds-card") as unknown as typeof FeedsCard).getStubConfig(hass);
        expect(stub).toEqual({ entities: [] });
        const element = await card(hass, stub as Partial<FeedsCardConfig>);
        expect(element.shadowRoot!.querySelector("ha-card > .look-message .look-message-words")?.textContent).toBe(
            "Add the feeds in the card's settings",
        );
        expect(element.getGridOptions()).toEqual({ columns: 12, min_columns: 9, max_columns: 12, min_rows: 3 });
    });

    it("refuses what it can't use, and names the option", () => {
        const element = document.createElement("feeds-card") as FeedsCard;
        const set = (config: Record<string, unknown>) => () =>
            element.setConfig({ type: "custom:feeds-card", entities: ["sensor.a"], ...config } as FeedsCardConfig);
        expect(set({ entities: [""] })).toThrow("at least one feed sensor");
        expect(set({ entities: ["sensor.a", { entity: "sensor.a", name: "Again" }] })).toThrow("sensor.a is in entities twice");
        expect(set({ mark: "never" })).toThrow("mark must be");
        expect(set({ items: 0 })).toThrow("items must be");
        expect(set({ group_look: "card" })).toThrow("group_look");
        expect(set({ titles: "fold" })).toThrow("titles");
        expect(set({ scroll: "page" })).toThrow("scroll");
        expect(set({ list_rows: 1.5 })).toThrow("list_rows");
        // A quoted "false" would hide the scrollbar, and a number as a text would be drawn as it is.
        expect(set({ hide_scrollbar: "false" })).toThrow("hide_scrollbar has a value of the wrong kind");
        expect(set({ title: 5 })).toThrow("title has");
        expect(set({ attribute: 5 })).toThrow("attribute has");
        expect(set({ entities: [{ entity: "sensor.a", name: 5 }] })).toThrow("name has");
        expect(set({ hide_scrollbar: true, title: " " })).not.toThrow();
    });

    it("has no title when it is set to spaces, and says what is new in its place", async () => {
        const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1", "w2"], [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2"] };
        const fresh = await card(fakeHass([WARNINGS, BULLETINS], stored).hass, { title: " " });
        expect(root(fresh).querySelector(".look-title")?.textContent).toBe("1 new");
        expect(root(fresh).querySelector(".pill")).toBeNull();

        const all = { ...stored, [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2", "b3"] };
        const quiet = await card(fakeHass([WARNINGS, BULLETINS], all).hass, { title: " " });
        expect(root(quiet).querySelector(".look-title")?.textContent).toContain("Nothing new");
        expect(root(quiet).querySelector(".look-sub")).toBeNull();

        const titled = await card(fakeHass([WARNINGS, BULLETINS], stored).hass);
        expect(root(titled).querySelector(".look-title")?.textContent).toBe("Feeds");
        expect(root(titled).querySelector(".pill")?.textContent).toBe("1 new");
    });

    it("refuses the options of 1.x by name", () => {
        const element = document.createElement("feeds-card") as FeedsCard;
        expect(() =>
            element.setConfig({
                type: "custom:feeds-card",
                entities: ["sensor.a"],
                height_mode: "max",
                row_step: "half",
            } as FeedsCardConfig),
        ).toThrow("height_mode, row_step");
    });

    it("always has a title, its own or the default, and no pill while nothing is new", async () => {
        const { hass } = fakeHass([WARNINGS, BULLETINS]);
        const element = await card(hass);
        expect(root(element).querySelector(".look-title")?.textContent).toBe("Feeds");
        expect(pill(element)).toBeUndefined();
        element.setConfig({ type: "custom:feeds-card", entities: ["sensor.warnings"], title: "Security" });
        await settle(element);
        expect(root(element).querySelector(".look-title")?.textContent).toBe("Security");
    });

    const MESSAGE = ".look-message-words, .look-ids > div";
    const messages = (element: FeedsCard) => [...root(element).querySelectorAll(MESSAGE)].map((part) => part.textContent);

    it("says under a feed's heading why it can't be read, beside the others", async () => {
        const { hass } = fakeHass([WARNINGS]);
        const element = await card(hass);
        expect(lines(element)).toContain("sensor.bulletins Not found");
        expect(messages(element)).toContain("Sensor not found");
        expect(messages(element)).toContain("sensor.bulletins");
        const away = { ...BULLETINS, state: "unavailable", attributes: {} };
        const later = await card(fakeHass([WARNINGS, away]).hass);
        expect(lines(later)).toContain("sensor.bulletins Unavailable");
        expect(messages(later)).toContain("The feed is not available right now");
    });

    it("says it in place of everything else when the card has no other feed, under its icon and title alone", async () => {
        const only = { entities: ["sensor.bulletins"], title: "News", icon: "mdi:rss" };
        const missing = await card(fakeHass([]).hass, only);
        expect(root(missing).querySelector(".list, .look-sub, .pill")).toBeNull();
        expect(root(missing).querySelector(".look-title")?.textContent).toBe("News");
        expect(messages(missing)).toEqual(["Sensor not found", "sensor.bulletins"]);
        const other = await card(fakeHass([{ ...BULLETINS, attributes: {} }]).hass, only);
        expect(messages(other)).toEqual(["The selected sensor is not a feed sensor", "sensor.bulletins"]);
    });
});

/** Stands in for the browser's IntersectionObserver, which happy-dom lacks: a test says how much of an element shows. */
class FakeObserver {
    static last?: FakeObserver;
    readonly observed = new Set<Element>();

    constructor(private readonly callback: (entries: Array<{ target: Element; intersectionRatio: number }>) => void) {
        FakeObserver.last = this;
    }

    observe(element: Element): void {
        this.observed.add(element);
    }

    unobserve(element: Element): void {
        this.observed.delete(element);
    }

    disconnect(): void {
        this.observed.clear();
    }

    show(element: Element, ratio: number): void {
        this.callback([{ target: element, intersectionRatio: ratio }]);
    }
}

describe("marking items seen on screen", () => {
    const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1", "w2"], [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2"] };

    beforeEach(() => {
        vi.stubGlobal("IntersectionObserver", FakeObserver);
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
        FakeObserver.last = undefined;
    });

    const newItem = (element: FeedsCard) => root(element).querySelector<HTMLElement>(".sect.open .item.new")!;

    it("marks an item seen once most of it has been on screen for a second and a half, and keeps it in the list", async () => {
        const { hass, data } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass);
        const item = newItem(element);
        expect(FakeObserver.last?.observed.has(item)).toBe(true);

        FakeObserver.last!.show(item, 0.7);
        vi.advanceTimersByTime(1499);
        await settle(element);
        expect(item.classList.contains("seen")).toBe(false);

        vi.advanceTimersByTime(1);
        await settle(element);
        expect(newItem(element).classList.contains("seen")).toBe(true);
        expect(openTitles(element)).toEqual(["Title b3"]);
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        expect(data[`${STORE_PREFIX}sensor.bulletins`]).toEqual(["b3", "b2", "b1"]);
    });

    it("lets go of the items it watched when it is set to mark by hand", async () => {
        const { hass, writes } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass);
        const observer = FakeObserver.last!;
        observer.show(newItem(element), 0.7);
        element.setConfig({ type: "custom:feeds-card", entities: ["sensor.warnings", "sensor.bulletins"], mark: "manual" });
        await settle(element);
        expect(observer.observed.size).toBe(0);
        vi.advanceTimersByTime(1500 + SAVE_DELAY_MS);
        await settle(element);
        expect(newItem(element).classList.contains("seen")).toBe(false);
        expect(writes).toEqual([]);
    });

    it("doesn't mark an item that leaves the screen too soon, or one that barely shows", async () => {
        const { hass, writes } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass);
        const item = newItem(element);
        FakeObserver.last!.show(item, 0.7);
        vi.advanceTimersByTime(1000);
        FakeObserver.last!.show(item, 0.2);
        vi.advanceTimersByTime(5000);
        FakeObserver.last!.show(item, 0.5);
        vi.advanceTimersByTime(5000);
        await settle(element);
        expect(newItem(element).classList.contains("seen")).toBe(false);
        expect(writes).toEqual([]);
    });

    it("doesn't mark an item while the page is hidden", async () => {
        const { hass, writes } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass);
        vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
        FakeObserver.last!.show(newItem(element), 1);
        vi.advanceTimersByTime(1500 + SAVE_DELAY_MS);
        await settle(element);
        expect(newItem(element).classList.contains("seen")).toBe(false);
        expect(writes).toEqual([]);
    });
});

describe("the store", () => {
    it("shows nothing new until it has answered", async () => {
        vi.useFakeTimers();
        const { hass, writes, answerAll } = fakeHass(
            [WARNINGS, BULLETINS],
            { [`${STORE_PREFIX}sensor.bulletins`]: ["b1"] },
            { answer: false },
        );
        const element = await card(hass);
        expect(pill(element)).toBeUndefined();
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        // Nor does it take a baseline for a feed it hasn't heard about.
        expect(writes).toEqual([]);

        answerAll();
        await settle(element);
        expect(pill(element)).toBe("2 new");
    });

    it("takes no baseline of a feed with no items", async () => {
        vi.useFakeTimers();
        const { hass, writes } = fakeHass([WARNINGS, feed("sensor.bulletins", "Bulletins", [])]);
        await card(hass);
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        expect(writes.map((w) => w.key)).toEqual([`${STORE_PREFIX}sensor.warnings`]);
    });

    it("writes a feed's pending marks when the feed is taken out of the card", async () => {
        vi.useFakeTimers();
        const { hass, data } = fakeHass([WARNINGS, BULLETINS], {
            [`${STORE_PREFIX}sensor.warnings`]: ["w1", "w2"],
            [`${STORE_PREFIX}sensor.bulletins`]: ["b1"],
        });
        const element = await card(hass, { mark: "manual" });
        root(element).querySelector<HTMLButtonElement>(".sect.open .item .mark")!.click();
        element.setConfig({ type: "custom:feeds-card", entities: ["sensor.warnings"], mark: "manual" });
        await settle(element);
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        expect(data[`${STORE_PREFIX}sensor.bulletins`]).toEqual(["b3", "b1"]);
    });

    it("drops an answer that comes after the card was removed", async () => {
        const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1"], [`${STORE_PREFIX}sensor.bulletins`]: ["b3", "b2", "b1"] };
        const { hass, subscribed, answerAll } = fakeHass([WARNINGS, BULLETINS], stored, { answer: false });
        const element = await card(hass);
        expect(subscribed).toHaveLength(2);
        element.remove();
        answerAll();
        await settle(element);
        expect(subscribed).toHaveLength(2);
        // Back on the page it asks again, and knows nothing until the new answers come.
        document.body.append(element);
        await settle(element);
        expect(subscribed).toHaveLength(4);
        expect(pill(element)).toBeUndefined();
        answerAll();
        await settle(element);
        expect(pill(element)).toBe("1 new");
    });

    it("follows nothing while removed, even when it is handed a new hass", async () => {
        const { hass, subscribed } = fakeHass([WARNINGS, BULLETINS]);
        const element = await card(hass);
        element.remove();
        // A changed sensor, as an unchanged one doesn't update the card at all.
        element.hass = { ...hass, states: { ...hass.states, "sensor.warnings": { ...WARNINGS } } };
        await settle(element);
        expect(subscribed).toHaveLength(2);
    });
});

describe("opening a link", () => {
    const stored = { [`${STORE_PREFIX}sensor.warnings`]: ["w1", "w2"], [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2"] };

    it("marks the item seen on a middle click, and not on a right click", async () => {
        vi.useFakeTimers();
        const { hass, data } = fakeHass([WARNINGS, BULLETINS], stored);
        const element = await card(hass, { mark: "manual" });
        const link = () => root(element).querySelector<HTMLAnchorElement>(".sect.open .item a.ibtn")!;
        link().dispatchEvent(new MouseEvent("auxclick", { button: 2, bubbles: true }));
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        expect(data[`${STORE_PREFIX}sensor.bulletins`]).toEqual(["b1", "b2"]);

        link().dispatchEvent(new MouseEvent("auxclick", { button: 1, bubbles: true }));
        vi.advanceTimersByTime(SAVE_DELAY_MS);
        expect(data[`${STORE_PREFIX}sensor.bulletins`]).toEqual(["b3", "b2", "b1"]);
    });
});

describe("the open section", () => {
    it("falls back to the new list when the open feed is taken out of the card", async () => {
        const blog = feed("sensor.blog", "Blog", [["p1", "2026-08-01T09:00:00Z"]]);
        const { hass } = fakeHass([WARNINGS, BULLETINS, blog], {
            [`${STORE_PREFIX}sensor.warnings`]: ["w1"],
            [`${STORE_PREFIX}sensor.bulletins`]: ["b1", "b2", "b3"],
            [`${STORE_PREFIX}sensor.blog`]: ["p1"],
        });
        const element = await card(hass, { entities: ["sensor.warnings", "sensor.bulletins", "sensor.blog"] });
        root(element).querySelectorAll<HTMLButtonElement>("button.gh")[1].click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title b1"]);
        element.setConfig({ type: "custom:feeds-card", entities: ["sensor.warnings", "sensor.blog"] });
        await settle(element);
        expect(openTitles(element)).toEqual(["Title w2"]);
    });
});

describe("an only feed", () => {
    const only = { entities: ["sensor.bulletins"] };
    const key = `${STORE_PREFIX}sensor.bulletins`;
    const isNew = (element: FeedsCard) => [...root(element).querySelectorAll(".item")].map((i) => i.matches(".new:not(.seen)"));

    it("is one open list with no heading and nothing to fold, its new items among the others", async () => {
        const element = await card(fakeHass([BULLETINS], { [key]: ["b1"] }).hass, only);
        expect(root(element).querySelectorAll(".gh, .cover, .chev, [aria-expanded]")).toHaveLength(0);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title b1"]);
        expect(isNew(element)).toEqual([true, true, false]);
        expect(pill(element)).toBe("2 new");
    });

    it("is open when nothing is new too", async () => {
        const element = await card(fakeHass([BULLETINS]).hass, only);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title b1"]);
        expect(root(element).querySelector(".mark-all")).toBeNull();
    });

    it("gives the card its name as the title, unless the card has its own or there are other feeds", async () => {
        const title = (element: FeedsCard) => root(element).querySelector(".look-title")?.textContent;
        const { hass } = fakeHass([WARNINGS, BULLETINS]);
        expect(title(await card(hass, only))).toBe("Bulletins");
        expect(title(await card(hass, { entities: [{ entity: "sensor.bulletins", name: "Security" }] }))).toBe("Security");
        expect(title(await card(hass, { ...only, title: "News" }))).toBe("News");
        expect(title(await card(hass))).toBe("Feeds");
    });

    it("marks an item read in its place, and all of them from the header", async () => {
        const element = await card(fakeHass([BULLETINS], { [key]: [] }).hass, { ...only, mark: "manual" });
        root(element).querySelectorAll<HTMLButtonElement>(".item .mark")[1].click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title b1"]);
        expect(isNew(element)).toEqual([true, false, true]);
        root(element).querySelector<HTMLButtonElement>(".look-header .mark-all")!.click();
        await settle(element);
        expect(isNew(element)).toEqual([false, false, false]);
        expect(root(element).querySelector(".mark-all")).toBeNull();
    });

    it("scrolls as a whole and has no panel, whatever the options for several feeds say", async () => {
        const element = await card(fakeHass([BULLETINS]).hass, { ...only, scroll: "section", group_look: "panel" });
        expect([...root(element).querySelector(".list")!.classList]).toEqual(expect.arrayContaining(["by-list", "look-scroll", "plain"]));
        expect(root(element).querySelector(".panels, .body")).toBeNull();
    });

    it("keeps an item seen in the automatic mode in its place, no longer counted as new", async () => {
        const element = await card(fakeHass([BULLETINS], { [key]: ["b1", "b3"] }).hass, only);
        const link = root(element).querySelectorAll<HTMLAnchorElement>(".item a.ibtn")[1];
        link.addEventListener("click", (event) => event.preventDefault());
        expect(isNew(element)).toEqual([false, true, false]);
        link.click();
        await settle(element);
        expect(openTitles(element)).toEqual(["Title b3", "Title b2", "Title b1"]);
        expect(isNew(element)).toEqual([false, false, false]);
        expect(pill(element)).toBeUndefined();
        expect(root(element).querySelector(".mark-all")).toBeNull();
    });

    it("says what is new in place of a hidden title, beside the button that marks all read", async () => {
        const element = await card(fakeHass([BULLETINS], { [key]: ["b1"] }).hass, { ...only, title: " " });
        expect(root(element).querySelector(".look-title")?.textContent).toBe("2 new");
        expect(root(element).querySelector(".look-header .mark-all")).not.toBeNull();
    });

    it("can be held to three rows and no lower", () => {
        const element = document.createElement("feeds-card") as FeedsCard;
        const set = (rows: number) => () => element.setConfig({ type: "custom:feeds-card", ...only, rows });
        expect(set(2)).toThrow("at least 3");
        expect(set(3)).not.toThrow();
    });

    it("never leaves a new item among those behind the line", async () => {
        const element = await card(fakeHass([BULLETINS], { [key]: ["b1", "b3"] }).hass, { ...only, items: 1 });
        expect(openTitles(element)).toEqual(["Title b3", "Title b2"]);
        expect(root(element).querySelector(".more")?.textContent?.trim()).toBe("+ 1 more");
    });
});

describe("a title longer than two lines", () => {
    /** The page has no layout here, so a title's height is told by its length. */
    beforeEach(() => {
        vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLElement) {
            return this.textContent?.includes("long") ? 80 : 40;
        });
        vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(40);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    const NEWS = feed("sensor.warnings", "Warnings", [
        ["long", "2026-10-02T09:00:00Z"],
        ["short", "2026-10-01T09:00:00Z"],
    ]);

    async function titles(config: Partial<FeedsCardConfig> = {}) {
        const element = await card(fakeHass([NEWS]).hass, { entities: ["sensor.warnings"], ...config });
        const measured = async () => {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            await settle(element);
            await new Promise((resolve) => requestAnimationFrame(resolve));
            await settle(element);
        };
        await measured();
        return {
            element,
            shown: () => [...root(element).querySelectorAll<HTMLElement>(".ti")],
            chevrons: () => [...root(element).querySelectorAll<HTMLElement>("button.title-chev")],
            measured,
        };
    }

    it("opens on a tap and shuts from its chevron, which stays the same button, and a short one does neither", async () => {
        const { shown, chevrons, measured } = await titles();
        const [long, short] = shown();
        expect(long.classList.contains("clamp")).toBe(true);
        expect(long.title).toContain("Title long");
        expect(chevrons()).toHaveLength(1);
        const [chevron] = chevrons();
        expect(chevron.getAttribute("aria-expanded")).toBe("false");

        long.click();
        short.click();
        await measured();
        expect(shown().map((title) => title.classList.contains("clamp"))).toEqual([false, true]);
        expect(chevrons()).toEqual([chevron]);
        expect(chevron.getAttribute("aria-expanded")).toBe("true");
        expect(long.hasAttribute("title")).toBe(false);

        chevron.click();
        await measured();
        expect(long.classList.contains("clamp")).toBe(true);
        expect(chevrons()).toEqual([chevron]);
    });

    it("keeps the chevron's room on every item only while a title is cut", async () => {
        const rooms = (element: HTMLElement) => element.shadowRoot!.querySelectorAll(".title-chev").length;
        const cut = await titles();
        expect(cut.chevrons()).toHaveLength(1);
        expect(rooms(cut.element)).toBe(2);

        const SHORT = feed("sensor.warnings", "Warnings", [
            ["short", "2026-10-02T09:00:00Z"],
            ["brief", "2026-10-01T09:00:00Z"],
        ]);
        const whole = await card(fakeHass([SHORT]).hass, { entities: ["sensor.warnings"] });
        await new Promise((resolve) => requestAnimationFrame(resolve));
        await settle(whole);
        expect(whole.shadowRoot!.querySelectorAll(".ti")).toHaveLength(2);
        expect(rooms(whole)).toBe(0);
    });

    it("is whole and opens nothing with titles: full", async () => {
        const { shown, chevrons } = await titles({ titles: "full" });
        expect(shown().some((title) => title.classList.contains("clamp"))).toBe(false);
        expect(chevrons()).toHaveLength(0);
    });
});
