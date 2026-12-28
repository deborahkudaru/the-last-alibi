export interface Evidence {
  name: string
  /** Shown on the card when it is found, and in the notebook. */
  note: string
  /** The victim is pinned to the board like the suspects, under their own name. */
  person?: string
}

export const EVIDENCE = {
  victor: {
    name: 'The body',
    person: 'Victor Pam',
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

  // The Last Owambe
  'mama-lace': {
    name: 'The celebrant',
    person: 'Mama Lace',
    note: 'Morenike Coker, sixty years old today. She looks asleep. There are no wounds, but her lips are a little swollen.',
  },
  'jollof-plate': {
    name: 'Her plate of jollof',
    note: 'Half eaten. The kitchen tied a pink ribbon on it, so that nobody could mix up her plate. Under the rice there is a dusting of something red-brown.',
  },
  'pen-case': {
    name: 'Empty case',
    note: 'It was on her dressing table, open. The hollow inside is long and narrow, like a fat pen. Whatever it held is gone.',
  },
  'spray-box': {
    name: 'Spray money box',
    note: 'For all the money that people sprayed on her tonight. There is nothing in it now but one elastic band.',
  },
  'betting-slips': {
    name: 'Betting slips',
    note: 'Three of them, all lost, on the floor beside her chair. The name on them is D. COKER. They were printed at 7:40 tonight.',
  },
  bracelet: {
    name: 'Silver bracelet',
    note: 'It was under the spilled powder, with the clasp still closed. Two lines are cut into it: "GROUNDNUT. USE PEN."',
  },
  'groundnut-notice': {
    name: 'Kitchen notice',
    note: 'Written in red, and stuck where nobody can miss it: "NO GROUNDNUT. NOT EVEN ONE." The rule was for one person only: Mama Lace.',
  },
  'plate-list': {
    name: 'Plate list',
    note: 'Every plate that left the kitchen, with the time. Waiters took the others. Next to hers it says: "Celebrant, 9:20. Collected by family."',
  },
  'pepper-spoon': {
    name: 'Wooden spoon',
    note: 'The red-brown powder on it is suya pepper, which is made with groundnut. Nobody was cooking with it tonight.',
  },
  suya: {
    name: 'Hidden suya',
    note: 'Five sticks, pushed deep under the ice. The seller always adds a little paper of extra pepper. This parcel has none.',
  },
  'house-picture': {
    name: 'A house in London',
    note: 'A red brick house with a green door, and a ginger cat in the window. On the back, in Mama Lace\'s writing: "My retirement."',
  },
  transfers: {
    name: 'Bank transfers',
    note: 'Ten years of money, sent from Morenike Coker to Yinka in London. Every one of them says the same thing: "For the house."',
  },
  'bag-form': {
    name: 'Lost bag form',
    note: 'From the airline, dated Wednesday. "One suitcase, not found. Contents: house papers, and one set of green lace, sewn in Peckham."',
  },
  'torn-note': {
    name: 'Torn note',
    note: '"Tell them before the cake, or I will. Please. M." Somebody read it, tore it up, and left the pieces on the carpet.',
  },
  'aso-ebi-book': {
    name: 'Aso ebi book',
    note: 'Everybody who paid Risikat for the green lace. Sixty names, sixty sets, and not one mistake.',
  },
  'lonely-gele': {
    name: 'One pink gele',
    note: 'All the others were collected. The tag on this one says "Yinka", and it has never been tied.',
  },
  'shop-papers': {
    name: 'Papers for the shop',
    note: 'The shop in Balogun Market, given to Risikat. Morenike Coker signed it this morning and tied it with a ribbon, like a present.',
  },
  'red-book': {
    name: 'Second receipt book',
    note: 'It was hidden at the back of a shelf. The green book stops at sixty sets of lace. This one goes up to seventy-five.',
  },
  'band-video': {
    name: "The band's video",
    note: 'It shows the stage. Risikat sings from 9:30 to 9:45 and never leaves the microphone.',
  },
  'gate-photo': {
    name: 'Gate camera',
    note: 'Dapo from behind, going out into the rain with a bag. 9:33. On the back the gateman has written: "Came back 9:41, very wet."',
  },
  'souvenir-carton': {
    name: 'Heavy souvenirs',
    note: 'A carton of party mugs, with bundles of spray money pushed in between them. The notes are soaking wet.',
  },
  'medicine-pen': {
    name: 'The missing pen',
    note: "Mama Lace's medicine, never used. It was in the souvenir carton, lying on top of the money, clean and dry.",
  },
  'simi-drawing': {
    name: "Simi's drawing",
    note: 'It was under the cake table. A green person carries a plate. Simi has given them enormous white shoes.',
  },
  'big-photo': {
    name: 'The big photo',
    note: 'The dance floor at 9:36. Gbenga is dancing and Risikat is singing. Near the corridor, somebody in green walks away, with a white scarf and big white shoes.',
  },
  'peckham-lace': {
    name: 'The other green lace',
    note: 'The same lace as everybody wore, hidden between the dancers\' costumes. The label in the neck says "Sewn in Peckham".',
  },
  trainers: {
    name: 'Big white trainers',
    note: 'Pushed under the drums. They are enormous and very comfortable. A green thread is caught in one of the straps.',
  },
  'delivery-slip': {
    name: 'Delivery slip',
    note: 'From the airline. "One suitcase, found in Addis Ababa. Delivered to the hotel on Thursday. Signed for by Yinka A."',
  },
  'house-advert': {
    name: 'House for sale',
    note: 'The same red brick house, and the same cat. Mama Lace found it on a website last week, with Simi\'s help. The owners have lived there for thirty years.',
  },
} satisfies Record<string, Evidence>

export type EvidenceId = keyof typeof EVIDENCE

export function isEvidenceId(value: unknown): value is EvidenceId {
  return typeof value === 'string' && Object.hasOwn(EVIDENCE, value)
}
