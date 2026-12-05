# TempSafe — Usability Testing

**Document date:** 4 December 2026  
**Project:** TempSafe  
**Stage:** Beta prototype  
**Website:** https://tempsafe.app

## 1. Purpose

Usability testing was conducted to evaluate how easily users can monitor the temperature of a controlled-drug storage
box, identify temperature excursions, interpret historical readings and export data using the TempSafe web application.

## 2. Testing methodology

The testing materials combine three methods:

- **Task-based usability testing:** eight tasks taken from Nikita's original usability testing worksheet to support
  consistent comparison with P01.
- **System Usability Scale (SUS):** ten standard statements developed by John Brooke, with the system name replaced by
  TempSafe.
- **Universal Design (UD):** seven project-specific statements based on the seven principles of Universal Design
  published by the Centre for Excellence in Universal Design (NDA).

Two additional usability test sessions (P02 and P03) were conducted using desktop computers with Google Chrome. Both
participants completed the same eight tasks and questionnaires.

The original P01 usability test from 4 December 2026 serves as the baseline for comparison.

## 3. Task-based usability testing

| No. | Task                      | Objective                                                                                                                           |
|-----|---------------------------|-------------------------------------------------------------------------------------------------------------------------------------|
| 1   | Check the box now         | Identify the current temperature, status and time of the latest measurement.                                                        |
| 2   | Catch up on today         | Identify whether the temperature exceeded its limits.                                                                               |
| 3   | Reconstruct the event     | Find the hottest period, its date, start and end times, duration and peak temperature.                                              |
| 4   | Decide what to do next    | Interpret the warning message and identify an appropriate action.                                                                   |
| 5   | Read a graph              | Compare today's graph with 28 November and identify a historical reading.                                                           |
| 6   | Explain two interruptions | Interpret interruptions on 2 December at 10:10 and 14:10.                                                                           |
| 7   | Compare two days          | Compare 28 November and 3 December and determine whether the available readings establish that temperatures remained within limits. |
| 8   | Share a day's readings    | Export readings for 1 December and identify the most recent reading.                                                                |

The participant records an answer and rates task ease using the following scale:

- 1 — Very difficult
- 2 — Difficult
- 3 — Neither difficult nor easy
- 4 — Easy
- 5 — Very easy

The facilitator records completion time in seconds, observations, difficulties and task outcomes.

Task outcomes are classified as:

- **I:** Independent completion.
- **H:** Completed with help.
- **U:** Unable to finish.

## 4. System Usability Scale (SUS)

The questionnaire contains ten statements rated on a five-point scale, from 1 (strongly disagree) to 5 (strongly agree).
Positive and negative statements alternate.

The SUS score is calculated as follows:

1. For odd-numbered questions, subtract 1 from the response.
2. For even-numbered questions, subtract the response from 5.
3. Add all adjusted values.
4. Multiply the total by 2.5.

The resulting SUS score ranges from 0 to 100. This score is not a percentage.

The mean SUS score is calculated by adding the individual SUS scores of P02 and P03 and dividing the total by two.

## 5. Universal Design (UD)

Seven project-specific statements evaluate the following principles:

| No. | Principle                           | Evaluation focus                                         |
|-----|-------------------------------------|----------------------------------------------------------|
| 1   | Equitable use                       | Ability to use TempSafe without special assistance.      |
| 2   | Flexibility in use                  | Suitability for different devices and input methods.     |
| 3   | Simple and intuitive use            | Understanding the interface without instructions.        |
| 4   | Perceptible information             | Recognising box status without relying solely on colour. |
| 5   | Tolerance for error                 | Recovering from navigation mistakes.                     |
| 6   | Low physical effort                 | Finding information with few clicks or actions.          |
| 7   | Size and space for approach and use | Readability and ease of interacting with controls.       |

Each statement is rated from 1 (strongly disagree) to 5 (strongly agree).

The mean rating for each principle is calculated using the responses from P02 and P03.

Two open-ended questions collect additional feedback:

1. What is the one thing you would change?
2. Anything else you would like to tell us?

These subjective ratings do not independently establish accessibility compliance.

## 6. Participant records

| Participant | Device and browser                           | Document date   | Record                    |
|-------------|----------------------------------------------|-----------------|---------------------------|
| P01         | MacBook / Chrome, mobile layout via DevTools | 4 December 2026 | Original baseline test    |
| P02         | Desktop / Chrome                             | 4 December 2026 | Additional usability test |
| P03         | Desktop / Chrome                             | 4 December 2026 | Additional usability test |

Participant documentation:

- [P01 — Original usability test results](usability-test-results-2026-12-04.md)
- [P02 — Usability test record](TempSafe-P02.md)
- [P03 — Usability test record](TempSafe-P03.md)

The P02 and P03 participant records contain task responses, completion times, outcomes, facilitator notes, SUS ratings,
Universal Design ratings and feedback.

The P01 record provides the original task-based usability testing results and feedback.

## 7. Results and comparison

The combined results document includes:

- Task completion rates.
- Independent completion rates.
- Completion with assistance.
- Task completion times.
- Individual SUS scores and mean SUS score.
- Mean ratings for each Universal Design principle.
- Usability issues and recommended improvements.
- Comparison with the original P01 usability test.

P01 provides the baseline for task-based comparison. SUS and Universal Design scores are evaluated separately because
these questionnaires were not included in the documented P01 session.

See [Final user test results](final-user-test-results.md).

## 8. References

1. Nikita. *TempSafe usability testing
   worksheet*. [Original worksheet](https://github.com/nikitsya/TempSafe/blob/master/docs/testing/usability/TempSafe-usability-test.pdf).

2. Brooke, J. (1996). *SUS: A quick and dirty usability scale*. In P. W. Jordan et al. (Eds.), Usability Evaluation in
   Industry. Taylor & Francis. The scale was originally developed in 1986.

3. National Disability Authority, Centre for Excellence in Universal Design. *The 7 Principles of Universal
   Design*. https://universaldesign.ie/about-universal-design/the-7-principles

4. TempSafe project repository. https://github.com/nikitsya/TempSafe