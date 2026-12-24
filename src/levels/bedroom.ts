import { bedroomSvg } from '../art/bedroom'
import type { Level } from './types'

export const BEDROOM: Level = {
  id: 'bedroom',
  title: 'The Bedroom',
  profile: { name: 'Elizabeth Pam', role: "Victor's wife", teaser: 'Her husband is dead. She wants to know how long this will take.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '10:20. Emmanuel has gone quiet. That is new.' },
      { text: 'Elizabeth Pam has not cried in front of anyone. She has asked you one question: "How long will this take?"' },
      { text: 'She says she was resting when her husband died.' },
      { text: 'Her bedroom is at the end of the corridor.' },
    ],
  },
  search: {
    art: bedroomSvg,
    light: { x: 936, y: 400 },
    blackout: {
      kind: 'flicker',
      from: 4,
      until: 9,
      startText: 'The bulb is dying. Look quickly!',
      endText: 'You tighten the bulb.',
    },
    targets: [
      { id: 'ankara', label: 'Folded Ankara', x: 762, y: 398, size: 84 },
      { id: 'perfume', label: 'Perfume', x: 1026, y: 404, size: 54 },
      { id: 'gele', label: 'Gele', x: 150, y: 78, size: 92 },
      { id: 'suitcase', label: 'Ready to travel', x: 610, y: 566, size: 124, evidence: 'suitcase' },
      { id: 'coral-beads', label: 'Coral beads', x: 1204, y: 262, size: 70 },
      { id: 'lease', label: 'A new address', x: 452, y: 404, size: 62, angle: -16, evidence: 'lease' },
      { id: 'bible', label: 'Bible', x: 886, y: 452, size: 50 },
      { id: 'slippers', label: 'Bedroom slippers', x: 480, y: 660, size: 84 },
      { id: 'bank-slips', label: 'Money on the move', x: 1030, y: 262, size: 60, angle: 12, evidence: 'bank-slips' },
      { id: 'comb', label: 'Afro comb', x: 1200, y: 408, size: 52, angle: 20 },
      { id: 'earring', label: 'One earring', x: 742, y: 682, size: 38 },
      // Opens the torn-page close-up, which is where the evidence is logged.
      { id: 'torn', label: 'Torn to pieces', x: 948, y: 648, size: 100, painted: true },
    ],
    decoys: [
      { id: 'candle', label: 'Candle', x: 1082, y: 402, size: 56 },
      { id: 'hairbrush', label: 'Hairbrush', x: 1142, y: 416, size: 56, angle: -10 },
      { id: 'handbag', label: 'Handbag', x: 318, y: 642, size: 100 },
      { id: 'heel', label: 'High heel', x: 1180, y: 664, size: 78 },
      { id: 'wristwatch', label: 'Wristwatch', x: 596, y: 420, size: 40, angle: 50 },
    ],
  },
  closeUp: { kind: 'torn', evidence: 'torn-page' },
  interrogation: {
    suspect: 'Elizabeth',
    briefing: 'Elizabeth is not afraid of you. She has a story behind her story, and another one behind that. Be ready to catch her three times.',
    opening: [
      { who: 'Elizabeth', text: 'You have been in my bedroom. I hope you enjoyed yourself.', mood: 'calm' },
      { who: 'You', text: 'I am sorry about your husband, Mrs Pam.' },
      { who: 'Elizabeth', text: 'Everybody is sorry. Ask your questions.', mood: 'calm' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Elizabeth',
            text: 'A little after eight I heard Joshua shouting in the study. Then it went quiet.',
            mood: 'calm',
            press: { who: 'Elizabeth', text: 'He was crying, not only shouting. Write that down as well.', mood: 'nervous' },
          },
          {
            who: 'Elizabeth',
            text: 'I was already in bed when the light went. I stayed there, resting.',
            mood: 'calm',
            brokenBy: ['suitcase'],
            press: { who: 'Elizabeth', text: 'In the dark, yes. What else does one do in the dark?', mood: 'angry' },
          },
          {
            who: 'Elizabeth',
            text: 'I heard nothing else. Only footsteps in the corridor.',
            mood: 'calm',
            press: { who: 'Elizabeth', text: 'Abigail. I know her walk. That girl never sits down.', mood: 'calm' },
          },
          {
            who: 'Elizabeth',
            text: 'At five past nine I went out and started the generator myself.',
            mood: 'calm',
            press: { who: 'Elizabeth', text: 'It is behind the study. Not a nice walk in that haze.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'There is fresh candle wax on the clothes in your suitcase. You were not resting. You were packing in the dark.' },
          { who: 'Elizabeth', text: 'You went under my bed.', mood: 'shocked' },
          { who: 'Elizabeth', text: 'Fine. I am taking a short trip. To see my sister in Abuja.', mood: 'calm' },
        ],
      },
      {
        testimony: [
          {
            who: 'Elizabeth',
            text: 'It is a visit. Two weeks with my sister, and then home.',
            mood: 'calm',
            brokenBy: ['lease'],
            press: { who: 'Elizabeth', text: 'She has been asking me since last year. Is that suspicious too?', mood: 'angry' },
          },
          {
            who: 'Elizabeth',
            text: 'I did not want to discuss it in front of guests.',
            mood: 'calm',
            press: { who: 'Elizabeth', text: 'Victor likes an audience. I do not.', mood: 'calm' },
          },
          {
            who: 'Elizabeth',
            text: 'We were married for twenty-two years. You learn what not to ask.',
            mood: 'nervous',
            press: { who: 'Elizabeth', text: 'Where he goes. Who he pays. What happened to his brother.', mood: 'broken' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'This lease runs for two years. One occupant. You signed it in September.' },
          { who: 'Elizabeth', text: 'I was leaving him.', mood: 'broken' },
          { who: 'Elizabeth', text: 'He hid millions from me. In my own house! I was not going to beg him for it.', mood: 'angry' },
        ],
      },
      {
        testimony: [
          {
            who: 'Elizabeth',
            text: 'Leaving a husband is not the same as killing him.',
            mood: 'calm',
            press: { who: 'Elizabeth', text: 'If I wanted him dead, why would I need a lease?', mood: 'angry' },
          },
          {
            who: 'Elizabeth',
            text: 'And the money was mine to take. Victor signed those transfers himself.',
            mood: 'nervous',
            brokenBy: ['torn-page', 'bank-slips'],
            press: { who: 'Elizabeth', text: 'That is his signature. Look at it. It is perfect.', mood: 'nervous' },
          },
          {
            who: 'Elizabeth',
            text: 'By morning I would have been on the road to Abuja. That is all.',
            mood: 'broken',
            press: { who: 'Elizabeth', text: 'No scene. No shouting. He might have noticed by lunch.', mood: 'broken' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'Nobody signs exactly the same way three times. You practised his signature, then tore up the page.' },
          { who: 'Elizabeth', text: '...', mood: 'shocked' },
          { who: 'Elizabeth', text: 'If this comes out, I go to prison. He hid the money, and I am the thief.', mood: 'broken' },
          { who: 'You', text: 'That wax also tells me where you were at quarter to nine. Right here, packing.' },
          { who: 'Elizabeth', text: 'Then listen. When I went out to the generator, the study\'s veranda door was wide open. Victor never opens it in harmattan.', mood: 'nervous' },
          // Points at Abigail, who handles every letter in the house. See docs/case-bible.md.
          { who: 'Elizabeth', text: 'And only one other person could have known about those transfers. The one who opens Victor\'s letters.', mood: 'calm' },
        ],
      },
    ],
    wrong: {
      victor: { who: 'Elizabeth', text: 'Twenty-two years. Please, let somebody cover him.', mood: 'broken' },
      'whisky-glass': { who: 'Elizabeth', text: 'He poured one every night. I stopped counting.', mood: 'calm' },
      'speech-draft': { who: 'Elizabeth', text: 'An announcement! I found out about it with the guests.', mood: 'angry' },
      'pill-bottle': { who: 'Elizabeth', text: 'Those are Joshua\'s. That boy has not slept well since he was nine years old.', mood: 'nervous' },
      'key-register': { who: 'Elizabeth', text: 'Abigail keeps the keys. Abigail keeps everything.', mood: 'calm' },
      'trophy-mark': { who: 'Elizabeth', text: 'That ugly thing is gone? He polished it more than he spoke to me.', mood: 'calm' },
      footprints: { who: 'Elizabeth', text: 'Do those look like my feet to you?', mood: 'angry' },
      lease: { who: 'Elizabeth', text: 'That is private. Where did you get that?', mood: 'nervous' },
      'bank-slips': { who: 'Elizabeth', text: 'Those are family matters. Put them down.', mood: 'angry' },
      'torn-page': { who: 'Elizabeth', text: 'It is rubbish. That is why it was in the rubbish.', mood: 'nervous' },
    },
    wrongDefault: { who: 'Elizabeth', text: 'And how does that concern me?', mood: 'calm' },
    shutDown: 'I have buried better men than you with my silence. We are finished.',
  },
  ending: {
    headline: 'A thief, but not a killer',
    lead: 'Elizabeth stole from Victor, but the candle wax gives her an alibi.',
    question: 'Who opened the veranda door? And who opens the letters?',
  },
}
