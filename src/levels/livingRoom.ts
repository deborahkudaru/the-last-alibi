import { paintedRoom } from '../art/painted'
import type { Level } from './types'

export const LIVING_ROOM: Level = {
  id: 'living-room',
  title: 'The Living Room',
  // Her surname is a clue in plain sight. See docs/case-bible.md.
  profile: { name: 'Abigail Danjuma', role: "Victor's personal assistant", teaser: 'She has helped you all night. She also opens Victor\'s letters.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '11:05. Three people have lied to you tonight. Only one has helped you.' },
      { text: 'Abigail brought you water. She found you a chair. She remembers everything.' },
      { text: 'But Elizabeth says she is also the one who opens Victor\'s letters.' },
      { text: 'You start with the room where everybody was waiting.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('living-room')!, talk: paintedRoom('living-room-talk')!, moon: { x: 809, y: 136 } },
    light: { x: 143, y: 258 },
    blackout: {
      kind: 'tidy',
      from: 3,
      until: 9,
      startText: 'Abigail is tidying. Things move when the lamp goes out.',
      endText: 'You ask Abigail to stop helping.',
    },
    targets: [
      { id: 'remote', label: 'TV remote', x: 342, y: 462, size: 48, angle: -12 },
      { id: 'talking-drum', label: 'Talking drum', x: 560, y: 628, size: 96 },
      { id: 'old-photo', label: 'Three men, long ago', x: 190, y: 60, size: 70, evidence: 'old-photo' },
      { id: 'whot', label: 'Whot cards', x: 532, y: 460, size: 56 },
      { id: 'anonymous-letter', label: 'Nobody signed it', x: 408, y: 384, size: 60, angle: -14, evidence: 'anonymous-letter' },
      { id: 'chin-chin', label: 'Bowl of chin chin', x: 438, y: 446, size: 70 },
      { id: 'car-keys', label: 'Car keys', x: 790, y: 478, size: 46 },
      { id: 'diary', label: 'Every appointment', x: 1106, y: 408, size: 52, angle: -14, evidence: 'diary' },
      { id: 'newspaper', label: 'Newspaper', x: 618, y: 464, size: 66, angle: 8 },
      { id: 'reading-glasses', label: 'Reading glasses', x: 176, y: 478, size: 52, angle: -8 },
      { id: 'flask', label: 'Hot water flask', x: 870, y: 308, size: 68 },
      // Opens the page comparison, which is where the evidence is logged.
      { id: 'printer', label: 'It leaves a mark', x: 1160, y: 312, size: 116, painted: true },
    ],
    decoys: [
      { id: 'candle', label: 'Candle', x: 187, y: 352, size: 50 },
      { id: 'calabash', label: 'Calabash', x: 1062, y: 640, size: 58 },
      { id: 'torch', label: 'Torch', x: 330, y: 676, size: 72, angle: -18 },
      { id: 'padlock', label: 'Padlock', x: 1230, y: 352, size: 40 },
      { id: 'wristwatch', label: 'Wristwatch', x: 676, y: 682, size: 40, angle: 40 },
    ],
  },
  closeUp: { kind: 'compare', evidence: 'printer-match' },
  interrogation: {
    suspect: 'Abigail',
    briefing: 'Abigail has been helpful all night. She has five things to tell you, and an answer for everything. Listen carefully anyway.',
    opening: [
      { who: 'Abigail', text: 'Good evening again. Can I get you more water? It has been a long night.', mood: 'calm' },
      { who: 'You', text: 'I am fine. I just need to go over a few things.' },
      { who: 'Abigail', text: 'Of course. Anything at all.', mood: 'calm' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Abigail',
            text: 'I have worked for Oga Victor for two years. I keep his diary and I answer his letters.',
            mood: 'calm',
            approach: {
              comfort: { say: 'He was lucky to have you.', reply: { who: 'Abigail', text: 'That is kind. Nobody here ever says that.', mood: 'calm' } },
              press: 'Only his letters?',
              bluff: { say: 'Victor was going to sack you.', reply: { who: 'Abigail', text: 'Was he? He asked me to plan his whole evening. But if it helps you to think so.', mood: 'calm' } },
            },
            press: { who: 'Abigail', text: 'And his keys, and his temper. It is a full-time job.', mood: 'calm' },
          },
          {
            who: 'Abigail',
            text: 'When the light went, I took a candle and checked the house.',
            mood: 'calm',
            approach: {
              comfort: { say: 'Alone, in the dark?', reply: { who: 'Abigail', text: 'I am used to the dark. When I was small, we did not have light.', mood: 'calm' } },
              press: 'Which rooms?',
              bluff: { say: 'Emmanuel heard you outside the study.', reply: { who: 'Abigail', text: 'Then he was near the study too. Did he tell you that?', mood: 'calm' } },
            },
            press: { who: 'Abigail', text: 'The corridor, the living room. I did not want to disturb Oga in his study.', mood: 'calm' },
          },
          {
            who: 'Abigail',
            text: 'I first went into the study at ten past nine, to call him for the announcement.',
            mood: 'broken',
            approach: {
              comfort: { say: 'I am sorry you had to see that.', reply: { who: 'Abigail', text: 'Somebody had to. Better me than Joshua.', mood: 'broken' } },
              press: 'Tell me how you found him.',
              bluff: { say: 'You were in there before that.', reply: { who: 'Abigail', text: 'If I had found him before, why would I wait? Please. Think about it.', mood: 'calm' } },
            },
            press: { who: 'Abigail', text: 'I knocked twice. He did not answer, so I opened the door. I will never forget it.', mood: 'broken' },
          },
          {
            who: 'Abigail',
            text: 'Somebody sent Joshua a cruel letter. I have no idea where it came from.',
            mood: 'calm',
            brokenBy: ['printer-match'],
            approach: {
              comfort: { say: 'It must have hurt him.', reply: { who: 'Abigail', text: 'It did. He came through that door like a storm.', mood: 'calm' } },
              press: 'No idea at all?',
              bluff: { say: 'Somebody saw you with that letter.', works: true, reply: { who: 'Abigail', text: 'With the letter? I... I carry all the letters. That is my job.', mood: 'nervous' } },
            },
            press: { who: 'Abigail', text: 'It could be anybody. People in this town like to talk.', mood: 'nervous' },
          },
          {
            who: 'Abigail',
            text: 'I want this solved as much as you do.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You have been a great help.', reply: { who: 'Abigail', text: 'I hope so. You are the only one here who is really looking.', mood: 'calm' } },
              press: 'What if I cannot solve it?',
              bluff: { say: 'I think you know who did it.', reply: { who: 'Abigail', text: 'I think you do too. You only need to prove it.', mood: 'calm' } },
            },
            press: { who: 'Abigail', text: 'The tablets, the tea, the money. You find everything. You are very good at this.', mood: 'calm' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'That letter was printed in this room. Same streak, same smudge, same missing line.' },
          { who: 'Abigail', text: '...', mood: 'shocked' },
          { who: 'Abigail', text: 'I printed it. God forgive me. Oga Victor asked me to.', mood: 'broken' },
          { who: 'Abigail', text: 'He wanted Joshua to know the truth about his parents, but he could not say it to his face.', mood: 'broken' },
          { who: 'You', text: 'So why hide it from me?' },
          { who: 'Abigail', text: 'Because that letter brought the boy here angry. If I had refused, maybe Oga would still be alive.', mood: 'nervous' },
          { who: 'Abigail', text: 'You have been patient with me all night. I will not forget it.', mood: 'calm', when: 'trusting' },
          { who: 'Abigail', text: 'You speak to me as if I were one of them. It is all right. I am used to it.', mood: 'calm', when: 'hurt' },
          // The key register shows this is not the only key. Never reword without checking docs/case-bible.md.
          { who: 'Abigail', text: 'Let me help you properly. This is the key to the storage room. He kept his old papers there. It is the only one.', mood: 'calm' },
        ],
      },
    ],
    wrong: {
      victor: { who: 'Abigail', text: 'I saw him every single day. I still cannot believe it.', mood: 'broken' },
      'speech-draft': { who: 'Abigail', text: 'He wrote that by hand. He never let me read the last page.', mood: 'nervous' },
      'pill-bottle': { who: 'Abigail', text: 'I told the others, yes. I thought they had a right to know.', mood: 'calm' },
      'key-register': { who: 'Abigail', text: 'That is my handwriting. Somebody has to keep track of things here.', mood: 'calm' },
      'trophy-mark': { who: 'Abigail', text: 'It was there this morning. I dusted that shelf myself.', mood: 'nervous' },
      footprints: { who: 'Abigail', text: 'From outside? Then you should look at everybody\'s shoes.', mood: 'calm' },
      'bank-slips': { who: 'Abigail', text: 'I had seen those. I was waiting for the right time to tell Oga.', mood: 'nervous' },
      'anonymous-letter': { who: 'Abigail', text: 'That is the one. Poor boy. But how would I know who printed it?', mood: 'calm' },
      'old-photo': { who: 'Abigail', text: 'That was before my time. I would not know anything about that pit.', mood: 'nervous' },
      diary: { who: 'Abigail', text: 'My diary? Take it. Everything is in there.', mood: 'calm' },
    },
    wrongDefault: { who: 'Abigail', text: 'I am not sure how that helps, but I am happy to explain anything.', mood: 'calm' },
    shutDown: 'I have only tried to help you. Maybe you should rest for a while.',
  },
  ending: {
    headline: 'She had a good reason',
    lead: 'Abigail printed the letter, and now you have the key to the storage room.',
    question: 'Everybody has explained themselves. Do you believe all of them?',
  },
}
