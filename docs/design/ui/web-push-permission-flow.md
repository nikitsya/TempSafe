# Web Push permission flow

Author: Maryna Hordiienko (frontend and Web Push integration)

[ui-design.md](ui-design.md) states that TempSafe uses Web Push with a service worker and explicit permission. The
[subscription API and delivery worker](../../operations/web-push.md) (backend) and the browser part
(`frontend/static/js/notifications.js`, `frontend/static/js/sw.js`, 29 November) are implemented. The browser asks for
permission
only after the user turns the **Notifications** switch on in Settings, never on first page load.
Test: [web-push-frontend-test-2026-11-29.md](../../testing/web/web-push-frontend-test-2026-11-29.md).

## Flow

```mermaid
sequenceDiagram
    actor U as User
    participant P as TempSafe page
    participant SW as Service worker
    participant B as Browser push service
    participant S as TempSafe server
    U->>P: Turn on the Notifications switch in Settings
    P->>P: Check Notification and PushManager support
    alt Not supported (or iOS without home-screen install)
        P-->>U: Banner: phone notifications unavailable
    else Supported
        P->>U: Browser permission prompt
        alt Permission denied
            P-->>U: Banner: permission blocked, monitoring on screen still works
        else Permission granted
            P->>SW: Register service worker
            P->>B: Subscribe with VAPID public key
            B-->>P: Subscription endpoint and keys
            P->>S: POST /api/push/subscriptions (signed-in session)
            S-->>P: Subscription saved for the signed-in user
            P-->>U: Phone alerts: On
        end
    end
    Note over S,B: On a Warning or Alert transition the server sends a push to authorised subscriptions only
    S->>B: Push message
    B->>SW: Push event
    SW->>U: Show notification, tap opens the dashboard
```

## UI states

The Notifications switch is in Settings. The text under it explains each state.

| State                                   | What the user sees                                                                                                                                                            |
|-----------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Off (not asked yet)                     | Switch Off: *Get a message on this device when the box goes into Warning or Alert, even when TempSafe is closed. Your browser will ask for permission when you turn this on.* |
| On, Web Push registered                 | Switch On: *This device gets a message when the box goes into Warning or Alert, even when TempSafe is closed.*                                                                |
| Permission refused                      | Switch stays Off                                                                                                                                                              |
| Blocked                                 | Switch disabled, with how to allow notifications in the site settings                                                                                                         |
| On, but no Web Push (browser or server) | Switch On, messages only while TempSafe is open                                                                                                                               |
| iPhone / iPad in Safari                 | Switch On, instruction to add TempSafe to the home screen first                                                                                                               |

## Where each notification comes from

| Moment                               | Tab closed            | Tab open and visible                      |
|--------------------------------------|-----------------------|-------------------------------------------|
| Warning starts                       | Web Push notification | Amber Warning pop-up (from the push)      |
| Alert starts                         | Web Push notification | Alert pop-up (page check every 15 s)      |
| Back in range, Sensor fault, Offline | Not pushed            | Pop-up and browser notification as before |

One event is shown once: the push notification tag is the `sample_id`, while a TempSafe tab is visible, the worker
normally passes the event to the page.
Safari is the exception and the worker displays each push. With Web Push on, the page suppresses its
own browser notification for Alert.

## Sign out and shared browsers

Sign out deletes the subscription (`DELETE /api/push/subscriptions/{id}`) while the session is still valid, then
calls `unsubscribe()`, then ends the session. If another account signs in on the same browser without a sign-out,
the old subscription is not moved: the server answers 409 and the switch turns off until the new person turns it on.

## Server rules

- A notification is created only when the current state changes to Warning or Alert. Unchanged repeated states are
  suppressed.
- Delayed historical uploads do not trigger current warnings.
- Temporary delivery failures are retried within the freshness window. The queue allows one job per sample and
  subscription.
- Target: receipt within 60 seconds of an online Warning/Alert transition. This is measured on supported phones, not
  guaranteed.
- Notification text contains no account details and links to the signed-in dashboard.

## Browser checks

Done locally in Chrome on Windows/Linux with the real backend (see the test report). Still to do on the deployed
site: Chrome on Android, then Safari on iOS 16.4+ (home-screen web app).
