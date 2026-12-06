import assert from "node:assert/strict";
import test from "node:test";
import { bi, PATCHI_ORDER } from "./bilingual.ts";
import { AUDIT_PIRAIS } from "./findPatchiAudit.ts";
import { expectedAntharamActivity } from "./homeAudit.ts";
import { splitJamamStartTimes } from "./jamam.ts";
import type { GeoCoords } from "./location.ts";
import { PATCHI_NUMBERS_TABLE } from "./natchathiraPatchi.ts";
import { PATCHI_INFORMATION_BIRDS, PATCHI_INFORMATION_TABLES } from "./patchiDetails.ts";
import {
  paintForPatchiColor,
  patchiTableColor,
  patchiTableNumber,
  rulingAntharaCardModel,
  rulingAntharaPatchi,
  rulingAntharaWakeDelay,
  type RulingAntharaLookup,
} from "./rulingAntharaPatchi.ts";
import { getThithiPatchiEntryForThithiNumber } from "./thithi.ts";
import { thithiScheduleActiveJamam } from "./thithiSchedule.ts";
import type { PakshaId } from "./paksha.ts";

const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };

function expectedRulingBird(
  pakshaId: PakshaId,
  thithiNumber: number,
  jamamIndex: number,
  antharam: number,
): string | null {
  const birds = PATCHI_ORDER.filter(
    (bird) => expectedAntharamActivity(pakshaId, thithiNumber, bird, jamamIndex, antharam) === "அரசு",
  );
  return birds.length === 1 ? birds[0] : null;
}

function assertRuling(
  lookup: RulingAntharaLookup,
  expected: string | null,
  where: string,
) {
  if (expected === null) {
    assert.notEqual(lookup.status, "ruling", where);
    return;
  }
  assert.equal(lookup.status, "ruling", where);
  if (lookup.status === "ruling") assert.equal(lookup.bird, expected, where);
}

test("ruling Antharam bird matches the Schedule for every Pirai, thithi, Jamam and Antharam", () => {
  const day = new Date(2026, 9, 18, 12);
  const { allJamamSlots } = thithiScheduleActiveJamam(day, CHENNAI);
  let boundaries = 0;
  let birdChanges = 0;

  for (const pakshaId of AUDIT_PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const nightThithi = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
      for (const slot of allJamamSlots) {
        const starts = splitJamamStartTimes(slot.start, slot.end, 10);
        starts.forEach((start, antharam) => {
          const end = antharam < 9 ? starts[antharam + 1]! : slot.end;
          const expected = expectedRulingBird(pakshaId, thithiNumber, slot.index, antharam);
          const where = `${pakshaId} ${thithiNumber} Jamam ${slot.index} Antharam ${antharam + 1}`;
          for (const moment of [start, new Date(end.getTime() - 1)]) {
            const lookup = rulingAntharaPatchi({
              pakshaId,
              thithiNumber,
              moment,
              coords: CHENNAI,
              nightThithi,
            });
            assertRuling(lookup, expected, where);
            if (lookup.status === "ruling") {
              assert.equal(lookup.start.getTime(), start.getTime(), where);
              assert.equal(lookup.end.getTime(), end.getTime(), where);
              assert.equal(lookup.index, antharam + 1, where);
            }
          }

          const after = rulingAntharaPatchi({
            pakshaId,
            thithiNumber,
            moment: end,
            coords: CHENNAI,
            nightThithi,
          });
          const { jamamSlot } = thithiScheduleActiveJamam(end, CHENNAI);
          const nextStarts = splitJamamStartTimes(jamamSlot.start, jamamSlot.end, 10);
          let nextAntharam = 0;
          nextStarts.forEach((nextStart, index) => {
            if (nextStart.getTime() <= end.getTime()) nextAntharam = index;
          });
          const expectedNext = expectedRulingBird(
            pakshaId,
            thithiNumber,
            jamamSlot.index,
            nextAntharam,
          );
          assertRuling(after, expectedNext, `${where} boundary`);
          boundaries += 1;
          if (expected !== null && expectedNext !== null && expected !== expectedNext) birdChanges += 1;
        });
      }
    }
  }

  assert.equal(boundaries, 2 * 15 * 10 * 10);
  assert.ok(birdChanges > 0, "an Antharam boundary should change the ruling bird");
});

test("ruling Antharam bird matches the Schedule with no location (fixed sunrise)", () => {
  const day = new Date(2026, 9, 18, 12);
  const { allJamamSlots } = thithiScheduleActiveJamam(day, null);
  for (const pakshaId of AUDIT_PIRAIS) {
    for (const thithiNumber of [1, 15]) {
      const nightThithi = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
      for (const slot of allJamamSlots) {
        const starts = splitJamamStartTimes(slot.start, slot.end, 10);
        const lookup = rulingAntharaPatchi({
          pakshaId,
          thithiNumber,
          moment: starts[0]!,
          coords: null,
          nightThithi,
        });
        assertRuling(
          lookup,
          expectedRulingBird(pakshaId, thithiNumber, slot.index, 0),
          `${pakshaId} ${thithiNumber} Jamam ${slot.index}`,
        );
      }
    }
  }
});

test("a missing schedule is unavailable and is not replaced with another thithi", () => {
  const nightThithi = getThithiPatchiEntryForThithiNumber("valarpirai", 1);
  const moment = new Date(2026, 9, 18, 12);
  assert.equal(
    rulingAntharaPatchi({
      pakshaId: "valarpirai",
      thithiNumber: 0,
      moment,
      coords: CHENNAI,
      nightThithi,
    }).status,
    "noSchedule",
  );
  assert.equal(
    rulingAntharaPatchi({
      pakshaId: "theipirai",
      thithiNumber: 16,
      moment,
      coords: CHENNAI,
      nightThithi,
    }).status,
    "noSchedule",
  );
});

test("number and colour come from the எண் and நிறம் tables, and unknown entries stay empty", () => {
  const niram = PATCHI_INFORMATION_TABLES.find((entry) => entry.id === "niram");
  assert.ok(niram);

  for (const bird of PATCHI_INFORMATION_BIRDS) {
    const rows = PATCHI_NUMBERS_TABLE.filter((row) => row.patchi === bird);
    assert.equal(rows.length, 1, bird);
    assert.equal(patchiTableNumber(bird), rows[0]!.number);
  }
  assert.equal(patchiTableNumber("இல்லை"), null);

  PATCHI_INFORMATION_BIRDS.forEach((bird, index) => {
    const name = niram.cells[index]!.lines[0]!;
    const color = patchiTableColor(bird);
    assert.equal(color?.status, "ready", bird);
    if (color?.status === "ready") {
      assert.equal(color.name.ta, name.ta);
      assert.equal(color.name.en, name.en);
      assert.equal(color.background, paintForPatchiColor(name)?.background);
      assert.notEqual(color.text.length, 0);
    }
  });

  assert.equal(patchiTableColor("இல்லை"), null);
  assert.equal(paintForPatchiColor(bi("நீலம்", "Green")), null);
  assert.equal(paintForPatchiColor(bi("வெள்ளை", "White")), null);
});

test("the card model uses that bird, number and colour, and does not guess while pending", () => {
  const moment = new Date(2026, 9, 18, 9, 30);
  const nightThithi = getThithiPatchiEntryForThithiNumber("valarpirai", 1);
  const pending = rulingAntharaCardModel({
    pending: true,
    nightThithi,
    moment,
    coords: CHENNAI,
  });
  assert.equal(pending.kind, "pending");

  const missing = rulingAntharaCardModel({
    pending: false,
    nightThithi: null,
    moment,
    coords: CHENNAI,
  });
  assert.equal(missing.kind, "unavailable");

  const model = rulingAntharaCardModel({
    pending: false,
    nightThithi,
    moment,
    coords: CHENNAI,
  });
  assert.equal(model.kind, "bird");
  if (model.kind === "bird") {
    const lookup = rulingAntharaPatchi({
      pakshaId: nightThithi.pakshaId,
      thithiNumber: nightThithi.thithiNumber,
      moment,
      coords: CHENNAI,
      nightThithi,
    });
    assert.equal(lookup.status, "ruling");
    if (lookup.status === "ruling") assert.equal(model.bird, lookup.bird);
    assert.equal(model.number, patchiTableNumber(model.bird));
    assert.deepEqual(model.color, patchiTableColor(model.bird));
    assert.equal(model.color?.status, "ready");
  }
});

test("the card wakes at an Antharam boundary and at least once a second", () => {
  const now = new Date(2026, 9, 18, 10, 0, 0);
  assert.equal(rulingAntharaWakeDelay(null, now), 1000);
  assert.equal(rulingAntharaWakeDelay(new Date(now.getTime() - 5), now), 1000);
  assert.equal(rulingAntharaWakeDelay(new Date(now.getTime() + 5000), now), 1000);
  assert.equal(rulingAntharaWakeDelay(new Date(now.getTime() + 200), now), 240);
});
