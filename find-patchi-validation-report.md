# Find Patchi validation report

Master: Thithi Schedule → Schedule → All. Birds eating (ஊண்) in each Jamam are read from it.

## Totals

| Run | Total test cases | Passed | Failed |
| --- | ---: | ---: | ---: |
| Before the fix (old thithi-to-row lookup) | 1650 | 1122 | 528 |
| After the fix (reads the All table) | 1650 | 1650 | 0 |

Cases: 2 Pirai x 15 thithis x 5 birds x 10 Jamams (1500, Jamam patchi) + 2 x 15 x 5 (150, Athikara patchi).
Thithis whose Find Patchi birds differed from the All table before the fix: 24 of 30.

## Thithi names checked

- Valarpirai thithi 15: பௌர்ணமி / Pournami
- Theipirai thithi 15: அமாவாசை / Amavasya

## Jamam transitions and sunrise boundaries

Each Jamam's first instant, its last millisecond and the instant after it (Jamam 10 → next sunrise → Jamam 1), on 3 days, with the Find Patchi bird checked for all 30 Pirai / thithi pairs at each.

| Place | Run | Total | Passed | Failed | Wrong Jamam number |
| --- | --- | ---: | ---: | ---: | ---: |
| Chennai | Before | 90 | 0 | 90 | 0 |
| Chennai | After | 90 | 90 | 0 | 0 |
| London | After | 90 | 90 | 0 | 0 |

"Before" fails only on the Find Patchi bird; the Jamam number itself was already right.

## Expected and actual, every thithi

Expected is the All table. "Before" is the old Find Patchi, "After" is the fixed one. The last three columns list the eating bird in Jamam 1 to 10.

| Pirai | Thithi | Expected Athikara | Before | After | Expected Jamam 1-10 | Before Jamam 1-10 | After Jamam 1-10 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| valarpirai | 1 Prathamai (பிரதமை) | ஆந்தை | வல்லூறு | ஆந்தை | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை |
| valarpirai | 2 Dwitiyai (துவிதியை) | மயில் | ஆந்தை | மயில் | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் |
| valarpirai | 3 Trithiyai (திரிதியை) | காகம் | காகம் | காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் |
| valarpirai | 4 Chathurthi (சதுர்த்தி) | வல்லூறு | கோழி | வல்லூறு | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு |
| valarpirai | 5 Panchami (பஞ்சமி) | கோழி | மயில் | கோழி | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி |
| valarpirai | 6 Sashti (சஷ்டி) | ஆந்தை | வல்லூறு | ஆந்தை | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை |
| valarpirai | 7 Sapthami (சப்தமி) | மயில் | ஆந்தை | மயில் | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் |
| valarpirai | 8 Ashtami (அஷ்டமி) | காகம் | காகம் | காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் |
| valarpirai | 9 Navami (நவமி) | வல்லூறு | கோழி | வல்லூறு | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு |
| valarpirai | 10 Dasami (தசமி) | கோழி | மயில் | கோழி | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி |
| valarpirai | 11 Ekadasi (ஏகாதசி) | ஆந்தை | வல்லூறு | ஆந்தை | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை |
| valarpirai | 12 Dwadasi (துவாதசி) | மயில் | ஆந்தை | மயில் | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் | ஆந்தை மயில் காகம் வல்லூறு கோழி மயில் காகம் வல்லூறு கோழி ஆந்தை | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் |
| valarpirai | 13 Trayodasi (திரியோதசி) | காகம் | காகம் | காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் | காகம் வல்லூறு கோழி ஆந்தை மயில் வல்லூறு கோழி ஆந்தை மயில் காகம் |
| valarpirai | 14 Chaturdasi (சதுர்தசி) | வல்லூறு | கோழி | வல்லூறு | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி | வல்லூறு கோழி ஆந்தை மயில் காகம் கோழி ஆந்தை மயில் காகம் வல்லூறு |
| valarpirai | 15 Pournami (பௌர்ணமி) | கோழி | மயில் | கோழி | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி | மயில் காகம் வல்லூறு கோழி ஆந்தை காகம் வல்லூறு கோழி ஆந்தை மயில் | கோழி ஆந்தை மயில் காகம் வல்லூறு ஆந்தை மயில் காகம் வல்லூறு கோழி |
| theipirai | 1 Prathamai (பிரதமை) | வல்லூறு | காகம் | வல்லூறு | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு |
| theipirai | 2 Dwitiyai (துவிதியை) | காகம் | ஆந்தை | காகம் | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் |
| theipirai | 3 Trithiyai (திரிதியை) | மயில் | வல்லூறு | மயில் | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் |
| theipirai | 4 Chathurthi (சதுர்த்தி) | ஆந்தை | மயில் | ஆந்தை | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை |
| theipirai | 5 Panchami (பஞ்சமி) | கோழி | கோழி | கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி |
| theipirai | 6 Sashti (சஷ்டி) | வல்லூறு | காகம் | வல்லூறு | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு |
| theipirai | 7 Sapthami (சப்தமி) | காகம் | ஆந்தை | காகம் | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் |
| theipirai | 8 Ashtami (அஷ்டமி) | மயில் | வல்லூறு | மயில் | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் |
| theipirai | 9 Navami (நவமி) | ஆந்தை | மயில் | ஆந்தை | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை |
| theipirai | 10 Dasami (தசமி) | கோழி | கோழி | கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி |
| theipirai | 11 Ekadasi (ஏகாதசி) | வல்லூறு | காகம் | வல்லூறு | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு |
| theipirai | 12 Dwadasi (துவாதசி) | காகம் | ஆந்தை | காகம் | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை | காகம் மயில் ஆந்தை கோழி வல்லூறு மயில் ஆந்தை கோழி வல்லூறு காகம் |
| theipirai | 13 Trayodasi (திரியோதசி) | மயில் | வல்லூறு | மயில் | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் | வல்லூறு காகம் மயில் ஆந்தை கோழி காகம் மயில் ஆந்தை கோழி வல்லூறு | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் |
| theipirai | 14 Chaturdasi (சதுர்தசி) | ஆந்தை | மயில் | ஆந்தை | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை | மயில் ஆந்தை கோழி வல்லூறு காகம் ஆந்தை கோழி வல்லூறு காகம் மயில் | ஆந்தை கோழி வல்லூறு காகம் மயில் கோழி வல்லூறு காகம் மயில் ஆந்தை |
| theipirai | 15 Amavasya (அமாவாசை) | கோழி | கோழி | கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி | கோழி வல்லூறு காகம் மயில் ஆந்தை வல்லூறு காகம் மயில் ஆந்தை கோழி |

## Anthara patchi

Find Patchi also shows the Anthara patchi: the bird eating (ஊண்) in the Antharam (one tenth of the active Jamam) that contains the submitted time. It is read from the Antharam table of the All-table block for the thithi: parts 1 to 5 rotate the Jamam's own activity cycle; parts 6 to 10 continue into the same day's night Jamams (day Jamam) or the next thithi's morning Jamams (night Jamam, read from the All-table block of the next thithi).

Every Pirai x thithi x Jamam x Antharam (3,000 combinations per day and place) was checked at the Antharam's first instant, its middle and its last millisecond. Expected values are worked out separately from the All table's bird grids.

| Place | Day | Total | Passed | Failed |
| --- | --- | ---: | ---: | ---: |
| Chennai | 2026-01-15 | 9000 | 9000 | 0 |
| London | 2026-06-21 | 9000 | 9000 | 0 |
| Chennai | 2026-10-18 | 9000 | 9000 | 0 |

Live UI check of the Anthara card (real Submit flow, run 2026-12-05, dev server, Kannagi Street Chennai): 74 submissions in Tamil and 48 in English across Valarpirai and Theipirai, covering Jamam 1 to 10 and Antharam 1 to 10 (times stepped 53 minutes apart so every Antharam is hit). The Anthara patchi shown matched the expected eater in all of them (0 mismatches). Cards show Thithi Patchi, Jamam Patchi, Anthara Patchi in that order. Layout: three equal cards in one row from 560 px up (checked at 560, 768 and 1280 px, no wrapped or clipped bird names for all five birds in Tamil), stacked full-width below 560 px (checked at 320 and 360 px), no horizontal page overflow at any width.

Known difference: the existing Antharam pop-up opened from a night Jamam cell still reads its parts 6 to 10 (the next morning) through the old thithi-to-row lookup, so those 5 parts can differ from the All table (600 of 750 night cells in 2 x 15 thithis x 5 night Jamams x 5 parts). Find Patchi reads them from the All table, like the rest of its answers; the pop-up was not changed.

Not shown by Find Patchi: Antharam timings and activities (only the bird is shown), which come from the unchanged sunrise-based Jamam calculation.

## Live UI check (real Submit flow, run 2026-12-05)

Method: headless Chromium against the dev server. For each language the All table's Eating row was read from the Thithi Schedule page (both Pirai, all 5 thithi groups, Jamam 1 to 10). Then on the Find Patchi page the date and time inputs were filled, Submit was clicked and the result card was read. The Athikara patchi and Jamam patchi shown were compared with the All table block for the Pirai and thithi shown on the card.

Dates 2026-11-20 to 2026-12-31 (42 days), 3 times per day rotating through 07:30, 09:50, 12:10, 14:30, 16:50, 19:10, 21:30, 23:50, 02:10, 04:30.

| Language | Submissions | Matched the All table | Mismatches | Distinct Pirai/thithi pairs seen (of 30) | Jamams seen (of 10) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tamil | 126 | 126 | 0 | 30 | 10 |
| English | 126 | 126 | 0 | 30 | 10 |

Layout of the result card after a Submit, Tamil and English, at 360 px (phone), 768 px (tablet) and 1280 px (desktop): no horizontal overflow (page width equals viewport width) and the Thithi patchi / Jamam patchi cards and the Pirai, Thithi, Thithi day, Jamam rows are intact. Dates after the end of 2026 return no result because the shared daily-thithi calculation only covers up to the end of the current year; that is unchanged behaviour and not part of this check.

## Correction made

Find Patchi looked the thithi up in the old thithi-to-row table, which the All table's renamed thithi groups no longer match. It now finds the thithi's block in the All table's own row list and reads the eating bird from that block's bird grid (src/utils/findPatchi.ts). Home, Thithi Details, Patchi Schedule, the All table, the astronomical thithi calculation and the sunrise/Jamam calculation are unchanged.
