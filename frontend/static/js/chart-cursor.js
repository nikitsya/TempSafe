// The two charts keep their own scales. Pick actual samples in the same coordinates as the line.
class TemperatureChartCursor {
    constructor(host) {
        this.host = host;
        this.timeFormat = new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
        host.addEventListener('pointerdown', event => {
            if (!event.target.matches('.chart-pick') || !event.isPrimary) return;
            if (event.pointerType !== 'mouse') host.setPointerCapture(event.pointerId);
            this.inspect(event);
        });
        host.addEventListener('pointermove', event => {
            if (event.isPrimary && (event.target.matches('.chart-pick') || host.hasPointerCapture(event.pointerId))) {
                this.inspect(event);
            }
        });
        host.addEventListener('pointerout', event => {
            if (event.pointerType === 'mouse' && event.target.matches('.chart-pick')) this.hide();
        });
        host.addEventListener('pointercancel', () => this.hide());
        host.addEventListener('keydown', event => this.onKey(event));
        host.addEventListener('focusin', event => {
            if (event.target.matches('.chart-pick:focus-visible') && this.index < 0) this.show(0);
        });
        host.addEventListener('focusout', event => {
            if (event.target.matches('.chart-pick')) this.hide();
        });
    }

    layer(readings, time, x, y, gap, bounds) {
        this.bounds = bounds;
        this.samples = [];
        let run = 0;
        readings.forEach((reading, i) => {
            const value = readingValue(reading);
            if (value === null) return;
            const before = readings[i - 1], after = readings[i + 1];
            const joinsBefore = before && readingValue(before) !== null && !gap(before, reading);
            const joinsAfter = after && readingValue(after) !== null && !gap(reading, after);
            if (!joinsBefore) run++;
            const stamp = time(reading);
            const cx = x(stamp);
            const kind = alertKind(reading);
            const sign = kind === 'low' ? -1 : 1;
            const unusual = kind || reading.temperature_state === 'Warning';
            const peak = unusual && (!joinsBefore || sign * value > sign * readingValue(before))
                && (!joinsAfter || sign * value >= sign * readingValue(after));
            this.samples.push({
                x: cx, y: y(value), stamp, value, run, peak, isolated: !joinsBefore && !joinsAfter,
                left: joinsBefore ? x(time(before)) : cx,
                right: joinsAfter ? x(time(after)) : cx
            });
        });
        this.samples.sort((a, b) => a.x - b.x);
        this.peaks = this.samples.flatMap((sample, index) => sample.peak ? [{...sample, index}] : []);
        this.index = -1;
        const {left, right, top, bottom} = bounds;
        return `<rect class="chart-pick" x="${left}" y="${top}" width="${right - left}" height="${bottom - top}"
                    tabindex="0" role="slider" aria-label="Temperature readings" aria-valuemin="1"
                    aria-valuemax="${this.samples.length}" aria-valuenow="1" aria-valuetext="${this.label(this.samples[0])}"/>
                <g class="chart-cursor" aria-hidden="true" visibility="hidden">
                    <line y1="${top}" y2="${bottom}"/><circle r="4"/>
                    <g class="chart-cursor-label"><rect width="148" height="27" rx="5"/>
                        <text x="74" y="18" text-anchor="middle"></text></g>
                </g>`;
    }

    label(sample) {
        return `${this.timeFormat.format(sample.stamp)} · ${sample.value.toFixed(2)} °C`;
    }

    // Search the sorted screen positions, including when the time axis compresses a gap.
    nearest(points, x) {
        let lo = 0, hi = points.length;
        while (lo < hi) {
            const mid = Math.floor((lo + hi) / 2);
            if (points[mid].x < x) lo = mid + 1;
            else hi = mid;
        }
        if (lo === 0 || (lo < points.length && points[lo].x - x < x - points[lo - 1].x)) return lo;
        return lo - 1;
    }

    inspect(event) {
        const pick = this.host.querySelector('.chart-pick');
        if (!pick) return;
        const matrix = pick.getScreenCTM();
        if (!matrix) return;
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        const {left, right, top, bottom} = this.bounds;
        if (point.x < left || point.x > right || point.y < top || point.y > bottom) return this.hide();
        let index = this.nearest(this.samples, point.x);
        const sample = this.samples[index];
        // Allow for the visible dot of an isolated sample and half a screen pixel at line ends.
        const edge = sample.isolated ? 3 : 0.5 / matrix.a;
        if (point.x < sample.left - edge || point.x > sample.right + edge) return this.hide();
        const peak = this.peaks[this.nearest(this.peaks, point.x)];
        if (peak && peak.run === sample.run && Math.abs(peak.x - point.x) * matrix.a <= 4) {
            index = peak.index;
        }
        this.show(index);
    }

    show(index) {
        if (index === this.index) return;
        const pick = this.host.querySelector('.chart-pick');
        const marker = pick.nextElementSibling;
        const sample = this.samples[index];
        const label = this.label(sample);
        const line = marker.querySelector('line'), dot = marker.querySelector('circle');
        line.setAttribute('x1', sample.x);
        line.setAttribute('x2', sample.x);
        dot.setAttribute('cx', sample.x);
        dot.setAttribute('cy', sample.y);
        const {left, right, top} = this.bounds;
        const labelGroup = marker.querySelector('.chart-cursor-label');
        const labelBox = labelGroup.querySelector('rect');
        const width = labelBox.width.baseVal.value;
        const gap = 10;
        const labelX = sample.x + gap + width <= right ? sample.x + gap : sample.x - gap - width;
        labelGroup.setAttribute('transform',
            `translate(${Math.max(left + 24, labelX)} ${top - labelBox.height.baseVal.value - 6})`);
        marker.querySelector('text').textContent = label;
        marker.setAttribute('visibility', 'visible');
        pick.setAttribute('aria-valuenow', index + 1);
        pick.setAttribute('aria-valuetext', label);
        this.index = index;
    }

    hide() {
        this.host.querySelector('.chart-cursor')?.setAttribute('visibility', 'hidden');
        this.index = -1;
    }

    onKey(event) {
        if (!event.target.matches('.chart-pick')) return;
        const last = this.samples.length - 1;
        const current = Number(event.target.getAttribute('aria-valuenow')) - 1;
        const next = {
            ArrowLeft: current - 1, ArrowDown: current - 1,
            ArrowRight: current + 1, ArrowUp: current + 1,
            Home: 0, End: last
        };
        if (event.key === 'Escape') this.hide();
        if (!Object.hasOwn(next, event.key)) return;
        event.preventDefault();
        this.show(Math.min(last, Math.max(0, next[event.key])));
    }
}
