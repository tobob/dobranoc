/**
 * Sound effects and music for Dobranoc. Shared contract between the parallel work streams.
 * - Mechanics, characters and scenes call `sfx(name)` at the moment something happens. The call is fire-and-forget and never throws.
 * - Scenes call `music.scene(name)`, and the audio module crossfades slowly.
 * The audio work stream replaces this stub with real playback. Keep these names stable: add new ones, don't rename.
 */

export type SfxName =
  | 'tap' // soft touch on anything interactive
  | 'pick' // a tile, blanket or item lifted (drag start)
  | 'drop' // released somewhere neutral
  | 'snap' // put in the right place (match, sequence slot, tuck)
  | 'right' // an answer found, gentle chime
  | 'hint' // "maybe another one?", very soft
  | 'count' // one counted item (pitch rises a little with n)
  | 'light' // a light or star switched on or off
  | 'stroke' // a stroke or pat
  | 'yawn' // an animal yawns (non-verbal)
  | 'sleep' // eyes close, a sleepy shimmer
  | 'whoosh' // slow transition, camera pan
  | 'star' // a single star twinkle in the night sky
  | 'shooting-star'; // a rare falling star

export type MusicScene = 'dusk' | 'story' | 'night' | 'lullaby' | 'off';

export function sfx(_name: SfxName, _opts?: { n?: number; volume?: number }): void {
  // stub: the audio work stream implements this
}

export const music = {
  scene(_name: MusicScene): void {
    // stub: the audio work stream implements this
  },
  duck(_on: boolean): void {
    // stub: lowers music under voice lines
  },
};
