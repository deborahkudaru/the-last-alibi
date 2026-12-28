import { paintedRoom } from '../art/painted'
import { SIMI } from './simi'
import type { Level } from './types'

/** Not a suspect: the search leads to the accusation, and the close-up comes after it. Check every line against docs/owambe-bible.md. */
export const PARTY_HALL: Level = {
  id: 'party-hall',
  title: 'The Party Hall',
  profile: { name: 'The accusation', role: 'The Party Hall', tab: 'Accuse', teaser: 'Four people loved her, and all four of them lied to you. It is time to say a name.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '11:55. Four people loved her, and all four of them lied to you.' },
      { text: 'Somebody carried that plate. Somebody took the medicine from her bag. And somebody emptied her spray money box.' },
      { text: 'You are starting to think that it was the same somebody.' },
      { text: 'The gateman has printed a picture from his camera. The bandleader has left you his video. "Take it. We only want to go home."' },
      { text: 'The hall is just how everybody left it when the music stopped. Search it. Then they will want a name.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('party-hall')!, talk: paintedRoom('party-hall-talk')!, moon: { x: 1190, y: 210 } },
    light: { x: 640, y: 170 },
    blackout: {
      kind: 'balloons',
      from: 4,
      until: 9,
      startText: 'The balloon net has torn! Pop them to see what is behind.',
      endText: 'The waiters sweep the balloons away.',
    },
    targets: [
      { id: 'trumpet', label: 'It called everybody to dance', x: 322, y: 512, size: 84, angle: 8 },
      { id: 'band-video', label: 'It filmed the whole night', x: 424, y: 334, size: 50, evidence: 'band-video' },
      { id: 'candle', label: 'One candle for sixty years', x: 720, y: 316, size: 44 },
      { id: 'cooler', label: 'Cold drinks to take home', x: 890, y: 548, size: 88 },
      { id: 'gate-photo', label: 'Who went out in the rain?', x: 1040, y: 458, size: 60, evidence: 'gate-photo' },
      { id: 'heel', label: 'Somebody danced too hard', x: 612, y: 538, size: 58 },
      { id: 'medicine-pen', label: 'So that is where it went', x: 468, y: 360, size: 40, angle: 40, evidence: 'medicine-pen' },
      { id: 'microphone', label: 'It is still switched on', x: 520, y: 640, size: 64, angle: 30 },
      { id: 'simi-drawing', label: 'Somebody can draw', x: 604, y: 372, size: 54, angle: -7, evidence: 'simi-drawing' },
      { id: 'mug', label: 'A souvenir', x: 552, y: 316, size: 40 },
      { id: 'souvenir-carton', label: 'Too heavy for mugs', x: 462, y: 380, size: 84, evidence: 'souvenir-carton' },
      { id: 'shekere', label: 'Shake it', x: 772, y: 480, size: 72 },
    ],
    decoys: [
      { id: 'talking-drum', label: 'Talking drum', x: 1130, y: 632, size: 80, angle: -10 },
      { id: 'envelopes', label: 'Gift envelopes', x: 262, y: 640, size: 58, angle: 10 },
      { id: 'chin-chin', label: 'Chin-chin', x: 92, y: 408, size: 46 },
      { id: 'lipstick', label: 'Lipstick', x: 748, y: 662, size: 40, angle: 74 },
      { id: 'small-chops', label: 'Small chops', x: 938, y: 372, size: 44 },
    ],
  },
  closeUp: { kind: 'photo', evidence: 'big-photo', last: true },
  help: SIMI['party-hall'],
  accusation: {
    killer: 'Dapo',
    prompt: { title: 'Who killed Mama Lace?', text: 'Everybody is standing around the cake. Point at one of them.' },
    cleared: { Yinka: 'Not in green' },
    wrong: {
      Gbenga: [
        { who: 'Gbenga', text: 'I ate one stick of suya. You have heard all of it. There is nothing else in my hands.', mood: 'broken' },
        { who: 'You', text: 'She was well for fifteen minutes after that kiss, and all the meat he hid is still there. It was not Gbenga.' },
      ],
      Yinka: [
        { who: 'Yinka', text: 'Me? Darling. In this colour?', mood: 'nervous' },
        { who: 'You', text: 'She had a reason. But the cook saw green lace, and Simi saw green lace. You need somebody in green.' },
      ],
      Risikat: [
        { who: 'Risikat', text: 'You are holding the video in your hand. Watch it, and then come and beg me.', mood: 'angry' },
        { who: 'You', text: 'She sang from half past nine until quarter to ten, without one break. It was not Risikat.' },
      ],
    },
    opening: [
      { who: 'You', text: 'Dapo. Leave the chairs. Come here.' },
      { who: 'Dapo', text: 'Why is everybody looking at me like that?', mood: 'nervous' },
      { who: 'You', text: 'Because it was you.' },
      { who: 'Dapo', text: 'Me? My own mother? Say it again. Say it in front of my father!', mood: 'angry' },
    ],
    questions: [
      {
        claim: { who: 'Dapo', text: 'You think I did it for the spray money? I do not even know where that money is!', mood: 'angry' },
        proof: ['souvenir-carton'],
        hit: [
          { who: 'You', text: 'It is in this hall, in a carton of souvenir mugs. The notes are still wet.' },
          { who: 'Dapo', text: 'Wet? Everything is wet tonight. It is raining!', mood: 'nervous' },
        ],
        miss: { who: 'Dapo', text: 'That is not money. I am asking you about the money!', mood: 'angry' },
        hint: 'Somebody hid the money in this hall. What were you surprised to find so heavy?',
        plainer: 'The money is in the carton of souvenirs. Show him that.',
      },
      {
        claim: { who: 'Dapo', text: 'So somebody put money in a carton. Is my name on the carton?', mood: 'nervous' },
        proof: ['gate-photo'],
        hit: [
          { who: 'You', text: 'Your back is on the camera. You went out with a bag at 9:33. The road was under water, so you brought it back.' },
          { who: 'Dapo', text: 'Okay. Okay! I took it. I took the money. I was going to pay it back.', mood: 'broken' },
        ],
        miss: { who: 'Dapo', text: 'I do not see my name on that either.', mood: 'calm' },
        hint: 'Wet notes have been out in the rain. Who was seen out there?',
        plainer: 'The camera at the gate has a picture of him. Show him that.',
      },
      {
        claim: { who: 'Dapo', text: 'But I never went near her food! I never touched her medicine!', mood: 'broken' },
        proof: ['medicine-pen'],
        hit: [
          { who: 'You', text: 'Then why is her pen in your carton, on top of your money?' },
          { who: 'Dapo', text: 'What? No. No! I did not put that there. I have never seen it outside her bag!', mood: 'shocked' },
        ],
        miss: { who: 'Dapo', text: 'You see? You have nothing. You have nothing!', mood: 'nervous' },
        hint: 'One thing was missing from her room tonight. Where did you find it?',
        plainer: 'It was in the souvenir carton: the missing pen. Show him that.',
      },
      {
        claim: { who: 'Dapo', text: 'She was my mother! Why would I want her dead?', mood: 'broken' },
        proof: ['betting-slips'],
        hit: [
          { who: 'You', text: 'You owe money to people who are not nice. You asked her for it tonight, and she said no. You told me so yourself.' },
          { who: 'Dapo', text: 'I was angry. I was only angry...', mood: 'broken' },
        ],
        miss: { who: 'Dapo', text: 'That is not a reason. There is no reason!', mood: 'angry' },
        hint: 'He needed something from her tonight, and she refused. What did he leave on her floor?',
        plainer: 'He lost money on football. Show him the betting slips.',
      },
    ],
    confession: [
      { who: 'Dapo', text: 'I stole from her while she was dying. I will carry that until I die. But I did not kill her!', mood: 'broken' },
      { who: 'Risikat', text: 'I saw you come in from that rain. You could not even look at me.', mood: 'angry' },
      { who: 'Dapo', text: 'Daddy. Daddy, look at me. Please.', mood: 'broken' },
      { who: 'Gbenga', text: 'Somebody should lock a door. I cannot look at him.', mood: 'broken' },
      { who: 'Yinka', text: 'Do not shout at the boy, abeg. Whatever he did, he is still hers.', mood: 'broken' },
    ],
    epilogue: [
      { text: '12:30. Gbenga turns the key himself. His son is behind that door, and nobody in the hall can look at anybody.' },
      { text: 'When the water goes down, the police will come. It is over. You are sure of it.' },
      { text: 'Simi pulls your sleeve. "It was not Daddy. The trumpet was playing when the plate passed me. Daddy was not here."' },
      { text: 'The trumpet started at 9:35. You take out the gate picture again.' },
      { text: 'Dapo went out at 9:33. He came back at 9:41. When that plate passed the cake, he was standing in the rain.', shock: true },
      { text: 'And there is something else. The money in that carton is wet. The pen on top of it is dry.' },
      { text: 'It was not there when Dapo hid the money. Somebody put it there later. For you.', shock: true },
      { text: 'Behind you, the photographer\'s little printer stops at last. "The big one," he says. "9:36. Everybody is in it."' },
    ],
  },
  ending: {
    headline: 'The wrong person',
    lead: 'Dapo is a thief, but he did not kill her. Somebody handed him to you, and you took him.',
    question: 'Simi, what else did you see? Simi? ... There is nobody under this table.',
  },
}
