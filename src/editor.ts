/**
 * The card's visual editor, in one column: the title and its icon, the feeds with their names and colours, how items
 * are marked seen, how many items a feed's list shows and how their titles, the attribute holding the entries, how the
 * sections look, and what scrolls and how tall. The rows or pixels a card is held to are set in YAML only.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_ITEMS } from "./const";
import { dropdown, editorHelperStyle, helperOf, listRowsField } from "./editor-parts";
import { feedConfigs, feedName, feedSensors } from "./feeds";
import type { HomeAssistant } from "./hass";
import { DEFAULT_LIST_ROWS, heightStyle } from "./list-size";
import { browserLanguage, translate } from "./localize/localize";
import { GROUP_LOOKS, SCROLL_MODES, TITLE_MODES } from "./types";
import type { FeedConfig, FeedsCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const DEFAULTS: Record<string, unknown> = {
    mark: "auto",
    items: DEFAULT_ITEMS,
    titles: "clamp",
    attribute: "entries",
    group_look: "panel",
    scroll: "section",
    list_rows: DEFAULT_LIST_ROWS,
};

/** The title and the feeds. A field inside the object selector takes its helper from `description`, as ha-form's computeHelper doesn't reach it. */
function feedsSchema(sensors: string[], text: (key: string) => string) {
    return [
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        {
            name: "entities",
            required: true,
            selector: {
                object: {
                    multiple: true,
                    label_field: "entity",
                    description_field: "name",
                    fields: {
                        entity: {
                            label: text("editor.entity"),
                            required: true,
                            selector: { entity: { include_entities: sensors } },
                        },
                        name: { label: text("editor.name"), description: text("editor.name_helper"), selector: { text: {} } },
                        color: { label: text("editor.color"), selector: { ui_color: {} } },
                    },
                },
            },
        },
    ];
}

/** An only feed has no heading, so how headings look and whether they scroll do nothing. */
function optionsSchema(text: (key: string) => string, held: boolean, single: boolean) {
    return [
        dropdown("mark", ["auto", "manual"], text),
        { name: "items", selector: { number: { min: 1, max: 100, step: 1, mode: "box" } } },
        dropdown("titles", TITLE_MODES, text),
        { name: "attribute", selector: { text: {} } },
        ...(single ? [] : [dropdown("group_look", GROUP_LOOKS, text), dropdown("scroll", SCROLL_MODES, text)]),
        ...listRowsField(held),
    ];
}

/** The form's values: the config over the defaults, every feed as an object. An option left empty in YAML is null, and shows its default. */
function formData(config: FeedsCardConfig): Record<string, unknown> {
    const set = Object.fromEntries(Object.entries(config).filter(([, value]) => value != null));
    return { ...DEFAULTS, ...set, entities: feedConfigs(config.entities) };
}

/** A feed with nothing but its sensor is written as the plain entity id, so the configuration stays short. */
export function compactFeeds(feeds: FeedConfig[]): Array<string | FeedConfig> {
    return feedConfigs(feeds).map((feed) => {
        const entry: FeedConfig = { entity: feed.entity };
        if (feed.name) {
            entry.name = feed.name;
        }
        if (feed.color) {
            entry.color = feed.color;
        }
        return entry.name || entry.color ? entry : entry.entity;
    });
}

/** The form's values as the card's configuration, with the feeds compacted and empty values and defaults left out. */
export function configFromForm(value: FeedsCardConfig): FeedsCardConfig {
    const config: FeedsCardConfig = { ...value };
    config.entities = compactFeeds((config.entities ?? []) as FeedConfig[]);
    for (const key of ["title", "icon"]) {
        if (!config[key]) {
            delete config[key];
        }
    }
    for (const [key, defaultValue] of Object.entries(DEFAULTS)) {
        if (config[key] === defaultValue || config[key] === undefined || config[key] === null || config[key] === "") {
            delete config[key];
        }
    }
    return config;
}

@customElement("feeds-card-editor")
export class FeedsCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: FeedsCardConfig = { type: "custom:feeds-card", entities: [] };
    private sensors?: { entities: HomeAssistant["entities"]; attribute: string; ids: string[] };

    public setConfig(config: FeedsCardConfig): void {
        this.config = { ...config };
    }

    /**
     * The sensors with feed entries, looked up again only when the entity registry or the attribute changes, not on every
     * state change.
     */
    private feedSensors(hass: HomeAssistant): string[] {
        const attribute = this.config.attribute || "entries";
        let sensors = this.sensors;
        if (!sensors || sensors.entities !== hass.entities || sensors.attribute !== attribute) {
            sensors = { entities: hass.entities, attribute, ids: feedSensors(hass, attribute) };
            this.sensors = sensors;
        }
        return sensors.ids;
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        const data = formData(this.config);
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${feedsSchema(this.feedSensors(this.hass), (key) => this.text(key))}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
            <p class="editor-helper">${this.text("editor.entities_helper")}</p>
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${optionsSchema((key) => this.text(key), heightStyle(this.config, "grid") !== "", feedConfigs(this.config.entities).length === 1)}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    static styles = editorHelperStyle;

    private valueChanged(event: CustomEvent<{ value: FeedsCardConfig }>): void {
        const config = configFromForm({ ...this.config, ...event.detail.value });
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    /** The title's helper names the default title, which is an only feed's name. */
    private helper(name: string): string | undefined {
        const feeds = feedConfigs(this.config.entities);
        return helperOf((key) => this.text(key), name, feeds.length === 1 ? feedName(this.hass, feeds[0]) : this.text("common.title"));
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "feeds-card-editor": FeedsCardEditor;
    }
}
