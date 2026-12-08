/** English UI strings — the key list every language follows. DRAFT texts for Bob's review (docs/CONCEPT.md). */
const en = {
  strings: {
    'gate.title': 'For grown-ups',
    'gate.hold': 'Press and hold the button for 3 seconds.',
    'gate.holdButton': 'Hold',
    'gate.question': 'How much is {a} times {b}?',
    'grownups.title': 'For grown-ups',
    'grownups.back': 'Back',
    'grownups.learned': 'What we learned tonight',
    'grownups.nothing': 'Nobody has fallen asleep yet tonight. The facts will show up here after the first animal.',
    'grownups.practised': 'We practised: {list}',
    'grownups.length': 'Evening length',
    'grownups.short': 'Short · 3 animals',
    'grownups.long': 'Long · 5 animals',
    'grownups.lengthNote': 'Takes effect from the next evening.',
    'grownups.tilt': 'Move with tilt',
    'grownups.on': 'On',
    'grownups.off': 'Off',
    'grownups.tiltNote': 'The sky and the clouds shift very slightly when the phone tilts. Always off with Reduce Motion.',
    'grownups.reset': 'Start over',
    'grownups.resetNote': 'Forgets the animals met and tonight’s facts on this device.',
    'grownups.resetDone': 'Done. The valley is fresh again.',
    'grownups.privacy': 'Everything stays on this device: no internet, no ads, no tracking.',
    'grownups.check': 'to be checked',
    'a11y.owl': 'Mr Owl',
    'a11y.valley': 'The Valley of Dreams',
    'valley.title': 'The Valley of Dreams',
    'a11y.grownups': 'For grown-ups',
  },
  numbers: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
};
export type Key = keyof typeof en.strings;
export default en;
