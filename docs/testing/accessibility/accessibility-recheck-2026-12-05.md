# Accessibility recheck of the current website

**Project:** TempSafe **Date:** 5 December 2026 **Backlog item:** #71844 — Recheck accessibility of all screens
**Author:** Maryna Hordiienko **Earlier
review:** [Core scenario accessibility review, 3 November](core-scenario-accessibility-review.md)

## 1. Why a recheck

The [3 November review](core-scenario-accessibility-review.md) checked the first version of the status and history
screens. Since then the website gained the **Alerts** and **Settings** pages, and the screens were redesigned and
rebuilt with Jinja templates on 3–4 December. This recheck runs the same automatic checks on the live website as it
is now.

## 2. What was checked

| Item        | Detail                                                                                      |
|-------------|---------------------------------------------------------------------------------------------|
| Website     | https://tempsafe.app, signed in with the demo account                                       |
| Pages       | Dashboard, History, Alerts, Settings                                                        |
| Tool        | axe DevTools browser extension, axe-core 4.13.0, standard **WCAG 2.2 AA**                   |
| Browser     | Microsoft Edge on Windows                                                                   |
| Zoom levels | 100%, and 400% on a 1280 px wide screen, which gives a 320 CSS px page (WCAG 1.4.10 Reflow) |
| Box state   | The box was **Offline** (last reading 4 December), so the Offline state was checked         |

At 400% each page was also scrolled from top to bottom to check that nothing needed sideways scrolling or was cut off.

## 3. Results

| Page      | 100% zoom | 400% zoom (320 CSS px) | Sideways scrolling at 400% |
|-----------|-----------|------------------------|----------------------------|
| Dashboard | 0 issues  | 0 issues               | None                       |
| History   | 0 issues  | 0 issues               | None                       |
| Alerts    | 0 issues  | 0 issues               | None                       |
| Settings  | 0 issues  | 0 issues               | None                       |

**Result:** axe-core found no WCAG 2.2 AA issues on any of the four pages at either zoom level, and no page needed
sideways scrolling at 400%.

![axe DevTools results for the four pages at 100% and 400% zoom](../../assets/testing/accessibility-2026-12-05/axe-results-2026-12-05.png)

## 4. Screenshots

| Page      | 100% zoom                                                                                   | 400% zoom                                                                                           |
|-----------|---------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| Dashboard | ![Dashboard, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-dashboard-100.png) | ![Dashboard at 400%, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-dashboard-400.png) |
| History   | ![History, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-history-100.png)     | ![History at 400%, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-history-400.png)     |
| Alerts    | ![Alerts, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-alerts-100.png)       | ![Alerts at 400%, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-alerts-400.png)       |
| Settings  | ![Settings, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-settings-100.png)   | ![Settings at 400%, 0 issues](../../assets/testing/accessibility-2026-12-05/axe-settings-400.png)   |

## 5. Definition of Done

| Requirement                                                                | Status    |
|----------------------------------------------------------------------------|-----------|
| axe DevTools: 0 WCAG 2.2 AA issues on Dashboard, History, Alerts, Settings | Completed |
| 400% zoom (320 CSS px): 0 axe issues, no sideways scrolling                | Completed |
| Results and screenshots recorded                                           | Completed |
