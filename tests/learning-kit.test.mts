import assert from "node:assert/strict";
import test from "node:test";
import { AGE_GROUPS, INTERESTS, KIT_FORMATS, createCuratedKit } from "../src/lib/learning-kit.ts";

test("every supported combination produces a stable three-activity printable pack", () => {
  const ids = new Set<string>();

  for (const age of AGE_GROUPS) {
    for (const format of KIT_FORMATS) {
      for (const interest of INTERESTS) {
        const kit = createCuratedKit(age, format.id, interest);
        assert.equal(kit.activities.length, 3);
        assert.equal(kit.cards.length, 3);
        assert.equal(kit.format, format.id);
        assert.equal(kit.skill, format.skill);
        assert.equal(ids.has(kit.id), false);
        ids.add(kit.id);
      }
    }
  }

  assert.equal(ids.size, AGE_GROUPS.length * KIT_FORMATS.length * INTERESTS.length);
});

test("age changes task complexity instead of changing only the label", () => {
  const younger = createCuratedKit("4-5 岁", "number-route", "恐龙");
  const older = createCuratedKit("8-9 岁", "number-route", "恐龙");

  assert.notDeepEqual(younger.cards.map((card) => card.prompt), older.cards.map((card) => card.prompt));
  assert.match(younger.cards[0].prompt, /2 枚化石/);
  assert.match(older.cards[0].prompt, /24 枚化石/);
});

test("theme changes the semantic story content", () => {
  const dinosaur = createCuratedKit("6-7 岁", "logic-cards", "恐龙");
  const space = createCuratedKit("6-7 岁", "logic-cards", "太空");

  assert.match(dinosaur.cards.map((card) => card.prompt).join(" "), /恐龙|火山|脚印/);
  assert.match(space.cards.map((card) => card.prompt).join(" "), /燃料|月球基地|太阳能板/);
});
