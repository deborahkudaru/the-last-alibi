import { paintedRoom } from '../art/painted'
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
    painting: { url: paintedRoom('study')!, talk: paintedRoom('study-talk')!, moon: { x: 960, y: 190 } },
    light: { x: 257, y: 268 },
    blackout: {
      kind: 'dark',
      from: 4,
      until: 8,
      startText: 'The generator is down! Use your torch.',
      endText: 'The generator is back.',
    },
    // Listed in the order they appear in the search list, six at a time.
    targets: [
      { id: 'victor', label: 'The victim', x: 490, y: 340, size: 150, painted: true, evidence: 'victor' },
      { id: 'football', label: 'Football', x: 1016, y: 652, size: 58 },
      { id: 'raffia-fan', label: 'Raffia fan', x: 692, y: 300, size: 74, angle: 14 },
      { id: 'helmet', label: "Miner's helmet", x: 981, y: 398, size: 72 },
      { id: 'whisky-glass', label: 'Something to drink', x: 678, y: 391, size: 52, evidence: 'whisky-glass' },
      { id: 'gecko', label: 'Wall gecko', x: 856, y: 374, size: 54, angle: 48 },
      { id: 'speech-draft', label: 'An unfinished speech', x: 364, y: 396, size: 60, angle: -8, evidence: 'speech-draft' },
      { id: 'calabash', label: 'Calabash', x: 184, y: 337, size: 50 },
      { id: 'pill-bottle', label: 'Something thrown away', x: 858, y: 493, size: 42, angle: 24, evidence: 'pill-bottle' },
      { id: 'wristwatch', label: 'Wristwatch', x: 584, y: 672, size: 48, angle: 62 },
      { id: 'key-register', label: 'Who holds the keys?', x: 70, y: 452, size: 58, evidence: 'key-register' },
      // Opens the dust-wiping close-up, which is where the evidence is logged.
      { id: 'gap', label: 'A gap on the shelf', x: 446, y: 190, size: 92, painted: true },
    ],
    decoys: [
      { id: 'reading-glasses', label: 'Reading glasses', x: 486, y: 417, size: 52, angle: -4 },
      { id: 'candle', label: 'Candle', x: 846, y: 316, size: 50 },
      { id: 'knight', label: 'Chess knight', x: 752, y: 398, size: 44 },
      { id: 'padlock', label: 'Padlock', x: 246, y: 664, size: 44, angle: -14 },
      { id: 'pen', label: 'Fountain pen', x: 590, y: 418, size: 48, angle: 12 },
      { id: 'torch', label: 'Torch', x: 1106, y: 596, size: 62, angle: -10 },
    ],
  },
  closeUp: { kind: 'dust', evidence: 'trophy-mark' },
  interrogation: {
    suspect: 'Joshua',
    briefing: "Victor's nephew says he never went near the study. How you treat him decides how much he tells you.",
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
            approach: {
              comfort: { say: 'Take your time.', reply: { who: 'Joshua', text: 'Thank you. It is just... I had not sat at that table in years.', mood: 'nervous' } },
              press: 'Nobody said much?',
              bluff: { say: 'I heard you came much earlier.', reply: { who: 'Joshua', text: 'Heard from who? I came at seven. Ask anybody in this house.', mood: 'angry' } },
            },
            press: { who: 'Joshua', text: 'Uncle kept checking his watch. Like he was counting down to something.', mood: 'nervous' },
          },
          {
            who: 'Joshua',
            text: 'After dinner I sat in the living room. I stayed there.',
            mood: 'calm',
            brokenBy: ['pill-bottle'],
            approach: {
              comfort: { say: 'You wanted to be alone.', reply: { who: 'Joshua', text: 'Yes. This house... it is not easy for me to be here.', mood: 'nervous' } },
              press: 'The whole time?',
              bluff: { say: 'Somebody saw you leave that room.', works: true, reply: { who: 'Joshua', text: 'Who? Who saw me? I mean... nobody could have seen me. Because I did not leave.', mood: 'shocked' } },
            },
            press: { who: 'Joshua', text: 'Yes, the whole time! Even when the light went. Why would I lie?', mood: 'nervous' },
          },
          {
            who: 'Joshua',
            text: 'I did not enter that study tonight. Not once.',
            mood: 'nervous',
            brokenBy: ['pill-bottle'],
            approach: {
              comfort: { say: 'I am not accusing you.', reply: { who: 'Joshua', text: 'Look, I was angry with him. That is not a crime.', mood: 'nervous' } },
              press: 'Not once?',
              bluff: { say: 'Your fingerprints are on the door.', reply: { who: 'Joshua', text: 'So? I grew up in this house. My fingerprints are on every door.', mood: 'angry' } },
            },
            press: { who: 'Joshua', text: 'I said not once. Why are you looking at me like that?', mood: 'angry' },
          },
          {
            who: 'Joshua',
            text: 'Then the light came back and Abigail was shouting. That is how I knew.',
            mood: 'calm',
            approach: {
              comfort: { say: 'That must have been terrible.', reply: { who: 'Joshua', text: 'When she shouted, I knew. Before I even saw him, I knew he was gone.', mood: 'broken' } },
              press: 'Where was she?',
              bluff: { say: 'She says you were there before her.', reply: { who: 'Joshua', text: 'No. No! I ran there when she shouted. We all did.', mood: 'angry' } },
            },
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
          { who: 'Joshua', text: 'But you asked me like a human being, so hear this. I did not come here by accident tonight. Ask me another day.', mood: 'nervous', when: 'trusting' },
          { who: 'Joshua', text: 'You are just like him. You had decided who I was before I sat down.', mood: 'angry', when: 'hurt' },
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
