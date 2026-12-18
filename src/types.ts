import type { LovelaceCardConfig } from "./hass";
import type { SizeConfig } from "./list-size";

/** One feed of the card: a sensor with a list of entries, and how it is shown. */
export interface FeedConfig {
    entity: string;
    /** Replaces the sensor's own name. */
    name?: string;
    /** The feed's colour: one of Home Assistant's colour names, or any CSS colour. */
    color?: string;
}

type MarkMode = "auto" | "manual";

/** How the sections are drawn: each on a panel of its own, or as headings with a rule between them. */
export type GroupLook = "panel" | "plain";
export const GROUP_LOOKS: GroupLook[] = ["panel", "plain"];

/** What scrolls when the card has less room than its content: the open section under the headings, or the whole list. */
export type ScrollMode = "section" | "list";
export const SCROLL_MODES: ScrollMode[] = ["section", "list"];

/** How an item's title is shown: whole, or cut to two lines until a tap opens it. */
export type TitleMode = "full" | "clamp";
export const TITLE_MODES: TitleMode[] = ["full", "clamp"];

export interface FeedsCardConfig extends LovelaceCardConfig, SizeConfig {
    /** Feed sensors, each a list of its own: an entity id, or one with its name and colour. */
    entities: Array<string | FeedConfig>;
    title?: string;
    /** An icon before the title. */
    icon?: string;
    /** `auto`: an item is seen once it has been on screen for a moment. `manual`: a button marks it read. */
    mark?: MarkMode;
    /** How many items a feed's list shows before the rest go behind a button. */
    items?: number;
    titles?: TitleMode;
    /** The sensor's attribute that holds the entries. */
    attribute?: string;
    group_look?: GroupLook;
    scroll?: ScrollMode;
    /** Hides the scrollbar of what scrolls. Its edges still fade. */
    hide_scrollbar?: boolean;
}

/** A feed as the card shows it, with its settings filled in. */
export interface Feed {
    entity: string;
    name: string;
    color: string;
    /** The feed's items, newest first when every one has a date and in the feed's own order otherwise, or undefined while its sensor has no list of entries. */
    items?: Item[];
}

/** One entry of a feed. */
export interface Item {
    /** Unique within its feed: the entry's id, else its link, else its title. */
    key: string;
    title: string;
    link?: string;
    /** Milliseconds since the epoch, when the entry has a date the card can read. */
    time?: number;
}
