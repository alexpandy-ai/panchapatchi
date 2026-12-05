# Home page validation report

Master: Thithi Schedule → Schedule → All. Expected values are worked out from the All table's own bird grids
(the thithi's block, then the bird grid of that block), separately from the code Home uses.

## Totals

| Run | Total test cases | Passed | Failed |
| --- | ---: | ---: | ---: |
| Before the fix, Chennai 2026-10-18 | 90090 | 42042 | 48048 |
| After the fix, Chennai 2026-10-18 | 90090 | 90090 | 0 |
| After the fix, London 2026-06-21 | 90090 | 90090 | 0 |
| After the fix, No location (06:00 sunrise) 2026-01-15 | 90090 | 90090 | 0 |

Each run covers 2 Pirai (Valarpirai, Theipirai) x 15 thithis (Pournami is Valarpirai thithi 15, Amavasai is Theipirai thithi 15) x 5 birds x 10 Jamams (5 day, 5 night) x 10 Antharams, checked at the first instant of each Antharam and at its last millisecond, with three checks per case (Jamam activity, Antharam activity, Antharam start and end times); plus per thithi the Athikara patchi, Padu patchi and Thithi Naal.

## Checks (Chennai 2026-10-18)

| Check | Cases | Passed before | Failed before | Passed after | Failed after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Athikara patchi (eats in Jamam 1) | 30 | 6 | 24 | 30 | 0 |
| Padu patchi (sleeps in Jamam 1) | 30 | 6 | 24 | 30 | 0 |
| Thithi Naal (Thithi Patchi table) | 30 | 30 | 0 | 30 | 0 |
| Bird activity in each Jamam (5 birds x 10 Jamams) | 30000 | 6000 | 24000 | 30000 | 0 |
| Bird activity in each Antharam | 30000 | 6000 | 24000 | 30000 | 0 |
| Antharam start and end times | 30000 | 30000 | 0 | 30000 | 0 |

Thithis whose Home Athikara or Padu patchi differed from the All table before the fix: 30 of 30.

## Home against Find Patchi (same Pirai, thithi, time, place)

| Run | Total | Passed | Failed |
| --- | ---: | ---: | ---: |
| Before the fix (Home on the old lookup, Find Patchi on the All table) | 6030 | 1206 | 4824 |
| After the fix | 6030 | 6030 | 0 |

Per Pirai and thithi, at every Antharam of every Jamam: the Home bird that is eating in the Jamam equals Find Patchi's Jamam patchi, the Home bird that is eating in the Antharam equals Find Patchi's Anthara patchi, and the Athikara patchi is the same.

## Mismatches found before the fix (examples)

Athikara patchi:
- valarpirai 1: expected ஆந்தை, Home showed வல்லூறு
- valarpirai 2: expected மயில், Home showed ஆந்தை
- valarpirai 4: expected வல்லூறு, Home showed கோழி

Padu patchi:
- valarpirai 1: expected காகம், Home showed கோழி
- valarpirai 2: expected வல்லூறு, Home showed மயில்
- valarpirai 3: expected கோழி, Home showed வல்லூறு

Bird activity in a Jamam:
- valarpirai 1 காகம் Jamam 1 Antharam 1 start: expected J1 துயில், Home showed J1 நடை
- valarpirai 1 காகம் Jamam 1 Antharam 1 end -1 ms: expected J1 துயில், Home showed J1 நடை
- valarpirai 1 வல்லூறு Jamam 1 Antharam 1 start: expected J1 அரசு, Home showed J1 ஊண்

Bird activity in an Antharam:
- valarpirai 1 காகம் Jamam 1 Antharam 1 start: expected A1 துயில், Home showed A1 நடை
- valarpirai 1 காகம் Jamam 1 Antharam 1 end -1 ms: expected A1 துயில், Home showed A1 நடை
- valarpirai 1 வல்லூறு Jamam 1 Antharam 1 start: expected A1 அரசு, Home showed A1 ஊண்

## Expected and actual, every thithi

Expected is the All table. "Before" is Home on the old lookup, "After" is Home now.

| Pirai | Thithi | Thithi Naal | Expected Athikara | Before | After | Expected Padu | Before | After |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| valarpirai | 1 Prathamai (பிரதமை) | Tuesday | ஆந்தை | வல்லூறு | ஆந்தை | காகம் | கோழி | காகம் |
| valarpirai | 2 Dwitiyai (துவிதியை) | Saturday | மயில் | ஆந்தை | மயில் | வல்லூறு | மயில் | வல்லூறு |
| valarpirai | 3 Trithiyai (திரிதியை) | Friday | காகம் | காகம் | காகம் | கோழி | வல்லூறு | கோழி |
| valarpirai | 4 Chathurthi (சதுர்த்தி) | Thursday | வல்லூறு | கோழி | வல்லூறு | ஆந்தை | ஆந்தை | ஆந்தை |
| valarpirai | 5 Panchami (பஞ்சமி) | Wednesday | கோழி | மயில் | கோழி | மயில் | காகம் | மயில் |
| valarpirai | 6 Sashti (சஷ்டி) | Tuesday | ஆந்தை | வல்லூறு | ஆந்தை | காகம் | கோழி | காகம் |
| valarpirai | 7 Sapthami (சப்தமி) | Saturday | மயில் | ஆந்தை | மயில் | வல்லூறு | மயில் | வல்லூறு |
| valarpirai | 8 Ashtami (அஷ்டமி) | Friday | காகம் | காகம் | காகம் | கோழி | வல்லூறு | கோழி |
| valarpirai | 9 Navami (நவமி) | Thursday | வல்லூறு | கோழி | வல்லூறு | ஆந்தை | ஆந்தை | ஆந்தை |
| valarpirai | 10 Dasami (தசமி) | Wednesday | கோழி | மயில் | கோழி | மயில் | காகம் | மயில் |
| valarpirai | 11 Ekadasi (ஏகாதசி) | Tuesday | ஆந்தை | வல்லூறு | ஆந்தை | காகம் | கோழி | காகம் |
| valarpirai | 12 Dwadasi (துவாதசி) | Saturday | மயில் | ஆந்தை | மயில் | வல்லூறு | மயில் | வல்லூறு |
| valarpirai | 13 Trayodasi (திரியோதசி) | Friday | காகம் | காகம் | காகம் | கோழி | வல்லூறு | கோழி |
| valarpirai | 14 Chaturdasi (சதுர்தசி) | Thursday | வல்லூறு | கோழி | வல்லூறு | ஆந்தை | ஆந்தை | ஆந்தை |
| valarpirai | 15 Pournami (பௌர்ணமி) | Wednesday | கோழி | மயில் | கோழி | மயில் | காகம் | மயில் |
| theipirai | 1 Prathamai (பிரதமை) | Tuesday | வல்லூறு | காகம் | வல்லூறு | மயில் | மயில் | மயில் |
| theipirai | 2 Dwitiyai (துவிதியை) | Wednesday | காகம் | ஆந்தை | காகம் | ஆந்தை | கோழி | ஆந்தை |
| theipirai | 3 Trithiyai (திரிதியை) | Thursday | மயில் | வல்லூறு | மயில் | கோழி | காகம் | கோழி |
| theipirai | 4 Chathurthi (சதுர்த்தி) | Friday | ஆந்தை | மயில் | ஆந்தை | வல்லூறு | ஆந்தை | வல்லூறு |
| theipirai | 5 Panchami (பஞ்சமி) | Saturday | கோழி | கோழி | கோழி | காகம் | வல்லூறு | காகம் |
| theipirai | 6 Sashti (சஷ்டி) | Tuesday | வல்லூறு | காகம் | வல்லூறு | மயில் | மயில் | மயில் |
| theipirai | 7 Sapthami (சப்தமி) | Wednesday | காகம் | ஆந்தை | காகம் | ஆந்தை | கோழி | ஆந்தை |
| theipirai | 8 Ashtami (அஷ்டமி) | Thursday | மயில் | வல்லூறு | மயில் | கோழி | காகம் | கோழி |
| theipirai | 9 Navami (நவமி) | Friday | ஆந்தை | மயில் | ஆந்தை | வல்லூறு | ஆந்தை | வல்லூறு |
| theipirai | 10 Dasami (தசமி) | Saturday | கோழி | கோழி | கோழி | காகம் | வல்லூறு | காகம் |
| theipirai | 11 Ekadasi (ஏகாதசி) | Tuesday | வல்லூறு | காகம் | வல்லூறு | மயில் | மயில் | மயில் |
| theipirai | 12 Dwadasi (துவாதசி) | Wednesday | காகம் | ஆந்தை | காகம் | ஆந்தை | கோழி | ஆந்தை |
| theipirai | 13 Trayodasi (திரியோதசி) | Thursday | மயில் | வல்லூறு | மயில் | கோழி | காகம் | கோழி |
| theipirai | 14 Chaturdasi (சதுர்தசி) | Friday | ஆந்தை | மயில் | ஆந்தை | வல்லூறு | ஆந்தை | வல்லூறு |
| theipirai | 15 Amavasya (அமாவாசை) | Saturday | கோழி | கோழி | கோழி | காகம் | வல்லூறு | காகம் |

## Correction made

Home's Athikara, Padu, bird chips (Jamam and Antharam activity and times), Antharam dialog and Naal dialog found the thithi's bird grid through the old thithi-to-row lookup, and its night Antharam rows 6 to 10 (the next morning) used the Thithi Patchi row's bracket day. The All table's renamed thithi groups no longer match either. Home now finds the thithi's block in the All table's own row list and reads every value from that block's bird grid (src/utils/scheduleMaster.ts, src/utils/homeSchedule.ts). The next thithi's morning rows are read from the All-table block of the next thithi, in Home and in the Thithi Schedule's own Antharam / Naal dialog, so both agree. Find Patchi uses the same functions. Padu Patchi on Home is the bird Sleeping (துயில்) in Jamam 1 of that Schedule block (not Dying), and it stays on Jamam 1 even when another Jamam is active; it updates when Pirai or Thithi changes. The Thithi Schedule tables, the Thithi Patchi tables, the astronomical thithi calculation and the sunrise, sunset, Jamam and Antharam rules are unchanged.

## Live UI check (real Home Submit flow, run 2026-12-05)

Run in the browser on Home (Tamil, Chennai area): set date and time, Submit, click each of the 5 bird chips, read the Athikara, Thithi Naal, Padu, Jamam number, Jamam activity and time, and Antharam activity and time, and compare them with values worked out from the All table. 2 submissions (2026-12-05 01:25, a night Jamam, and 09:10, a day Jamam) x 5 birds = 10 chip reads x 8 checks: 10 of 10 passed, 0 mismatches. The wider coverage is the automated audit above.
