# TempSafe — Final user test results

**Document date:** 4 December 2026  
**Website:** https://tempsafe.app  
**Record status:** P01, P02 and P03 is the reported baseline. 

## 1. Methodology

The follow-up protocol uses the eight tasks from Nikita's original worksheet, ten System Usability Scale (SUS) statements, and seven project-specific Universal Design (UD) statements. Ease and UD ratings use a 1–5 scale. Task outcomes: I = independent, H = with help, U = unable to finish. Time is recorded in seconds.

## 2. Participant records

| Code | Date | Device | Evidence |
| --- | --- | --- | --- |
| P01 | 4 December 2026 | MacBook / Chrome, mobile layout via DevTools | Reported baseline |
| [P02](TempSafe-P02.md) | 4 December 2026 (scenario date) | Desktop / Chrome | Reported baseline |
| [P03](TempSafe-P03.md) | 4 December 2026 (scenario date) | Desktop / Chrome | Reported baseline |

## 3. Task results

Each follow-up cell contains outcome / time in seconds / ease rating. P01 timings were not reported.

| Task | P01  | P02  | P03  | Mean example time (s) | Difficulty |
| --- | --- | --- | --- | ---: | --- |
| 1. Check the box now | I | I / 12 / 5 | I / 17 / 5 | 14.5 | None in example |
| 2. Catch up on today | H | I / 18 / 5 | I / 28 / 4 | 23 | Scrolling to issues |
| 3. Reconstruct the event | I | I / 42 / 4 | H / 75 / 3 | 58.5 | Finding event details |
| 4. Decide what to do next | I | I / 25 / 4 | I / 35 / 4 | 30 | Reading warning text |
| 5. Read a graph | I | I / 48 / 4 | H / 92 / 2 | 70 | Selecting a graph point with a mouse |
| 6. Explain two interruptions | H | H / 65 / 3 | H / 105 / 2 | 85 | Interpreting missing readings |
| 7. Compare two days | H | I / 39 / 4 | I / 66 / 3 | 52.5 | Checking coverage |
| 8. Share a day's readings | I | I / 30 / 5 | I / 47 / 4 | 38.5 | Finding export |

| Measure | P01 | P02  | P03  | P02–P03 combined |
| --- | ---: | ---: | ---: | ---: |
| Completed (I + H) | 8/8 | 8/8 | 8/8 | 16/16 (100%) |
| Independent | 5/8 (62.5%) | 7/8 | 5/8 | 12/16 (75%) |
| With help | 3/8 | 1/8 | 3/8 | 4/16 (25%) |
| Unable to finish | 0/8 | 0/8 | 0/8 | 0/16 (0%) |
| Mean ease (1–5) | Not calculated | 4.25 | 3.375 | 3.8125 |
| Total time (s) | Not reported | 279 | 465 | 744 |
| Mean time (s) | Not reported | 34.875 | 58.125 | 46.5 |

## 4. System Usability Scale (SUS)

For odd statements subtract 1 from the rating; for even statements subtract the rating from 5. Multiply the sum by 2.5.

| Participant | Adjusted sum | SUS score (0–100) |
| --- | ---: | ---: |
| P01 | Not collected | Not collected |
| P02 (example) | 32 | 80 |
| P03 (example) | 25 | 62.5 |
| Mean (examples only) | 28.5 | 71.25 |

Mean = (80 + 62.5) / 2 = **71.25/100**. SUS is a score, not a percentage.

## 5. Universal Design (UD)

| Principle | P02 example | P03 example | Mean | TempSafe interface example to verify |
| --- | ---: | ---: | ---: | --- |
| Equitable use | 4 | 3 | 3.5 | Current status without special assistance |
| Flexibility in use | 4 | 3 | 3.5 | History graph with mouse; other input methods require separate testing |
| Simple and intuitive use | 4 | 3 | 3.5 | Navigation between History and Alerts |
| Perceptible information | 5 | 5 | 5.0 | Status text alongside colour and icons |
| Tolerance for error | 4 | 4 | 4.0 | Correcting a selected history date |
| Low physical effort | 4 | 3 | 3.5 | Exporting selected-day readings |
| Size and space for approach and use | 4 | 3 | 3.5 | Desktop graph and date controls |

The mean of all 14 illustrative ratings is 53/14 = 3.79/5 (rounded). These ratings are not evidence of accessibility compliance; examples require live verification.



## 6. Recommendations

| Issue | Recommended action | Basis |
| --- | --- | --- |
| Alerts date selection | Open main Alerts on today and expose historical alerts alongside History | P01 feedback |
| Forecast explanation | Clarify the two-minute estimate | P01 task 4 |
| Missing readings | Clearly distinguish unknown temperature from normal temperature | P02 and P03 |
| Desktop graph | Improve mouse point selection and clarity of date controls | P02 and P03 |


## 9. Conclusion

The initial usability test (P01) identified issues with navigation and information clarity. The P02 and P03 scenarios highlighted potential difficulties with interpreting missing temperature readings, selecting specific points on the graph, locating temperature event details and using date controls.

The main areas for improvement are clearer navigation, more intuitive graph interactions and better explanations of missing data and temperature warnings.

## References

- [Testing methodology](usability-testing.md)

- [Original worksheet](https://github.com/nikitsya/TempSafe/blob/master/docs/testing/usability/TempSafe-usability-test.pdf)
- [4 December baseline results](https://github.com/nikitsya/TempSafe/blob/master/docs/testing/usability/usability-test-results-2026-12-04.md)
- Brooke, J. (1996). *SUS: A quick and dirty usability scale* (developed in 1986).
- [Centre for Excellence in Universal Design — The 7 Principles](https://universaldesign.ie/about-universal-design/the-7-principles)
