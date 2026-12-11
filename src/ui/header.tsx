// The header every page shares (profile button or back + page name, Today, Now, clock, app buttons), the floating
// "Back to top" button and the hover label of timeline blocks.
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { activeSegment, activityById, firstStart, setSetting, state as appState, todayTotal } from '../state.ts';
import { DEMO } from '../db.ts';
import { slotColor } from '../theme.ts';
import { fmtDur, fmtHMS, fmtClock, fmtDayShort } from './util.ts';
import { Icon, Logo, type IconName } from './icons.tsx';
import { openModal, useAppState, useNow } from './hooks.tsx';
import { t } from '../i18n.ts';
import { wakeLockAvailable } from './about.tsx';
import { miniWindowAvailable, toggleMiniWindow, useMiniWindowOpen } from './miniWindow.tsx';

/** What the header buttons do; App passes the same object to every page. */
export interface Nav {
  /** The logo: Main, from every page. */
  onMain: () => void;
  onProfiles: () => void;
  onSettings: (section?: string) => void;
  onSummary: () => void;
  onReset: () => void;
  onFullscreen: () => void;
}

export type Page = 'main' | 'summary' | 'settings' | 'day-editor';

interface Props {
  nav: Nav;
  page: Page;
  /** Every page but Main: the page name next to the logo. */
  title?: string;
  /** Only the day editor, a page inside Summary or Settings: back to where it was opened from. */
  onBack?: () => void;
}

export function AppHeader({ nav, page, title, onBack }: Props) {
  const state = useAppState();
  const now = useNow();
  const fullscreen = useFullscreen();
  const mini = useMiniWindowOpen();
  const open = activeSegment();
  const active = open && activityById(open.activityId);
  const first = firstStart();
  // The open page's own button is marked and does nothing.
  const navButton = (to: Page, label: string, icon: IconName, fn: () => void) => (
    <button
      class={`icon round${page === to ? ' current' : ''}`} aria-label={label} title={label}
      aria-current={page === to ? 'page' : undefined} onClick={() => page !== to && fn()}
    ><Icon name={icon} /></button>
  );
  return (
    <>
      {DEMO && (
        <section class="welcome demo" aria-label={t('demo.title')}>
          <strong>{t('demo.title')}</strong>
          <span class="muted">{t('demo.text')}</span>
          <a class="got-it" href="./">{t('demo.start')}</a>
        </section>
      )}
      <header class="app-header">
        {/* The logo always goes to Main; Summary and Settings are the buttons on the right, so the pages are flat. */}
        <span class="page-title">
          <button
            class="home" aria-label={t('footer.mainScreen')} title={t('footer.mainScreen')} aria-current={page === 'main' ? 'page' : undefined}
            onClick={() => (page === 'main' ? window.scrollTo({ top: 0 }) : nav.onMain())}
          ><Logo /></button>
          {onBack && <button class="icon round" aria-label={t('common.back')} title={t('common.back')} onClick={onBack}><Icon name="back" /></button>}
          {title && <h1>{title}<span class="muted hide-sm"> · {state.profile.name}</span></h1>}
          {!title && state.profiles.length > 1 && (
            <button class="prof" aria-label={t('header.switchProfile', { name: state.profile.name })} onClick={nav.onProfiles}>
              <span class="initial">{state.profile.name.trim().charAt(0).toUpperCase()}</span>
              <span class="name hide-sm">{state.profile.name}</span>
              <Icon name="chevronDown" />
            </button>
          )}
        </span>
        <div class="stat">
          <span class="k">{t('header.today', { date: fmtDayShort(now) })}</span>
          <span class="v"><span class="num big">{fmtHMS(todayTotal(now))}</span>{first !== null && <span class="muted since">{t('header.since', { time: fmtClock(first) })}</span>}</span>
        </div>
        {/* While idle the header just says "Idle": no idle duration. */}
        <div class="stat now">
          <span class="k">{t('header.now')}</span>
          <span class="v">
            <span class="dot" style={{ background: active ? slotColor(active.colorSlot) : 'var(--line)' }} />
            <span class="now-name">{open ? active?.name ?? t('header.active') : t('header.idle')}</span>
            {open && <span class="num muted">{fmtDur(now - open.start)}</span>}
          </span>
        </div>
        <div class="header-end">
          <div class="stat clock">
            <span class="k">{t('header.clock')}</span>
            <span class="num big">{fmtClock(now)}</span>
          </div>
          <nav class="icons" aria-label={t('header.app')}>
            {navButton('summary', t('summary.title'), 'summary', nav.onSummary)}
            {navButton('settings', t('settings.title'), 'settings', () => nav.onSettings())}
            <button class="icon round hide-sm" aria-label={t('header.reset')} title={t('header.reset')} onClick={nav.onReset}><Icon name="reset" /></button>
            {miniWindowAvailable() && (
              <button
                class="icon round hide-sm" aria-pressed={mini} onClick={toggleMiniWindow}
                aria-label={t('header.miniWindow')} title={t(mini ? 'header.closeMiniWindow' : 'header.miniWindow')}
              ><Icon name="pip" /></button>
            )}
            <button class="icon round hide-sm" aria-label={t(fullscreen ? 'header.leaveFullscreen' : 'header.fullscreen')} title={t('header.fullscreen')} onClick={nav.onFullscreen}>
              <Icon name={fullscreen ? 'minimize' : 'maximize'} />
            </button>
            <button class="icon round show-sm" aria-label={t('header.moreLabel')} title={t('header.more')} onClick={() => openMoreMenu(nav, fullscreen, mini)}>
              <Icon name="more" />
            </button>
          </nav>
        </div>
      </header>
    </>
  );
}

/** Phone: Reset day, Full screen, the mini window (where available) and Keep the screen on live in a ⋯ menu (a bottom sheet). */
function openMoreMenu({ onReset, onFullscreen }: Nav, fullscreen: boolean, mini: boolean) {
  const awake = appState.profile.settings.keepAwake;
  const item = (close: () => void, icon: IconName, label: string, fn: () => void) => (
    <button class="menu-item" onClick={() => {
      close();
      fn();
    }}><Icon name={icon} />{label}</button>
  );
  openModal((close) => (
    <div class="dialog-body menu">
      <h2 class="menu-title">{t('header.more')}</h2>
      {item(close, 'reset', t('header.reset'), onReset)}
      {item(close, fullscreen ? 'minimize' : 'maximize', t(fullscreen ? 'header.leaveFullscreen' : 'header.fullscreen'), onFullscreen)}
      {miniWindowAvailable() && item(close, 'pip', t(mini ? 'header.closeMiniWindow' : 'header.miniWindow'), toggleMiniWindow)}
      {wakeLockAvailable() && (
        <button class="menu-item" role="menuitemcheckbox" aria-checked={awake} onClick={() => {
          close();
          setSetting('keepAwake', !awake);
        }}><Icon name="screen" />{t('settings.device.awake')}{awake && <span class="menu-check"><Icon name="check" /></span>}</button>
      )}
      <button class="secondary wide" onClick={close}>{t('common.cancel')}</button>
    </div>
  ), { size: 'menu', closeButton: false });
}

function useFullscreen() {
  const [on, setOn] = useState(Boolean(document.fullscreenElement));
  useEffect(() => {
    const fn = () => setOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', fn);
    return () => document.removeEventListener('fullscreenchange', fn);
  }, []);
  return on;
}

/**
 * Shown once the page has scrolled down by half a screen, or half the way down on a shorter page (on Main: the footer
 * is in view). On a touch screen the
 * buttons area can catch every swipe, so this is the way back up.
 */
export function ScrollTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    // Main scrolls only by the footer's height, so a short page needs half its scroll range instead.
    const fn = () => {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      setShown(range > 0 && window.scrollY > Math.min(window.innerHeight, range) / 2);
    };
    fn();
    window.addEventListener('scroll', fn, { passive: true });
    window.addEventListener('resize', fn);
    return () => {
      window.removeEventListener('scroll', fn);
      window.removeEventListener('resize', fn);
    };
  }, []);
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <button
      class={`scroll-top${shown ? ' shown' : ''}`} aria-label={t('header.top')} title={t('header.top')} tabIndex={shown ? 0 : -1}
      aria-hidden={!shown} onClick={() => window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })}
    ><Icon name="arrowUp" /></button>
  );
}

/**
 * The label of timeline blocks: an element with `data-tip` shows it right above itself (at once, unlike `title`, and not
 * clipped by the block). Mouse: while hovering. Touch: from the moment a finger is down on a block, following it along
 * the bar, until 1.5 s after it lifts; the tap itself still does what it does (the label is not tied to the click).
 */
export function HoverTip() {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let touching = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (el: HTMLElement | null | undefined, touch: boolean) => {
      clearTimeout(timer);
      if (!el) return setTip(null);
      const r = el.getBoundingClientRect();
      // Higher above the block for a finger, so the fingertip does not cover it.
      setTip({ text: el.dataset.tip!, x: r.left + r.width / 2, y: r.top - (touch ? 14 : 6) });
    };
    // A touch pointer stays on the element it went down on, so look up what is under the finger.
    const under = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-tip]');
    const over = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') show((e.target as Element).closest<HTMLElement>('[data-tip]'), false);
    };
    const out = (e: PointerEvent) => e.pointerType === 'mouse' && !e.relatedTarget && setTip(null);
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      const el = under(e);
      touching = Boolean(el);
      show(el, true);
    };
    const move = (e: PointerEvent) => {
      const el = touching && under(e);
      if (el) show(el, true);
    };
    const up = () => {
      if (!touching) return;
      touching = false;
      timer = setTimeout(() => setTip(null), 1500);
    };
    const hide = () => {
      clearTimeout(timer);
      touching = false;
      setTip(null);
    };
    const events: [string, EventListener][] = [
      ['pointerover', over as EventListener], ['pointerout', out as EventListener], ['pointerdown', down as EventListener],
      ['pointermove', move as EventListener], ['pointerup', up], ['pointercancel', hide],
    ];
    for (const [type, fn] of events) document.addEventListener(type, fn);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      clearTimeout(timer);
      for (const [type, fn] of events) document.removeEventListener(type, fn);
      window.removeEventListener('scroll', hide);
    };
  }, []);
  // Centered over the block, kept 8 px inside the window.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !tip) return;
    const w = el.offsetWidth;
    el.style.left = `${Math.max(8, Math.min(tip.x - w / 2, innerWidth - w - 8))}px`;
  }, [tip]);
  if (!tip) return null;
  return <div ref={ref} class="hover-tip" role="tooltip" style={{ top: `${tip.y}px` }}>{tip.text}</div>;
}
