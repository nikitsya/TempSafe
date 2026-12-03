// Settings page: read and change the temperature limits of box TS-01.
// API: GET and PUT /api/boxes/{box_id}/configuration (signed-in user, assigned box).
// Saving creates a new limits profile on the server. The box uses it only after
// it receives the update, so the page says so (the device does not confirm it yet).

const SETTINGS_BOX_ID = 'TS-01';
const CONFIG_URL = `${API_BASE}/boxes/${SETTINGS_BOX_ID}/configuration`;

let currentLimits = null;   // limits saved on the server, or null if none yet
const limitFields = [
    {id: 'lower', label: 'Minimum', hint: 'Alert at or below this value.'},
    {id: 'warning', label: 'Warning from', hint: 'Warning from this value up to and including the maximum.'},
    {id: 'upper', label: 'Maximum', hint: 'Alert above this value.'}
];

function escapeText(text) {
    return String(text)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

// "24.00" -> "24", "24.50" -> "24.5"
function shortNumber(value) {
    return String(Number(value));
}

function showSettingsMessage(kind, title, text) {
    const box = document.getElementById('settings-message');
    if (!box) return;
    if (!title) {
        box.innerHTML = '';
        return;
    }
    box.innerHTML = `
        <div class="banner ${kind}">
            <strong>${escapeText(title)}</strong>${text ? '<br>' + escapeText(text) : ''}
        </div>`;
}

function field({id, label, hint}, value) {
    const marker = id === 'warning' ? 'legend-warning-line' : 'legend-upper';
    return `
        <div class="limit-field">
            <label for="${id}"><span class="${marker}" aria-hidden="true"></span>${label}<span class="visually-hidden"> in degrees Celsius</span></label>
            <div class="limit-input">
                <input id="${id}" inputmode="decimal" type="number" step="0.01" min="-40" max="80"
                       required aria-describedby="${id}-hint ${id}-error" value="${value == null ? '' : shortNumber(value)}">
                <span aria-hidden="true">°C</span>
            </div>
            <p class="limit-hint" id="${id}-hint">${hint}</p>
            <p class="field-error" id="${id}-error"></p>
        </div>`;
}

function renderForm(limits = currentLimits) {
    const section = document.getElementById('settings');
    const now = limits ? '' : '<p class="limits-now"><strong>No limits set yet.</strong></p>';

    section.innerHTML = `
        <h2 class="panel-title" id="limits-title" tabindex="-1">Temperature limits</h2>
        <form id="limits-form" novalidate>
            ${now}
            <div class="limit-grid">
                ${limitFields.map(f => field(f, limits?.[f.id + '_c'])).join('')}
            </div>
            <div class="limit-actions"><button class="btn" type="submit">Review limits</button></div>
        </form>
        <div id="confirm-box"></div>`;
    section.setAttribute('aria-busy', 'false');

    const form = document.getElementById('limits-form');

    function updateReviewButton() {
        form.querySelector('[type="submit"]').disabled = currentLimits !== null &&
            limitFields.every(({id}) => form.elements[id].valueAsNumber === Number(currentLimits[id + '_c']));
    }

    updateReviewButton();
    form.addEventListener('input', updateReviewButton);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        checkForm();
    });
}

function setError(id, text) {
    const input = document.getElementById(id);
    const error = document.getElementById(`${id}-error`);
    error.textContent = text || '';
    if (text) {
        input.setAttribute('aria-invalid', 'true');
    } else {
        input.removeAttribute('aria-invalid');
    }
}

// Check the numbers in the browser first. The server checks them again.
function readLimit(id) {
    const raw = document.getElementById(id).value.trim();
    if (raw === '') return {error: 'Enter a number.'};
    const value = Number(raw);
    if (!Number.isFinite(value)) return {error: 'Enter a number.'};
    if (value < -40 || value > 80) return {error: 'Use -40 to 80°C.'};
    if (Number(value.toFixed(2)) !== value) return {error: 'Use up to 2 decimals.'};
    return {value};
}

function checkForm() {
    showSettingsMessage('', '');
    const lower = readLimit('lower');
    const warning = readLimit('warning');
    const upper = readLimit('upper');

    setError('lower', lower.error);
    setError('warning', warning.error);
    setError('upper', upper.error);

    let ok = !lower.error && !warning.error && !upper.error;
    if (!lower.error && !warning.error && !(lower.value < warning.value)) {
        setError('warning', 'Must be higher than the minimum.');
        ok = false;
    }
    if (!warning.error && !upper.error && !(warning.value < upper.value)) {
        setError('upper', 'Must be higher than warning from.');
        ok = false;
    }
    if (!ok) {
        const first = document.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
    }

    showConfirm({
        lower_c: lower.value.toFixed(2),
        warning_c: warning.value.toFixed(2),
        upper_c: upper.value.toFixed(2),
        // The API keeps a note with every limits profile; the user does not type one.
        source_note: 'Set on the TEMPSAFE website'
    });
}

// Second step, so limits are not changed by mistake.
function showConfirm(proposed) {
    const changes = limitFields.filter(({id}) => !currentLimits ||
        Number(currentLimits[id + '_c']) !== Number(proposed[id + '_c']));
    if (!changes.length) return;
    const title = document.getElementById('limits-title');
    const form = document.getElementById('limits-form');
    const box = document.getElementById('confirm-box');
    form.hidden = true;
    title.textContent = 'Review temperature limits';
    box.innerHTML = `
        <table class="limit-comparison" aria-labelledby="limits-title">
            <thead><tr><th scope="col">Limit</th>${currentLimits ? '<th scope="col">Current</th>' : ''}<th scope="col">New</th></tr></thead>
            <tbody>${changes.map(({id, label}) => {
        const key = id + '_c';
        return `<tr><th scope="row">${label}</th>
                    ${currentLimits ? `<td>${shortNumber(currentLimits[key])} °C</td>` : ''}
                    <td><strong>${shortNumber(proposed[key])} °C</strong></td></tr>`;
    }).join('')}</tbody>
        </table>
        <div class="limit-actions">
            <button class="btn btn-secondary" id="confirm-cancel" type="button">Back to edit</button>
            <button class="btn" id="confirm-save" type="button">Save limits</button>
        </div>`;
    title.focus();
    document.getElementById('confirm-save').addEventListener('click', () => saveLimits(proposed));
    document.getElementById('confirm-cancel').addEventListener('click', () => {
        box.innerHTML = '';
        title.textContent = 'Temperature limits';
        form.hidden = false;
        form.elements[changes[0].id].focus();
    });
}

async function saveLimits(proposed) {
    const button = document.getElementById('confirm-save');
    const back = document.getElementById('confirm-cancel');
    button.disabled = true;
    back.disabled = true;
    button.textContent = 'Saving…';
    try {
        const response = await fetch(CONFIG_URL, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json', Accept: 'application/json'},
            body: JSON.stringify(proposed)
        });
        if (response.status === 401) {
            goToSignIn();
            return;
        }
        if (response.status === 404) {
            renderNoAccess();
            return;
        }
        if (response.status === 422) {
            showSettingsMessage('error', 'Not saved', 'Check the numbers: minimum < warning from < maximum.');
            renderForm(proposed);
            return;
        }
        if (!response.ok) {
            throw new Error('API error: ' + response.status);
        }
        currentLimits = await response.json();
        renderForm();
        showSettingsMessage('success', 'Saved',
            'The website uses these limits for new readings once the box updates.');
        document.getElementById('settings-message').scrollIntoView({block: 'nearest'});
    } catch (error) {
        console.error('Settings error:', error);
        button.disabled = false;
        back.disabled = false;
        button.textContent = 'Save limits';
        showSettingsMessage('error', 'Not saved', 'Check your internet and try again.');
    }
}

function renderNoAccess() {
    const section = document.getElementById('settings');
    section.innerHTML = `
        <div class="empty">
            <div class="empty-icon" aria-hidden="true">⦸</div>
            <h2>No access</h2>
            <p class="muted">Ask your admin for access.</p>
        </div>`;
    section.setAttribute('aria-busy', 'false');
}

// Limits recorded with the latest reading, or null.
async function latestReadingLimits() {
    try {
        const response = await fetch(`${API_BASE}/boxes/${SETTINGS_BOX_ID}/readings/latest`,
            {headers: {Accept: 'application/json'}});
        if (!response.ok) return null;
        const data = await response.json();
        const p = data && data.profile;
        if (!p || p.lower_c == null || p.upper_c == null) return null;
        return {lower_c: p.lower_c, warning_c: p.warning_c, upper_c: p.upper_c, source_note: p.source_note || ''};
    } catch (error) {
        return null;
    }
}

async function loadLimits() {
    try {
        const response = await fetch(CONFIG_URL, {headers: {Accept: 'application/json'}});
        if (response.status === 401) {
            goToSignIn();
            return;
        }
        if (response.status === 404) {
            const data = await response.json().catch(() => ({}));
            // The box has no limits yet: show an empty form.
            if (data.detail === 'No threshold configuration selected') {
                // No limits are selected for the box yet. Fill in the limits recorded
                // with the latest reading, so the user sees what the box uses now.
                renderForm(await latestReadingLimits());
                return;
            }
            renderNoAccess();
            return;
        }
        if (!response.ok) {
            throw new Error('API error: ' + response.status);
        }
        currentLimits = await response.json();
        renderForm();
    } catch (error) {
        console.error('Settings error:', error);
        const section = document.getElementById('settings');
        section.innerHTML = `
            <div class="banner error" role="alert">
                <strong>Can't load</strong><br>Check your internet and refresh.
            </div>`;
        section.setAttribute('aria-busy', 'false');
    }
}

// ---- Web notifications (uses notifications.js): one on/off switch ----
const NOTIFY_HELP = {
    blocked: 'Blocked in this browser. Allow notifications in the site settings (padlock next to the address), then reload.',
    unsupported: 'This browser does not support notifications.'
};

// Why notifications are useful, shown before the browser asks (task #71840, web-push-permission-flow.md).
const NOTIFY_WHY = {
    off: 'Get a message on this device when the box goes into Warning or Alert, even when TempSafe is closed. ' +
        'Your browser will ask for permission when you turn this on.',
    on: 'This device gets a message when the box goes into Warning or Alert, even when TempSafe is closed.',
    // Permission given, but Web Push is not available (browser or server): only while the site is open.
    tabOnly: 'This browser shows a message when the box goes into Alert or back in range while TempSafe is open. ' +
        'Messages with TempSafe closed are not available here.',
    // iPhone and iPad: Web Push works only from the home screen (Share, then Add to Home Screen).
    ios: 'This browser shows a message while TempSafe is open. On iPhone, add TempSafe to the home screen ' +
        '(Share, then Add to Home Screen) to get messages with it closed.'
};

function notifyWhy(on) {
    if (!on) return NOTIFY_WHY.off;
    if (pushState === 'on') return NOTIFY_WHY.on;
    if (pushState === 'off') return NOTIFY_WHY.on;   // still connecting
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
    return ios && pushState === 'unsupported' ? NOTIFY_WHY.ios : NOTIFY_WHY.tabOnly;
}

function renderNotifications() {
    const box = document.getElementById('notify-box');
    if (!box) return;
    const state = notificationState();
    const on = state === 'on';
    const disabled = state === 'blocked' || state === 'unsupported';
    box.innerHTML = `
        <div class="switch-row">
            <span class="switch-label" id="notify-label">Notifications</span>
            <button aria-checked="${on}" aria-labelledby="notify-label" class="switch" id="notify-switch"
                    role="switch" type="button" ${disabled ? 'disabled aria-describedby="notify-help"' : 'aria-describedby="notify-why"'}>
                <span aria-hidden="true" class="switch-text">${on ? 'On' : 'Off'}</span>
                <span aria-hidden="true" class="switch-thumb"></span>
            </button>
        </div>
        ${disabled ? `<p class="muted switch-help" id="notify-help">${NOTIFY_HELP[state]}</p>`
        : `<p class="muted switch-help" id="notify-why">${notifyWhy(on)}</p>`}`;

    const toggle = document.getElementById('notify-switch');
    toggle.addEventListener('click', async () => {
        toggle.disabled = true;
        if (notificationState() === 'on') {
            await turnNotificationsOff();
        } else {
            await turnNotificationsOn();
        }
        renderNotifications();
        document.getElementById('notify-switch').focus();
    });
}

// Web Push connected or not (notifications.js): update the text under the switch.
document.addEventListener('tempsafe-push-state', () => {
    const toggle = document.getElementById('notify-switch');
    if (toggle && !toggle.disabled) renderNotifications();
});

document.addEventListener('DOMContentLoaded', () => {
    renderNotifications();
    loadLimits();
});
