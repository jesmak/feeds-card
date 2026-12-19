import { describe, expect, it } from "vitest";

import { compactFeeds, configFromForm } from "../src/editor";
import type { FeedsCardEditor } from "../src/editor";
import type { HomeAssistant } from "../src/hass";

describe("the editor's configuration", () => {
    it("writes a feed with only its sensor as the entity id, and keeps a name or a colour", () => {
        expect(
            compactFeeds([
                { entity: "sensor.news" },
                { entity: "sensor.blog", name: "", color: "" },
                { entity: "sensor.alerts", name: "Alerts" },
                { entity: "sensor.releases", color: "red" },
            ]),
        ).toEqual(["sensor.news", "sensor.blog", { entity: "sensor.alerts", name: "Alerts" }, { entity: "sensor.releases", color: "red" }]);
    });

    it("leaves out defaults and empty values, and keeps what differs", () => {
        expect(
            configFromForm({
                type: "custom:feeds-card",
                title: "",
                icon: "mdi:rss",
                entities: [{ entity: "sensor.news" }],
                mark: "auto",
                items: 5,
                titles: "clamp",
                attribute: "",
                group_look: "plain",
                scroll: "section",
                list_rows: 6,
            }),
        ).toEqual({ type: "custom:feeds-card", icon: "mdi:rss", entities: ["sensor.news"], group_look: "plain", list_rows: 6 });
    });
});

describe("the editor's form", () => {
    interface Form extends HTMLElement {
        schema: Array<{ name: string }>;
        computeHelper: (entry: { name: string }) => string | undefined;
    }

    async function forms(entities: string[]): Promise<Form[]> {
        const element = document.createElement("feeds-card-editor") as FeedsCardEditor;
        element.setConfig({ type: "custom:feeds-card", entities });
        const news = { entity_id: "sensor.news", state: "1", last_changed: "", attributes: { friendly_name: "City news", entries: [] } };
        element.hass = { language: "en", states: { "sensor.news": news } } as unknown as HomeAssistant;
        document.body.append(element);
        await element.updateComplete;
        return [...element.shadowRoot!.querySelectorAll<Form>("ha-form")];
    }

    const names = (shown: Form[]) => shown.flatMap((form) => form.schema.map((entry) => entry.name));
    const titleHelper = (shown: Form[]) => shown[0].computeHelper({ name: "title" });

    it("has no heading look or scroll for an only feed, and names the feed as the default title", async () => {
        const one = await forms(["sensor.news"]);
        expect(names(one)).not.toContain("group_look");
        expect(names(one)).not.toContain("scroll");
        expect(titleHelper(one)).toContain("the title shown is City news.");

        const two = await forms(["sensor.news", "sensor.blog"]);
        expect(names(two)).toEqual(expect.arrayContaining(["group_look", "scroll"]));
        expect(titleHelper(two)).toContain("the title shown is Feeds.");
    });

    it("offers the sensors with entries, looked up again when the registry or the attribute changes", async () => {
        const element = document.createElement("feeds-card-editor") as FeedsCardEditor;
        element.setConfig({ type: "custom:feeds-card", entities: [] });
        const sensor = (id: string, attributes: Record<string, unknown>) => ({ entity_id: id, state: "1", last_changed: "", attributes });
        const news = sensor("sensor.news", { entries: [] });
        const both = { "sensor.news": news, "sensor.blog": sensor("sensor.blog", { entries: [] }) };
        const hass = (states: Record<string, unknown>, entities: object) =>
            ({ language: "en", states, entities }) as unknown as HomeAssistant;
        const offered = async () => {
            await element.updateComplete;
            const form = element.shadowRoot!.querySelector("ha-form") as unknown as { schema: Array<{ name: string; selector?: unknown }> };
            const feeds = form.schema.find((entry) => entry.name === "entities")?.selector as {
                object: { fields: { entity: { selector: { entity: { include_entities: string[] } } } } };
            };
            return feeds.object.fields.entity.selector.entity.include_entities;
        };
        const registry = {};
        element.hass = hass({ "sensor.news": news }, registry);
        document.body.append(element);
        expect(await offered()).toEqual(["sensor.news"]);
        element.hass = hass(both, registry);
        expect(await offered()).toEqual(["sensor.news"]);
        const added = {};
        element.hass = hass(both, added);
        expect(await offered()).toEqual(["sensor.blog", "sensor.news"]);
        element.setConfig({ type: "custom:feeds-card", entities: [], attribute: "items" });
        element.hass = hass({ ...both, "sensor.blog": sensor("sensor.blog", { items: [] }) }, added);
        expect(await offered()).toEqual(["sensor.blog"]);
        element.remove();
    });
});
