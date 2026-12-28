import { paintedRoom } from '../art/painted'
import { SIMI } from './simi'
import type { Level } from './types'

/** Check every line against docs/owambe-bible.md before changing it. */
export const PARTY_KITCHEN: Level = {
  id: 'party-kitchen',
  title: 'The Party Kitchen',
  profile: { name: 'Gbenga Coker', role: "Mama Lace's husband", teaser: 'He stood at the gate himself tonight, and searched every bag.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '10:25. You are looking for somebody in green lace. The whole hall is in green lace.' },
      { text: 'So forget the lace. Follow the plate.' },
      { text: 'Mama Lace did not eat from just anywhere. One kitchen, one plate, one pink ribbon.' },
      { text: '"One of the family came for it," says the cook. "I was fighting with the rice. I only saw green lace, going out of the door."' },
      { text: 'Her husband gave this kitchen one rule tonight. Somebody broke it.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('party-kitchen')!, talk: paintedRoom('party-kitchen-talk')!, lamp: 0xdcecff, moon: { x: 1165, y: 170 } },
    light: { x: 670, y: 40 },
    blackout: {
      kind: 'smoke',
      from: 4,
      until: 8,
      startText: 'The last pot of jollof is burning! Smoke everywhere.',
      endText: 'Somebody opens the back door, and the smoke goes out.',
    },
    targets: [
      { id: 'chef-hat', label: "The cook's hat", x: 948, y: 359, size: 52 },
      { id: 'groundnut-notice', label: 'The one rule', x: 840, y: 206, size: 74, evidence: 'groundnut-notice' },
      { id: 'plantain', label: 'Bunch of plantain', x: 440, y: 512, size: 84 },
      { id: 'small-chops', label: 'Small chops', x: 566, y: 304, size: 74 },
      { id: 'pepper-spoon', label: 'Red, but not from tomato', x: 700, y: 318, size: 84, angle: 42, evidence: 'pepper-spoon' },
      { id: 'tomato-tin', label: 'An open tin', x: 428, y: 364, size: 50 },
      { id: 'wristwatch', label: 'Somebody forgot the time', x: 842, y: 330, size: 40, angle: 70 },
      { id: 'plate-list', label: 'Who took her plate?', x: 950, y: 116, size: 70, evidence: 'plate-list' },
      { id: 'umbrella', label: 'It came in from the rain', x: 1228, y: 520, size: 112, angle: 20 },
      { id: 'ladle', label: 'Ladle', x: 300, y: 516, size: 72, angle: 60 },
      { id: 'matchbox', label: 'Box of matches', x: 262, y: 468, size: 40, angle: -8 },
      // Opens the close-up, which is where the evidence is logged.
      { id: 'ice-chest', label: 'Cold, and too full', x: 1095, y: 380, size: 170, painted: true, also: [{ x: 1045, y: 430 }, { x: 1150, y: 430 }, { x: 1140, y: 310 }] },
    ],
    decoys: [
      { id: 'onion', label: 'Onion', x: 640, y: 512, size: 44 },
      { id: 'tomato', label: 'Tomato', x: 712, y: 540, size: 38 },
      { id: 'pure-water', label: 'Pure water', x: 932, y: 604, size: 54 },
      { id: 'palm-oil', label: 'Palm oil', x: 70, y: 548, size: 78 },
      { id: 'enamel-cup', label: 'Enamel cup', x: 780, y: 314, size: 42 },
    ],
  },
  closeUp: { kind: 'ice', evidence: 'suya' },
  help: SIMI['party-kitchen'],
  interrogation: {
    suspect: 'Gbenga',
    briefing: "Mama Lace's husband says no groundnut came into this building. He is grieving, and he is hiding something. He can be both.",
    opening: [
      { who: 'Gbenga', text: 'Sit down, my dear. Have they given you food? No... forgive me. That is what she would have asked you.', mood: 'calm' },
      { who: 'You', text: 'I am sorry, sir. Please tell me about her food.' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Gbenga',
            text: 'One small piece of groundnut, and her throat would close. Everybody knew it.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You looked after her well.', reply: { who: 'Gbenga', text: 'I checked every plate for forty years. Weddings, burials, aeroplanes. Every plate.', mood: 'calm' } },
              press: 'Who is everybody?',
              bluff: { say: 'Dapo says you forgot sometimes.', reply: { who: 'Gbenga', text: 'Dapo forgets his own daughter at school. I never forgot. Not once.', mood: 'angry' } },
            },
            press: { who: 'Gbenga', text: 'All of us. Dapo learned it before his ABC. Risikat, Yinka, even small Simi. It was the first rule of loving her.', mood: 'calm' },
          },
          {
            who: 'Gbenga',
            text: 'No groundnut passed that gate tonight. I stood there myself.',
            mood: 'nervous',
            brokenBy: ['suya', 'pepper-spoon'],
            approach: {
              comfort: { say: 'That is a lot of bags to search.', reply: { who: 'Gbenga', text: 'One woman had chin-chin tied inside her gele. Inside the gele! I had to respect her.', mood: 'calm' } },
              press: 'You searched everybody?',
              bluff: { say: 'The gateman told me something else.', works: true, reply: { who: 'Gbenga', text: 'The gateman? How much did he tell you? I mean... that man drinks. Nobody listens to him.', mood: 'shocked' } },
            },
            press: { who: 'Gbenga', text: 'Every bag that came in. Even the pastor\'s. He is still not talking to me.', mood: 'nervous' },
          },
          {
            who: 'Gbenga',
            text: 'When the trumpet started, I was in the middle of the dance floor.',
            mood: 'calm',
            approach: {
              comfort: { say: 'With everybody watching? Well done, sir.', reply: { who: 'Gbenga', text: 'With this knee! I kept looking at the corridor. I wanted her to come out and laugh at me.', mood: 'broken' } },
              press: 'Why were you not with her?',
              bluff: { say: 'I heard you left the floor.', reply: { who: 'Gbenga', text: 'Then you heard it from a blind man. The photographer was standing on a chair. I posed for him!', mood: 'angry' } },
            },
            press: { who: 'Gbenga', text: 'She wanted to rest her feet before the cake. She said, go and dance, Gbenga, before your knee remembers its age.', mood: 'calm' },
          },
          {
            who: 'Gbenga',
            text: 'Tonight I did not check her plate. The first time in forty years.',
            mood: 'broken',
            approach: {
              comfort: { say: 'You could not have known.', reply: { who: 'Gbenga', text: 'That is what people say to a man who should have known.', mood: 'broken' } },
              press: 'Why not tonight?',
              bluff: { say: 'The cook saw you in here.', works: true, effect: 'Your bluff worked. He was in this kitchen, and he does not want you to know why.', reply: { who: 'Gbenga', text: 'For ice! I came in for ice. A man can come in for ice.', mood: 'shocked' } },
            },
            press: { who: 'Gbenga', text: 'There was the rule, and there was the ribbon. I thought, for one night, let me be a husband at a party.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'There is suya pepper on that spoon, sir. And there are five sticks of suya under the ice. Suya is made with groundnut.' },
          { who: 'Gbenga', text: 'Please. Please, not so loud.', mood: 'shocked' },
          { who: 'Gbenga', text: 'I bought six, from the man at the gate. Nine o\'clock. Forty years without suya in my own house, and I wanted one.', mood: 'nervous' },
          { who: 'Gbenga', text: 'I ate one. Then, like a fool, I went to her and kissed her cheek.', mood: 'broken' },
          { who: 'Gbenga', text: 'Forty years I checked every plate for her. And I killed her with a kiss.', mood: 'broken' },
          { who: 'You', text: 'When did you kiss her?' },
          { who: 'Gbenga', text: 'Five past nine. She pushed me away. She said I smelled of smoke.', mood: 'nervous' },
          { who: 'You', text: 'And at twenty past nine she was well enough to be hungry. Groundnut does not wait that long, sir.' },
          { who: 'You', text: 'There was red pepper under her rice. Somebody mixed it in. A kiss does not need a spoon.' },
          { who: 'Gbenga', text: 'Under her rice? But the pepper was in my parcel, in its own small paper. I never opened it.', mood: 'shocked' },
          { who: 'You', text: 'It is not there now. Somebody took the pepper and left you the meat.' },
          { who: 'Gbenga', text: 'Then somebody saw me hide it. I heard a laugh behind me, and I did not turn round. I was ashamed.', mood: 'nervous' },
          { who: 'Gbenga', text: 'You could have let me go on believing it was me. Thank you. So hear this: after nine o\'clock my wife went quiet. She was never quiet.', mood: 'calm', when: 'trusting' },
          { who: 'Gbenga', text: 'You let an old man say that aloud before you told him the truth. Remember it when you are old.', mood: 'angry', when: 'hurt' },
          { who: 'Simi', text: 'It was not Grandpa with the plate. Grandpa\'s shoes are shiny.' },
          { who: 'Gbenga', text: 'Talk to Yinka. Those two told each other everything. If somebody was angry with my wife, Yinka will know.', mood: 'calm' },
        ],
      },
    ],
    wrong: {
      'groundnut-notice': { who: 'Gbenga', text: 'I wrote that one myself. In red, so that nobody can say they did not see it.', mood: 'calm' },
      'plate-list': { who: 'Gbenga', text: 'Family? Tonight the whole of Surulere is calling itself family. Which one?', mood: 'nervous' },
      'jollof-plate': { who: 'Gbenga', text: 'She did not finish it. She always finished it.', mood: 'broken' },
      'pen-case': { who: 'Gbenga', text: 'That is for her pen. It should be in her handbag. Why is it empty?', mood: 'shocked' },
      bracelet: { who: 'Gbenga', text: 'I bought her that. She called it her dog collar, and she never took it off.', mood: 'broken' },
      'betting-slips': { who: 'Gbenga', text: 'Dapo again. I have paid more for football than some of the clubs have.', mood: 'angry' },
      'spray-box': { who: 'Gbenga', text: 'Money! Who is thinking about money tonight?', mood: 'angry' },
      'mama-lace': { who: 'Gbenga', text: 'No. Please. Let me remember her dancing.', mood: 'broken' },
    },
    wrongDefault: { who: 'Gbenga', text: 'My dear, I was a banker for thirty years. That does not prove anything.', mood: 'calm' },
    shutDown: 'My wife is lying in that room, and you are guessing. Come back when you are sure.',
  },
  ending: {
    headline: 'A kiss does not need a spoon',
    lead: "Gbenga did not kill her. Somebody took the pepper from his suya and mixed it under her rice.",
    question: 'Everybody who loved her knew what groundnut would do. So who stopped loving her?',
  },
}
