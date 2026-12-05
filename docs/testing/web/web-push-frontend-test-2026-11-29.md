# TempSafe · Web Push front-end test · 29 November 2026

**Tester:** Maryna Hordiienko · **Branch:** `feature/web-push-frontend` on top of `master` `ace0401`
(Nikita's Web Push backend)

This test checks the browser part of [Web Push](../../operations/web-push.md): subscribing in Settings, the
service worker `frontend/js/sw.js`, no double alert with a tab open, and removing the subscription on switch off
and sign-out. Design: [web-push-permission-flow.md](../../design/ui/web-push-permission-flow.md).

## Set-up

- **Real backend** from `master` with a fresh MySQL database (`schema.sql`, seed 001 and 002), two test accounts
  with access to `TS-01`, Web Push turned on with a local VAPID key pair.
- Inside readings were posted to `POST /api/readings` like the box does, every 2.5 s.
- Chrome cannot reach Google's push service (FCM) from the test machine. So two parts were replaced:
    - the browser's `pushManager.subscribe()` returned a test subscription with its own keys;
    - a local **test push service** (`push.local`, over HTTPS) received what the backend sent. The messages were
      decrypted with the test keys and delivered to the TempSafe service worker with Chrome DevTools
      (`ServiceWorker.deliverPushMessage`).

  Everything else ran for real: permission, service worker, API calls, the database, the backend worker,
  encryption and the notifications.
- Chrome desktop and phone width (360 px). Accessibility: axe.

## Results

| ID   | Check                                                                      | Expected                                                                                                                       | Result |
|------|----------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|--------|
| P-01 | Turn the Notifications switch on and allow notifications                   | `GET /api/push/public-key`, then `POST /api/push/subscriptions`; the `id` is kept; one row for the account; switch **On**      | Pass   |
| P-02 | Turn the switch on and do not allow                                        | Switch stays **Off**; nothing saved on the server                                                                              | Pass   |
| P-03 | Service worker                                                             | Registered for `/js/`                                                                                                          | Pass   |
| P-04 | Inside 21.2 → 24.4 → 24.6 → 26.0 → 26.3 → 22.0 → 26.5°C, then outside 30°C | Server pushes 3 times: Warning (24.4), Alert (26.0), Alert (26.5). No push for the same state again, for Normal or for outside | Pass   |
| P-05 | Push message                                                               | Contains `box_id`, `state`, `temperature_c`, `observed_at`, `sample_id`                                                        | Pass   |
| P-06 | Tab closed: Warning and Alert arrive, then the Warning is delivered again  | 2 notifications: **TS-01: Warning** *24.4°C at 17:29…* and **TS-01: Alert**; the repeated delivery adds none (tag `sample_id`) | Pass   |
| P-07 | Tab open and visible: a Warning arrives                                    | No system notification; amber **Warning 24.4°C** pop-up on the page                                                            | Pass   |
| P-08 | Tab open with Web Push on: Alert starts, then ends                         | Alert only as the page pop-up (the push covers the notification); **Back in range** still as a browser notification            | Pass   |
| P-09 | Turn the switch off                                                        | `DELETE /api/push/subscriptions/{id}`; row removed; `unsubscribe()` called                                                     | Pass   |
| P-10 | Sign out with the switch on                                                | `DELETE` first, then `POST /api/logout`; row removed; switch off                                                               | Pass   |
| P-11 | Another account signs in on the same browser without a sign-out            | The old subscription is not moved to the new account (409); the switch turns off                                               | Pass   |
| P-12 | The new account turns the switch on                                        | A new subscription for the new account                                                                                         | Pass   |
| P-13 | JavaScript errors                                                          | None                                                                                                                           | Pass   |
| P-14 | Settings and Dashboard at 360 px; axe                                      | No sideways scrolling; no violations                                                                                           | Pass   |

Found and fixed during the test: the page waited for `navigator.serviceWorker.ready`, which never finishes because
the worker in `/js/` does not control the pages. The page now waits for its own registration to be active.

Server behaviour seen in P-04 with readings 0.4 s apart: the first Alert was cancelled because a newer Alert
episode had started before it was sent. This is the backend rule for superseded events. With readings 2.5 s apart (the
box sends every 30 s) all three pushes were sent.

![Settings with the switch on](../../assets/testing/web-push-2026-11-29/01-settings-on.png)

![Tab open: Warning from Web Push as a pop-up](../../assets/testing/web-push-2026-11-29/02-open-tab-warning-popup.png)

## Still to check on tempsafe.app

On 5 December, the tester confirmed three notifications on a physical iPhone with the TempSafe Home Screen web app
closed. [iPhone test results and screenshots](iphone-web-push-2026-12-05.md)

This is the website in a browser, not an app. The check needs the VAPID keys on the server and HTTPS, so it is done
after deployment. As Nikita asked, it is done with a phone browser, because that is where a closed-tab notification
matters most. A computer browser works the same way.

1. Open tempsafe.app in Chrome (on a phone or a computer) and sign in. Settings, turn **Notifications** on, allow.
   Text under the switch: *This device gets a message when the box goes into Warning or Alert, even when TempSafe
   is closed.*
2. Close the TempSafe tab.
3. Put the test box into **Warning**. **TS-01: Warning** appears. Note the reading time and the notification time.
4. Then **Alert**. **TS-01: Alert** appears. A tap opens the Dashboard.
5. Another reading in the same state: no new notification.
6. Open TempSafe and repeat a Warning: amber pop-up on the page, no second notification.
7. Sign out: the subscription is removed; a new Warning sends nothing to this browser.

| Step | Browser | Reading time | Notification time | Result |
|------|---------|--------------|-------------------|--------|
| 3    |         |              |                   |        |
| 4    |         |              |                   |        |

Safari on iPhone shows Web Push only for a site added with **Share → Add to Home Screen** (Apple's rule). The site
has a web app manifest for this, but it is not part of this check.
