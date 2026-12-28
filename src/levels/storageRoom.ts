import { paintedRoom } from '../art/painted'
import type { Level } from './types'

/** Not a suspect: the search leads to the accusation. Check every line against docs/case-bible.md. */
export const STORAGE_ROOM: Level = {
  id: 'storage-room',
  title: 'The Storage Room',
  profile: { name: 'The accusation', role: 'The Storage Room', tab: 'Accuse', teaser: 'One of them killed Victor Pam. It is time to say who.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '11:50. You keep thinking about that glass. It was still full.' },
      { text: 'You go back to Victor and lift his cap. There is a wound underneath. Somebody hit him.', shock: true },
      { text: 'Then you try the key that Abigail gave you.' },
      { text: 'The storage room. Fifteen years of things that Victor could not throw away.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('storage-room')!, talk: paintedRoom('storage-room-talk')! },
    light: { x: 649, y: 90 },
    blackout: {
      kind: 'match',
      from: 4,
      until: 9,
      startText: 'The door swings shut. You strike a match.',
      endText: 'You find the light switch.',
    },
    targets: [
      { id: 'lantern', label: 'Old lantern', x: 240, y: 250, size: 86 },
      { id: 'umbrella', label: 'Umbrella', x: 770, y: 236, size: 118, angle: -36 },
      { id: 'crash-file', label: 'It was no accident', x: 108, y: 262, size: 66, evidence: 'crash-file' },
      { id: 'fairy-lights', label: 'Christmas lights', x: 690, y: 206, size: 72 },
      { id: 'pickaxe', label: 'Pickaxe', x: 944, y: 452, size: 150, angle: -30 },
      { id: 'casualty-list', label: 'Eleven names', x: 585, y: 300, size: 68, evidence: 'casualty-list' },
      { id: 'paint-tin', label: 'Tin of paint', x: 398, y: 158, size: 66 },
      { id: 'jerrycan', label: 'Jerrycan', x: 336, y: 444, size: 88 },
      { id: 'pit-warning', label: 'Somebody was warned', x: 912, y: 240, size: 76, angle: -5, evidence: 'pit-warning' },
      { id: 'rope', label: 'Coil of rope', x: 616, y: 208, size: 70 },
      { id: 'old-radio', label: 'Old radio', x: 306, y: 150, size: 84 },
      // Leads to the rice sack in the kitchen, which is where the evidence is logged.
      { id: 'stock-list', label: 'One sack too many', x: 852, y: 328, size: 62, angle: 6 },
    ],
    decoys: [
      { id: 'helmet', label: 'Helmet', x: 232, y: 354, size: 72 },
      { id: 'calabash', label: 'Calabash', x: 322, y: 360, size: 58 },
      { id: 'yam', label: 'Yam', x: 406, y: 358, size: 62, angle: 34 },
      { id: 'padlock', label: 'Padlock', x: 182, y: 516, size: 46 },
      { id: 'broom', label: 'Broom', x: 468, y: 424, size: 150, angle: 128 },
    ],
  },
  closeUp: { kind: 'rice', evidence: 'buried-trophy' },
  accusation: {
    killer: 'Emmanuel',
    cleared: { Abigail: 'No proof' },
    wrong: {
      Joshua: [
        { who: 'Joshua', text: 'I put the tablets in his drink. I did that. God forgive me.', mood: 'broken' },
        { who: 'Joshua', text: 'But I left it on his desk and walked out. I never hit him. I never touched him!', mood: 'broken' },
        { who: 'You', text: 'And the glass is still full. Whatever killed Victor, it was not Joshua\'s tablets.' },
      ],
      Elizabeth: [
        { who: 'Elizabeth', text: 'At quarter to nine I was packing by candlelight. You proved that yourself.', mood: 'angry' },
        { who: 'You', text: 'The wax on the clothes. She could not have been in two places. It was not Elizabeth.' },
      ],
      Abigail: [
        { who: 'Abigail', text: 'Me? I am the one who gave you the key to that storage room.', mood: 'calm' },
        { who: 'You', text: 'Something about her bothers you. But that is a feeling, and you need proof. Not her. Not yet.' },
      ],
    },
    opening: [
      { who: 'You', text: 'Emmanuel. Sit down.' },
      { who: 'Emmanuel', text: 'Me? My friend, you are tired. It has been a long night.', mood: 'calm' },
      { who: 'You', text: 'You killed Victor Pam.' },
      { who: 'Emmanuel', text: 'Then prove it. In front of everybody.', mood: 'angry' },
    ],
    questions: [
      {
        claim: { who: 'Emmanuel', text: 'Victor was poisoned! The boy\'s tablets were in his whisky. Everybody knows that.', mood: 'angry' },
        proof: ['whisky-glass'],
        hit: [
          { who: 'You', text: 'The glass is full to the brim. Victor never drank from it. Somebody hit him on the head.' },
          { who: 'Emmanuel', text: 'Hit him? Well. I did not know that.', mood: 'nervous' },
        ],
        miss: { who: 'Emmanuel', text: 'That does not change what was in his drink.', mood: 'calm' },
        hint: 'He says the drink killed Victor. Did Victor ever drink it?',
      },
      {
        claim: { who: 'Emmanuel', text: 'Hit him with what? You have searched this whole house. Where is this weapon?', mood: 'angry' },
        proof: ['buried-trophy'],
        hit: [
          { who: 'You', text: 'At the bottom of a rice sack, in the kitchen. The one room you keep telling me you were in.' },
          { who: 'Emmanuel', text: 'Anybody could have put that there.', mood: 'nervous' },
        ],
        miss: { who: 'Emmanuel', text: 'And you want to tell me that killed a grown man?', mood: 'calm' },
        hint: 'Something heavy left Victor\'s shelf tonight. Where did it end up?',
      },
      {
        claim: { who: 'Emmanuel', text: 'There were shoes in that sack? They could belong to anybody. What have they got to do with me?', mood: 'nervous' },
        proof: ['footprints'],
        hit: [
          { who: 'You', text: 'They match the prints that came in through the kitchen door. You told me you were outside.' },
          { who: 'You', text: 'And you are the only man in this house wearing slippers.' },
          { who: 'Emmanuel', text: 'They were pinching me...', mood: 'shocked' },
        ],
        miss: { who: 'Emmanuel', text: 'That has nothing to do with any shoes.', mood: 'nervous' },
        hint: 'Those shoes walked through the dust. What did they leave behind?',
      },
      {
        claim: { who: 'Emmanuel', text: 'Fifteen years we were brothers! Why would I want him dead?', mood: 'angry' },
        proof: ['pit-warning', 'casualty-list'],
        hit: [
          { who: 'You', text: 'Because of Pit No. 7. You were warned that it would fall, and you signed to keep digging. Eleven people died.' },
          { who: 'You', text: 'Tonight Victor was going to stand up and say your name.' },
        ],
        miss: { who: 'Emmanuel', text: 'That is not a reason to kill a man.', mood: 'angry' },
        hint: 'Victor wanted to put something right tonight. What had Emmanuel signed?',
      },
    ],
    confession: [
      { who: 'Emmanuel', text: 'Fifteen years he ate from that money. Then one night he wants to be a saint!', mood: 'angry' },
      { who: 'Emmanuel', text: 'I only wanted him to keep quiet. It was in my hand before I knew it.', mood: 'broken' },
      { who: 'You', text: 'And Daniel and Ruth? Who paid the mechanic?' },
      { who: 'Emmanuel', text: '...', mood: 'broken' },
      { who: 'Joshua', text: 'My parents. It was you. All this time, it was you!', mood: 'angry' },
      { who: 'Emmanuel', text: 'Wait. Somebody warned me. There was a note, saying he would name me tonight. Who sent me that note?', mood: 'shocked' },
      // She cuts him off. The final act depends on this line.
      { who: 'Abigail', text: 'That is enough, please. Lock him in the storage room until the road opens.', mood: 'calm' },
    ],
    epilogue: [
      { text: '1:15. You lock Emmanuel in the storage room. You put the only key in your own pocket.' },
      { text: 'In the morning the road will open and the police will come. It is over.' },
      { text: 'Abigail makes tea for everybody. Nobody drinks it.' },
      { text: '2:40. The generator runs dry.', lights: false },
      { text: 'Then somebody screams.', scream: true },
      { text: 'The storage room door is still locked. You open it with your own key.' },
      { text: 'Emmanuel is on the floor. There is an empty glass beside him, and a bitter smell that you know.' },
      { text: 'The door was locked, and the only key never left your pocket.', shock: true },
    ],
  },
  ending: {
    headline: 'Case closed?',
    lead: 'You proved that Emmanuel killed Victor. Then somebody killed Emmanuel.',
    question: 'If you have the only key, who opened that door?',
  },
}
