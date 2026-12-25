import { paintedRoom } from '../art/painted'
import type { Level } from './types'

/** The last chapter. Check every line against docs/case-bible.md. */
export const FINALE: Level = {
  id: 'finale',
  title: "Abigail's Room",
  secret: true,
  profile: { name: 'The only key', role: 'The last chapter', tab: 'The key', teaser: 'Emmanuel died behind a locked door, and the only key was in your pocket.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '2:50. Joshua fills the generator, and the light comes back.' },
      { text: 'You know that empty glass. The last time you saw it, it was full, in Victor\'s study. You had locked that door too.', shock: true },
      { text: 'There is a folded note in Emmanuel\'s pocket. "Victor will say your name tonight."' },
      { text: '"Who sent me that note?" It was the last thing he asked, and somebody stopped him.' },
      { text: 'Abigail is sitting with the others. Her room is not locked.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('abigails-room')!, talk: paintedRoom('abigails-room-talk')!, moon: { x: 806, y: 190 } },
    light: { x: 507, y: 262 },
    blackout: {
      kind: 'footsteps',
      from: 3,
      until: 10,
      startText: 'Somebody is in the corridor. When you hear footsteps, touch nothing.',
      endText: 'The footsteps go away for good.',
    },
    targets: [
      { id: 'alarm-clock', label: 'Alarm clock', x: 545, y: 142, size: 60 },
      { id: 'school-bag', label: 'School bag', x: 1169, y: 162, size: 106 },
      { id: 'tea-tray', label: 'Four cups, five rings', x: 160, y: 546, size: 110, evidence: 'tea-tray' },
      { id: 'sandals', label: 'Sandals', x: 480, y: 646, size: 78 },
      { id: 'headphones', label: 'Headphones', x: 112, y: 444, size: 72 },
      { id: 'spare-key', label: 'It was never the only one', x: 346, y: 392, size: 44, angle: 24, evidence: 'spare-key' },
      { id: 'aloe', label: 'Aloe plant', x: 900, y: 540, size: 92 },
      { id: 'iron', label: 'Clothes iron', x: 1010, y: 614, size: 78 },
      { id: 'family-photo', label: 'Papa and me', x: 618, y: 138, size: 64, evidence: 'family-photo' },
      { id: 'calendar', label: 'Calendar', x: 200, y: 150, size: 100 },
      { id: 'enamel-cup', label: 'Enamel cup', x: 758, y: 322, size: 44 },
      // You have one just like it. Leads to the three letters.
      { id: 'envelopes', label: 'You received one of these', x: 702, y: 322, size: 66 },
    ],
    decoys: [
      { id: 'bible', label: 'Bible', x: 236, y: 440, size: 50 },
      { id: 'comb', label: 'Afro comb', x: 609, y: 452, size: 42, angle: 14 },
      { id: 'wristwatch', label: 'Wristwatch', x: 254, y: 562, size: 36, angle: 40 },
      { id: 'pen', label: 'Pen', x: 850, y: 664, size: 40, angle: 60 },
      { id: 'handbag', label: 'Handbag', x: 660, y: 652, size: 92 },
    ],
  },
  closeUp: { kind: 'letters', evidence: 'three-letters' },
  accusation: {
    killer: 'Abigail',
    prompt: { title: 'Who killed Emmanuel?', text: 'You get one chance, and you cannot take it back.' },
    choices: ['Joshua', 'Elizabeth', 'Abigail'],
    wrong: {
      Joshua: [
        { who: 'Joshua', text: 'Me? He killed my parents, and I still did not touch him!', mood: 'shocked' },
        { who: 'You', text: 'It was your drink, Joshua. They were your tablets.' },
        { who: 'Joshua', text: 'And who carried it to him? Ask yourself that. Please!', mood: 'broken' },
        { who: 'Abigail', text: 'Poor boy. He has been so angry tonight.', mood: 'calm' },
      ],
      Elizabeth: [
        { who: 'Elizabeth', text: 'You are making a mistake. By morning you will know it.', mood: 'angry' },
        { who: 'You', text: 'You had the most to hide in this house.' },
        { who: 'Elizabeth', text: 'No. I only had the most to lose. Those are different things.', mood: 'broken' },
        { who: 'Abigail', text: 'Come, madam. I will help you to pack.', mood: 'calm' },
      ],
    },
    opening: [
      { who: 'You', text: 'Abigail. Put down the cup.' },
      { who: 'Abigail', text: 'Of course. Did I forget the sugar?', mood: 'calm' },
      { who: 'You', text: 'You killed Emmanuel.' },
      { who: 'Abigail', text: 'I have only tried to help you. But please. Go on.', mood: 'calm' },
    ],
    questions: [
      {
        claim: { who: 'Abigail', text: 'That door was locked, and you have the only key. How could I open it?', mood: 'calm' },
        proof: ['spare-key', 'key-register'],
        hit: [
          { who: 'You', text: 'You told me it was the only key. Your own register says there are two, and the other one was in your room.' },
          { who: 'Abigail', text: 'I must have forgotten. It has been a long night.', mood: 'calm' },
        ],
        miss: { who: 'Abigail', text: 'That does not open a door.', mood: 'calm' },
        hint: 'She said there was only one key. Was that true?',
      },
      {
        claim: { who: 'Abigail', text: 'I took everybody tea. That is all I did. Is it a crime to make tea?', mood: 'calm' },
        proof: ['tea-tray', 'whisky-glass'],
        hit: [
          { who: 'You', text: 'Four cups, and a fifth ring that smells of whisky. You took Joshua\'s drink from the study and carried it to Emmanuel.' },
          { who: 'Abigail', text: 'He was thirsty. He did not even ask what it was.', mood: 'nervous' },
        ],
        miss: { who: 'Abigail', text: 'I do not see what that has to do with tea.', mood: 'calm' },
        hint: 'Emmanuel drank something. How did it get to him?',
      },
      {
        claim: { who: 'Abigail', text: 'I found Oga Victor at ten past nine. Until you told us, I thought he was poisoned, like everybody else.', mood: 'calm' },
        proof: ['victor', 'trophy-mark'],
        hit: [
          { who: 'You', text: 'You said "whoever hit Oga". But his cap was hiding the wound. Nobody could have known that he was hit.' },
          { who: 'You', text: 'Unless they had found him earlier, and looked.' },
          { who: 'Abigail', text: 'Five minutes to nine. You really do listen.', mood: 'shocked' },
        ],
        miss: { who: 'Abigail', text: 'And what did I say that was wrong?', mood: 'calm' },
        hint: 'She said something strange after Joshua broke down. What could nobody see on Victor?',
      },
      {
        claim: { who: 'Abigail', text: 'Even so. I never told anybody to do anything. I only help people.', mood: 'nervous' },
        proof: ['three-letters', 'diary'],
        hit: [
          { who: 'You', text: 'Three letters. One brought Joshua here angry. One told Emmanuel that he would be named. And one invited me.' },
          { who: 'You', text: 'Victor never invited me. It was you.' },
          { who: 'Abigail', text: 'I needed somebody who would not stop looking.', mood: 'nervous' },
        ],
        miss: { who: 'Abigail', text: 'You see? I help.', mood: 'calm' },
        hint: 'Joshua, Emmanuel and you. What brought all three of you here?',
      },
      {
        claim: { who: 'Abigail', text: 'And why would I do all that? I have worked here for two years. They were nothing to me.', mood: 'angry' },
        proof: ['family-photo', 'casualty-list'],
        hit: [
          { who: 'You', text: 'Danjuma is not your surname. It was your father\'s first name. Danjuma Gyang. He died in Pit No. 7.' },
          { who: 'Abigail', text: 'Nobody has said his name in this house for fifteen years.', mood: 'broken' },
        ],
        miss: { who: 'Abigail', text: 'You see? You do not know why. Nobody ever asked.', mood: 'angry' },
        hint: 'Read her full name again. Where else have you seen it?',
      },
    ],
    finale: {
      whole: {
        title: 'The whole truth',
        lines: [
          { who: 'Abigail', text: 'He carried me on his shoulders to see that pit. He said it would pay for my school.', mood: 'broken' },
          { who: 'Abigail', text: 'I only told people the truth. I told Joshua. I told Emmanuel. They did the rest.', mood: 'calm' },
          { who: 'You', text: 'That is true for Victor. It is not true for Emmanuel.' },
          { who: 'Abigail', text: 'No. That one was mine.', mood: 'calm' },
          { who: 'Abigail', text: 'Here. This is the last page of the speech. He wrote my father\'s name.', mood: 'broken' },
          { who: 'You', text: '"To the families of Pit No. 7. We knew, and we said nothing. I am sorry. These are the eleven names."' },
        ],
        epilogue: [
          { text: '5:50. The haze lifts. For the first time tonight, you can see the road.', dawn: true },
          { text: 'The police take Abigail away. She does not look back at the house.' },
          { text: 'Elizabeth gives the hidden money to the families. She does not explain where it came from.' },
          { text: 'Joshua reads the last page out loud, to everybody who will listen.' },
          { text: 'All eleven names. The first one is Danjuma Gyang.' },
        ],
        lead: 'You found out who, and how, and why.',
        question: 'And eleven names were finally said out loud.',
      },
      half: {
        title: 'Half the truth',
        lines: [
          { who: 'Abigail', text: 'You have some of it. More than I expected.', mood: 'calm' },
          { who: 'You', text: 'Then tell me the rest.' },
          { who: 'Abigail', text: 'No. If nobody can find it, then nobody was really looking.', mood: 'broken' },
        ],
        epilogue: [
          { text: '5:50. The haze lifts, and the police arrive.', dawn: true },
          { text: 'They take Abigail away. She does not say one word to them.' },
          { text: 'The last page of Victor\'s speech is never found.' },
          { text: 'The newspapers call it a quarrel over money. Nobody writes about Pit No. 7.' },
        ],
        lead: 'You caught her, but the story of the pit stays buried.',
        question: 'What did you miss?',
      },
      free: {
        title: 'The last alibi',
        lines: [
          { who: 'Abigail', text: 'You are tired, and I am not angry with you. Let me make you some tea.', mood: 'calm' },
        ],
        epilogue: [
          { text: '5:50. The haze lifts, and the road is open.', dawn: true },
          { text: 'Abigail has packed one small bag. She thanks you for everything you did.' },
          { text: 'She drives away before the police arrive.' },
          { text: 'Hours later, you find an envelope in your coat. There is a grey streak down the left side of the page.' },
          { text: '"Thank you for proving it for me."', shock: true },
        ],
        lead: 'Abigail is gone, and you helped her.',
        question: 'She was the only one who was kind to you all night. Did you ever ask why?',
      },
    },
  },
  // Used until an ending has been reached.
  ending: { headline: 'The last alibi', lead: '', question: '' },
}
