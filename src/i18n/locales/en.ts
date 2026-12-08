/** English UI strings — the key list every language follows. DRAFT texts for Bob's review (docs/CONCEPT.md). */
const en = {
  strings: {
    'color.pink': 'Pink!',
    'color.blue': 'Blue!',
    'color.yellow': 'Yellow!',
    'edyta.goodnight': 'Goodnight…',
    'gate.title': 'For grown-ups',
    'gate.hold': 'Press and hold the button for 3 seconds.',
    'gate.holdButton': 'Hold',
    'gate.question': 'How much is {a} times {b}?',
    'grownups.title': 'For grown-ups',
    'grownups.soon': 'Settings are coming in the next version: evening length, lullaby, a second language and locking until morning.',
    'grownups.back': 'Back',
    'a11y.grownups': 'For grown-ups',
    'a11y.blanket': 'Blanket: {color}',
  },
  numbers: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
};
export type Key = keyof typeof en.strings;
export default en;
