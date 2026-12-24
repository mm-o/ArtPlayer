import Component from './utils/component';
import { clamp, append, addClass, removeClass, createElement, includeFromEvent, tooltip } from './utils';

const MODE = { timestamp: 'timestamp', loop: 'loop' };
const NUDGE_STEPS = [-5, -1, -0.5, 0.5, 1, 5];
const JUMP_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';

const num = (value, fallback = 0) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
};

const round1 = (value) => Math.round(num(value) * 10) / 10;

function formatTime(seconds) {
    const s = Math.max(0, round1(seconds));
    const whole = Math.floor(s);
    const tenths = Math.round((s - whole) * 10);
    const h = Math.floor(whole / 3600);
    const m = Math.floor((whole % 3600) / 60);
    const sec = whole % 60;
    const pad = (v) => (v < 10 ? `0${v}` : String(v));
    const base = h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
    return tenths > 0 ? `${base}.${tenths}` : base;
}

function parseTime(raw) {
    const text = String(raw || '').trim().replace(/：/g, ':');
    if (!text) return null;
    if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
    const parts = text.split(':');
    if (parts.length < 2 || parts.length > 3) return null;
    const values = parts.map(Number);
    if (values.some((v) => !Number.isFinite(v) || v < 0)) return null;
    return parts.length === 3 ? values[0] * 3600 + values[1] * 60 + values[2] : values[0] * 60 + values[1];
}

function formatOffset(seconds) {
    const v = round1(seconds);
    if (!v) return '0.0s';
    return `${v > 0 ? '+' : ''}${v.toFixed(1)}s`;
}

function formatSpan(seconds) {
    const v = Math.max(0, round1(seconds));
    return v >= 60 ? formatTime(v) : `${v.toFixed(1)}s`;
}

function makeButton(art, { html, text, className = '', tip = '', onClick }) {
    const $btn = createElement('button');
    $btn.type = 'button';
    addClass($btn, 'art-adj-btn');
    if (className) className.split(/\s+/).filter(Boolean).forEach((c) => addClass($btn, c));
    if (tip) tooltip($btn, art.i18n.get(tip));
    if (html) append($btn, html);
    if (text) append($btn, `<span>${art.i18n.get(text)}</span>`);
    if (onClick) {
        art.proxy($btn, 'click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            onClick(event);
        });
    }
    return $btn;
}

function makeTimeInput(art, className, onCommit) {
    const $input = createElement('input');
    $input.type = 'text';
    $input.inputMode = 'decimal';
    $input.spellcheck = false;
    addClass($input, 'art-adj-time-input');
    if (className) addClass($input, className);
    const commit = () => {
        const parsed = parseTime($input.value);
        onCommit(parsed);
    };
    art.proxy($input, 'keydown', (event) => {
        event.stopPropagation();
        if (event.key === 'Enter') {
            commit();
            $input.blur();
        } else if (event.key === 'Escape') {
            $input.blur();
        }
    });
    art.proxy($input, 'blur', commit);
    return $input;
}

export default class Adjust extends Component {
    constructor(art) {
        super(art);

        const {
            option,
            controls,
            template: { $adjusts },
        } = art;

        this.name = 'adjust';
        this.$parent = $adjusts;
        this.mode = MODE.timestamp;
        this.$root = null;
        this.$tabs = {};
        this.$ts = {};
        this.$loop = {};
        this.timestampBaseTime = null;
        this.loopDraft = null;

        if (option.timestampOffset || option.actions) {
            this.build();

            art.on('blur', () => {
                if (this.show) this.show = false;
            });

            art.on('focus', (event) => {
                const isControl = includeFromEvent(event, controls.setting);
                const isControls = includeFromEvent(event, controls.$controls);
                const isTopbar = includeFromEvent(event, art.template.$topbar);
                const isAdjust = includeFromEvent(event, this.$parent);
                if (this.show && !isControl && !isControls && !isTopbar && !isAdjust) {
                    this.show = false;
                }
            });

            art.proxy(document, 'keydown', (event) => {
                if (this.show && event.key === 'Escape') {
                    this.show = false;
                }
            });

            art.on('media:change', () => {
                this.timestampBaseTime = null;
                this.loopDraft = null;
                this.sync();
            });
            art.on('video:timeupdate', () => this.syncPlayhead());
            art.on('video:loadedmetadata', () => this.sync());
            art.on('video:durationchange', () => this.sync());
            art.on('timestampOffset', () => this.syncTimestamp());
            art.on('loopSegment:change', () => {
                if (!this.show) this.loopDraft = null;
                this.syncLoop();
            });
        }
    }

    getDuration() {
        return Math.max(0, num(this.art.duration));
    }

    getCurrentTime() {
        return Math.max(0, num(this.art.currentTime));
    }

    getTimestampOffset() {
        return round1(this.art.timestampOffset);
    }

    getTimestampBaseTime() {
        return Number.isFinite(this.timestampBaseTime) ? this.timestampBaseTime : this.getCurrentTime();
    }

    getCurrentPreviewTime() {
        return Math.max(0, round1(this.getTimestampBaseTime() + this.getTimestampOffset()));
    }

    getLoopRange() {
        const seg = this.loopDraft || this.art.loopSegment;
        const start = Number(seg?.start);
        const end = Number(seg?.end);
        if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
            return { start: Math.max(0, round1(start)), end: Math.max(0, round1(end)) };
        }
        const cur = round1(this.getCurrentTime());
        const dur = this.getDuration();
        const defaultEnd = dur > cur + 0.5 ? Math.min(dur, cur + 10) : cur + 10;
        return { start: cur, end: round1(Math.max(cur + 0.5, defaultEnd)) };
    }

    seekPreview(time) {
        const dur = this.getDuration();
        const target = dur > 0 ? clamp(time, 0, dur) : Math.max(0, time);
        this.art.currentTime = target;
    }

    bindTrackDrag($track, onMove) {
        const ratioFromEvent = (event) => {
            const rect = $track.getBoundingClientRect();
            return rect.width > 0 ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0;
        };
        this.art.proxy($track, 'pointerdown', (event) => {
            event.preventDefault();
            event.stopPropagation();
            $track.setPointerCapture?.(event.pointerId);
            const active = onMove(ratioFromEvent(event), true, event);
            const handleMove = (e) => onMove(ratioFromEvent(e), false, e, active);
            const handleUp = () => {
                window.removeEventListener('pointermove', handleMove);
                window.removeEventListener('pointerup', handleUp);
                window.removeEventListener('pointercancel', handleUp);
            };
            window.addEventListener('pointermove', handleMove);
            window.addEventListener('pointerup', handleUp);
            window.addEventListener('pointercancel', handleUp);
        });
    }

    build() {
        if (this.$root) return;
        const { art } = this;

        const $root = createElement('div');
        addClass($root, 'art-adj');

        // Header: segmented mode tabs + close
        const $header = append($root, '<div class="art-adj-header"></div>');
        const $tabs = append($header, '<div class="art-adj-tabs"></div>');
        const $tabTs = makeButton(art, {
            text: 'Timestamp',
            className: 'art-adj-tab',
            onClick: () => this.open(MODE.timestamp),
        });
        const $tabLoop = makeButton(art, {
            text: 'Loop Segment',
            className: 'art-adj-tab',
            onClick: () => this.open(MODE.loop),
        });
        append($tabs, $tabTs);
        append($tabs, $tabLoop);
        append(
            $header,
            makeButton(art, {
                html: art.icons.close,
                className: 'art-adj-close',
                tip: 'Close',
                onClick: () => {
                    this.show = false;
                },
            }),
        );
        this.$tabs = { timestamp: $tabTs, loop: $tabLoop };

        const $body = append($root, '<div class="art-adj-body"></div>');

        // ===== Timestamp Panel =====
        const $ts = append($body, '<div class="art-adj-pane"></div>');

        const $tsHero = append($ts, '<div class="art-adj-card"></div>');
        const $tsTop = append($tsHero, '<div class="art-adj-hero-row"></div>');
        const $tsInput = makeTimeInput(art, 'art-adj-time-hero', (parsed) => {
            if (parsed !== null) {
                this.setTimestampTarget(parsed, true);
            } else {
                this.syncTimestamp();
            }
        });
        const $tsUseCur = makeButton(art, {
            text: 'Use Current',
            className: 'art-adj-chip',
            onClick: () => this.setTimestampBaseTime(this.getCurrentTime()),
        });
        append($tsTop, $tsInput);
        append($tsTop, $tsUseCur);

        const $tsTrack = append($tsHero, '<div class="art-adj-track"><div class="art-adj-track-rail"></div><div class="art-adj-track-fill"></div><div class="art-adj-playhead"></div><div class="art-adj-handle"></div></div>');
        const $tsFill = $tsTrack.querySelector('.art-adj-track-fill');
        const $tsPlayhead = $tsTrack.querySelector('.art-adj-playhead');
        const $tsHandle = $tsTrack.querySelector('.art-adj-handle');
        this.bindTrackDrag($tsTrack, (ratio) => {
            const dur = this.getDuration();
            if (dur > 0) this.setTimestampTarget(round1(dur * ratio), true);
        });

        const $nudgeRow = append($ts, '<div class="art-adj-nudges"></div>');
        NUDGE_STEPS.forEach((delta) => {
            const label = `${delta > 0 ? '+' : ''}${delta}s`;
            append(
                $nudgeRow,
                makeButton(art, {
                    text: label,
                    className: 'art-adj-nudge',
                    onClick: () => this.setTimestampTarget(this.getCurrentPreviewTime() + delta, true),
                }),
            );
        });

        const $offsetRow = append($ts, '<div class="art-adj-offset-row"></div>');
        append($offsetRow, `<span class="art-adj-label">${art.i18n.get('Timestamp Offset')}</span>`);
        const $offsetCtrl = append($offsetRow, '<div class="art-adj-offset-ctrl"></div>');
        const $offsetValue = createElement('span');
        addClass($offsetValue, 'art-adj-offset-val');
        const $offsetReset = makeButton(art, {
            text: 'Reset',
            className: 'art-adj-mini',
            onClick: () => this.resetTimestamp(),
        });
        append(
            $offsetCtrl,
            makeButton(art, {
                text: '-0.5s',
                className: 'art-adj-mini',
                onClick: (e) => this.shiftTimestamp(e.shiftKey ? -0.1 : -0.5),
            }),
        );
        append($offsetCtrl, $offsetValue);
        append(
            $offsetCtrl,
            makeButton(art, {
                text: '+0.5s',
                className: 'art-adj-mini',
                onClick: (e) => this.shiftTimestamp(e.shiftKey ? 0.1 : 0.5),
            }),
        );
        append($offsetCtrl, $offsetReset);

        const $tsActions = append($ts, '<div class="art-adj-actions"></div>');
        append(
            $tsActions,
            makeButton(art, {
                text: 'Preview',
                className: 'art-adj-secondary',
                onClick: () => this.previewTimestamp(),
            }),
        );
        append(
            $tsActions,
            makeButton(art, {
                text: 'Insert Timestamp',
                className: 'art-adj-primary',
                onClick: () => this.insertTimestamp(false),
            }),
        );

        this.$ts = {
            $root: $ts,
            $input: $tsInput,
            $fill: $tsFill,
            $playhead: $tsPlayhead,
            $handle: $tsHandle,
            $offsetValue,
            $offsetReset,
        };

        // ===== Loop Segment Panel =====
        const $loop = append($body, '<div class="art-adj-pane"></div>');

        const $loopCard = append($loop, '<div class="art-adj-card"></div>');
        const $loopSummary = append($loopCard, '<div class="art-adj-summary"></div>');
        const $loopRangeText = append($loopSummary, '<span class="art-adj-range-text"></span>');
        const $loopSpanBadge = append($loopSummary, '<span class="art-adj-badge"></span>');

        const $loopTrack = append(
            $loopCard,
            '<div class="art-adj-track"><div class="art-adj-track-rail"></div><div class="art-adj-track-fill"></div><div class="art-adj-playhead"></div><div class="art-adj-handle art-adj-handle-a"></div><div class="art-adj-handle art-adj-handle-b"></div></div>',
        );
        const $loopFill = $loopTrack.querySelector('.art-adj-track-fill');
        const $loopPlayhead = $loopTrack.querySelector('.art-adj-playhead');
        const $loopHandleA = $loopTrack.querySelector('.art-adj-handle-a');
        const $loopHandleB = $loopTrack.querySelector('.art-adj-handle-b');
        this.bindTrackDrag($loopTrack, (ratio, isStart, _event, activeHandle) => {
            const dur = this.getDuration();
            if (!(dur > 0)) return 'start';
            const t = round1(dur * ratio);
            const range = this.getLoopRange();
            const which = isStart
                ? Math.abs(t - range.start) <= Math.abs(t - range.end)
                    ? 'start'
                    : 'end'
                : activeHandle;
            if (which === 'start') {
                this.setLoopStart(Math.min(t, Math.max(0, range.end - 0.1)));
                this.seekPreview(this.getLoopRange().start);
            } else {
                this.setLoopEnd(Math.max(t, range.start + 0.1));
                this.seekPreview(this.getLoopRange().end);
            }
            return which;
        });

        const buildPointRow = (labelKey, tag, onSet, onShift, onUseCurrent, onJump) => {
            const $row = append($loop, '<div class="art-adj-point"></div>');
            append($row, `<span class="art-adj-point-tag">${tag}</span>`);
            append($row, `<span class="art-adj-point-label">${art.i18n.get(labelKey)}</span>`);
            const $input = makeTimeInput(art, 'art-adj-time-compact', (parsed) => {
                if (parsed !== null) onSet(parsed);
                else this.syncLoop();
            });
            append($row, $input);
            append(
                $row,
                makeButton(art, {
                    text: '-',
                    className: 'art-adj-step',
                    tip: 'Decrease',
                    onClick: (e) => onShift(e.shiftKey ? -0.1 : -1),
                }),
            );
            append(
                $row,
                makeButton(art, {
                    text: '+',
                    className: 'art-adj-step',
                    tip: 'Increase',
                    onClick: (e) => onShift(e.shiftKey ? 0.1 : 1),
                }),
            );
            append(
                $row,
                makeButton(art, {
                    text: 'Current',
                    className: 'art-adj-chip',
                    tip: 'Use Current',
                    onClick: onUseCurrent,
                }),
            );
            append(
                $row,
                makeButton(art, {
                    html: JUMP_SVG,
                    className: 'art-adj-icon-btn',
                    tip: 'Preview',
                    onClick: onJump,
                }),
            );
            return $input;
        };

        const $startInput = buildPointRow(
            'Loop Start',
            'A',
            (v) => {
                this.setLoopStart(v);
                this.seekPreview(this.getLoopRange().start);
            },
            (d) => {
                this.shiftLoopStart(d);
                this.seekPreview(this.getLoopRange().start);
            },
            () => {
                const cur = round1(this.getCurrentTime());
                const range = this.getLoopRange();
                const end = range.end > cur + 0.1 ? range.end : round1(Math.min(this.getDuration() || cur + 10, cur + 10));
                this.loopDraft = { start: cur, end: Math.max(cur + 0.5, end) };
                this.syncLoop();
            },
            () => this.seekPreview(this.getLoopRange().start),
        );

        const $endInput = buildPointRow(
            'Loop End',
            'B',
            (v) => {
                this.setLoopEnd(v);
                this.seekPreview(this.getLoopRange().end);
            },
            (d) => {
                this.shiftLoopEnd(d);
                this.seekPreview(this.getLoopRange().end);
            },
            () => {
                const cur = round1(this.getCurrentTime());
                const range = this.getLoopRange();
                const start = cur > range.start + 0.1 ? range.start : Math.max(0, round1(cur - 10));
                this.loopDraft = { start, end: Math.max(start + 0.5, cur) };
                this.syncLoop();
            },
            () => this.seekPreview(this.getLoopRange().end),
        );

        const $loopActions = append($loop, '<div class="art-adj-actions art-adj-actions-3"></div>');
        const $loopClear = makeButton(art, {
            text: 'Clear Loop Segment',
            className: 'art-adj-ghost',
            onClick: () => this.clearLoop(),
        });
        const $loopPreview = makeButton(art, {
            text: 'Audition',
            className: 'art-adj-secondary',
            onClick: () => this.previewLoop(),
        });
        const $loopApply = makeButton(art, {
            text: 'Apply Loop Segment',
            className: 'art-adj-primary',
            onClick: () => this.applyLoop(),
        });
        append($loopActions, $loopClear);
        append($loopActions, $loopPreview);
        append($loopActions, $loopApply);

        this.$loop = {
            $root: $loop,
            $rangeText: $loopRangeText,
            $spanBadge: $loopSpanBadge,
            $fill: $loopFill,
            $playhead: $loopPlayhead,
            $handleA: $loopHandleA,
            $handleB: $loopHandleB,
            $startInput,
            $endInput,
            $clear: $loopClear,
        };

        append(this.$parent, $root);
        this.$root = $root;
        this.setMode(MODE.timestamp, false);
        this.sync();
    }

    setMode(mode, refresh = true) {
        this.mode = mode === MODE.loop ? MODE.loop : MODE.timestamp;
        if (this.$tabs.timestamp) {
            this.$tabs.timestamp.classList.toggle('art-current', this.mode === MODE.timestamp);
            this.$tabs.loop.classList.toggle('art-current', this.mode === MODE.loop);
        }
        if (this.$ts.$root) {
            this.$ts.$root.style.display = this.mode === MODE.timestamp ? 'flex' : 'none';
            this.$loop.$root.style.display = this.mode === MODE.loop ? 'flex' : 'none';
        }
        if (refresh) this.sync();
    }

    open(mode = MODE.timestamp) {
        this.setMode(mode, false);
        if (this.mode === MODE.timestamp) {
            this.timestampBaseTime = round1(this.getCurrentTime());
        } else if (this.art.loopSegment) {
            this.loopDraft = { ...this.art.loopSegment };
        }
        this.show = true;
        this.sync();
    }

    syncPlayhead() {
        if (!this.show || !this.$root) return;
        const dur = this.getDuration();
        const pct = dur > 0 ? `${clamp((this.getCurrentTime() / dur) * 100, 0, 100)}%` : '0%';
        if (this.$ts.$playhead) this.$ts.$playhead.style.left = pct;
        if (this.$loop.$playhead) this.$loop.$playhead.style.left = pct;
    }

    syncTimestamp() {
        if (!this.$ts.$input) return;
        const dur = this.getDuration();
        const preview = this.getCurrentPreviewTime();
        const offset = this.getTimestampOffset();
        if (document.activeElement !== this.$ts.$input) {
            this.$ts.$input.value = formatTime(preview);
        }
        const pct = dur > 0 ? clamp((preview / dur) * 100, 0, 100) : 0;
        this.$ts.$fill.style.width = `${pct}%`;
        this.$ts.$handle.style.left = `${pct}%`;
        this.$ts.$offsetValue.textContent = formatOffset(offset);
        this.$ts.$offsetReset.disabled = offset === 0;
        this.syncPlayhead();
    }

    syncLoop() {
        if (!this.$loop.$startInput) return;
        const { start, end } = this.getLoopRange();
        const dur = Math.max(this.getDuration(), end, 0.1);
        const startPct = clamp((start / dur) * 100, 0, 100);
        const endPct = clamp((end / dur) * 100, startPct, 100);

        this.$loop.$rangeText.textContent = `${formatTime(start)} → ${formatTime(end)}`;
        this.$loop.$spanBadge.textContent = formatSpan(end - start);
        this.$loop.$fill.style.left = `${startPct}%`;
        this.$loop.$fill.style.width = `${Math.max(0.5, endPct - startPct)}%`;
        this.$loop.$handleA.style.left = `${startPct}%`;
        this.$loop.$handleB.style.left = `${endPct}%`;

        if (document.activeElement !== this.$loop.$startInput) {
            this.$loop.$startInput.value = formatTime(start);
        }
        if (document.activeElement !== this.$loop.$endInput) {
            this.$loop.$endInput.value = formatTime(end);
        }
        this.$loop.$clear.disabled = !this.art.loopSegment && !this.loopDraft;
        this.syncPlayhead();
    }

    setTimestampTarget(target, seek = false) {
        const dur = this.getDuration();
        const nextTarget = dur > 0 ? clamp(round1(target), 0, dur) : Math.max(0, round1(target));
        this.timestampBaseTime = Math.max(0, round1(nextTarget - this.getTimestampOffset()));
        if (seek) this.seekPreview(nextTarget);
        this.syncTimestamp();
        return nextTarget;
    }

    setTimestampBaseTime(value) {
        const dur = this.getDuration();
        const next = dur > 0 ? clamp(round1(value), 0, dur) : Math.max(0, round1(value));
        this.timestampBaseTime = next;
        this.syncTimestamp();
        return next;
    }

    setTimestampOffset(value) {
        const limit = Math.max(60, this.getDuration() / 2);
        const next = clamp(round1(value), -limit, limit);
        this.art.timestampOffset = next;
        this.syncTimestamp();
        return next;
    }

    shiftTimestamp(delta) {
        return this.setTimestampOffset(this.getTimestampOffset() + delta);
    }

    resetTimestamp() {
        this.setTimestampOffset(0);
    }

    previewTimestamp() {
        return this.art.previewTimestamp(this.getTimestampOffset(), this.getTimestampBaseTime());
    }

    insertTimestamp(quick = false) {
        const currentTime = this.getTimestampBaseTime();
        const timestampOffset = this.getTimestampOffset();
        const displayTime = this.getCurrentPreviewTime();
        return this.art.captureTimestamp({
            currentTime,
            timestampOffset,
            displayTime,
            mode: quick ? 'quick' : 'insert',
            media: this.art.currentMedia || null,
        });
    }

    setLoopStart(value) {
        const dur = this.getDuration();
        const range = this.getLoopRange();
        const maxStart = Math.max(0, range.end - 0.1);
        const next = clamp(round1(value), 0, dur > 0 ? Math.min(dur, maxStart) : maxStart);
        this.loopDraft = { start: next, end: range.end };
        this.syncLoop();
        return this.loopDraft;
    }

    setLoopEnd(value) {
        const dur = this.getDuration();
        const range = this.getLoopRange();
        const minEnd = range.start + 0.1;
        const raw = Math.max(minEnd, round1(value));
        const next = dur > 0 ? clamp(raw, minEnd, Math.max(dur, minEnd)) : raw;
        this.loopDraft = { start: range.start, end: next };
        this.syncLoop();
        return this.loopDraft;
    }

    shiftLoopStart(delta) {
        return this.setLoopStart(this.getLoopRange().start + delta);
    }

    shiftLoopEnd(delta) {
        return this.setLoopEnd(this.getLoopRange().end + delta);
    }

    setLoopSegment(start, end, seek = false) {
        const nextStart = Math.max(0, round1(start));
        const nextEnd = Math.max(nextStart, round1(end));
        if (nextEnd <= nextStart) return false;
        this.art.setLoopSegment(nextStart, nextEnd, seek);
        this.loopDraft = { start: nextStart, end: nextEnd };
        this.syncLoop();
        return true;
    }

    previewLoop() {
        const { start, end } = this.getLoopRange();
        this.setLoopSegment(start, end, false);
        return this.art.previewLoopSegment(start);
    }

    applyLoop() {
        const { start, end } = this.getLoopRange();
        if (!this.setLoopSegment(start, end, false)) return null;
        return this.art.captureLoopSegment({
            loopSegment: { start, end },
            currentTime: this.getCurrentTime(),
            timestampOffset: this.getTimestampOffset(),
            mode: 'insert',
            media: this.art.currentMedia || null,
            seek: false,
        });
    }

    clearLoop() {
        this.art.clearLoopSegment();
        this.loopDraft = null;
        this.syncLoop();
    }

    sync() {
        if (!this.$root) return;
        this.setMode(this.mode, false);
        this.syncTimestamp();
        this.syncLoop();
    }
}
