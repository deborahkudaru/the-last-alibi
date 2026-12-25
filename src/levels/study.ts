import { studyLayers, studySvg } from '../art/study'
import type { Level } from './types'

export const STUDY: Level = {
  id: 'study',
  title: 'The Study',
  profile: { name: 'Joshua Pam', role: "Victor's nephew", teaser: 'He came here angry tonight. He will not say why.' },
  intro: {
    backdrop: 'house',
    lines: [
      { text: 'Rayfield, Jos. A December night. The harmattan is so thick that your headlights give up after two metres.' },
      { text: 'Victor Pam invited you here. He never said why.' },
      { text: '9:05. A generator coughs. The house wakes up.', lights: true },
      { text: '9:10. Inside, somebody starts shouting.', shock: true },
      { text: '"Come! Please, come! It is Oga Victor. He is not moving!"' },
    ],
  },
  search: {
    art: studySvg,
    layers: studyLayers,
    light: { x: 320, y: 420 },
    blackout: {
      kind: 'dark',
      from: 4,
      until: 8,
      startText: 'The generator is down! Use your torch.',
      endText: 'The generator is back.',
    },
    // Listed in the order they appear in the search list, six at a time.
    targets: [
      { id: 'victor', label: 'The victim', x: 560, y: 385, size: 120, painted: true, evidence: 'victor' },
      { id: 'football', label: 'Football', x: 232, y: 572, size: 62 },
      { id: 'raffia-fan', label: 'Raffia fan', x: 318, y: 262, size: 84, angle: 20 },
      { id: 'helmet', label: "Miner's helmet", x: 930, y: 28, size: 76 },
      { id: 'whisky-glass', label: 'Something to drink', x: 700, y: 440, size: 58, evidence: 'whisky-glass' },
      { id: 'gecko', label: 'Wall gecko', x: 806, y: 96, size: 60, angle: 35 },
      { id: 'speech-draft', label: 'An unfinished speech', x: 385, y: 462, size: 74, angle: -12, evidence: 'speech-draft' },
      { id: 'calabash', label: 'Calabash', x: 1196, y: 233, size: 58 },
      { id: 'pill-bottle', label: 'Something thrown away', x: 914, y: 606, size: 44, angle: 24, evidence: 'pill-bottle' },
      { id: 'wristwatch', label: 'Wristwatch', x: 668, y: 682, size: 46, angle: 30 },
      { id: 'key-register', label: 'Who holds the keys?', x: 1192, y: 432, size: 66, evidence: 'key-register' },
      // Opens the dust-wiping close-up, which is where the evidence is logged.
      { id: 'gap', label: 'A gap on the shelf', x: 1060, y: 326, size: 96, painted: true },
    ],
    decoys: [
      { id: 'reading-glasses', label: 'Reading glasses', x: 446, y: 497, size: 56, angle: -8 },
      { id: 'candle', label: 'Candle', x: 176, y: 300, size: 60 },
      { id: 'knight', label: 'Chess knight', x: 912, y: 337, size: 46 },
      { id: 'padlock', label: 'Padlock', x: 118, y: 640, size: 46, angle: -14 },
      { id: 'pen', label: 'Fountain pen', x: 628, y: 495, size: 56, angle: 12 },
      { id: 'torch', label: 'Torch', x: 1090, y: 662, size: 70, angle: -18 },
    ],
  },
  closeUp: { kind: 'dust', evidence: 'trophy-mark' },
  interrogation: {
    suspect: 'Joshua',
    briefing: "Victor's nephew says he never went near the study. Listen to his four statements. Somewhere in them is a lie you can prove.",
    opening: [
      { who: 'Joshua', text: 'You want to know where I was. Fine. Ask me.', mood: 'calm' },
      { who: 'You', text: 'Tell me about tonight. From the beginning.' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Joshua',
            text: 'I got here around seven. We ate. Nobody said much.',
            mood: 'calm',
            press: { who: 'Joshua', text: 'Uncle kept checking his watch. Like he was counting down to something.', mood: 'nervous' },
          },
          {
            who: 'Joshua',
            text: 'After dinner I sat in the living room. I stayed there.',
            mood: 'calm',
            brokenBy: ['pill-bottle'],
            press: { who: 'Joshua', text: 'Yes, the whole time! Even when the light went. Why would I lie?', mood: 'nervous' },
          },
          {
            who: 'Joshua',
            text: 'I did not enter that study tonight. Not once.',
            mood: 'nervous',
            brokenBy: ['pill-bottle'],
            press: { who: 'Joshua', text: 'I said not once. Why are you looking at me like that?', mood: 'angry' },
          },
          {
            who: 'Joshua',
            text: 'Then the light came back and Abigail was shouting. That is how I knew.',
            mood: 'calm',
            press: { who: 'Joshua', text: 'She was at the study door. She is always the one who finds things.', mood: 'calm' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'Sleeping tablets. Your name is on the label. They were in the bin. In the study.' },
          { who: 'Joshua', text: 'That is... where did you...', mood: 'shocked' },
          { who: 'Joshua', text: 'Okay! Okay. I went in. I asked him how my parents really died.', mood: 'angry' },
          { who: 'Joshua', text: 'He could not even look at me. But he was alive when I walked out. I swear to God.', mood: 'broken' },
          { who: 'You', text: 'And the tablets, Joshua? Where did they go?' },
          { who: 'Joshua', text: '...I want to stop talking now.', mood: 'broken' },
          // Abigail's slip. Nobody has said Victor was hit. Never reword this without checking docs/case-bible.md.
          { who: 'Abigail', text: 'Please, go easy on him. Whoever hit Oga must have known this house. Joshua has not lived here in years.', mood: 'calm' },
        ],
      },
    ],
    wrong: {
      victor: { who: 'Joshua', text: 'Please. Do not make me think about how he looked.', mood: 'nervous' },
      'whisky-glass': { who: 'Joshua', text: 'So he was having a drink. He always had a drink. What is that to me?', mood: 'nervous' },
      'speech-draft': { who: 'Joshua', text: 'I do not know what he wanted to announce. None of us did.', mood: 'calm' },
      'trophy-mark': { who: 'Joshua', text: 'That ugly mining trophy? I have not looked at it in years.', mood: 'calm' },
    },
    wrongDefault: { who: 'Joshua', text: 'And so? What does that prove?', mood: 'angry' },
    shutDown: 'No. You are just throwing things at me. I am done talking.',
  },
  ending: {
    headline: 'Joshua lied to you',
    lead: 'He was in the study. But one other thing you heard tonight does not add up.',
    question: 'Did you catch it?',
  },
}
