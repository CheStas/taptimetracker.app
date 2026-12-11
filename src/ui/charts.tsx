// The Summary's Trend (a line chart of tracked time: per day or as a running total, or a day's time so far over the
// clock; by activity or by the options of a dimension, and the activities of one option) and its weekday × hour heat map.
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { activityById, setSetting, state } from '../state.ts';
import { slotColor } from '../theme.ts';
import {
  dailySeries, cumulate, intradaySeries, valueAt, hourSteps, hourHeat, totalsBy, weekRows, periodLength, dayDate,
  WEEK_ROWS_AFTER, type DayNum, type DayStats, type Period, type PeriodStats,
} from '../stats.ts';
import { fmtClock, fmtDayShort, fmtHM, fmtHours } from './util.ts';
import { Icon } from './icons.tsx';
import { intlLocale, t } from '../i18n.ts';
import type { Grouping, NameOf } from './summary.tsx';

const HOUR = 3600000;
const pad = (n: number) => String(n).padStart(2, '0');
const fmtMD = (n: DayNum) => dayDate(n).toLocaleDateString(intlLocale(), { month: 'short', day: 'numeric' });
const fmtDow = (n: DayNum) => dayDate(n).toLocaleDateString(intlLocale(), { weekday: 'short' });
/** Day number 3 (1970-01-04) is a Sunday, so 3 + w is weekday w. */
const weekdayName = (w: number, style: 'short' | 'long') => dayDate(3 + w).toLocaleDateString(intlLocale(), { weekday: style });
/** Axis labels: whole hours as "6h", quarter hours as "45m". */
const fmtAxis = (ms: number) => (ms % HOUR ? fmtHM(ms) : t('summary.donutHours', { h: ms / HOUR }));

/** The width of an element, followed as it resizes (0 before the first layout). */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current!;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

const Head = ({ title, hint, extra }: { title: ComponentChildren; hint?: ComponentChildren; extra?: ComponentChildren }) => (
  <div class="card-head"><h2>{title}</h2>{hint && <span class="card-hint">{hint}</span>}{extra}</div>
);

// ---------- trend ----------

/** One point of a period's line: a day, or a week on a long range in Per day. */
interface Bucket {
  from: DayNum;
  to: DayNum;
  byActivity: Map<string, number>;
}

export function Trend({ period, stats, g, nameOf, weekStart, today }: {
  period: Period; stats: PeriodStats; g: Grouping; nameOf: NameOf; weekStart: number; today: DayNum;
}) {
  const mode = state.profile.settings.summaryTrend ?? 'daily';
  const isDay = period.kind === 'day';
  // With a dimension: the option whose activities are shown (null = the options themselves).
  const [drill, setDrill] = useState<string | null>(null);
  const [hi, setHi] = useState<string | null>(null);
  // The x under the pointer: a time on a Day, else a bucket index.
  const [hx, setHx] = useState<number | null>(null);
  const [ref, width] = useWidth();
  useEffect(() => {
    setDrill(null);
    setHi(null);
  }, [g.dim?.id]);
  useEffect(() => setHx(null), [period.from, period.to, mode]);

  const inDrill = Boolean(g.dim) && drill !== null && [...stats.byActivity.keys()].some((id) => g.keyOf(id) === drill);
  const keep = (id: string) => !inDrill || g.keyOf(id) === drill;
  const keyOf = inDrill ? (id: string) => id : g.keyOf;
  const nameK = (k: string) => (g.dim && !inDrill ? g.name(k) : nameOf(k, null));
  const colorK = (k: string) => (inDrill ? slotColor(activityById(k)?.colorSlot ?? 0) : g.color(k));
  const order = totalsBy(new Map([...stats.byActivity].filter(([id]) => keep(id))), keyOf).map(([k]) => k);

  let xs: number[];
  let lines: Map<string, number[]>;
  // Every point of the period (for the width and the labels); the line covers those up to today, like a price chart:
  // days still to come are not zeros.
  let slots: Bucket[] = [];
  if (isDay) {
    ({ xs, series: lines } = intradaySeries(stats.days[0].pieces.filter((p) => keep(p.activityId)), keyOf));
  } else {
    slots = mode === 'daily' && periodLength(period) > WEEK_ROWS_AFTER
      ? weekRows(stats.days, weekStart)
      : stats.days.map((d) => ({ from: d.day, to: d.day, byActivity: d.byActivity }));
    const shown = slots.filter((b) => b.from <= today);
    lines = dailySeries(shown.map((b) => ({ byActivity: new Map([...b.byActivity].filter(([id]) => keep(id))) })), keyOf);
    if (mode === 'cumulative') for (const [k, ys] of lines) lines.set(k, cumulate(ys));
    xs = shown.map((_, i) => i);
  }
  const total = xs.map((_, i) => order.reduce((sum, k) => sum + (lines.get(k)?.[i] ?? 0), 0));
  // Without a pointer: each line's figure for the whole period (Per day adds its days up; the rest end on it).
  const periodValue = (ys: number[]) => (!isDay && mode === 'daily' ? ys.reduce((a, b) => a + b, 0) : ys[ys.length - 1] ?? 0);
  const at = (ys: number[]) => (hx === null ? periodValue(ys) : isDay ? valueAt(xs, ys, hx) : ys[hx] ?? 0);

  const phone = width > 0 && width < 520;
  const H = phone ? 190 : 230;
  const padL = 44, padR = 14, padT = 10, padB = 26;
  const iw = Math.max(width - padL - padR, 1);
  const ih = H - padT - padB;
  const x0 = xs[0] ?? 0;
  const x1 = isDay ? xs[xs.length - 1] ?? 0 : slots.length - 1;
  const px = (x: number) => padL + (x1 === x0 ? iw / 2 : ((x - x0) / (x1 - x0)) * iw);
  const grid = hourSteps(Math.max(...total, 1));
  const yMax = grid[grid.length - 1];
  const py = (v: number) => padT + ih - (v / yMax) * ih;
  const path = (ys: number[]) => xs.map((x, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)},${py(ys[i]).toFixed(1)}`).join('');
  const area = xs.length ? `${path(total)}L${px(xs[xs.length - 1]).toFixed(1)},${py(0)}L${px(x0).toFixed(1)},${py(0)}Z` : '';

  const bucketLabel = (b: Bucket) => (b.from === b.to ? fmtDayShort(dayDate(b.from).getTime()) : `${fmtMD(b.from)} – ${fmtMD(b.to)}`);
  const xTicks: { x: number; label: string }[] = [];
  if (isDay) {
    const spanH = (x1 - x0) / HOUR;
    const step = [1, 2, 3, 4, 6].find((s) => (spanH / s) * 56 <= iw) ?? 6;
    for (let x = Math.ceil(x0 / HOUR) * HOUR; x <= x1; x += HOUR) {
      if (new Date(x).getHours() % step === 0) xTicks.push({ x, label: fmtClock(x) });
    }
  } else if (slots.length) {
    const n = slots.length;
    const fits = Math.max(2, Math.floor(iw / 64));
    const short = n <= 7 && period.kind !== 'custom';
    const count = Math.min(n, fits);
    for (let j = 0; j < count; j++) {
      const i = count === 1 ? 0 : Math.round((j * (n - 1)) / (count - 1));
      xTicks.push({ x: i, label: short ? fmtDow(slots[i].from) : fmtMD(slots[i].from) });
    }
  }

  const onMove = (e: PointerEvent) => {
    const r = (e.currentTarget as SVGElement).getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left - padL) / iw));
    setHx(isDay ? x0 + f * (x1 - x0) : Math.min(Math.round(f * (slots.length - 1)), xs.length - 1));
  };
  const multi = order.length > 1;
  const hoverLabel = hx === null ? null : isDay ? fmtClock(hx) : slots[hx] && bucketLabel(slots[hx]);
  const hint = hoverLabel
    ? <span class="strong">{hoverLabel} · {fmtHours(at(total))}</span>
    : g.dim && !inDrill ? t('summary.tapOption') : t(isDay ? 'summary.trendDay' : 'summary.trendHint');
  const hiCls = (k: string) => (hi === k ? ' hi' : hi ? ' lo' : '');

  return (
    <section class="card trend-card" aria-label={t('summary.trend')}>
      <Head
        title={<>{t('summary.trend')} <span class="muted">· {inDrill ? g.name(drill!) : g.dim?.name ?? t('summary.activity')}</span></>}
        hint={hint}
        extra={!isDay && (
          <span class="segmented share-chart" role="group" aria-label={t('summary.trend')}>
            {(['daily', 'cumulative'] as const).map((m) => (
              <button key={m} class="seg small" aria-pressed={mode === m} onClick={() => setSetting('summaryTrend', m)}>{t(`summary.trendModes.${m}`)}</button>
            ))}
          </span>
        )}
      />
      <div ref={ref} class="trend" style={{ height: `${H}px` }}>
        {width > 0 && xs.length > 0 && (
          <svg
            width={width} height={H} role="img" aria-label={t('summary.trend')}
            onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={(e) => e.pointerType === 'mouse' && setHx(null)}
          >
            <defs>
              <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: 'var(--text)', stopOpacity: 0.16 }} />
                <stop offset="1" style={{ stopColor: 'var(--text)', stopOpacity: 0 }} />
              </linearGradient>
            </defs>
            {grid.map((v) => (
              <g key={v} class="trend-grid">
                <line x1={padL} x2={padL + iw} y1={py(v)} y2={py(v)} />
                <text x={padL - 8} y={py(v) + 4} text-anchor="end">{fmtAxis(v)}</text>
              </g>
            ))}
            {xTicks.map(({ x, label }, i) => (
              <text key={x} class="trend-x" x={px(x)} y={H - 6}
                text-anchor={i === 0 && px(x) - padL < 24 ? 'start' : i === xTicks.length - 1 && padL + iw - px(x) < 24 ? 'end' : 'middle'}>{label}</text>
            ))}
            <path d={area} fill="url(#trend-fill)" />
            {multi && order.map((k) => (
              <path key={k} class={`trend-line${hiCls(k)}`} d={path(lines.get(k)!)} stroke={colorK(k)} />
            ))}
            <path class={`trend-line total${hi ? ' lo' : ''}`} d={path(total)} />
            {hx !== null && (
              <g class="trend-cross">
                <line x1={px(hx)} x2={px(hx)} y1={padT} y2={padT + ih} />
                {multi && order.map((k) => <circle key={k} cx={px(hx)} cy={py(at(lines.get(k)!))} r="3.5" fill={colorK(k)} />)}
                <circle cx={px(hx)} cy={py(at(total))} r="4.5" class="total-dot" />
              </g>
            )}
          </svg>
        )}
      </div>
      <div class="trend-legend">
        {inDrill && (
          <button class="pill" onClick={() => {
            setDrill(null);
            setHi(null);
          }}><span class="flip"><Icon name="chevronRight" /></span>{t('summary.allOf', { name: g.dim!.name })}</button>
        )}
        <span class="legend-chip total"><span class="sq" />{t('summary.totalCol')}<span class="num">{fmtHM(at(total))}</span></span>
        {order.map((k) => {
          const opens = Boolean(g.dim) && !inDrill;
          return (
            <button
              key={k} class={`legend-chip${hiCls(k)}`} aria-expanded={opens ? false : undefined} aria-pressed={opens ? undefined : hi === k}
              onMouseEnter={() => setHi(k)} onMouseLeave={() => setHi(null)}
              onClick={() => {
                if (opens) {
                  setDrill(k);
                  setHi(null);
                } else setHi(hi === k ? null : k);
              }}
            >
              <span class="sq" style={{ background: colorK(k) }} />
              <span class="ellipsis">{nameK(k)}</span>
              <span class="num muted">{fmtHM(at(lines.get(k) ?? []))}</span>
              {opens && <Icon name="chevronRight" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ---------- heat map: weekday × hour ----------

export function HeatMap({ days, g, nameOf, weekStart, resetHour, sub }: {
  days: DayStats[]; g: Grouping; nameOf: NameOf; weekStart: number; resetHour: number; sub?: string;
}) {
  const [only, setOnly] = useState<string | null>(null);
  useEffect(() => setOnly(null), [g.dim?.id]);
  const byActivity = new Map<string, number>();
  for (const d of days) for (const [id, ms] of d.byActivity) byActivity.set(id, (byActivity.get(id) ?? 0) + ms);
  const groups = totalsBy(byActivity, g.keyOf);
  const pick = only !== null && groups.some(([k]) => k === only) ? only : null;
  const { ms, days: count } = hourHeat(days, pick === null ? undefined : (id) => g.keyOf(id) === pick);
  const avg = (w: number, h: number) => (count[w] ? ms[w][h] / count[w] : 0);
  // Columns from the reset hour, so a day reads left to right; rows from the week start.
  const hours = Array.from({ length: 24 }, (_, i) => (resetHour + i) % 24);
  const rows = Array.from({ length: 7 }, (_, i) => (weekStart + i) % 7);
  let max = 0;
  let peak: [number, number] | null = null;
  for (const w of rows) for (const h of hours) if (avg(w, h) > max) [max, peak] = [avg(w, h), [w, h]];
  const color = pick === null ? 'var(--accent)' : g.color(pick);
  const shade = (v: number) => (v ? { background: `color-mix(in srgb, ${color} ${Math.round((0.14 + (0.86 * v) / max) * 100)}%, var(--track))` } : undefined);
  const hourText = (h: number) => `${pad(h)}:00`;
  const keyName = (k: string) => (g.dim ? g.name(k) : nameOf(k, null));
  const peakText = peak && t('summary.heatPeak', { day: weekdayName(peak[0], 'short'), time: `${hourText(peak[1])}–${hourText((peak[1] + 1) % 24)}` });

  return (
    <section class="card heat-card" aria-label={t('summary.heatmap')}>
      <Head title={<>{t('summary.heatmap')}{sub && <span class="muted"> · {sub}</span>}</>} hint={peakText ?? undefined} />
      {groups.length > 1 && (
        <span class="segmented scroll heat-filter" role="group" aria-label={g.dim?.name ?? t('summary.activity')}>
          <button class="seg small" aria-pressed={pick === null} onClick={() => setOnly(null)}>{t('summary.heatAll')}</button>
          {groups.map(([k]) => (
            <button key={k} class="seg small" aria-pressed={pick === k} onClick={() => setOnly(k)}>
              <span class="sq" style={{ background: g.color(k) }} />{keyName(k)}
            </button>
          ))}
        </span>
      )}
      <div class="heat" role="img" aria-label={`${t('summary.heatmap')}${peakText ? `, ${peakText}` : ''}`}>
        <span />
        {hours.map((h) => <span key={h} class={`heat-hour num${h % 6 && !(h % 3) ? ' sm-blank' : ''}`}>{h % 3 ? '' : pad(h)}</span>)}
        {rows.map((w) => [
          <span key={`w${w}`} class={`heat-day${count[w] ? '' : ' muted'}`}>{weekdayName(w, 'short')}</span>,
          ...hours.map((h) => {
            const v = avg(w, h);
            return (
              <span
                key={`${w}-${h}`} class={`heat-cell${count[w] ? '' : ' none'}`} style={shade(v)}
                data-tip={count[w] ? t('summary.heatCell', { day: weekdayName(w, 'long'), from: hourText(h), to: hourText((h + 1) % 24), avg: fmtHM(v), total: fmtHM(ms[w][h]) }) : undefined}
              />
            );
          }),
        ])}
      </div>
      <div class="heat-legend muted small">
        <span>{t('summary.heatHint')}</span>
        <span class="heat-scale">
          {t('summary.less')}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => <i key={f} style={f ? { background: `color-mix(in srgb, ${color} ${Math.round((0.14 + 0.86 * f) * 100)}%, var(--track))` } : undefined} />)}
          {t('summary.more')}
        </span>
      </div>
    </section>
  );
}
