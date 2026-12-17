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
import { getMergedThithiDayRows } from "../utils/thithiPatchi";
import { getCurrentThithiPosition } from "../utils/thithi";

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

function ThithiDayCell({ day }: { day: Bilingual | null }) {
  if (!day) {
    return <span className="thithi-patchi-table__missing">—</span>;
  }
  return <BilingualText text={day} />;
}

function ThithiPatchiSection({ selectedDateTime }: { selectedDateTime: Date }) {
  const currentThithi = getCurrentThithiPosition(selectedDateTime);
  const rows = getMergedThithiDayRows();

  return (
    <div className="days-view__thithi-sections">
      <section className="schedule-table-card days-view__thithi-patchi-card">
        <h3 className="schedule-table-card__title">
          <BilingualText text={UI.thithi} />
        </h3>
        <div className="sheet-table-wrap">
          <table className="sheet-table days-table thithi-patchi-table">
            <thead>
              <tr>
                <th>
                  <BilingualText text={UI.thithi} />
                </th>
                <th>
                  <BilingualText text={PAKSHA_BI.valarpirai} />
                </th>
                <th>
                  <BilingualText text={PAKSHA_BI.theipirai} />
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isCurrent =
                  row.thithiNumbers.includes(currentThithi.thithiNumber) &&
                  (row.onlyPaksha === undefined || row.onlyPaksha === currentThithi.pakshaId);
                const cellClass = isCurrent ? "thithi-patchi-table__cell--current" : undefined;

                return (
                  <tr
                    key={row.thithis.map((thithi) => thithi.ta).join("-")}
                    className={isCurrent ? "thithi-patchi-table__row--current" : undefined}
                  >
                    <td className={["thithi-patchi-table__thithi", cellClass].filter(Boolean).join(" ")}>
                      {row.thithis.map((thithi) => (
                        <span key={thithi.ta} className="thithi-patchi-table__name">
                          <BilingualText text={thithi} />
                        </span>
                      ))}
                    </td>
                    <td className={["thithi-patchi-table__naal", cellClass].filter(Boolean).join(" ")}>
                      <ThithiDayCell day={row.valarpiraiDay} />
                    </td>
                    <td className={["thithi-patchi-table__naal", cellClass].filter(Boolean).join(" ")}>
                      <ThithiDayCell day={row.theipiraiDay} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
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

function PatchiNumbersSection() {
  return (
    <div className="days-view__natchathira-sections">
      <PatchiNumbersTable />
    </div>
  );
}

function NatchathiraPatchiSection() {
  return (
    <div className="days-view__natchathira-sections">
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

function PatchiInformationLines({
  lines,
  needsReview,
  joined,
}: {
  lines: readonly Bilingual[];
  needsReview?: boolean;
  joined?: boolean;
}) {
  if (joined) {
    return (
      <span className="patchi-info-table__joined">
        {lines.map((line, index) => (
          <span key={`${line.ta}-${index}`}>
            {index > 0 ? ", " : null}
            <BilingualText text={line} />
          </span>
        ))}
        {needsReview ? (
          <span className="patchi-info-table__review" title="Transcription review">
            {" "}
            (?)
          </span>
        ) : null}
      </span>
    );
  }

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
        <table className="sheet-table days-table patchi-info-table patchi-info-table--vertical">
          <thead>
            <tr>
              <th className="patchi-info-table__bird">
                <BilingualText text={UI.patchi} />
              </th>
              {table.combineColumns ? (
                <th className="patchi-info-table__category">
                  <BilingualText text={categories[0]?.heading ?? table.label} />
                </th>
              ) : (
                categories.map((category) => (
                  <th key={category.id} className="patchi-info-table__category">
                    <BilingualText text={category.heading} />
                  </th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {PATCHI_INFORMATION_BIRDS.map((bird, birdIndex) => (
              <tr key={bird}>
                <th scope="row" className="patchi-info-table__bird">
                  <BilingualText text={patchiLabelBilingual(bird)} />
                </th>
                {table.combineColumns ? (
                  <td className="patchi-info-table__temples">
                    <PatchiInformationLines
                      lines={categories.flatMap((category) => category.cells[birdIndex]?.lines ?? [])}
                      needsReview={categories.some((category) => category.cells[birdIndex]?.needsReview)}
                      joined
                    />
                  </td>
                ) : (
                  categories.map((category) => {
                    const entry = category.cells[birdIndex];
                    return (
                      <td key={`${category.id}-${bird}`}>
                        <PatchiInformationLines
                          lines={entry.lines}
                          needsReview={entry.needsReview}
                        />
                      </td>
                    );
                  })
                )}
              </tr>
            ))}
          </tbody>
        </table>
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
      {activeSection === "patchiNumbers" && <PatchiNumbersSection />}
      {activeSection === "patchiActivity" && <PatchiActivitySection />}
      {activeSection === "patchiRelation" && <PatchiRelationSection />}
      {activeSection === "vazhipattuThalangal" && <VazhipattuThalangalSection />}
    </div>
  );
}
