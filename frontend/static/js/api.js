// Small helper for calls to the TEMPSAFE backend API.
// When the page is served by FastAPI, relative URLs such as /api/health
// go to the same server. When the file is opened directly, the local
// development server address is used instead.

const API_BASE = window.location.protocol === 'file:'
    ? 'http://127.0.0.1:8000/api'
    : '/api';

/**
 * A temperature reading returned by the readings API.
 * @typedef {Object} TemperatureReading
 * @property {number} sequence_no
 * @property {string|null} temperature_c
 * @property {boolean} clock_reliable
 * @property {string|null} observed_at
 * @property {string} received_at
 * @property {'valid'|'sensor_error'} quality
 * @property {'Normal'|'Warning'|'Alert'|'Unknown'|null} temperature_state
 * @property {{lower_c: string, warning_c: string, upper_c: string}|null} profile
 * @property {'fresh'|'stale'|'unknown'} [freshness] Included with the latest reading.
 */

function readApiJson(response) {
    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }
    return response.json();
}

async function apiGet(path) {
    const response = await fetch(`${API_BASE}${path}`, {
        headers: {Accept: 'application/json'},
    });
    return readApiJson(response);
}

// Open the sign-in page, for example when the API says the session has ended (401).
function goToSignIn(reason = 'expired') {
    const page = window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
    window.location.href = `${page}?reason=${reason}`;
}
