/**
 * Our pages on pastelki.club, for the grown-ups' area only (it sits behind the parental gate, Kids category 1.3):
 * Pastelki's home page and this app's support, privacy policy and terms. A tap first shows a short notice that the
 * page opens in the browser, outside the app (Cancel / Open); only Open hands the address to the system browser
 * (Linking). The app itself still never connects to anything, and nothing is counted.
 *
 * "Check for updates" (Bob 2026-12-18, instead of an update popup): the same notice, then this app's own store page
 * (App Store / Google Play) with Linking. No version check over the network, no update SDK; the row only shows the
 * installed version.
 *
 * Site languages: the app pages exist in Polish and English (others 301 to English), the home page in all 17.
 *
 * DEV (iOS): `-dobranocSite <home|support|privacy|terms>` opens with that notice up (screenshots).
 *
 * testIDs (E2E): site-home, site-support, site-privacy, site-terms, site-update, site-notice, site-open, site-cancel.
 */
import { useState } from 'react';
import Constants from 'expo-constants';
import { Linking, Modal, Platform, Pressable, Settings, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ACCENTS, NIGHT, RADIUS } from '@/constants/ui';
import { useLang, useT, type Key } from '@/i18n';

const SITE = 'https://pastelki.club';
const APP_PAGE_LANGS = ['pl', 'en'];

export function siteUrls(lang: string) {
  const app = `${SITE}/${APP_PAGE_LANGS.includes(lang) ? lang : 'en'}/apps/dobranoc`;
  return { home: `${SITE}/${lang}/`, support: `${app}/support`, privacy: `${app}/privacy`, terms: `${app}/terms` };
}

/** this app's own store page (no tracking parameters) */
const STORE_URL = Platform.OS === 'ios' ? 'https://apps.apple.com/app/id6845745393' : 'https://play.google.com/store/apps/details?id=com.tobob.dobranoc';

const LINKS: { id: keyof ReturnType<typeof siteUrls>; key: Key }[] = [
  { id: 'home', key: 'site.home' },
  { id: 'support', key: 'site.support' },
  { id: 'privacy', key: 'site.privacy' },
  { id: 'terms', key: 'site.terms' },
];

export function SiteLinks({ titleMaxScale }: { titleMaxScale?: number }) {
  const t = useT();
  const urls = siteUrls(useLang());
  // DEV screenshots: `-dobranocSite support` opens with that link's notice up (never in release)
  const [pending, setPending] = useState<string | null>(() => {
    const id = __DEV__ && Platform.OS === 'ios' ? (Settings.get('dobranocSite') as string | undefined) : undefined;
    return id && id in urls ? urls[id as keyof typeof urls] : null;
  });
  const store = pending === STORE_URL;
  const open = () => {
    const url = pending;
    setPending(null);
    if (url) Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.card} testID="grownups-site">
      <AppText style={styles.title} maxFontSizeMultiplier={titleMaxScale} accessibilityRole="header">{t('site.title')}</AppText>
      {LINKS.map(({ id, key }) => (
        <Pressable key={id} onPress={() => setPending(urls[id])} accessibilityRole="link" testID={`site-${id}`} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <AppText style={styles.linkText}>{t(key)}</AppText>
          <AppText style={styles.arrow}>↗</AppText>
        </Pressable>
      ))}
      <Pressable onPress={() => setPending(STORE_URL)} accessibilityRole="link" testID="site-update" style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
        <View style={styles.linkBody}>
          <AppText style={styles.updateText}>{t('site.update')}</AppText>
          <AppText style={styles.version}>{t('site.version', { version: Constants.expoConfig?.version ?? '' })}</AppText>
        </View>
        <AppText style={styles.arrow}>↗</AppText>
      </Pressable>
      <Modal visible={!!pending} transparent animationType="fade" onRequestClose={() => setPending(null)} supportedOrientations={['portrait', 'landscape']}>
        <View style={styles.backdrop}>
          <View style={styles.notice} testID="site-notice" accessibilityViewIsModal>
            <AppText style={styles.title} accessibilityRole="header">{t(store ? 'site.storeTitle' : 'site.leaveTitle')}</AppText>
            <AppText style={styles.text}>
              {t(store ? (Platform.OS === 'ios' ? 'site.storeIos' : 'site.storeAndroid') : Platform.OS === 'ios' ? 'site.leaveIos' : 'site.leaveAndroid', { url: (pending ?? '').replace(/^https:\/\//, '') })}
            </AppText>
            <View style={styles.row}>
              <Pressable onPress={() => setPending(null)} accessibilityRole="button" testID="site-cancel" style={({ pressed }) => [styles.button, styles.cancel, pressed && styles.pressed]}>
                <AppText style={styles.cancelText}>{t('gate.cancel')}</AppText>
              </Pressable>
              <Pressable onPress={open} accessibilityRole="button" testID="site-open" style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
                <AppText style={styles.buttonText}>{t('site.open')}</AppText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: NIGHT.card, borderRadius: RADIUS.card, padding: 22, gap: 10, borderWidth: 1, borderColor: NIGHT.line },
  title: { fontSize: 22, fontWeight: '800', color: NIGHT.text },
  text: { fontSize: 17, lineHeight: 24, color: NIGHT.soft },
  link: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, borderRadius: RADIUS.pill, borderWidth: 2, borderColor: ACCENTS.plum.soft },
  linkText: { flex: 1, fontSize: 17, fontWeight: '700', color: NIGHT.soft },
  linkBody: { flex: 1, paddingVertical: 8 },
  updateText: { fontSize: 17, fontWeight: '700', color: NIGHT.soft },
  version: { fontSize: 14, color: NIGHT.faint },
  arrow: { fontSize: 17, fontWeight: '700', color: NIGHT.faint },
  pressed: { opacity: 0.7 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.55)', justifyContent: 'center', padding: 24 },
  notice: { width: '100%', maxWidth: 460, alignSelf: 'center', backgroundColor: NIGHT.bg, borderRadius: RADIUS.card, padding: 22, gap: 12, borderWidth: 1, borderColor: NIGHT.line },
  row: { flexDirection: 'row', gap: 10, marginTop: 6 },
  button: { flex: 1, minHeight: 52, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: ACCENTS.plum.soft, paddingHorizontal: 14 },
  buttonText: { fontSize: 17, fontWeight: '800', color: NIGHT.bg },
  cancel: { backgroundColor: 'transparent', borderWidth: 2, borderColor: ACCENTS.plum.soft },
  cancelText: { fontSize: 17, fontWeight: '700', color: NIGHT.soft },
});
