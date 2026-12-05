// TempSafe service worker: shows Web Push notifications when the TempSafe tab is closed.
// The server sends one push when the inside temperature of a box changes to Warning or Alert
// (docs/operations/web-push.md).
// The notification tag is the sample ID, so a second delivery of the same event
// (after a network timeout on the server) replaces the first one instead of adding another.
//
// When a TempSafe tab is open and visible, the page already shows the alert itself
// (status on the Dashboard and the pop-up), so the worker passes the event to the page
// and shows no second notification. Safari requires a notification for every push,
// so there it is always shown.

const DASHBOARD_URL = '/pages/dashboard.html';

/**
 * @typedef {Object} TempSafePushData
 * @property {string} box_id
 * @property {'Warning'|'Alert'} state
 * @property {string} temperature_c
 * @property {string} observed_at UTC timestamp.
 * @property {string} sample_id
 */

function pushTime(observedAt) {
    const time = new Date(observedAt);
    if (Number.isNaN(time.getTime())) return '';
    return time.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Dublin'});
}

// "TS-01: Alert" / "Temperature 26.4°C at 14:32. Open TempSafe to check the box."
function pushMessage(data) {
    const state = data.state === 'Alert' ? 'Alert' : 'Warning';
    const value = Number(data.temperature_c);
    const temperature = Number.isFinite(value) ? `${value.toFixed(1)}°C` : 'Temperature unknown';
    const time = pushTime(data.observed_at);
    return {
        title: `${data.box_id || 'TempSafe'}: ${state}`,
        body: `${temperature}${time ? ` at ${time}` : ''}. Open TempSafe to check the box.`,
    };
}

function mustShowEveryPush() {
    const agent = self.navigator.userAgent;
    return /Safari/.test(agent) && !/Chrome|Chromium|Android|Edg\//.test(agent);
}

/** @param {TempSafePushData} data */
async function handlePush(data) {
    const tabs = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    const visible = tabs.filter((tab) => tab.visibilityState === 'visible');
    if (visible.length && !mustShowEveryPush()) {
        visible.forEach((tab) => tab.postMessage({type: 'tempsafe-push', data}));
        return;
    }
    const message = pushMessage(data);
    await self.registration.showNotification(message.title, {
        body: message.body,
        tag: String(data.sample_id || `${data.box_id}-${data.state}`),
        requireInteraction: data.state === 'Alert',
        data: {url: DASHBOARD_URL},
    });
}

self.addEventListener('push', (event) => {
    let data = null;
    try {
        data = event.data ? event.data.json() : null;
    } catch (error) {
        data = null;
    }
    if (!data || (data.state !== 'Warning' && data.state !== 'Alert')) return;
    event.waitUntil(handlePush(data));
});

// Tap on the notification: open the Dashboard, or bring an open TempSafe tab to the front.
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = new URL((event.notification.data && event.notification.data.url) || DASHBOARD_URL, self.location.origin).href;
    event.waitUntil((async () => {
        const tabs = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
        const tab = tabs.find((t) => new URL(t.url).origin === self.location.origin);
        if (tab) {
            await tab.focus();
            if ('navigate' in tab && tab.url !== url) {
                try {
                    await tab.navigate(url);
                } catch (error) {
                    // A tab outside the worker scope cannot be navigated; it is still focused.
                }
            }
            return;
        }
        await self.clients.openWindow(url);
    })());
});

// The browser renewed the subscription (rare): tell an open tab, which registers it again.
self.addEventListener('pushsubscriptionchange', (event) => {
    event.waitUntil((async () => {
        const tabs = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
        tabs.forEach((tab) => tab.postMessage({type: 'tempsafe-push-renew'}));
    })());
});
