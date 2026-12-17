import { Fragment } from "react";
import { BilingualText } from "./BilingualText";
import { InlineEmojiLabel } from "./InlineEmojiLabel";
import { useNavigation } from "../context/NavigationContext";
import {
  PATCHI_ENEMIES,
  PATCHI_NATPU,
  PATCHI_ORDER,
  JAMAM_ACTIVITY_TA,
  NIGHT_JAMAM_ACTIVITY_TA,
  PAKSHA_BI,
  PATCHI_DAYS_TABLE,
  PERIOD_BI,
  activityBilingual,
  patchiEmoji,
  patchiLabelBilingual,
  UI,
  type Bilingual,
} from "../utils/bilingual";
import {
  PATCHI_INFORMATION_BIRDS,
  getPatchiInformationCategoriesForTable,
  getPatchiInformationTablesForSection,
  type PatchiInformationTableGroup,
} from "../utils/patchiDetails";
import { VAZHIPATTU_THALANGAL_TABLE } from "../utils/vazhipattuThalangal";
import { NATCHATHIRA_PATCHI_GRID, PATCHI_NUMBERS_TABLE } from "../utils/natchathiraPatchi";
import {
  THITHI_PATCHI_BY_PAKSHA,
  getThithiPlanetDay,
  type ThithiPakshaGroup,
} from "../utils/thithiPatchi";
import { getCurrentThithiPosition, isCurrentThithiRow } from "../utils/thithi";
import type { PakshaId } from "../utils/paksha";

function PatchiCell({ bird }: { bird: string }) {
  return <InlineEmojiLabel text={patchiLabelBilingual(bird)} emoji={patchiEmoji(bird)} />;
}

function PatchiListCell({ birds }: { birds: readonly string[] }) {
  return (
    <>
      {birds.map((bird, index) => (
        <Fragment key={bird}>
          {index > 0 ? ", " : null}
          <PatchiCell bird={bird} />
        </Fragment>
      ))}
    </>
  );
}

function BilingualListCell({ items }: { items: readonly Bilingual[] }) {
  if (items.length === 0) {
    return <span>—</span>;
  }

  return (
    <span className="vazhipattu-table__list">
      {items.map((item, index) => (
        <Fragment key={`${item.ta}-${item.en}`}>
          {index > 0 ? ", " : null}
          <BilingualText text={item} />
        </Fragment>
      ))}
    </span>
  );
}

function OptionalBilingualCell({ value }: { value: Bilingual | null }) {
  if (!value) {
    return <span>—</span>;
  }

  return <BilingualText text={value} />;
}

function PatchiDaysSection() {
  return (
    <div className="days-view__patchi-days">
      <section className="schedule-table-card days-view__patchi-days-card">
        <h3 className="schedule-table-card__title">
          <BilingualText text={UI.athikaraPatchi} />
        </h3>
        <div className="sheet-table-wrap">
          <table className="sheet-table days-table days-table--two-col">
            <thead>
              <tr>
                <th>
                  <BilingualText text={UI.day} />
                </th>
                <th>
                  <BilingualText text={UI.patchi} />
                </th>
              </tr>
            </thead>
            <tbody>
              {PATCHI_DAYS_TABLE.map((row) => (
                <tr key={`athikara-${row.planet.en}`}>
                  <td className="days-table__day">
                    <BilingualText text={row.day} />
                  </td>
                  <td>
                    <PatchiCell bird={row.valarpiraiPatchi} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ThithiPakshaTable({
  title,
  pakshaId,
  groups,
  selectedDateTime,
}: {
  title: Bilingual;
  pakshaId: PakshaId;
  groups: ThithiPakshaGroup[];
  selectedDateTime: Date;
}) {
  const currentThithi = getCurrentThithiPosition(selectedDateTime);
  const highlightPaksha = currentThithi.pakshaId === pakshaId;

  return (
    <section className="schedule-table-card days-view__thithi-patchi-card">
      <h3 className="schedule-table-card__title">
        <BilingualText text={title} />
      </h3>
      <div className="sheet-table-wrap">
        <table className="sheet-table days-table thithi-patchi-table">
          <thead>
            <tr>
              <th>
                <BilingualText text={UI.thithi} />
              </th>
              <th>
                <BilingualText text={UI.naal} />
              </th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group, groupIndex) => {
              const isGroupCurrent = highlightPaksha && currentThithi.groupIndex === groupIndex;
              const cellClass = isGroupCurrent
                ? "thithi-patchi-table__cell--current"
                : undefined;

              return (
                <tr
                  key={`${pakshaId}-${group.thithis[0].en}`}
                  className={isGroupCurrent ? "thithi-patchi-table__row--current" : undefined}
                >
                  <td className={["thithi-patchi-table__thithi", cellClass].filter(Boolean).join(" ")}>
                    <span className="thithi-patchi-table__thithi-list">
                      {group.thithis.map((thithi, thithiIndex) => {
                        const isCurrent =
                          highlightPaksha &&
                          isCurrentThithiRow(selectedDateTime, groupIndex, thithiIndex);

                        return (
                          <Fragment key={thithi.en}>
                            {thithiIndex > 0 ? (
                              <span className="thithi-patchi-table__thithi-sep" aria-hidden="true">
                                {" · "}
                              </span>
                            ) : null}
                            <span
                              className={
                                isCurrent
                                  ? "thithi-patchi-table__thithi-item thithi-patchi-table__thithi-item--current"
                                  : "thithi-patchi-table__thithi-item"
                              }
                            >
                              <BilingualText text={thithi} />
                            </span>
                          </Fragment>
                        );
                      })}
                    </span>
                  </td>
                  <td className={["thithi-patchi-table__naal", cellClass].filter(Boolean).join(" ")}>
                    <BilingualText text={getThithiPlanetDay(group.planet)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function PatchiNumbersTable() {
  return (
    <section className="schedule-table-card days-view__patchi-numbers-card">
      <h3 className="schedule-table-card__title">
        <BilingualText text={UI.number} />
      </h3>
      <div className="sheet-table-wrap">
        <table className="sheet-table days-table patchi-numbers-table">
          <thead>
            <tr>
              <th>
                <BilingualText text={UI.patchi} />
              </th>
              <th>
                <BilingualText text={UI.number} />
              </th>
            </tr>
          </thead>
          <tbody>
            {PATCHI_NUMBERS_TABLE.map((row) => (
              <tr key={row.patchi}>
                <td className="patchi-numbers-table__patchi">
                  <PatchiCell bird={row.patchi} />
                </td>
                <td className="patchi-numbers-table__number">{row.number}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function NatchathiraPatchiSection() {
  return (
    <div className="days-view__natchathira-sections">
      <PatchiNumbersTable />
      <section className="schedule-table-card days-view__natchathira-patchi-card">
        <h3 className="schedule-table-card__title">
          <BilingualText text={UI.natchathiraPatchi} />
        </h3>
        <div className="sheet-table-wrap">
          <table className="sheet-table days-table natchathira-patchi-table">
            <thead>
              <tr>
                {Array.from({ length: 3 }, (_, index) => (
                  <th key={`left-${index}`}>
                    <BilingualText text={UI.natchathira} />
                  </th>
                ))}
                <th>
                  <BilingualText text={UI.patchi} />
                </th>
                {Array.from({ length: 3 }, (_, index) => (
                  <th key={`right-${index}`}>
                    <BilingualText text={UI.natchathira} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {NATCHATHIRA_PATCHI_GRID.map((row) => (
                <tr key={row.patchi}>
                  {row.left.map((natchathira, index) => (
                    <td key={`${row.patchi}-left-${index}`}>
                      {natchathira ? <BilingualText text={natchathira} /> : null}
                    </td>
                  ))}
                  <td className="natchathira-patchi-table__patchi">
                    <PatchiCell bird={row.patchi} />
                  </td>
                  {row.right.map((natchathira, index) => (
                    <td key={`${row.patchi}-right-${index}`}>
                      {natchathira ? <BilingualText text={natchathira} /> : null}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ThithiPatchiSection({ selectedDateTime }: { selectedDateTime: Date }) {
  return (
    <div className="days-view__thithi-sections">
      <ThithiPakshaTable
        title={PAKSHA_BI.valarpirai}
        pakshaId="valarpirai"
        groups={THITHI_PATCHI_BY_PAKSHA.valarpirai}
        selectedDateTime={selectedDateTime}
      />
      <ThithiPakshaTable
        title={PAKSHA_BI.theipirai}
        pakshaId="theipirai"
        groups={THITHI_PATCHI_BY_PAKSHA.theipirai}
        selectedDateTime={selectedDateTime}
      />
    </div>
  );
}

function PatchiInformationLines({
  lines,
  needsReview,
}: {
  lines: readonly Bilingual[];
  needsReview?: boolean;
}) {
  return (
    <span className="patchi-info-table__lines">
      {lines.map((line, index) => (
        <span key={`${line.ta}-${index}`} className="patchi-info-table__line">
          <BilingualText text={line} />
          {needsReview && index === lines.length - 1 ? (
            <span className="patchi-info-table__review" title="Transcription review">
              {" "}
              (?)
            </span>
          ) : null}
        </span>
      ))}
    </span>
  );
}

function PatchiInformationTableCard({ table }: { table: PatchiInformationTableGroup }) {
  const categories = getPatchiInformationCategoriesForTable(table.id);

  return (
    <section className="schedule-table-card days-view__patchi-info-card">
      <h3 className="schedule-table-card__title">
        <BilingualText text={table.label} />
      </h3>
      <div className="sheet-table-wrap patchi-info-table-wrap">
        {table.birdColumns ? (
          <table className="sheet-table days-table patchi-info-table patchi-info-table--bird-columns">
            <thead>
              <tr>
                <th className="patchi-info-table__corner" />
                {PATCHI_INFORMATION_BIRDS.map((bird) => (
                  <th key={bird} scope="col" className="patchi-info-table__bird">
                    <BilingualText text={patchiLabelBilingual(bird)} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <th scope="row" className="patchi-info-table__rowhead">
                    <BilingualText text={category.heading} />
                  </th>
                  {category.cells.map((entry, birdIndex) => (
                    <td key={`${category.id}-${PATCHI_INFORMATION_BIRDS[birdIndex]}`}>
                      <PatchiInformationLines
                        lines={entry.lines}
                        needsReview={entry.needsReview}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="sheet-table days-table patchi-info-table patchi-info-table--vertical">
            <thead>
              <tr>
                <th className="patchi-info-table__bird">
                  <BilingualText text={UI.patchi} />
                </th>
                {categories.map((category) => (
                  <th key={category.id} className="patchi-info-table__category">
                    <BilingualText text={category.heading} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PATCHI_INFORMATION_BIRDS.map((bird, birdIndex) => (
                <tr key={bird}>
                  <th scope="row" className="patchi-info-table__bird">
                    <BilingualText text={patchiLabelBilingual(bird)} />
                  </th>
                  {categories.map((category) => {
                    const entry = category.cells[birdIndex];
                    return (
                      <td key={`${category.id}-${bird}`}>
                        <PatchiInformationLines
                          lines={entry.lines}
                          needsReview={entry.needsReview}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export function PatchiDetailsSection() {
  const { patchiDetailsSection } = useNavigation();
  const tables = getPatchiInformationTablesForSection(patchiDetailsSection);

  return (
    <div className="days-view__patchi-info">
      <div className="days-view__patchi-info-stack">
        {tables.map((table) => (
          <PatchiInformationTableCard key={table.id} table={table} />
        ))}
      </div>
    </div>
  );
}

function PatchiActivitySection() {
  return (
    <div className="days-view__patchi-days">
      <section className="schedule-table-card days-view__patchi-days-card">
        <h3 className="schedule-table-card__title">
          <BilingualText text={UI.patchiActivity} />
        </h3>
        <div className="sheet-table-wrap">
          <table className="sheet-table days-table days-table--two-col">
            <thead>
              <tr>
                <th>
                  <BilingualText text={PERIOD_BI.day} />
                </th>
                <th>
                  <BilingualText text={PERIOD_BI.night} />
                </th>
              </tr>
            </thead>
            <tbody>
              {JAMAM_ACTIVITY_TA.map((dayActivity, index) => (
                <tr key={dayActivity}>
                  <td className="days-table__day">
                    <BilingualText text={activityBilingual(dayActivity)} />
                  </td>
                  <td>
                    <BilingualText text={activityBilingual(NIGHT_JAMAM_ACTIVITY_TA[index])} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function PatchiRelationSection() {
  return (
    <div className="days-view__two-col-tables days-view__relation-tables">
      <section className="schedule-table-card days-view__relation-card">
        <h3 className="schedule-table-card__title">
          <BilingualText text={UI.natpu} />
        </h3>
        <div className="sheet-table-wrap">
          <table className="sheet-table days-table days-table--two-col">
            <thead>
              <tr>
                <th>
                  <BilingualText text={UI.patchi} />
                </th>
                <th>
                  <BilingualText text={UI.natpu} />
                </th>
              </tr>
            </thead>
            <tbody>
              {PATCHI_ORDER.map((bird) => (
                <tr key={`friend-${bird}`}>
                  <td>
                    <PatchiCell bird={bird} />
                  </td>
                  <td>
                    <PatchiListCell birds={PATCHI_NATPU[bird]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="schedule-table-card days-view__relation-card">
        <h3 className="schedule-table-card__title">
          <BilingualText text={UI.enemies} />
        </h3>
        <div className="sheet-table-wrap">
          <table className="sheet-table days-table days-table--two-col">
            <thead>
              <tr>
                <th>
                  <BilingualText text={UI.patchi} />
                </th>
                <th>
                  <BilingualText text={UI.enemies} />
                </th>
              </tr>
            </thead>
            <tbody>
              {PATCHI_ORDER.map((bird) => (
                <tr key={`enemy-${bird}`}>
                  <td>
                    <PatchiCell bird={bird} />
                  </td>
                  <td>
                    <PatchiListCell birds={PATCHI_ENEMIES[bird]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function VazhipattuThalangalSection() {
  return (
    <section className="schedule-table-card days-view__vazhipattu-card">
      <h3 className="schedule-table-card__title">
        <BilingualText text={UI.vazhipattuThalangal} />
      </h3>
      <div className="sheet-table-wrap">
        <table className="sheet-table days-table vazhipattu-table">
          <thead>
            <tr>
              <th>
                <BilingualText text={UI.patchi} />
              </th>
              <th>
                <BilingualText text={UI.templePlace} />
              </th>
              <th>
                <BilingualText text={UI.pandavas} />
              </th>
              <th>
                <BilingualText text={UI.siddhar} />
              </th>
              <th>
                <BilingualText text={UI.devas} />
              </th>
              <th>
                <BilingualText text={UI.otherMatches} />
              </th>
            </tr>
          </thead>
          <tbody>
            {VAZHIPATTU_THALANGAL_TABLE.map((row) => (
              <tr key={row.patchi}>
                <td className="vazhipattu-table__patchi">
                  <PatchiCell bird={row.patchi} />
                </td>
                <td>
                  <BilingualListCell items={row.temples} />
                </td>
                <td>
                  <OptionalBilingualCell value={row.pandava} />
                </td>
                <td>
                  <OptionalBilingualCell value={row.siddhar} />
                </td>
                <td>
                  <OptionalBilingualCell value={row.deva} />
                </td>
                <td>
                  <BilingualListCell items={row.otherMatches} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function DaysView({ selectedDateTime }: { selectedDateTime: Date }) {
  const { daysSection: activeSection } = useNavigation();

  return (
    <div className="days-view">
      {activeSection === "patchiDays" && <PatchiDaysSection />}
      {activeSection === "thithiPatchi" && (
        <ThithiPatchiSection selectedDateTime={selectedDateTime} />
      )}
      {activeSection === "natchathiraPatchi" && <NatchathiraPatchiSection />}
      {activeSection === "patchiActivity" && <PatchiActivitySection />}
      {activeSection === "patchiRelation" && <PatchiRelationSection />}
      {activeSection === "vazhipattuThalangal" && <VazhipattuThalangalSection />}
    </div>
  );
}
