import { describe, expect, it } from "vitest";

import { compactFeeds, configFromForm } from "../src/editor";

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
                attribute: "",
                group_look: "plain",
                scroll: "section",
                list_rows: 6,
            }),
        ).toEqual({ type: "custom:feeds-card", icon: "mdi:rss", entities: ["sensor.news"], group_look: "plain", list_rows: 6 });
    });
});
