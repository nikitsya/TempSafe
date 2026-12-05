// Alert notifications.
// Every signed-in page checks the latest readings every 15 seconds and announces two moments:
//   1. an alert is on:  "Alert" – 26.4°C · 4 min (updated while it lasts)
//   2. the alert ends:  "Back in range" – 22.8°C
// Alert or not is decided by the server with the limits set in Settings.
// Box problems are announced too: Sensor fault, Offline and Back online.
// Each moment is announced once (FR-14: no repeats for an unchanged state).
// It appears as a pop-up on the website and, if the Notifications switch in
// Settings is on, also as a browser (web) notification.
// Works while TEMPSAFE is open in a tab. With the site closed, Web Push takes over
// (see "Web Push" below and js/sw.js): the server sends Warning and Alert to the phone.

const NOTIFY_BOX_ID = 'TS-01';
const NOTIFY_ON_KEY = 'tempsafe.notify.on';
const NOTIFY_STATE_KEY = `tempsafe.notify.state.${NOTIFY_BOX_ID}`;
const NOTIFY_CHECK_SECONDS = 15;

function storageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function storageSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        // Storage can be blocked (private mode); a notification may then repeat.
    }
}

function notificationsSupported() {
    return 'Notification' in window;
}

// Browser notification switch: "on", "off", "blocked" or "unsupported".
function notificationState() {
    if (!notificationsSupported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'blocked';
    if (Notification.permission === 'granted' && storageGet(NOTIFY_ON_KEY) === 'yes') return 'on';
    return 'off';
}

// The switch in Settings. Turning it on asks the browser for permission and then
// subscribes this browser to Web Push. If permission is refused, the switch stays off.
async function turnNotificationsOn() {
    if (!notificationsSupported()) return 'unsupported';
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return notificationState();
    storageSet(NOTIFY_ON_KEY, 'yes');
    await startPush(true);
    return notificationState();
}

async function turnNotificationsOff() {
    storageSet(NOTIFY_ON_KEY, 'no');
    await stopPush();
    return notificationState();
}

// ---- Web Push: Warning and Alert on the phone while the TempSafe tab is closed ----
// 1. GET /api/push/public-key, subscribe with pushManager, POST /api/push/subscriptions.
//    The id from the answer is kept in this browser.
// 2. js/sw.js shows the notification (tag = sample_id, so one event is shown once).
// 3. Switch off or Sign out: DELETE /api/push/subscriptions/{id}, then unsubscribe().
const PUSH_ID_KEY = 'tempsafe.push.id';
const PUSH_WORKER_URL = '/js/sw.js';
const PUSH_WORKER_SCOPE = '/js/';
let pushState = 'off';   // 'on', 'off', 'unsupported' or 'unavailable' (server has no Web Push)

function pushSupported() {
    return window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window;
}

// A request that does not answer in 10 s fails, so Sign out never hangs here.
function pushFetch(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    return fetch(`${API_BASE}${path}`, {
        ...options,
        signal: controller.signal,
        headers: {Accept: 'application/json', ...(options.body ? {'Content-Type': 'application/json'} : {})},
    }).finally(() => clearTimeout(timer));
}

// The server key is unpadded base64url; pushManager needs the raw bytes.
function keyBytes(key) {
    const base64 = (key + '='.repeat((4 - key.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

// The worker keeps its original /js/ scope for existing push subscriptions.
// The pages are outside that scope, so wait for this registration's own worker.
async function pushRegistration() {
    const registration = await navigator.serviceWorker.register(PUSH_WORKER_URL, {scope: PUSH_WORKER_SCOPE});
    if (registration.active) return registration;
    const worker = registration.installing || registration.waiting;
    await new Promise((resolve, reject) => {
        worker.addEventListener('statechange', () => {
            if (worker.state === 'activated') resolve();
            if (worker.state === 'redundant') reject(new Error('Service worker failed to install'));
        });
    });
    return registration;
}

async function saveSubscription(subscription) {
    return pushFetch('/push/subscriptions', {method: 'POST', body: JSON.stringify(subscription.toJSON())});
}

// Subscribe this browser and register it for the signed-in account.
// Called when the switch is turned on (chosen = true), and quietly on signed-in pages
// to keep it registered (chosen = false).
async function startPush(chosen = false) {
    if (!pushSupported()) {
        pushState = 'unsupported';
        return pushState;
    }
    try {
        const keyResponse = await pushFetch('/push/public-key');
        if (keyResponse.status === 401) return pushState;
        if (!keyResponse.ok) {
            pushState = 'unavailable';
            return pushState;
        }
        const {applicationServerKey} = await keyResponse.json();
        const registration = await pushRegistration();
        let subscription = await registration.pushManager.getSubscription();
        const serverKey = keyBytes(applicationServerKey);
        // A subscription made with another server key cannot receive our messages.
        const oldKey = subscription && subscription.options && subscription.options.applicationServerKey;
        if (subscription && oldKey && !sameBytes(new Uint8Array(oldKey), serverKey)) {
            await subscription.unsubscribe();
            subscription = null;
        }
        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: serverKey
            });
        }
        let response = await saveSubscription(subscription);
        if (response.status === 409) {
            // This browser is subscribed for another account (someone else used it without
            // signing out). Move it to this account only when this person turns the switch on.
            await subscription.unsubscribe();
            if (!chosen) {
                storageSet(NOTIFY_ON_KEY, 'no');
                pushState = 'off';
                document.dispatchEvent(new Event('tempsafe-push-state'));
                return pushState;
            }
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: serverKey
            });
            response = await saveSubscription(subscription);
        }
        if (!response.ok) {
            pushState = response.status === 503 ? 'unavailable' : 'off';
            return pushState;
        }
        const {id} = await response.json();
        storageSet(PUSH_ID_KEY, id);
        pushState = 'on';
    } catch (error) {
        console.error('Web Push error:', error);
        pushState = 'unavailable';
    }
    document.dispatchEvent(new Event('tempsafe-push-state'));
    return pushState;
}

function sameBytes(a, b) {
    return a.length === b.length && a.every((value, i) => value === b[i]);
}

// Remove the subscription on the server first (while the session is still valid),
// then in the browser. Used by the switch and by Sign out.
async function stopPush() {
    const id = storageGet(PUSH_ID_KEY);
    if (id) {
        try {
            await pushFetch(`/push/subscriptions/${encodeURIComponent(id)}`, {method: 'DELETE'});
        } catch (error) {
            console.error('Web Push delete error:', error);
        }
        try {
            localStorage.removeItem(PUSH_ID_KEY);
        } catch (error) {
            // Storage blocked: nothing to remove.
        }
    }
    if (pushSupported()) {
        try {
            const registration = await navigator.serviceWorker.getRegistration(PUSH_WORKER_SCOPE);
            const subscription = registration && await registration.pushManager.getSubscription();
            if (subscription) await subscription.unsubscribe();
        } catch (error) {
            console.error('Web Push unsubscribe error:', error);
        }
    }
    pushState = 'off';
    document.dispatchEvent(new Event('tempsafe-push-state'));
    return pushState;
}

// Sign out (main.js): delete the subscription and switch notifications off before the session ends,
// so the next person on this browser does not get this account's alerts.
async function stopPushForSignOut() {
    storageSet(NOTIFY_ON_KEY, 'no');
    await stopPush();
}

// A push that arrives while a TempSafe tab is visible comes here instead of the system
// notification (js/sw.js). Alert is already shown by checkAlerts(); Warning gets a pop-up.
/** @param {MessageEvent<{type: string, data?: TempSafePushData}>} event */
async function onPushMessage(event) {
    const message = event.data;
    if (!message) return;
    if (message.type === 'tempsafe-push-renew') {
        if (notificationState() === 'on') await startPush();
        return;
    }
    if (message.type !== 'tempsafe-push' || !message.data || message.data.state !== 'Warning') return;
    const value = Number(message.data.temperature_c);
    showPopup({
        kind: 'warning',
        title: 'Warning',
        text: Number.isFinite(value) ? `${value.toFixed(1)}°C` : 'Temperature unknown',
    }, `push-${message.data.sample_id}`);
}

function isAlertReading(reading) {
    return String(reading.temperature_state || '').toLowerCase() === 'alert';
}

// The newest alert period in readings (newest first):
// start reading, end reading (first reading back in range) or null if still on, peak.
function newestAlertPeriod(readings) {
    const newestIndex = readings.findIndex(isAlertReading);
    if (newestIndex === -1) return null;
    let startIndex = newestIndex;
    for (let i = newestIndex + 1; i < readings.length; i++) {
        if (!isAlertReading(readings[i]) || readingGap(readings[i], readings[i - 1])) break;
        startIndex = i;
    }
    const alertReadings = readings.slice(newestIndex, startIndex + 1);
    const values = alertReadings.map((r) => Number(r.temperature_c)).filter(Number.isFinite);
    const start = readings[startIndex];
    const lower = Number(start.profile && start.profile.lower_c);
    const low = Number.isFinite(lower) && Number(start.temperature_c) <= lower;
    // Ended only when the next reading is a valid reading back within the limits.
    const next = newestIndex > 0 ? readings[newestIndex - 1] : null;
    const ended = next && next.quality === 'valid' && !isAlertReading(next) ? next : null;
    return {
        start,
        newest: readings[newestIndex],
        end: ended,
        low,
        peak: low ? Math.min(...values) : Math.max(...values),
    };
}

function minutesBetween(a, b) {
    const ms = new Date(b) - new Date(a);
    return Number.isFinite(ms) ? Math.max(1, Math.round(ms / 60000)) : null;
}

// Current temperature in the box: the newest valid reading, or null.
function currentTemperature(readings) {
    const latest = readings.find((r) => r.quality === 'valid' && Number.isFinite(Number(r.temperature_c)));
    return latest ? Number(latest.temperature_c) : null;
}

// Text for an alert that is on, or for the moment it ends.
// Alert:  "26.4°C · 4 min"   (current temperature and how long it has lasted)
// Ended:  "22.8°C"
function alertMessage(period, moment, readings) {
    const now = currentTemperature(readings);
    const nowText = now === null ? 'Temperature unknown' : `${now.toFixed(1)}°C`;
    if (moment === 'end') {
        return {kind: 'back', title: 'Back in range', text: nowText};
    }
    const minutes = minutesBetween(period.start.observed_at, new Date());
    return {
        kind: period.low ? 'low' : 'high',
        title: 'Alert',
        text: minutes === null ? nowText : `${nowText} · ${readableDuration(minutes)}`,
    };
}

// Pop-up on the website (bottom right). Stays until closed.
let livePopup = null;      // the pop-up of the alert that is still on (updated every check)
let closedSeq = null;      // the user closed the pop-up of this alert

function showPopup(message, seq) {
    let area = document.getElementById('popup-area');
    if (!area) {
        area = document.createElement('div');
        area.id = 'popup-area';
        area.className = 'popup-area';
        area.setAttribute('aria-live', 'assertive');
        area.setAttribute('role', 'alert');
        document.body.appendChild(area);
    }
    const popup = document.createElement('div');
    popup.className = `popup popup-${message.kind}`;
    popup.innerHTML = `
        <span aria-hidden="true" class="popup-icon">${{back: '✓', offline: '⦸'}[message.kind] || '⚠'}</span>
        <div class="popup-text">
            <strong></strong>
            <span></span>
        </div>
        <button aria-label="Close" class="popup-close" type="button">×</button>`;
    popup.querySelector('strong').textContent = message.title;
    popup.querySelector('.popup-text span').textContent = message.text;
    popup.querySelector('.popup-close').addEventListener('click', () => {
        popup.remove();
        if (livePopup === popup) {
            livePopup = null;
            closedSeq = seq;
        }
    });
    area.prepend(popup);
    // Keep at most three pop-ups on screen.
    while (area.children.length > 3) area.lastElementChild.remove();
    return popup;
}

function showBrowserNotification(message) {
    if (notificationState() !== 'on') return;
    // With Web Push on, Alert comes from the server (js/sw.js), so the page does not
    // show a second notification for the same alert. Other moments are not pushed.
    if (pushState === 'on' && (message.kind === 'high' || message.kind === 'low')) return;
    const notification = new Notification(message.title, {
        body: message.text,
        tag: `tempsafe-${NOTIFY_BOX_ID}`,   // a newer notification replaces the older one
    });
    notification.onclick = () => {
        window.focus();
        window.location.href = '/pages/alerts.html';
        notification.close();
    };
}

function announce(message, seq) {
    const popup = showPopup(message, seq);
    showBrowserNotification(message);
    return popup;
}

// Keep the "on" alert pop-up up to date: current temperature and minutes so far.
function updateLivePopup(message) {
    if (!livePopup || !livePopup.isConnected) return;
    // Only the text changes, so screen readers are not interrupted every 15 seconds.
    livePopup.querySelector('.popup-text span').textContent = message.text;
}

// Remembered state: the start sequence of the last announced alert, and whether
// its end was announced. Stored in the browser, so other tabs do not repeat it.
function readNotifyState() {
    try {
        return JSON.parse(storageGet(NOTIFY_STATE_KEY)) || null;
    } catch (error) {
        return null;
    }
}

async function checkAlerts(signal) {
    try {
        const response = await fetch(`${API_BASE}/boxes/${NOTIFY_BOX_ID}/readings?limit=100`, {
            headers: {Accept: 'application/json'}, signal
        });
        if (!response.ok) return;
        const readings = await response.json();
        if (!Array.isArray(readings)) return;
        const period = newestAlertPeriod(readings);
        if (!period) return;

        const saved = readNotifyState();
        let seq = Number(period.start.sequence_no);
        const last = Number(period.newest.sequence_no);   // newest alert reading of this period
        // The page loads only the latest 100 readings. When an alert started before them,
        // its first reading is not in the list and the start seems to move forward on every
        // check (test 22 Nov: "Back in range" every 15 s with one reading every 5 s).
        // It is the same alert only if it still includes the last alert reading we saw.
        // Otherwise, it is a new alert, for example one that started while the site was
        // closed after the previous alert had ended, and it is announced once.
        const startCut = readings.indexOf(period.start) === readings.length - 1;
        if (startCut && saved && seq > saved.seq) {
            const seen = Number.isFinite(saved.last) ? saved.last : (saved.ended ? null : seq);
            if (seen !== null && seq <= seen) seq = saved.seq;
        }
        const ongoing = !period.end;
        const save = (ended) => storageSet(NOTIFY_STATE_KEY, JSON.stringify({seq, ended, last}));

        if (!saved || seq > saved.seq) {
            // A new alert (or the first visit). Old alerts that already ended stay quiet.
            if (ongoing) {
                livePopup = announce(alertMessage(period, 'start', readings), seq);
            } else if (saved) {
                announce(alertMessage(period, 'end', readings), seq);
            }
            save(!ongoing);
            return;
        }
        if (seq === saved.seq && ongoing) {
            // Still on: remember the newest alert reading, then update the pop-up,
            // or show it again after a page change.
            if (saved.last !== last) save(false);
            const message = alertMessage(period, 'start', readings);
            if (livePopup && livePopup.isConnected) {
                updateLivePopup(message);
            } else if (closedSeq !== seq) {
                livePopup = showPopup(message, seq);
            }
            return;
        }
        if (seq === saved.seq && !ongoing && !saved.ended) {
            // The alert has just ended.
            if (livePopup) livePopup.remove();
            livePopup = null;
            announce(alertMessage(period, 'end', readings), seq);
            save(true);
        }
    } catch (error) {
        console.error('Alert check error:', error);
    }
}

// ---- Box problems: Sensor fault and Offline ----
// Sensor fault: the newest reading is a sensor error.  Pop-up: "Sensor fault – No temperature"
// Offline: the server received nothing for more than 90 s. Pop-up: "Offline – No data for 3 min"
// When data comes back after Offline: "Back online – 22.8°C".
const NOTIFY_DEVICE_KEY = `tempsafe.notify.device.${NOTIFY_BOX_ID}`;
let offlinePopup = null;

function readDeviceState() {
    try {
        return JSON.parse(storageGet(NOTIFY_DEVICE_KEY)) || {};
    } catch (error) {
        return {};
    }
}

async function checkDevice(signal) {
    try {
        const options = {headers: {Accept: 'application/json'}, signal};
        const [statusResponse, readingsResponse] = await Promise.all([
            fetch(`${API_BASE}/boxes/${NOTIFY_BOX_ID}/status`, options),
            fetch(`${API_BASE}/boxes/${NOTIFY_BOX_ID}/readings?limit=20`, options)
        ]);
        if (!statusResponse.ok || !readingsResponse.ok) return;
        const status = await statusResponse.json();
        /** @type {TemperatureReading[]} */
        const readings = await readingsResponse.json();
        const saved = readDeviceState();

        // Offline
        if (status.contact_status === 'not_reporting' && status.last_received_at) {
            const minutes = minutesBetween(status.last_received_at, new Date());
            const message = {kind: 'offline', title: 'Offline', text: `No data for ${readableDuration(minutes)}`};
            if (saved.offline !== status.last_received_at) {
                offlinePopup = announce(message, 'offline');
                saved.offline = status.last_received_at;
            } else if (offlinePopup && offlinePopup.isConnected) {
                offlinePopup.querySelector('.popup-text span').textContent = message.text;
            }
        } else if (status.contact_status === 'reporting' && saved.offline) {
            if (offlinePopup) offlinePopup.remove();
            offlinePopup = null;
            const now = Array.isArray(readings) ? currentTemperature(readings) : null;
            announce({
                kind: 'back',
                title: 'Back online',
                text: now === null ? 'No temperature yet' : `${now.toFixed(1)}°C`
            }, 'online');
            saved.offline = null;
        }

        // Sensor fault: announce the first error of a run once.
        if (Array.isArray(readings) && readings.length && readings[0].quality === 'sensor_error') {
            let first = readings[0];
            for (const r of readings) {
                if (r.quality !== 'sensor_error') break;
                first = r;
            }
            const seq = Number(first.sequence_no);
            if (!(saved.faultSeq >= seq)) {
                announce({kind: 'fault', title: 'Sensor fault', text: 'No temperature'}, 'fault');
                saved.faultSeq = seq;
            }
        }
        storageSet(NOTIFY_DEVICE_KEY, JSON.stringify(saved));
    } catch (error) {
        console.error('Device check error:', error);
    }
}

// Run on every signed-in page (pages with a Sign-out link).
document.addEventListener('DOMContentLoaded', async () => {
    if (!document.querySelector('[data-signout]')) return;
    if (pushSupported()) navigator.serviceWorker.addEventListener('message', onPushMessage);
    // Keep this browser registered while notifications are on (no permission prompt here).
    if (notificationState() === 'on') await startPush();

    const interval = NOTIFY_CHECK_SECONDS * 1000;
    let checking = false;

    async function poll() {
        if (checking) return;
        checking = true;
        const controller = new AbortController();
        // A stalled request must not block later checks.
        const timeout = setTimeout(() => controller.abort(), 2 * interval);
        try {
            await Promise.all([checkAlerts(controller.signal), checkDevice(controller.signal)]);
        } finally {
            clearTimeout(timeout);
            // A failed device request may still have a sibling request in progress.
            controller.abort();
            checking = false;
        }
    }

    setInterval(poll, interval);
    await poll();
});
