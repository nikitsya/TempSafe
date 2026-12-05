# UI screen flow

Author: Maryna Hordiienko

The backend checks the session and box assignment on each protected API request. History and
Alerts share the selected day in the browser tab. See the [frontend guide](../../../frontend/README.md).

```mermaid
flowchart TD
    A[Open TempSafe] --> B[Sign in]
    B -->|Incorrect credentials| B1[Sign-in error]
    B1 --> B
    B -->|Valid credentials| C[Dashboard]
    C -->|Box unavailable to this account| K[No access]
    C -->|No inside measurements| J[No inside readings yet]
    C -->|View alerts| E[Today's temperature alerts]
    C -->|Day graph or All readings| H[History]
    N[Main navigation] --> C
    N --> H
    N --> T[Alerts]
    N --> S[Settings]
    H --> H1[Choose a day and open Graph or Readings]
    T --> T1[Choose a day and open All events, Alerts or Issues]
    S --> P[Turn notifications on or off]
    S --> L[Review and save temperature limits]
    N -->|Sign out| B
```

History and Alerts offer today and the previous six Irish calendar days. A day without
measurements stays selectable. Settings explains when notifications are blocked or unavailable.
The [original mock-ups](ui-design.md) show the earlier screen designs.
