// Dashboard for TEMPSAFE.
// Get temperature data from the backend API.

const STATUS_VIEW = {
    normal: {
        cls: 'normal',
        icon: '✓',
        title: 'Normal',
        role: 'status'
    },
    warning: {
        cls: 'warning',
        icon: '!',
        title: 'Warning',
        role: 'status'
    },
    alert: {
        cls: 'alert',
        icon: '✕',
        title: 'Alert',
        role: 'alert'
    },
    stale: {
        cls: 'unknown',
        icon: '⏱',
        title: 'Last reading',
        role: 'status'
    },
    sensor_error: {
        cls: 'fault',
        icon: '⚠',
        title: 'Sensor fault',
        role: 'alert'
    },
    not_reporting: {
        cls: 'unknown',
        icon: '⦸',
        title: 'Offline',
        role: 'alert'
    },
    never_connected: {
        cls: 'unknown',
        icon: '⦸',
        title: 'Not connected',
        role: 'status'
    },
    unknown: {
        cls: 'unknown',
        icon: '?',
        title: 'Unknown',
        role: 'status'
    }
};

// Status words follow FR-05: Normal, Warning and Alert. Details say which limit
// an alert crossed ("Above 25°C" or "0°C or below").
function viewFor(reading) {
    return STATUS_VIEW[reading.status] || STATUS_VIEW.unknown;
}

// Convert API date to local date and time (used in Details).
function formatTime(date) {
    if (!date) {
        return 'Unknown';
    }

    const time = new Date(date);

    if (isNaN(time.getTime())) {
        return 'Unknown';
    }

    // e.g. "13 Nov 2026, 06:53"
    return time.toLocaleString('en-IE', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
}

// Convert API date to a short clock time (used on the main card).
function formatClock(date) {
    if (!date) {
        return null;
    }

    const time = new Date(date);

    if (isNaN(time.getTime())) {
        return null;
    }

    return time.toLocaleTimeString('en-IE', {hour: '2-digit', minute: '2-digit'});
}


// Age of the last reading for Details (FR-04): "5 s ago", "3 min ago", "2 h ago".
// "5 s ago", "4 min ago", "3 h ago", "1 day 16 h ago" (test 18 Nov, T1-04: no "1 days ago").
function ageText(seconds) {
    if (seconds < 60) return `${seconds} s ago`;
    return `${readableDuration(seconds / 60)} ago`;
}

// ---- How long the current status has lasted, and the alert banner ----
// Uses the latest 100 readings: counts back while the status stays the same.
let stateSince = null;     // time the current Warning or Alert started (ms)
let recentReadings = [];   // latest 100 readings, newest first (for the Last hour chart)
let todayStats = null;     // {min, max, alerts, lastAlert} for today
let recentOutside = null;   // newest first; null when the outside status could not be checked

// "4 min", "1 h 20 min", "1 day 16 h", "1 month 3 days" (main.js).
function shortDuration(ms) {
    return readableDuration(ms / 60000);
}

// The last hour of one sensor, newest first. 100 readings at 30 s are only 50 minutes,
// so more pages are loaded until the whole hour is covered. Paging keeps the sensor.
async function lastHourReadings(sensor) {
    const outside = sensor === 'outside';
    const where = outside ? '&sensor_location=outside' : '';
    const response = await fetch(`${API_BASE}/boxes/TS-01/readings?limit=100${where}`);
    if (!response.ok) return null;
    let readings = await response.json();
    if (!Array.isArray(readings)) return null;
    // Older backends may ignore the sensor filter. Those rows cannot establish outside status.
    if (outside && readings.some(r => r.sensor_location !== 'outside')) return null;
    const hourAgo = Date.now() - 3600 * 1000;
    for (let page = 0; page < 5 && readings.length && readings.length % 100 === 0; page++) {
        const oldest = readings[readings.length - 1];
        if (new Date(oldest.observed_at).getTime() < hourAgo) break;
        const more = await fetch(`${API_BASE}/boxes/TS-01/readings?limit=100${where}&before_sequence=${oldest.sequence_no}`);
        if (!more.ok) break;
        const rows = await more.json();
        if (!Array.isArray(rows) || rows.length === 0) break;
        if (outside && rows.some(r => r.sensor_location !== 'outside')) break;
        readings.push(...rows);
    }
    return readings;
}

async function loadRecentState(hasInsideReadings = true) {
    if (Date.now() - lastStateCheck <= 15000) return;
    lastStateCheck = Date.now();
    try {
        const [readings, outside] = await Promise.all([
            hasInsideReadings ? lastHourReadings('inside').catch(() => null) : null,
            lastHourReadings('outside').catch(() => null),
        ]);
        recentOutside = outside;
        recentReadings = readings || [];
        stateSince = null;
        if (!recentReadings.length) return;
        const stateOf = (r) => r.quality === 'valid' ? String(r.temperature_state || '').toLowerCase() : null;
        const current = stateOf(readings[0]);
        if (current === 'warning' || current === 'alert') {
            let first = readings[0];
            for (let i = 1; i < readings.length; i++) {
                if (readingGap(readings[i], readings[i - 1]) || stateOf(readings[i]) !== current) break;
                first = readings[i];
            }
            stateSince = new Date(first.observed_at).getTime();
        }
    } catch (error) {
        console.error('Recent state error:', error);
    }
}

function renderAlertBanner() {
    const box = document.getElementById('alert-banner');
    const stats = todayStats?.day === todayLabel() ? todayStats : null;
    if (!stats) {
        box.replaceChildren();
        delete box.dataset.summary;
        return;
    }
    const last = stats.lastAlert ? `<span>· Last at ${formatClock(stats.lastAlert)}</span>` : '';
    const summary = `${stats.alerts} temperature alert${stats.alerts === 1 ? '' : 's'} today`;
    if (box.dataset.summary === summary + last) return;
    box.dataset.summary = summary + last;
    box.innerHTML = `<div class="day-alerts ${stats.alerts ? 'has-alerts' : ''}">
        <div><strong>${summary}</strong> ${last}</div>
        <a href="alerts.html?day=today#alerts">View alerts <span aria-hidden="true">→</span></a>
    </div>`;
}

// Show a message when no readings exist.
function emptyState() {
    return `
        <section class="empty" role="status">
            <div class="empty-icon" aria-hidden="true">—</div>

            <h2>No inside readings yet</h2>

            <p class="muted">Waiting for the first measurement from inside the box.</p>
        </section>
    `;
}

// The box does not exist or is not assigned to this user (API: 404 "Box not found").
function noAccessState() {
    return `
        <section class="empty" role="alert">
            <div class="empty-icon" aria-hidden="true">⦸</div>

            <h2>No access</h2>

            <p class="muted">Ask your admin for access.</p>
        </section>
    `;
}

function dayLabel(date) {
    return date.toLocaleDateString('en-IE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Europe/Dublin'
    });
}

function todayLabel() {
    return dayLabel(new Date());
}

function mainTile(reading) {
    const view = viewFor(reading);
    const live = ['normal', 'warning', 'alert'].includes(reading.status) && reading.ageSeconds !== null;
    const value = reading.temperatureC === null
        ? '<span class="tile-none">No temperature</span>'
        : `${reading.temperatureC.toFixed(1)}<small>°C</small>`;
    const forChip = live && ['warning', 'alert'].includes(reading.status) && stateSince
        ? `<span class="status-for">for ${shortDuration(Date.now() - stateSince)}</span>` : '';
    const day = reading.observedDay && reading.observedDay !== todayLabel() ? reading.observedDay + ' · ' : '';
    const age = reading.ageSeconds !== null && reading.ageSeconds >= 0 ? ` · ${ageText(reading.ageSeconds)}` : '';
    return `<div class="reading-summary status ${view.cls}">
        <h2 class="inside-label">Inside the box</h2>
        <div class="status-row"><span class="status-icon" aria-hidden="true">${view.icon}</span>
            <strong class="status-title">${view.title}</strong>${forChip}</div>
        <div class="value ${live ? '' : 'value-old'}">${value}</div>
        <p class="measured">Last measured ${day}${reading.observedClock || '—'}${age}</p>
    </div>`;
}

// Keep the alert classification from the profile in force when each extreme was measured.
function includeInRange(range, sample) {
    const value = readingValue(sample);
    if (value === null) return;
    const point = {value, alert: alertKind(sample) !== null};
    if (!range.min || value < range.min.value || (value === range.min.value && point.alert)) range.min = point;
    if (!range.max || value > range.max.value || (value === range.max.value && point.alert)) range.max = point;
}

function dailyRange() {
    const today = todayLabel();
    const range = todayStats?.day === today ? {...todayStats.range} : {};
    for (const sample of [lastData, ...recentReadings]) {
        if (sample?.observed_at && dayLabel(new Date(sample.observed_at)) === today) includeInRange(range, sample);
    }
    const extreme = (label, point) => {
        const value = point ? Number(point.value.toFixed(1)).toFixed(1).replace('-', '−') + ' °C' : '—';
        return `<div><dt>${label}</dt><dd class="${point?.alert ? 'alert' : ''}">${value}</dd></div>`;
    };
    return `<section class="daily-range"><h2>Today’s range</h2><dl>
        ${extreme('Minimum', range.min)}${extreme('Maximum', range.max)}</dl></section>`;
}

// ---- Outside the box (AM2302, comparison only) ----
// Statuses, alerts, pop-ups and the LED/buzzer stay tied to the inside sensor (dual-sensor handover).
function outsideOf(r) {
    if (!r || r.quality !== 'valid' || r.temperature_c == null) return null;
    const v = Number(r.temperature_c);
    return Number.isFinite(v) ? v : null;
}

// Compare fresh, continuous outside measurements before estimating an inside rise.
function outsideIsWarming() {
    const latest = recentOutside[0];
    const start = Date.parse(latest.observed_at);
    for (let i = 1; i < recentOutside.length; i++) {
        const older = recentOutside[i];
        if (outsideOf(older) === null || readingGap(older, recentOutside[i - 1])) return false;
        const age = start - Date.parse(older.observed_at);
        if (age >= 120000) return age <= 240000 && outsideOf(latest) - outsideOf(older) >= 0.3;
    }
    return false;
}

function outsideSensorStatus() {
    if (recentOutside === null) return {label: 'Status unavailable', detail: 'Could not check the outside sensor.'};
    const latest = recentOutside[0];
    if (!latest) return {label: 'No readings yet', detail: 'No outside readings have been received for this box.'};

    const age = Date.now() - Date.parse(latest.observed_at);
    const timed = latest.clock_reliable && Number.isFinite(age) && age >= 0;
    const old = (timed ? age : Date.now() - Date.parse(latest.received_at)) > READING_GAP_MS;
    const value = outsideOf(latest);
    const when = timed ? formatTime(latest.observed_at) : formatTime(latest.received_at);
    let detail;
    if (value === null) {
        detail = latest.quality === 'sensor_error' ? 'The last report contained a sensor fault.' : 'The last report has no temperature.';
        detail += ` Received ${formatTime(latest.received_at)}.`;
    } else {
        detail = timed ? `Last measured ${value.toFixed(1)} °C on ${when}.`
            : `Last value ${value.toFixed(1)} °C, received ${when}. The measurement time is unverified.`;
    }
    if (old) return {label: 'No recent readings', state: 'issue', detail};
    if (latest.quality === 'sensor_error') return {label: 'Sensor fault', state: 'issue', detail};
    if (!timed) return {label: 'Time unverified', detail};
    if (value === null) return {label: 'Reading unavailable', detail};
    return {label: 'Reporting', state: 'reporting', detail, value};
}

function renderOutsideSensor(status = outsideSensorStatus(), warmOutside = false) {
    const sensor = document.getElementById('outside-sensor');
    const badge = document.getElementById('outside-status');
    const label = warmOutside ? 'Warm outside' : status.label;
    if (badge.textContent !== label) badge.textContent = label;
    badge.dataset.state = warmOutside ? 'warm' : status.state || '';
    document.getElementById('outside-detail').textContent = status.detail;
    sensor.hidden = false;
}

// ---- Forecast: when may the inside reach Warning? ----
// Requested by the lecturer (22 Nov) and based on Hanna's heating run of 20 Nov
// (docs/testing/hardware/external-temperature-experiment.md, "Proposed follow-up").
const FORECAST_WINDOW_MS = 2 * 60 * 1000;   // inside readings of the last 2 minutes
const FORECAST_MIN_READINGS = 4;            // fewer readings: the rise is not confirmed
const FORECAST_MIN_RATE = 0.2;              // °C per minute; slower is not a confirmed rise
const FORECAST_MARGIN = 0.85;               // heating speeds up, so a straight line is late:
                                            // in the run, 85% of it was never later than reality

// How fast the inside temperature is rising, in °C per minute: a straight line fitted to the
// inside readings of the last 2 minutes. null when there are too few readings, or a gap,
// sensor error or unreliable time inside that window.
function insideRate() {
    const latest = recentReadings[0];
    if (!latest || latest.quality !== 'valid' || !latest.clock_reliable) return null;
    const end = new Date(latest.observed_at).getTime();
    const points = [];
    for (let i = 0; i < recentReadings.length; i++) {
        const r = recentReadings[i];
        const t = new Date(r.observed_at).getTime();
        if (end - t > FORECAST_WINDOW_MS) break;
        if (r.quality !== 'valid' || !r.clock_reliable) return null;
        if (i > 0 && readingGap(r, recentReadings[i - 1])) return null;
        points.push({t: (t - end) / 60000, v: Number(r.temperature_c)});
    }
    if (points.length < FORECAST_MIN_READINGS) return null;
    const n = points.length;
    const mt = points.reduce((a, p) => a + p.t, 0) / n;
    const mv = points.reduce((a, p) => a + p.v, 0) / n;
    const den = points.reduce((a, p) => a + (p.t - mt) ** 2, 0);
    if (den === 0) return null;
    return points.reduce((a, p) => a + (p.t - mt) * (p.v - mv), 0) / den;
}

// Check outside conditions before estimating when the inside may reach Warning.
function warmingNotice(reading, profile, warmOutside) {
    if (!warmOutside || reading.status !== 'normal') return '';
    const forecast = outsideIsWarming() ? warningForecast(profile.warningC) : null;
    if (forecast === null) {
        return `<div class="warming-notice"><span aria-hidden="true">⚠</span>
            <p><strong>Warm outside. The temperature inside is still normal.</strong>Check where the box is kept.</p></div>`;
    }
    return `<aside class="warming-notice warming-forecast" aria-labelledby="forecast-heading">
        <span aria-hidden="true">⚠</span>
        <div><h3 id="forecast-heading">Inside may reach ${profile.warningC}&nbsp;°C ${forecastText(forecast)}.</h3>
            <p>Check where the box is kept.</p>
            <small>Estimate from the last 2 minutes of inside readings.</small>
        </div></aside>`;
}

// The time in the card (lecturer, 22 Nov) is added only when the inside rise is confirmed:
// the inside reading is fresh, valid and still below "Warning from", and rising by at least
// 0.2°C per minute over the last 2 minutes (4+ readings).
// The time comes from the INSIDE readings only: (Warning from − inside now) ÷ inside rate.
function warningForecast(warning) {
    const inside = recentReadings[0];
    if (!inside || inside.quality !== 'valid' || readingGap(inside, {observed_at: new Date().toISOString()})) return null;
    const insideC = Number(inside.temperature_c);
    if (!(insideC < warning)) return null;
    const rate = insideRate();
    if (rate === null || rate < FORECAST_MIN_RATE) return null;
    return ((warning - insideC) / rate) * FORECAST_MARGIN;
}

// "less than a minute", "about 1 minute", "about 3 minutes" (rounded down, never later than measured).
function forecastText(minutes) {
    if (minutes < 1) return 'in less than a minute';
    const n = Math.floor(minutes);
    return `in about ${n} minute${n === 1 ? '' : 's'}`;
}

// Small "Last hour" chart: line coloured by status, dashed limit lines, a few time marks.
const hourCursor = new TemperatureChartCursor(document.getElementById('dashboard'));

function lastHourChart() {
    const now = Date.now();
    const from = now - 3600 * 1000;
    const points = recentReadings.slice().reverse().filter((r) => {
        const t = new Date(r.observed_at).getTime();
        return r.clock_reliable && t >= from && t <= now + 30000;
    });
    const valid = points.filter((r) => readingValue(r) !== null);
    let body;
    if (!valid.length) {
        const message = points.length ? 'No valid temperatures in the last hour.' : 'No readings in the last hour.';
        body = `<p class="muted chart-empty">${message}</p>`;
    } else {
        const compact = window.matchMedia('(max-width: 600px)').matches;
        const W = compact ? 420 : 680, H = compact ? 212 : 252, L = 36, R = 10, T = 34, B = 30;
        const values = valid.map((r) => Number(r.temperature_c));
        const timeOf = r => Date.parse(r.observed_at);
        const limits = recordedChartLimits(points, timeOf, readingGap, Math.min(...values));
        const min = Math.floor(Math.min(...values, ...limits.values) - 1);
        const max = Math.ceil(Math.max(...values, ...limits.values) + 1);
        const x = (t) => L + (Math.min(t, now) - from) / (now - from) * (W - L - R);
        const y = (v) => T + (max - v) / (max - min) * (H - T - B);
        const color = (r) => {
            const st = String(r.temperature_state || '').toLowerCase();
            return st === 'alert' ? 'line-alert' : st === 'warning' ? 'line-warning' : 'line-normal';
        };
        let svg = '';
        const step = max - min > 8 ? 4 : 2;
        for (let v = Math.ceil(min / step) * step; v <= max; v += step) {
            svg += `<line class="graph-grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/>` +
                `<text class="graph-axis" x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
        }
        svg += recordedLimitLines(limits, x, y);
        for (let k = 0; k <= 4; k++) {
            const t = from + k * 15 * 60000;
            svg += `<text class="graph-axis" x="${x(t)}" y="${H - 8}" text-anchor="${k === 0 ? 'start' : k === 4 ? 'end' : 'middle'}">${formatClock(new Date(t))}</text>`;
        }
        let bands = '';
        const band = (t1, t2, cls, label) => {
            const x1 = Math.max(L, x(t1));
            const x2 = Math.min(W - R, x(t2));
            if (x2 > x1) bands += `<rect class="${cls}" x="${x1.toFixed(1)}" y="${T}" width="${(x2 - x1).toFixed(1)}" height="${H - T - B}"><title>${label}</title></rect>`;
        };
        const times = points.map(timeOf);
        if (times.length && times[0] - from > 90000) band(from, times[0], 'band-nodata', 'No data');
        for (let i = 1; i < points.length; i++) {
            if (readingGap(points[i - 1], points[i])) band(times[i - 1], times[i], 'band-nodata', 'No data');
            else if (points[i - 1].quality === 'sensor_error') band(times[i - 1], times[i], 'band-fault', 'Sensor fault');
        }
        if (times.length && now - times[times.length - 1] > 90000) band(times[times.length - 1], now, 'band-nodata', 'No data');
        if (!times.length) band(from, now, 'band-nodata', 'No data');

        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1];
            const b = points[i];
            const gap = readingGap(a, b);
            if (gap || readingValue(a) === null || readingValue(b) === null) continue;
            // The colour changes where the line crosses a limit.
            limitPieces(times[i - 1], Number(a.temperature_c),
                times[i], Number(b.temperature_c), readingProfile(a), color(a)).forEach((s) => {
                if (s.cls === 'line-alert') band(s.t1, s.t2, 'band-alert', 'Alert');
                svg += `<line class="graph-seg ${s.cls}" x1="${x(s.t1).toFixed(1)}" y1="${y(s.v1).toFixed(1)}" ` +
                    `x2="${x(s.t2).toFixed(1)}" y2="${y(s.v2).toFixed(1)}"/>`;
            });
        }
        const changes = new Set(limits.periods.slice(1).map(period => period.first));
        points.forEach((sample, i) => {
            const value = readingValue(sample);
            if (value === null) return;
            const before = points[i - 1], after = points[i + 1];
            const isolated = !(before && readingValue(before) !== null && !readingGap(before, sample)) &&
                !(after && readingValue(after) !== null && !readingGap(sample, after));
            if (!isolated && !changes.has(sample)) return;
            svg += `<circle class="graph-dot ${color(sample)}" cx="${x(times[i])}" cy="${y(value)}" r="3"/>`;
        });
        const last = valid[valid.length - 1];
        const cursor = hourCursor.layer(points, timeOf, x, y, readingGap,
            {left: L, right: W - R, top: T, bottom: H - B});
        body = `<svg class="mini-chart" role="group" viewBox="0 0 ${W} ${H}"
                    aria-label="Temperature in the last hour: lowest ${Math.min(...values).toFixed(1)}°C, highest ${Math.max(...values).toFixed(1)}°C, last measured ${Number(last.temperature_c).toFixed(1)}°C.">${bands}${svg}${cursor}</svg>`;
        body += chartLegend(limits.profiles, limits.showLower);
    }
    return `
        <section aria-labelledby="chart-title" class="hour-chart">
            <h2 id="chart-title">Inside temperature <span>· Last hour</span></h2>
            ${body}
        </section>`;
}

function renderDashboard(reading, profile) {
    const dashboard = document.getElementById('dashboard');
    const outside = outsideSensorStatus();
    const warmOutside = outside.state === 'reporting' && outside.value >= profile.warningC;
    const selected = hourCursor.samples?.[hourCursor.index];
    const focused = document.activeElement.matches('.chart-pick');
    dashboard.innerHTML = `<section class="monitor" aria-label="Inside temperature">
        <div class="inside-summary">${mainTile(reading)}${warmingNotice(reading, profile, warmOutside)}</div>
        ${lastHourChart()}
        ${dailyRange()}
    </section>`;
    const picker = dashboard.querySelector('.chart-pick');
    if (picker) {
        if (focused) picker.focus({preventScroll: true});
        if (selected) {
            const index = hourCursor.samples.findIndex(sample => sample.stamp === selected.stamp);
            if (index !== -1) hourCursor.show(index);
        }
    } else {
        hourCursor.hide();
    }
    renderOutsideSensor(outside, warmOutside);
    renderAlertBanner();
}

// Today's lowest and highest temperature and number of alerts (refreshed every minute).
async function loadToday() {
    try {
        const today = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Europe/Dublin', year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(new Date());
        const all = [];
        let before = null;
        // Every reading of today, page by page: no limit.
        while (true) {
            let url = `${API_BASE}/boxes/TS-01/readings?limit=100&start_date=${today}&end_date=${today}`;
            if (before !== null) url += `&before_sequence=${before}`;
            const response = await fetch(url);
            if (!response.ok) return;
            const rows = await response.json();
            all.push(...rows);
            if (rows.length < 100) break;
            const next = rows[rows.length - 1].sequence_no;
            if (before !== null && next >= before) break;   // safety: the API did not move back
            before = next;
        }
        const range = {};
        let alerts = 0;
        let lastAlert = null;
        const oldestFirst = all.slice().reverse();
        oldestFirst.forEach((r, i) => {
            includeInRange(range, r);
            const kind = alertKind(r);
            const prev = oldestFirst[i - 1];
            if (kind && (!prev || alertKind(prev) !== kind || readingGap(prev, r))) {
                alerts++;
                lastAlert = r.observed_at;
            }
        });
        todayStats = {
            day: dayLabel(new Date(today + 'T12:00:00Z')),
            range,
            alerts,
            lastAlert,
        };
    } catch (error) {
        console.error('Today error:', error);
    }
}

// Device contact (FR-08). Uses GET /api/boxes/{box_id}/status.
// The server says "reporting" while it received anything (even a sensor error)
// in the last 90 seconds, "not_reporting" after that and "never_reported"
// before the first sample. If the request fails, contact is unknown and
// nothing extra is shown.
const CONTACT_STATES = {
    reporting: 'reporting',
    not_reporting: 'not_reporting',
    never_reported: 'never_connected'
};

function contactState(boxStatus) {
    if (!boxStatus) {
        return null;
    }
    return CONTACT_STATES[boxStatus.contact_status] || null;
}

// Convert API data into frontend data.
function convertReading(data, box = null) {

    // Check that the API returned a temperature profile.
    if (!data.profile) {
        throw new Error('Temperature profile is missing');
    }

    const profile = {
        lowerC: Number(data.profile.lower_c),
        warningC: Number(data.profile.warning_c),
        upperC: Number(data.profile.upper_c)
    };

    // Check that the profile contains valid limits.
    if (
        !Number.isFinite(profile.lowerC) ||
        !Number.isFinite(profile.warningC) ||
        !Number.isFinite(profile.upperC)
    ) {
        throw new Error('Invalid temperature profile');
    }

    // Read temperature from API.
    let temperature = null;

    if (
        data.temperature_c !== null &&
        data.temperature_c !== undefined &&
        data.temperature_c !== ''
    ) {
        temperature = Number(data.temperature_c);
    }

    if (temperature !== null && !Number.isFinite(temperature)) {
        temperature = null;
    }

    // Check observation time.
    let ageSeconds = null;

    if (data.clock_reliable && data.observed_at) {
        const observed = new Date(data.observed_at);

        if (!isNaN(observed.getTime())) {
            ageSeconds = Math.floor(
                (Date.now() - observed.getTime()) / 1000
            );

            // Allow a small clock difference between the device and this computer.
            if (ageSeconds < 0 && ageSeconds >= -30) {
                ageSeconds = 0;
            }
        }
    }

    // Read temperature status.
    let status = String(
        data.temperature_state || 'unknown'
    ).toLowerCase();

    if (!STATUS_VIEW[status]) {
        status = 'unknown';
    }

    // Check for sensor errors.
    if (
        data.quality === 'sensor_error' ||
        (temperature === null && data.quality !== 'valid')
    ) {
        status = 'sensor_error';
        temperature = null;
    }

    // Missing temperature cannot be normal.
    else if (temperature === null) {
        status = 'unknown';
    }

    // Unknown or unreliable observation time.
    else if (ageSeconds === null || ageSeconds < 0) {
        status = 'unknown';
    }

        // The API says the reading is older than 90 seconds.
        // The browser age is also checked, so that cached data becomes stale
    // when the refresh fails.
    else if (data.freshness === 'stale' || ageSeconds > 90) {
        status = 'stale';
    }

    // The API cannot tell how old the reading is.
    else if (data.freshness === 'unknown') {
        status = 'unknown';
    }

    // Device contact (FR-08) is more important than an old reading.
    const contact = contactState(box);

    if (contact === 'never_connected' || contact === 'not_reporting') {
        status = contact;
    }

    const reading = {
        status: status,
        temperatureC: temperature,
        observedAt: formatTime(data.observed_at),
        observedClock: formatClock(data.observed_at),
        observedDay: data.observed_at ? dayLabel(new Date(data.observed_at)) : null,
        receivedAt: formatTime(data.received_at),
        ageSeconds: ageSeconds,
        lastContact: box ? formatClock(box.last_received_at) : null,
        lastContactFull: box && box.last_received_at ? formatTime(box.last_received_at) : null
    };

    return {reading, profile};
}

// Automatic refresh settings.
const REFRESH_SECONDS = 5;   // ask the API for new data
const TICK_SECONDS = 5;       // update "… s ago" and the stale check

let lastData = null;          // last successful API response
let lastBox = null;           // last box status (contact) from the API
let lastStateCheck = 0;       // when loadRecentState last ran
let lastTodayCheck = 0;       // when loadToday last ran
let lastStatus = null;        // last announced status
let loading = false;          // avoid overlapping requests

// Tell screen readers only when the status changes, not on every refresh.
function announceStatus(reading) {
    const view = viewFor(reading);
    const live = ['normal', 'warning', 'alert'].includes(reading.status) &&
        reading.ageSeconds !== null;
    let text = `Status ${view.title}, temperature unknown`;
    if (live) {
        text = `Status ${view.title}, ${reading.temperatureC.toFixed(1)} degrees Celsius`;
    } else if (reading.temperatureC !== null && ['stale', 'not_reporting'].includes(reading.status)) {
        text = `Status ${view.title}, last measured ${reading.temperatureC.toFixed(1)} degrees Celsius, not live`;
    }

    if (reading.status === lastStatus) {
        return;
    }
    lastStatus = reading.status;

    const polite = document.getElementById('status-announcer');
    const urgent = document.getElementById('alert-announcer');
    polite.textContent = '';
    urgent.textContent = '';

    if (view.role === 'alert') {
        urgent.textContent = text;
    } else {
        polite.textContent = text;
    }
}

// Show the last saved data again, so the age and stale state stay correct.
function showLastData() {
    if (!lastData) {
        return;
    }
    const result = convertReading(lastData, lastBox);
    result.reading.tooCold = result.reading.temperatureC !== null &&
        result.reading.temperatureC <= result.profile.lowerC;
    renderDashboard(result.reading, result.profile);
    announceStatus(result.reading);
}

// Short message when a refresh fails but older data is still on screen.
function showRefreshError(show) {
    const banner = document.getElementById('refresh-error');
    if (!banner) {
        return;
    }
    banner.hidden = !show;
    if (show && lastData) {
        banner.textContent =
            `Can't refresh. Showing data from ${formatClock(lastData.received_at) || 'earlier'}.`;
    }
}

// Get the box contact information. Returns null if it is not available.
async function loadBox() {
    try {
        const response = await fetch(`${API_BASE}/boxes/TS-01/status`);
        if (!response.ok) {
            return null;
        }
        return await response.json();
    } catch (error) {
        return null;
    }
}

// Get the latest reading from the API.
async function loadTemperature() {
    const dashboard = document.getElementById('dashboard');

    if (loading) {
        return;
    }
    loading = true;

    // Show the loading message only the first time.
    if (!lastData && !dashboard.innerHTML.trim()) {
        dashboard.innerHTML = `
            <section class="card" role="status">
                Loading…
            </section>
        `;
    }

    try {
        const response = await fetch(
            `${API_BASE}/boxes/TS-01/readings/latest`
        );

        // Not signed in or the session has ended.
        if (response.status === 401) {
            goToSignIn();
            return;
        }

        if (response.status === 404) {
            const errorData = await response.json();

            // No readings available.
            if (
                errorData.detail ===
                'No readings available for this box'
            ) {
                lastData = null;
                todayStats = null;
                lastTodayCheck = 0;
                renderAlertBanner();
                showRefreshError(false);
                dashboard.innerHTML = emptyState();
                await loadRecentState(false);
                renderOutsideSensor();
                return;
            }

            // The box does not exist or is not assigned to this user.
            if (errorData.detail === 'Box not found') {
                lastData = null;
                todayStats = null;
                lastTodayCheck = 0;
                lastStateCheck = 0;
                recentOutside = null;
                document.getElementById('outside-sensor').hidden = true;
                renderAlertBanner();
                showRefreshError(false);
                dashboard.innerHTML = noAccessState();
                return;
            }
        }

        // Handle request errors.
        if (!response.ok) {
            throw new Error('API error: ' + response.status);
        }

        // Read and check the JSON response before saving it.
        const data = await response.json();
        convertReading(data);

        // Device contact is optional: if it fails, the reading is still shown.
        lastBox = await loadBox();
        if (!lastData) lastStateCheck = 0;
        await loadRecentState();
        const alertChanged = lastData && alertKind(data) !== alertKind(lastData);
        if (alertChanged || Date.now() - lastTodayCheck > 60000) {
            lastTodayCheck = Date.now();
            await loadToday();
        }

        lastData = data;
        showRefreshError(false);
        showLastData();

    } catch (error) {
        console.error('Dashboard error:', error);
        recentOutside = null;

        // Keep the old data on screen if we have it.
        if (lastData) {
            showLastData();
            showRefreshError(true);
        } else {
            document.getElementById('outside-sensor').hidden = true;
            dashboard.innerHTML = `
                <section class="empty" role="alert">
                    <h2>Can't load</h2>

                    <p class="muted">Check your internet and refresh.</p>
                </section>
            `;
        }
    } finally {
        loading = false;
    }
}

// Start loading and refreshing when the page opens.
document.addEventListener('DOMContentLoaded', () => {
    loadTemperature();

    // Ask the API for new data every five seconds.
    setInterval(loadTemperature, REFRESH_SECONDS * 1000);

    // Update the age every 5 seconds without a new request.
    setInterval(showLastData, TICK_SECONDS * 1000);

    // Refresh at once when the user comes back to the tab.
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            loadTemperature();
        }
    });
});
