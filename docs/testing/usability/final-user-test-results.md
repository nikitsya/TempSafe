# TempSafe — Final user test results

**Document date:** 4 December 2026  
**Website:** https://tempsafe.app  
**Record status:** P01 represents the original baseline test. P02 and P03 represent additional usability test sessions.

## 1. Methodology

The usability testing combined eight tasks from Nikita's original worksheet, ten System Usability Scale (SUS)
statements, and seven project-specific Universal Design (UD) statements.

The original P01 usability test was used as the baseline for comparison with the two additional participant sessions,
P02 and P03.

Ease and Universal Design ratings use a 1–5 scale.

Task outcomes are classified as:

- I = Independent completion.
- H = Completed with help.
- U = Unable to finish.

Task completion time is recorded in seconds.

## 2. Participant records

| Code                   | Date            | Device                                       | Evidence                  |
|------------------------|-----------------|----------------------------------------------|---------------------------|
| P01                    | 4 December 2026 | MacBook / Chrome, mobile layout via DevTools | Original baseline test    |
| [P02](TempSafe-P02.md) | 4 December 2026 | Desktop / Chrome                             | Additional usability test |
| [P03](TempSafe-P03.md) | 4 December 2026 | Desktop / Chrome                             | Additional usability test |

All three participant records use the same eight usability tasks. SUS and Universal Design questionnaires are included
in the P02 and P03 records.

## 3. Task results

Each P02 and P03 cell contains the task outcome, completion time in seconds and ease rating.

P01 timings were not reported.

| Task                         | P01 | P02        | P03         | Mean time (s), P02–P03 | Difficulty                           |
|------------------------------|-----|------------|-------------|-----------------------:|--------------------------------------|
| 1. Check the box now         | I   | I / 12 / 5 | I / 17 / 5  |                   14.5 | None reported                        |
| 2. Catch up on today         | H   | I / 18 / 5 | I / 28 / 4  |                     23 | Locating the issues list             |
| 3. Reconstruct the event     | I   | I / 42 / 4 | H / 75 / 3  |                   58.5 | Finding event details                |
| 4. Decide what to do next    | I   | I / 25 / 4 | I / 35 / 4  |                     30 | Reading warning text                 |
| 5. Read a graph              | I   | I / 48 / 4 | H / 92 / 2  |                     70 | Selecting a graph point with a mouse |
| 6. Explain two interruptions | H   | H / 65 / 3 | H / 105 / 2 |                     85 | Interpreting missing readings        |
| 7. Compare two days          | H   | I / 39 / 4 | I / 66 / 3  |                   52.5 | Checking data coverage               |
| 8. Share a day's readings    | I   | I / 30 / 5 | I / 47 / 4  |                   38.5 | Finding the export function          |

### 3.1 Task performance summary

| Measure           |            P01 |         P02 |         P03 | P02–P03 combined |
|-------------------|---------------:|------------:|------------:|-----------------:|
| Completed (I + H) |            8/8 |         8/8 |         8/8 |     16/16 (100%) |
| Independent       |    5/8 (62.5%) | 7/8 (87.5%) | 5/8 (62.5%) |      12/16 (75%) |
| With help         |    3/8 (37.5%) | 1/8 (12.5%) | 3/8 (37.5%) |       4/16 (25%) |
| Unable to finish  |            0/8 |         0/8 |         0/8 |        0/16 (0%) |
| Mean ease (1–5)   | Not calculated |        4.25 |       3.375 |           3.8125 |
| Total time (s)    |   Not reported |         279 |         465 |              744 |
| Mean time (s)     |   Not reported |      34.875 |      58.125 |             46.5 |

### 3.2 Overall task completion

| Measure                | All participants (P01–P03) |
|------------------------|---------------------------:|
| Total tasks            |                         24 |
| Completed tasks        |               24/24 (100%) |
| Independent completion |             17/24 (70.83%) |
| Completed with help    |              7/24 (29.17%) |
| Unable to finish       |                  0/24 (0%) |

All participants completed the eight tasks, either independently or with assistance.

Task 6, interpreting interruptions in temperature readings, required assistance for all three participants.

For P02 and P03, task 6 also had the longest mean completion time, at 85 seconds, followed by task 5, reading the graph,
at 70 seconds.

These results identify missing data interpretation and graph interaction as important areas for improvement.

## 4. System Usability Scale (SUS)

The System Usability Scale consists of ten statements rated on a five-point scale.

The score is calculated as follows:

1. For odd-numbered statements, subtract 1 from the rating.
2. For even-numbered statements, subtract the rating from 5.
3. Add all adjusted values.
4. Multiply the total by 2.5.

| Participant    |  Adjusted sum | SUS score (0–100) |
|----------------|--------------:|------------------:|
| P01            | Not collected |     Not collected |
| P02            |            32 |                80 |
| P03            |            25 |              62.5 |
| Mean (P02–P03) |          28.5 |             71.25 |

Mean SUS score:

(80 + 62.5) / 2 = **71.25/100**

SUS is a score, not a percentage.

P02 reported a higher level of perceived usability than P03. The difference between the two scores indicates that the
participants experienced different levels of difficulty when interacting with the application.

The mean SUS score is based on two participants and should therefore be interpreted as preliminary feedback rather than
a general conclusion about all potential users.

## 5. Universal Design (UD)

The Universal Design evaluation uses seven project-specific statements based on the seven principles published by the
Centre for Excellence in Universal Design.

Each statement is rated on a scale from 1 to 5.

| Principle                           | P02 | P03 | Mean | TempSafe interface feature                |
|-------------------------------------|----:|----:|-----:|-------------------------------------------|
| Equitable use                       |   4 |   3 |  3.5 | Current status without special assistance |
| Flexibility in use                  |   4 |   3 |  3.5 | History graph with mouse interaction      |
| Simple and intuitive use            |   4 |   3 |  3.5 | Navigation between History and Alerts     |
| Perceptible information             |   5 |   5 |  5.0 | Status text alongside colour and icons    |
| Tolerance for error                 |   4 |   4 |  4.0 | Correcting a selected history date        |
| Low physical effort                 |   4 |   3 |  3.5 | Exporting selected-day readings           |
| Size and space for approach and use |   4 |   3 |  3.5 | Desktop graph and date controls           |

The mean of all 14 participant ratings is:

53 / 14 = **3.79/5**

Perceptible information received the highest mean rating of 5.0/5. Both participants rated this principle positively,
supporting the use of status text, colour and icons together.

Flexibility in use, simple and intuitive use, low physical effort, equitable use, and size and space for approach and
use received mean ratings of 3.5/5.

These results identify opportunities to improve navigation, graph interaction and interface controls.

The ratings represent participant perceptions of the interface. They do not independently establish accessibility
compliance. Other devices and input methods require separate testing.

## 6. Recommendations

| Issue                 | Recommended action                                                                                              | Basis                   |
|-----------------------|-----------------------------------------------------------------------------------------------------------------|-------------------------|
| Alerts date selection | Open the main Alerts page on the current date and make historical alerts accessible alongside History.          | P01 feedback            |
| Forecast explanation  | Clarify the meaning of the two-minute estimate.                                                                 | P01 task 4              |
| Missing readings      | Clearly distinguish unknown temperature from normal temperature and provide an explanation of missing readings. | P01, P02 and P03 task 6 |
| Desktop graph         | Improve mouse interaction and make individual graph points easier to select.                                    | P03 task 5 and feedback |
| Event details         | Make event start time, end time, duration and peak temperature easier to locate.                                | P02 and P03 task 3      |
| Date controls         | Improve the visibility and clarity of historical date selection controls.                                       | P03 feedback            |

The main priority is to improve the interpretation of missing temperature readings, followed by graph interaction,
navigation and information clarity.

## 7. Conclusion

The original usability test (P01) identified issues with navigation and information clarity. The additional usability
test sessions (P02 and P03) identified difficulties with interpreting missing temperature readings, selecting specific
points on the graph, locating temperature event details and using date controls.

Across all three participant records, 24 out of 24 tasks were completed, resulting in a task completion rate of 100%,
including tasks completed with assistance.

A total of 17 tasks were completed independently, representing an independent completion rate of 70.83%.

The mean SUS score for P02 and P03 was 71.25/100, while the mean Universal Design rating was 3.79/5.

The highest Universal Design rating was recorded for perceptible information, indicating positive participant
perceptions of the combination of status text, colours and icons.

The main areas for improvement are clearer navigation, more intuitive graph interactions, improved date controls and
better explanations of missing data and temperature warnings.

Due to the small number of participants, these results should be treated as preliminary usability findings. Further
testing is recommended after the identified improvements have been implemented.

## References

- [Testing methodology](usability-testing.md)
- [Original worksheet](https://github.com/nikitsya/TempSafe/blob/master/docs/testing/usability/TempSafe-usability-test.pdf)
- [4 December baseline results](https://github.com/nikitsya/TempSafe/blob/master/docs/testing/usability/usability-test-results-2026-12-04.md)
- Brooke, J. (1996). *SUS: A quick and dirty usability scale* (developed in 1986).
- [Centre for Excellence in Universal Design — The 7 Principles](https://universaldesign.ie/about-universal-design/the-7-principles)