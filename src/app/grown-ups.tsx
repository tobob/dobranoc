import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Settings, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { setAudioSettings, useAudioSettings } from '@/audio';
import { AppText } from '@/components/app-text';
import { ParentalGate } from '@/components/parental-gate';
import { SiteLinks } from '@/components/site-links';
import { ACCENTS, NIGHT, RADIUS } from '@/constants/ui';
import { isLowPower, setPowerMode, usePowerMode, type PowerMode } from '@/engine/power';
import { isSupported, langName, SUPPORTED, useLang, useT, type Key, type Lang } from '@/i18n';
import { animal, VOICES } from '@/story/content';
import { EVENING_LENGTH } from '@/story/evening';
import { learningWords } from '@/story/learning';
import { eveningDate, resetMemory, setMemory, syncLowPower, useMemory } from '@/story/memory';
import { tx } from '@/story/text';

/**
 * Grown-ups' area behind the parental gate: "Czego dziś się dowiedzieliśmy" ("What we learned today"; tonight's facts and skills, kept only
 * on this device), the app's language (automatic or one of SUPPORTED, each by its own name), the evening length (2 or 4
 * animals), the low-power mode, the gentle tilt parallax of the sky and a reset. More settings (lullaby, second
 * language, lock until morning — docs/CONCEPT.md §7) come later.
 *
 * At the end: "Jak to działa" ("How it works"; the evening explained for a parent; the bubbles note shows only while Mr Owl has
 * no recorded voice in the language), "O aplikacji i prywatność" ("About the app and privacy"; version, the privacy summary, the policy and code as plain text)
 * and "Na naszej stronie" ("On our website"; SiteLinks: pastelki.club pages, a notice first, then the system browser).
 * They sit last so the settings above keep their places on screen (E2E flows).
 *
 * testIDs (E2E, keep stable): grownups-screen, grownups-close, setting-lang-auto / -<lang>, setting-length-short/long,
 * setting-tilt(-on/-off), setting-lowpower(-auto/-on/-off), setting-music, setting-sounds, setting-reset,
 * grownups-how, grownups-about, grownups-site, site-* (SiteLinks).
 */
/** how long the second tap of “Zacznij od nowa” (“Start over”) waits (ms) */
const RESET_CONFIRM_MS = 6000;
/** card titles grow with the phone's text size only so far: at the largest sizes 22 pt bold broke words in two
 * (“dowiedzieliśmy”, “we learned”); 1.7× still fits the longest title word on an iPhone SE */
const TITLE_MAX_SCALE = 1.7;
const HOW: Key[] = ['grownups.how1', 'grownups.how2', 'grownups.how3', 'grownups.how4', 'grownups.howVoices', 'grownups.how5', 'grownups.how6'];

export default function GrownUps() {
  const t = useT();
  const lang = useLang();
  const mem = useMemory();
  // DEV screenshots: `-dobranocScreen grown-ups` skips the gate (never in release)
  const [open, setOpen] = useState(__DEV__ && Platform.OS === 'ios' && Settings.get('dobranocScreen') === 'grown-ups');
  const [resetDone, setResetDone] = useState(false);
  // “Zacznij od nowa” (“Start over”) asks once more; the question goes away by itself after a few seconds
  const [resetArmed, setResetArmed] = useState(false);
  useEffect(() => {
    if (!resetArmed) return;
    const id = setTimeout(() => setResetArmed(false), RESET_CONFIRM_MS);
    return () => clearTimeout(id);
  }, [resetArmed]);
  const scroll = useRef<ScrollViewInstance>(null);
  // DEV screenshots: `-dobranocScroll end` (with `-dobranocScreen grown-ups`) shows the last cards (never in release)
  useEffect(() => {
    if (open && __DEV__ && Platform.OS === 'ios' && Settings.get('dobranocScroll') === 'end') setTimeout(() => scroll.current?.scrollToEnd({ animated: false }), 600);
  }, [open]);
  const sound = useAudioSettings();
  const tonight = mem.tonight?.date === eveningDate() ? mem.tonight.animals : [];
  const skills = learningWords(tonight.flatMap((a) => a.learning), lang);
  const setLength = (length: 'short' | 'long') => setMemory((m) => ({ ...m, settings: { ...m.settings, length } }));
  const setTilt = (tilt: boolean) => setMemory((m) => ({ ...m, settings: { ...m.settings, tilt } }));
  const reducedMotion = useReducedMotion();
  const tiltOn = mem.settings.tilt ?? !reducedMotion;
  const power = usePowerMode();
  const chosenLang = isSupported(mem.settings.lang) ? mem.settings.lang : undefined;
  const setLang = (l: Lang | undefined) => setMemory((m) => ({ ...m, settings: { ...m.settings, lang: l } }));
  const hasVoices = Object.keys(VOICES[lang] ?? {}).length > 0;

  return (
    <SafeAreaView style={styles.root} testID="grownups-screen" cornerAdaptation="vertical">
      <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('grownups.back')} testID="grownups-close" style={styles.back}>
        <AppText style={styles.backText}>‹ {t('grownups.back')}</AppText>
      </Pressable>
      <ScrollView ref={scroll} contentContainerStyle={styles.body}>
        {open ? (
          <View style={styles.col}>
            <View style={styles.card}>
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE}>{t('grownups.learned')}</AppText>
              {tonight.length === 0 ? <AppText style={styles.text}>{t('grownups.nothing')}</AppText> : null}
              {tonight.map((a) => (
                <View key={a.id} style={styles.animal}>
                  <AppText style={styles.name}>{tx(animal(a.id)?.name, lang) || a.id}</AppText>
                  {a.facts.map((f) => (
                    <AppText key={f.id} style={styles.text}>
                      • {tx(f, lang)}
                      {f.check && !/^pewne/.test(f.check) ? <AppText style={styles.check}> ({t('grownups.check')})</AppText> : null}
                    </AppText>
                  ))}
                </View>
              ))}
              {skills.length ? <AppText style={styles.skills}>{t('grownups.practised', { list: skills.join(', ') })}</AppText> : null}
            </View>

            <View style={styles.card}>
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE} accessibilityRole="header">{t('grownups.language')}</AppText>
              <AppText style={styles.note} testID="setting-lang-learn">{t('grownups.langLearn')}</AppText>
              <View style={styles.list} accessibilityRole="radiogroup">
                {([undefined, ...SUPPORTED] as (Lang | undefined)[]).map((l) => {
                  const on = chosenLang === l;
                  return (
                    <Pressable
                      key={l ?? 'auto'}
                      testID={`setting-lang-${l ?? 'auto'}`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on, checked: on }}
                      accessibilityLanguage={l}
                      onPress={() => setLang(l)}
                      style={[styles.option, on && styles.pillOn]}
                    >
                      <AppText style={[styles.pillText, on && styles.pillTextOn]}>{l ? langName(l) : t('grownups.langAuto')}</AppText>
                    </Pressable>
                  );
                })}
              </View>
              <AppText style={styles.note}>{t('grownups.langNote')}</AppText>
            </View>

            <View style={styles.card}>
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE}>{t('grownups.length')}</AppText>
              <View style={styles.row}>
                {(['short', 'long'] as const).map((l) => (
                  <Pressable
                    key={l}
                    testID={`setting-length-${l}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: mem.settings.length === l }}
                    onPress={() => setLength(l)}
                    style={[styles.pill, mem.settings.length === l && styles.pillOn]}
                  >
                    <AppText style={[styles.pillText, mem.settings.length === l && styles.pillTextOn]}>{t(l === 'short' ? 'grownups.short' : 'grownups.long', { n: EVENING_LENGTH[l] })}</AppText>
                  </Pressable>
                ))}
              </View>
              <AppText style={styles.note}>{t('grownups.lengthNote')}</AppText>
            </View>

            <View style={styles.card}>
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE}>{t('grownups.tilt')}</AppText>
              <View style={styles.row} testID="setting-tilt" accessibilityRole="radiogroup">
                {([true, false] as const).map((on) => (
                  <Pressable
                    key={String(on)}
                    testID={`setting-tilt-${on ? 'on' : 'off'}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: tiltOn === on }}
                    onPress={() => setTilt(on)}
                    style={[styles.pill, tiltOn === on && styles.pillOn]}
                  >
                    <AppText style={[styles.pillText, tiltOn === on && styles.pillTextOn]}>{t(on ? 'grownups.on' : 'grownups.off')}</AppText>
                  </Pressable>
                ))}
              </View>
              <AppText style={styles.note}>{t('grownups.tiltNote')}</AppText>
            </View>

            <View style={styles.card}>
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE}>{t('grownups.power')}</AppText>
              <View style={styles.row} testID="setting-lowpower" accessibilityRole="radiogroup">
                {(['auto', 'on', 'off'] as PowerMode[]).map((m) => (
                  <Pressable
                    key={m}
                    testID={`setting-lowpower-${m}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: power === m }}
                    onPress={() => {
                      setPowerMode(m);
                      syncLowPower(isLowPower());
                    }}
                    style={[styles.pill, power === m && styles.pillOn]}
                  >
                    <AppText style={[styles.pillText, power === m && styles.pillTextOn]}>{t(m === 'auto' ? 'grownups.auto' : m === 'on' ? 'grownups.on' : 'grownups.off')}</AppText>
                  </Pressable>
                ))}
              </View>
              <AppText style={styles.note}>{t('grownups.powerNote')}</AppText>
            </View>

            <View style={styles.card}>
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE}>{t('grownups.sound')}</AppText>
              <View style={styles.row}>
                {(['music', 'sounds'] as const).map((k) => (
                  <Pressable
                    key={k}
                    testID={`setting-${k}`}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: sound[k] }}
                    onPress={() => setAudioSettings({ [k]: !sound[k] })}
                    style={[styles.pill, sound[k] && styles.pillOn]}
                  >
                    <AppText style={[styles.pillText, sound[k] && styles.pillTextOn]}>{t(k === 'music' ? 'grownups.music' : 'grownups.sounds')}</AppText>
                  </Pressable>
                ))}
              </View>
              <AppText style={styles.note}>{hasVoices ? `${t('grownups.soundNote')} ${t('grownups.soundVoices')}` : t('grownups.soundNote')}</AppText>
            </View>

            <View style={styles.card}>
              {/* a gentle second tap, no system alert (REVIEW-1.0 S2): the first tap asks, the second within a few seconds resets */}
              <Pressable
                testID="setting-reset"
                accessibilityRole="button"
                accessibilityLabel={resetArmed ? t('grownups.resetConfirm') : t('grownups.reset')}
                onPress={() => {
                  if (!resetArmed) {
                    setResetArmed(true);
                    setResetDone(false);
                    return;
                  }
                  setResetArmed(false);
                  resetMemory();
                  setResetDone(true);
                }}
                style={[styles.reset, resetArmed && styles.resetArmed]}
              >
                <AppText style={styles.resetText}>{resetArmed ? t('grownups.resetConfirm') : t('grownups.reset')}</AppText>
              </Pressable>
              <AppText style={styles.note}>{resetDone ? t('grownups.resetDone') : t('grownups.resetNote')}</AppText>
              <AppText style={styles.note}>{t('grownups.privacy')}</AppText>
            </View>

            {/* For a parent who opens this for the first time: what the evening is and where things are (DRAFT, Bob) */}
            <View style={styles.card} testID="grownups-how">
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE} accessibilityRole="header">{t('grownups.how')}</AppText>
              {HOW.map((k) => (k === 'grownups.howVoices' && hasVoices ? null : <AppText key={k} style={styles.text}>{t(k)}</AppText>))}
            </View>

            <View style={styles.card} testID="grownups-about">
              <AppText style={styles.title} maxFontSizeMultiplier={TITLE_MAX_SCALE} accessibilityRole="header">{t('grownups.about')}</AppText>
              <AppText style={styles.text}>{t('grownups.aboutVersion', { version: Constants.expoConfig?.version ?? '' })}</AppText>
              <AppText style={styles.note}>{t('grownups.aboutPrivacy')}</AppText>
              <AppText style={styles.note} selectable>{t('grownups.aboutPolicy')}</AppText>
              <AppText style={styles.note} selectable>{t('grownups.aboutCode')}</AppText>
            </View>

            <SiteLinks titleMaxScale={TITLE_MAX_SCALE} />
          </View>
        ) : (
          <ParentalGate onPass={() => setOpen(true)} onFail={() => router.back()} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: NIGHT.bg },
  back: { paddingHorizontal: 20, paddingVertical: 12, alignSelf: 'flex-start', minHeight: 44 },
  backText: { fontSize: 18, fontWeight: '600', color: NIGHT.soft },
  body: { flexGrow: 1, justifyContent: 'center', padding: 16, paddingBottom: 60 },
  col: { gap: 16, width: '100%', maxWidth: 600, alignSelf: 'center' },
  card: { backgroundColor: NIGHT.card, borderRadius: RADIUS.card, padding: 22, gap: 10, borderWidth: 1, borderColor: NIGHT.line },
  title: { fontSize: 22, fontWeight: '800', color: NIGHT.text },
  animal: { gap: 4, paddingTop: 6 },
  name: { fontSize: 18, fontWeight: '800', color: ACCENTS.plum.soft },
  text: { fontSize: 17, lineHeight: 24, color: NIGHT.soft },
  check: { fontSize: 15, color: ACCENTS.peach.soft },
  skills: { fontSize: 17, lineHeight: 24, color: NIGHT.text, fontWeight: '700', paddingTop: 6 },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  list: { gap: 10 },
  option: { paddingHorizontal: 20, paddingVertical: 14, borderRadius: RADIUS.pill, borderWidth: 2, borderColor: ACCENTS.plum.soft, minHeight: 56, justifyContent: 'center' },
  pill: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: RADIUS.pill, borderWidth: 2, borderColor: ACCENTS.plum.soft, minHeight: 48, justifyContent: 'center' },
  pillOn: { backgroundColor: ACCENTS.plum.soft },
  pillText: { fontSize: 17, fontWeight: '700', color: NIGHT.soft },
  pillTextOn: { color: NIGHT.bg },
  note: { fontSize: 15, lineHeight: 21, color: NIGHT.faint },
  reset: { alignSelf: 'flex-start', paddingHorizontal: 18, paddingVertical: 12, borderRadius: RADIUS.pill, backgroundColor: 'rgba(242, 155, 184, 0.18)', borderWidth: 1, borderColor: ACCENTS.rose.soft, minHeight: 48, justifyContent: 'center' },
  resetArmed: { backgroundColor: 'rgba(242, 155, 184, 0.34)' },
  resetText: { fontSize: 17, fontWeight: '700', color: ACCENTS.rose.soft },
});
