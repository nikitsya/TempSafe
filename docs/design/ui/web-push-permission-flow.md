# Web Push permission flow

Author: Maryna Hordiienko (frontend and Web Push integration)

The browser requests permission when the user turns on **Notifications** in Settings.
The page registers a service worker and saves the browser subscription through the
[subscription API](../../operations/web-push.md#browser-integration).

## Flow

```mermaid
sequenceDiagram
    actor U as User
    participant P as TempSafe page
    participant SW as Service worker
    participant B as Browser push service
    participant S as TempSafe server
    U ->> P: Turn on the Notifications switch in Settings
    alt Notification API unavailable or permission blocked
        P -->> U: Disabled switch with an explanation
    else Permission can be requested
        P ->> U: Browser permission prompt
        alt Permission denied
            P -->> U: Switch stays off and Settings explains blocked permission
        else Permission granted
            alt Web Push available and server key configured
                P ->> SW: Register service worker
                P ->> B: Subscribe with VAPID public key
                B -->> P: Subscription endpoint and keys
                P ->> S: POST /api/push/subscriptions (signed-in session)
                S -->> P: Subscription saved for the signed-in user
            else Web Push unavailable
                P -->> U: Messages available while TempSafe is open
            end
        end
    end
    Note over S, B: On a Warning or Alert transition the server sends a push to authorised subscriptions only
    S ->> B: Push message
    B ->> SW: Push event
    SW ->> U: Show notification, tap opens the dashboard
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

| Moment                                            | Tab closed            | Tab open and visible                     |
|---------------------------------------------------|-----------------------|------------------------------------------|
| Warning starts                                    | Web Push notification | Amber Warning pop-up (from the push)     |
| Alert starts                                      | Web Push notification | Alert pop-up (page check every 15 s)     |
| Back in range, Sensor fault, Offline, Back online | No Web Push           | Pop-up and optional browser notification |

The worker uses the `sample_id` as the notification tag so repeated deliveries replace the same
notification. It usually forwards a push to a visible page. On Safari it shows a system notification
for every push. With Web Push active, the page suppresses its own browser notification for Alert.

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
- The delivery target is 60 seconds from an online Warning or Alert transition to receipt on the phone.
- Notification text contains no account details and links to the signed-in dashboard.

## Browser checks

The [desktop Chrome test](../../testing/web/web-push-frontend-test-2026-11-29.md) used the real backend,
a test subscription and a local push service. On 5 December
a [physical iPhone](../../testing/web/iphone-web-push-2026-12-05.md)
received all three notifications with the Home Screen app closed. That check used synthetic readings and
called the hosted sender directly. Android delivery and timing from physical Pi ingestion through the
automatic queue to the phone remain unverified.
