// The app footer at the bottom of every page: the privacy note, about, links, and the quick settings (theme, main
// screen and keep the screen on). Shown with Settings → Main screen → Show the footer.
import { AboutLinks, MainScreenSwitch, PrivacyNote, ScreenSwitch, ThemeSwatches, VERSION, currentTheme, layoutName, sitePage, wakeLockAvailable } from './about.tsx';
import { Logo } from './icons.tsx';
import { useAppState } from './hooks.tsx';
import { t } from '../i18n.ts';

export function Footer({ onSettings }: { onSettings: (section?: string) => void }) {
  const { showFooter, layout, keepAwake } = useAppState().profile.settings;
  // Without the footer the page still ends in some room, so it can always be scrolled (the phone's browser bars).
  if (!showFooter) return <div class="end-space" />;
  return (
    <footer id="footer" class="app-footer">
      <PrivacyNote><button class="lnk lnk-muted" onClick={() => onSettings('backup')}>{t('footer.export')}</button></PrivacyNote>
      <div class="about">
        {/* Logo and name as in the site's header, linking to its home page. */}
        <a class="brand" href={sitePage('')}><Logo /><strong>Tap Time Tracker</strong></a>
        <span class="muted">{t('footer.tagline')}</span>
        <span class="muted num small">{VERSION}</span>
      </div>
      <nav aria-label={t('about.label')} class="links"><AboutLinks variant="footer" /></nav>
      <div class="quick">
        <div class="theme-switch" role="group" aria-label={t('footer.theme')}>
          <span class="muted theme-head"><span>{t('footer.theme')} · <strong>{currentTheme().name}</strong></span></span>
          <ThemeSwatches />
        </div>
        <div class="theme-switch" role="group" aria-label={t('footer.mainScreen')}>
          <span class="muted theme-head"><span>{t('footer.buttons')} · <strong>{layoutName(layout)}</strong></span></span>
          <MainScreenSwitch />
        </div>
        <div class="theme-switch" role="group" aria-label={t('settings.device.awake')}>
          <span class="muted theme-head">
            <span>{t('footer.screen')} · <strong>{t(!wakeLockAvailable() ? 'settings.device.awakeUnavailable' : keepAwake ? 'footer.screenOn' : 'footer.screenOff')}</strong></span>
          </span>
          <ScreenSwitch />
        </div>
        <button class="lnk lnk-muted more-settings" onClick={() => onSettings('appearance')}>{t('footer.more')}</button>
      </div>
    </footer>
  );
}
