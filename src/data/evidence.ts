export interface Evidence {
  name: string
  /** Shown on the card when it is found, and in the notebook. */
  note: string
}

export const EVIDENCE = {
  victor: {
    name: 'The body',
    note: 'Victor Pam, slumped over his desk. No blood that you can see, and no sign of a struggle. His woollen cap sits a little crooked.',
  },
  'whisky-glass': {
    name: 'Glass of whisky',
    note: "Within reach of Victor's hand. There is a bitter smell under the alcohol. It is poured almost to the brim.",
  },
  'speech-draft': {
    name: "Victor's speech",
    note: '"Tonight I will put right what we did." The last page is missing. A list of tonight\'s four guests is clipped to the front.',
  },
  'pill-bottle': {
    name: 'Empty pill bottle',
    note: 'Strong sleeping tablets, thrown in the study bin. The pharmacy label says J. PAM.',
  },
  'key-register': {
    name: 'Key register',
    note: 'Every spare key in the house, signed out in the same neat handwriting.',
  },
  'trophy-mark': {
    name: 'Missing trophy',
    note: 'A clean patch in the harmattan dust. Something heavy was taken from this shelf tonight. The plaque reads: PIT No. 7, FIRST ORE.',
  },
  kettle: {
    name: 'Electric kettle',
    note: 'Cold, dry, and plugged into the wall. It cannot boil anything without light.',
  },
  'kitchen-clock': {
    name: 'Kitchen clock',
    note: 'It runs on mains power, and it is exactly half an hour slow. The light was out from 8:35 to 9:05.',
  },
  'gas-cylinder': {
    name: 'Gas cylinder',
    note: 'Completely empty. The note taped to it is dated this morning: "Finished. Refill tomorrow."',
  },
  footprints: {
    name: 'Dusty footprints',
    note: "A man's smooth-soled shoes. They come in through the back door from outside, and none of them go out.",
  },
  suitcase: {
    name: 'Packed suitcase',
    note: 'Half full and pushed under the bed. Fresh candle wax has dripped on the clothes, so somebody packed it while the light was out.',
  },
  lease: {
    name: 'Abuja lease',
    note: 'A flat in Abuja, for two years. One occupant: Elizabeth Pam. Signed in September.',
  },
  'bank-slips': {
    name: 'Bank transfers',
    note: "Three transfers out of an account in Victor's name. His three signatures match exactly, down to the last curl.",
  },
  'torn-page': {
    name: 'Practice page',
    note: "Victor's signature, written twelve times. The first few are shaky. The last ones are perfect.",
  },
  'anonymous-letter': {
    name: 'Unsigned letter',
    note: 'Found in Joshua\'s jacket. "Your parents did not die in an accident. Ask your uncle who was paid to say so. Ask him tonight."',
  },
  'old-photo': {
    name: 'Old photograph',
    note: 'Victor, his brother Daniel and Emmanuel at the opening of Pit No. 7. On the back, in pencil: "Daniel wants it closed."',
  },
  diary: {
    name: "Abigail's diary",
    note: 'Very neat handwriting. Tonight reads: "Four guests, 7:00. Investigator, 9:00."',
  },
  'printer-match': {
    name: 'Printer test page',
    note: "Dated Tuesday. It has the same streak, smudge and missing line as Joshua's letter.",
  },
  'crash-file': {
    name: 'Crash file',
    note: "The police report calls the crash that killed Daniel and Ruth Pam an accident. Behind it is a mechanic's receipt, paid in cash by Emmanuel the day before.",
  },
  'casualty-list': {
    name: 'Casualty list',
    note: 'Eleven miners who died in Pit No. 7. A photo of their families is pinned to it. One name on the back: "Danjuma Gyang, with his daughter."',
  },
  'pit-warning': {
    name: 'Pit warning',
    note: '"The north wall of Pit No. 7 will not hold. Stop all work." Written across it: "Keep digging. Emmanuel."',
  },
  'buried-trophy': {
    name: 'Trophy and shoes',
    note: "Victor's missing trophy, with blood on one corner, and a man's smooth-soled shoes caked in dust. Both were hidden in the rice.",
  },
  'spare-key': {
    name: 'Second key',
    note: 'A key with a paper tag, hidden under a pillow. The tag says STORAGE, 2 of 2.',
  },
  'tea-tray': {
    name: 'Tea tray',
    note: 'Four cups of tea went out on it. There is a fifth ring, small and sticky, and it smells of whisky and tablets.',
  },
  'family-photo': {
    name: 'Papa and me',
    note: 'A man in a mining helmet with a little girl on his shoulders. On the back: "Danjuma Gyang and Abigail. First day at Pit No. 7."',
  },
  'three-letters': {
    name: 'Three letters',
    note: "Joshua's letter, the note in Emmanuel's pocket, and your own invitation. All three have the same grey streak.",
  },
} satisfies Record<string, Evidence>

export type EvidenceId = keyof typeof EVIDENCE

export function isEvidenceId(value: unknown): value is EvidenceId {
  return typeof value === 'string' && Object.hasOwn(EVIDENCE, value)
}
