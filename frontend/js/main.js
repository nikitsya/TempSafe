// Page start-up code shared by all TEMPSAFE pages.

// Some browsers show a focus ring even when a field or chart is tapped.
document.addEventListener('pointerdown', () => {
    document.documentElement.setAttribute('data-pointer-focus', '');
}, true);

document.addEventListener('keydown', () => {
    document.documentElement.removeAttribute('data-pointer-focus');
}, true);

async function showApiStatus() {
    const status = document.getElementById('api-status');
    if (!status) return;
    try {
        const data = await apiGet('/health');
        const ok = data.status === 'ok';
        status.textContent = ok ? 'API connected' : 'API not ready';
        status.className = `api-status ${ok ? 'ok' : 'down'}`;
    } catch (error) {
        status.textContent = 'API not reachable';
        status.className = 'api-status down';
    }
}

document.addEventListener('DOMContentLoaded', showApiStatus);

document.addEventListener('DOMContentLoaded', async () => {
    const account = document.querySelector('[data-account-name]');
    if (!account) return;
    try {
        const user = await apiGet('/me');
        account.textContent = user.username || '';
    } catch (error) {
        console.warn('Could not load the account name.', error);
    }
});

// Sign out: end the session on the server, then open the sign-in page.
// The session cookie is HttpOnly, so only the server can remove it. If the
// server does not confirm sign-out, the user stays on this page and can try again.
document.addEventListener('DOMContentLoaded', () => {
    const errorBanner = document.getElementById('signout-error');

    document.querySelectorAll('[data-signout]').forEach((link) => {
        link.addEventListener('click', async (event) => {
            event.preventDefault();
            if (link.getAttribute('aria-disabled') === 'true') return;

            link.setAttribute('aria-disabled', 'true');
            if (errorBanner) errorBanner.hidden = true;

            try {
                // Web Push: delete this browser's subscription while the session is still valid.
                if (typeof stopPushForSignOut === 'function') await stopPushForSignOut();
                const response = await fetch(`${API_BASE}/logout`, {method: 'POST'});
                // The backend answers 204 No Content when the session has ended.
                if (response.status !== 204) {
                    throw new Error(`Sign out failed: ${response.status}`);
                }
                goToSignIn('signed-out');
            } catch (error) {
                console.error(error);
                if (errorBanner) {
                    errorBanner.textContent = "We couldn't confirm that you've signed out. Please try again.";
                    errorBanner.hidden = false;
                }
                link.removeAttribute('aria-disabled');
            }
        });
    });
});

// Read a temperature as a number, or null when it is missing or invalid.
function readingValue(reading) {
    if (reading.quality !== 'valid') return null;
    if (reading.temperature_c === null || reading.temperature_c === undefined) return null;
    const value = Number(reading.temperature_c);
    return Number.isFinite(value) ? value : null;
}

// Limits recorded with one reading, or null if they are missing.
function readingProfile(reading) {
    const p = reading && reading.profile;
    if (!p) return null;
    const profile = {
        lowerC: Number(p.lower_c),
        warningC: Number(p.warning_c),
        upperC: Number(p.upper_c),
    };
    return Number.isFinite(profile.lowerC) && Number.isFinite(profile.upperC) ? profile : null;
}

// Alert kind of one reading: 'high', 'low' or null. Uses the API classification.
function alertKind(reading) {
    const v = readingValue(reading);
    const profile = readingProfile(reading);
    if (v === null || !profile) return null;
    const state = String(reading.temperature_state || '').toLowerCase();
    if (state !== 'alert') return null;
    return v <= profile.lowerC ? 'low' : 'high';
}

// Graph line between two readings, split where it crosses a limit, so the colour
// changes exactly at the limit (FR-05): Alert at or below the minimum or above the
// maximum, Warning from "warning from" up to the maximum, otherwise Normal.
// Returns pieces {t1, v1, t2, v2, cls}. Without limits the whole piece gets `fallback`.
function limitPieces(t1, v1, t2, v2, limits, fallback) {
    const lower = limits ? Number(limits.lowerC) : NaN;
    const warning = limits ? Number(limits.warningC) : NaN;
    const upper = limits ? Number(limits.upperC) : NaN;
    if (!Number.isFinite(lower) || !Number.isFinite(upper)) {
        return [{t1, v1, t2, v2, cls: fallback}];
    }
    const cls = (v) => {
        if (v <= lower || v > upper) return 'line-alert';
        if (Number.isFinite(warning) && v >= warning) return 'line-warning';
        return 'line-normal';
    };
    // Points where the line crosses a limit, in time order.
    const cuts = [lower, warning, upper]
        .filter((c) => Number.isFinite(c) && (c - v1) * (c - v2) < 0)
        .map((c) => (c - v1) / (v2 - v1))
        .sort((a, b) => a - b);
    const fractions = [0, ...cuts, 1];
    const pieces = [];
    for (let i = 1; i < fractions.length; i++) {
        const a = fractions[i - 1];
        const b = fractions[i];
        const va = v1 + (v2 - v1) * a;
        const vb = v1 + (v2 - v1) * b;
        pieces.push({
            t1: t1 + (t2 - t1) * a, v1: va,
            t2: t1 + (t2 - t1) * b, v2: vb,
            cls: cls((va + vb) / 2),
        });
    }
    return pieces;
}

// How long something lasted, as short and clear as possible, the same on every page:
// "4 min", "1 h 20 min" (up to 24 h), "1 day 16 h", "8 days", "1 month 3 days".
function readableDuration(minutes) {
    minutes = Math.max(1, Math.round(minutes));
    if (minutes < 60) return `${minutes} min`;
    if (minutes < 1440) {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return m ? `${h} h ${m} min` : `${h} h`;
    }
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const hours = Math.round(minutes / 60);
    const days = Math.floor(hours / 24);
    if (days < 30) {
        const h = hours % 24;
        return h && days < 7 ? `${plural(days, 'day')} ${h} h` : plural(days, 'day');
    }
    const months = Math.floor(days / 30);
    const restDays = days % 30;
    return restDays ? `${plural(months, 'month')} ${plural(restDays, 'day')}` : plural(months, 'month');
}


// Use the limits attached to each sample, in measurement order. A disconnected
// interval provides no evidence about when the box adopted different limits.
function recordedChartLimits(points, timeOf, gapBetween, lowest) {
    const periods = [];
    for (const [i, reading] of points.entries()) {
        const profile = readingProfile(reading);
        const time = timeOf(reading);
        const previous = periods.at(-1);
        if (previous && !gapBetween(points[i - 1], reading)) {
            previous.end = time;
            const limits = previous.profile;
            if (limits?.lowerC === profile?.lowerC && limits?.warningC === profile?.warningC &&
                limits?.upperC === profile?.upperC) continue;
        }
        periods.push({start: time, end: time, profile});
    }
    const profiles = periods.map(period => period.profile).filter(Boolean);
    const minima = profiles.map(profile => profile.lowerC);
    const showLower = new Set(minima).size > 1 || minima.some(value => value >= lowest - 3);
    const values = profiles.flatMap(profile => showLower
        ? [profile.lowerC, profile.warningC, profile.upperC]
        : [profile.warningC, profile.upperC]).filter(Number.isFinite);
    return {periods, profiles, values, showLower};
}

function recordedLimitLines({periods, showLower}, x, y) {
    let svg = '';
    for (const {start, end, profile} of periods) {
        if (!profile) continue;
        const line = (value, cls, label) => {
            if (!Number.isFinite(value)) return '';
            const title = `<title>${label} ${value}°C</title>`;
            if (start === end) {
                return `<circle class="${cls} graph-limit-point" cx="${x(start)}" cy="${y(value)}" r="2.5">${title}</circle>`;
            }
            return `<line class="${cls}" x1="${x(start)}" x2="${x(end)}" y1="${y(value)}" y2="${y(value)}">${title}</line>`;
        };
        svg += line(profile.warningC, 'graph-warning', 'Warning') + line(profile.upperC, 'graph-upper', 'Maximum');
        if (showLower) svg += line(profile.lowerC, 'graph-upper', 'Minimum');
    }
    return svg;
}

// Use the same fill as the plotted interval for each event key.
function chartLegend(limits, showLower, {alert = true, fault = true, noData = true} = {}) {
    const items = [];
    const profiles = Array.isArray(limits) ? limits : [limits];
    const addLimit = (key, label, cls) => {
        const values = [...new Set(profiles.map(profile => profile?.[key]).filter(Number.isFinite))];
        if (values.length) {
            items.push(`<li><span class="${cls}" aria-hidden="true"></span>${label} ${values.join(' / ')}°C</li>`);
        }
    };
    addLimit('warningC', 'Warning from', 'legend-warning-line');
    addLimit('upperC', 'Maximum', 'legend-upper');
    if (showLower) addLimit('lowerC', 'Minimum', 'legend-upper');
    const bands = [
        [alert, 'band-alert', 'Alert'],
        [fault, 'band-fault', 'Sensor fault'],
        [noData, 'band-nodata', 'No data'],
    ];
    for (const [shown, cls, label] of bands) {
        if (shown) {
            items.push(`<li><svg aria-hidden="true" width="18" height="12"><rect class="${cls}" width="18" height="12" rx="2"/></svg>${label}</li>`);
        }
    }
    return items.length ? `<ul class="graph-legend" aria-label="Temperature limits and events">${items.join('')}</ul>` : '';
}


// True when two readings of ONE sensor are not continuous (newest-first lists use (older, newer)).
// Inside and outside samples share the box-wide sequence counter, so a jump in sequence_no is
// normal and is NOT a gap (dual-sensor handover, 21 Nov). Only time decides: more than 90 s,
// an unknown time or a time going backwards breaks the line.
const READING_GAP_MS = 90 * 1000;

function readingGap(earlier, later) {
    if (!earlier || !later) return false;
    const a = earlier.clock_reliable === false ? NaN : new Date(earlier.observed_at).getTime();
    const b = later.clock_reliable === false ? NaN : new Date(later.observed_at).getTime();
    if (!Number.isFinite(a) || !Number.isFinite(b)) return true;
    const ms = b - a;
    return ms < 0 || ms > READING_GAP_MS;
}
