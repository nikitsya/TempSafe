# Accessibility acceptance criteria

These criteria turn Principle 4 (Perceptible Information) from [design-principles.md](design-principles.md) and WCAG 2.2
level AA into checks for each screen. Test reports record completed checks and limitations.
BT identifiers refer to the [October prototype browser checks](#october-prototype-browser-checks).
UX identifiers refer to the [manual UX tests](../../testing/plans/initial-test-plan.md#ux-and-universal-design-tests).

| ID    | Criterion                                                                       | How it is checked                                                          | Test         |
|-------|---------------------------------------------------------------------------------|----------------------------------------------------------------------------|--------------|
| AC-01 | Every status uses text and a symbol as well as colour.                          | Inspect each state in greyscale.                                           | BT-05, UX-01 |
| AC-02 | Text contrast is at least 4.5:1; large text and meaningful icons at least 3:1.  | Contrast checker on each colour pair.                                      | UX-02        |
| AC-03 | All features work with the keyboard only (Tab, Shift+Tab, Enter, Space).        | Complete sign-in and history filter without a mouse.                       | BT-08, UX-04 |
| AC-04 | The focused element always has a visible outline.                               | Tab through every screen.                                                  | BT-08, UX-04 |
| AC-05 | Every form field has a visible label linked to the input.                       | Check `label for` / `id` pairs.                                            | BT-01        |
| AC-06 | Status changes are announced to screen readers.                                 | The status card uses `role="status"`; Alert and errors use `role="alert"`. | UX-04        |
| AC-07 | The graph has an equivalent data table.                                         | The history table lists the same readings as the graph.                    | BT-10, UX-04 |
| AC-08 | Touch targets are at least 44 × 44 px.                                          | Measure buttons in the browser tools.                                      | UX-02        |
| AC-09 | Pages work at 200% zoom and 320 px width without horizontal scrolling.          | Resize the browser window.                                                 | BT-12, UX-02 |
| AC-10 | Error messages say what went wrong and how to fix it.                           | Review against [UI wording guide](../ui/ui-wording.md).                    | BT-02, BT-09 |
| AC-11 | Old or missing data is never shown as the current Normal state.                 | Stale, sensor error and offline states.                                    | BT-06        |
| AC-12 | Time is shown with a clock time and an age (for example "14:17:30 · 12 s ago"). | Inspect the status card.                                                   | BT-04        |

## October prototype browser checks

These Playwright checks ran against the original HTML prototype in October 2026.
The US-UI identifiers refer to the [UI user stories](../ui/ui-user-stories.md).
For results from the current website, see the [5 December accessibility recheck](../../testing/accessibility/accessibility-recheck-2026-12-05.md).

| ID    | Test                                                                | Expected result                                           | Criteria |
|-------|---------------------------------------------------------------------|-----------------------------------------------------------|----------|
| BT-01 | Sign-in page fields have labels.                                    | Inputs can be found by their label text.                  | AC-05    |
| BT-02 | Sign in with a wrong password.                                      | Generic "Sign-in failed" message; stays on sign-in page.  | AC-10    |
| BT-03 | Sign in with valid test credentials.                                | Current status page opens.                                | US-UI-01 |
| BT-04 | Current status shows value, unit and observation time.              | Text such as "24.6°C" and "Observed 14:17:30" is visible. | AC-12    |
| BT-05 | Normal, Warning and Alert states have a text label (3 tests).       | The heading NORMAL, WARNING or ALERT is visible.          | AC-01    |
| BT-06 | Stale, sensor error and offline states never show Normal (3 tests). | The word "NORMAL" is not on the page in these states.     | AC-11    |
| BT-07 | No assigned box state.                                              | "No assigned box available"; no temperature on the page.  | US-UI-08 |
| BT-08 | Keyboard-only sign-in.                                              | Tab to fields, type, press Enter; dashboard opens.        | AC-03    |
| BT-09 | History filter with From after To.                                  | Error "The start time must be before the end time."       | AC-10    |
| BT-10 | History table lists every reading.                                  | 81 rows for 14:00–14:40, including rows for missing data. | AC-07    |
| BT-11 | History range with no readings.                                     | "No observations found for this period."                  | US-UI-06 |
| BT-12 | Mobile viewport 320 px.                                             | No horizontal scroll on the current status page.          | AC-09    |

The manual UX checks cover status symbols, screen reader announcements, visible keyboard focus, contrast and touch target size.
