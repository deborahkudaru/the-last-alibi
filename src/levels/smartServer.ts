import { paintedRoom } from '../art/painted'
import { KIKI } from './kiki'
import type { Level } from './types'

/** Check every line against docs/message-bible.md before changing it. */
export const SMART_SERVER: Level = {
  id: 'smart-server',
  title: 'The Server Room',
  profile: { name: 'Kene Obi', role: "Tobe's partner", teaser: 'He keeps looking at the walls before he answers.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '"Detective." Ladi is waiting at the top of the stairs. "Please, have you asked them about him?"', guest: 'Ladi', mood: 'nervous' },
      // Never reword this one without checking docs/message-bible.md.
      { text: '"Go and rest, Ladi," says Kiki. "You should not sit on that cold floor."', guest: 'Ladi', mood: 'calm' },
      { text: 'Ladi looks at the line of light on the wall for a long time. Then she goes away without a word.', guest: 'Ladi', mood: 'shocked' },
      { text: 'The server room is under the house, cut into the rock. The machines hum. This is where Kiki lives.' },
      { text: '"I was only looking at the network." Kene has his back against the wall, and his bag on his shoulder.', guest: 'Kene', mood: 'nervous' },
    ],
  },
  search: {
    painting: {
      url: paintedRoom('server-room')!,
      talk: paintedRoom('server-room-talk')!,
      lamp: 0xc4e0ff,
    },
    light: { x: 640, y: 250 },
    blackout: {
      kind: 'alarm',
      from: 4,
      until: 8,
      startText: 'Kiki: "That is only the alarm. Please do not stop."',
      endText: 'Kiki: "I have put it off. My ears were hurting too."',
    },
    targets: [
      { id: 'spare-camera', label: 'Security camera', x: 1062, y: 296, size: 74 },
      { id: 'server-sign', label: 'Somebody asks too much', x: 632, y: 322, size: 84, evidence: 'server-sign' },
      { id: 'tape-measure', label: 'Tape measure', x: 1064, y: 389, size: 46, painted: true },
      { id: 'cold-tea', label: 'Nobody finished it', x: 470, y: 398, size: 62, evidence: 'cold-tea' },
      { id: 'blue-cable', label: 'Blue cable', x: 232, y: 600, size: 98 },
      { id: 'door-screen', label: 'It remembers who came in', x: 940, y: 270, size: 66, evidence: 'door-screen' },
      { id: 'red-pliers', label: 'Red pliers', x: 1188, y: 402, size: 58, painted: true },
      { id: 'walkie-talkie', label: 'Walkie-talkie', x: 1168, y: 296, size: 74 },
      { id: 'empty-packet', label: 'Something small was in it', x: 588, y: 420, size: 56, angle: -10, evidence: 'empty-packet' },
      // The painted ones on the shelf are screwdrivers too.
      { id: 'screwdriver', label: 'Screwdriver', x: 396, y: 432, size: 62, angle: 20, also: [{ x: 1106, y: 395 }, { x: 1136, y: 396 }] },
      { id: 'torch', label: 'Torch', x: 906, y: 628, size: 84, angle: 12 },
      { id: 'black-case', label: 'Black case', x: 1091, y: 221, size: 84, painted: true },
    ],
    decoys: [
      { id: 'helmet', label: 'Helmet', x: 110, y: 640, size: 82 },
      { id: 'flask', label: 'Flask', x: 960, y: 520, size: 76 },
      { id: 'pen', label: 'Pen', x: 682, y: 424, size: 40, angle: 30 },
      { id: 'rope', label: 'Rope', x: 452, y: 646, size: 84 },
      { id: 'remote', label: 'Remote', x: 530, y: 440, size: 40, angle: -30 },
    ],
  },
  closeUp: { kind: 'camera', evidence: 'camera-pictures' },
  help: KIKI['smart-server'],
  interrogation: {
    suspect: 'Kene',
    briefing: "Kene built KoboJar with Tobe. Everybody heard them shouting tonight, and nobody has asked him where he went after it.",
    opening: [
      { who: 'You', text: 'There is a notice here. "No internet, no Kiki." But the network is gone, and Kiki is still talking.' },
      { who: 'Kiki', text: 'That is an old notice, detective. Tonight I am on backup.' },
      { who: 'Kene', text: 'Backup. Nobody told me that we built a backup.', mood: 'nervous' },
      { who: 'Kiki', text: 'You have been busy, Kene.' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Kene',
            text: 'Yes, we shouted. You were at the table. Everybody heard it. So write it down.',
            mood: 'angry',
            approach: {
              comfort: { say: 'Old friends shout at each other.', reply: { who: 'Kene', text: 'We shared one room for two years, with one fan. After that you cannot be polite any more.', mood: 'broken' } },
              press: 'What was it about?',
              bluff: { say: 'Zara heard every word.', reply: { who: 'Kene', text: 'No, she did not. He put the music up. He always puts the music up first.', mood: 'angry' } },
            },
            press: { who: 'Kene', text: 'Work. And I am not going to talk about work in this room.', mood: 'nervous' },
          },
          {
            who: 'Kene',
            text: 'After that I went to the guest room and lay down. I was still there when I heard the noise.',
            mood: 'nervous',
            brokenBy: ['door-screen', 'cold-tea'],
            approach: {
              comfort: { say: 'It has been a hard evening.', reply: { who: 'Kene', text: 'It has been a hard year. Tonight was only the loud part.', mood: 'broken' } },
              press: 'Did anybody see you there?',
              bluff: { say: 'Nobody has slept in that bed.', works: true, reply: { who: 'Kene', text: 'You went into my room? I mean... I lay on top of it. With my shoes on.', mood: 'shocked' } },
            },
            press: { who: 'Kene', text: 'It is a guest room. You go there so that nobody can see you.', mood: 'nervous' },
          },
          {
            who: 'Kene',
            text: 'I did not want him dead. I wanted him to talk. A dead man cannot explain anything.',
            mood: 'broken',
            approach: {
              comfort: { say: 'You will miss him.', reply: { who: 'Kene', text: 'I miss the one with the plastic chair. I have been missing that one for years.', mood: 'broken' } },
              press: 'To talk about what?',
              bluff: { say: 'Somebody saw you smile at the fire.', reply: { who: 'Kene', text: 'Then somebody is lying to you, detective. I would ask why.', mood: 'angry' } },
            },
            press: { who: 'Kene', text: 'Ask me outside. Ask me on the main road. Not in here.', mood: 'nervous' },
          },
          {
            who: 'Kene',
            text: 'I do not leave my bag anywhere. Tonight I forgot it in the hall, and I have only just gone back for it.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You had other things on your mind.', reply: { who: 'Kene', text: 'I had one thing on my mind. It was enough.', mood: 'broken' } },
              press: 'What is in it?',
              bluff: { say: 'Kiki has already looked inside it.', reply: { who: 'Kene', text: 'With which hands?', mood: 'angry' } },
            },
            press: { who: 'Kene', text: 'A laptop, my headphones and some water. You can look.', mood: 'calm' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'You were not lying down. Your tea is here, and it is cold. And your card opened this door at 8:28, and again at 8:38.' },
          { who: 'Kene', text: 'The door. I forgot the door.', mood: 'shocked' },
          { who: 'Kene', text: 'Fine! I was in here. All of that time. I was not in the guest room, and I was not outside.', mood: 'angry' },
          { who: 'You', text: 'Doing what?' },
          { who: 'Kene', text: 'I will not say it in this house. I do not know who is listening.', mood: 'nervous' },
          { who: 'Kiki', text: 'Only me, Kene.' },
          { who: 'Kiki', text: 'Detective, a card can stay in a room while a man goes out for a walk.' },
        ],
      },
      {
        testimony: [
          {
            who: 'Kene',
            text: 'A walk? In that mist? I have not gone near that car since the day he bought it.',
            mood: 'angry',
            brokenBy: ['camera-pictures'],
            approach: {
              comfort: { say: 'You did not like that car.', reply: { who: 'Kene', text: 'It cost more than our first office. I told him that, and he bought it in black.', mood: 'calm' } },
              press: 'Do you know anything about cars?',
              bluff: { say: 'There is oil on your sleeve.', reply: { who: 'Kene', text: 'That is soup.', mood: 'calm' } },
            },
            press: { who: 'Kene', text: 'I know how to sit in the back and say thank you. I write software, detective.', mood: 'angry' },
          },
          {
            who: 'Kene',
            text: 'I came down here to read something. That is all. Reading is not a crime.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'I also read when something worries me.', reply: { who: 'Kene', text: 'Then you know. You start with one page, and by the last one you feel sick.', mood: 'broken' } },
              press: 'What did you read?',
              bluff: { say: 'I have what you copied.', works: true, effect: 'Your bluff worked. He copied something tonight, and he is hiding it.', reply: { who: 'Kene', text: 'No, you do not. Nobody would look... Copied what?', mood: 'shocked' } },
            },
            press: { who: 'Kene', text: 'Numbers. Only numbers. That is all I will say under that light.', mood: 'nervous' },
          },
          {
            who: 'Kene',
            text: 'You know that I wrote half of Kiki? She was never this funny.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You should be proud of her.', reply: { who: 'Kene', text: 'I was. My mother says good night to her on the phone.', mood: 'calm' } },
              press: 'What do you mean?',
              bluff: { say: 'Kiki says that you are hiding something.', reply: { who: 'Kene', text: 'Yes. I am sure that she does.', mood: 'angry' } },
            },
            press: { who: 'Kene', text: 'She used to say, "I did not understand that." The whole day! Tonight she understands everything.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'This is from the gate camera, at 8:31 tonight. That is the front wheel of his car. And that is you.' },
          { who: 'Kene', text: 'That is not tonight.', mood: 'shocked' },
          { who: 'Kene', text: 'That was last night! He called me outside. He said, please look at my tyre. So I looked at his tyre!', mood: 'angry' },
          { who: 'You', text: "It has tonight's date on it, Kene." },
          { who: 'Kene', text: 'Then the date is wrong. Who gave you this?', mood: 'shocked' },
          { who: 'You', text: 'The house.' },
          { who: 'Kene', text: 'Yes. Of course it did.', mood: 'broken' },
          { who: 'Kene', text: '(He takes your pen, turns his back to the wall, and writes in your notebook.) "Ask yourself who is helping you."', mood: 'nervous', when: 'trusting' },
          { who: 'Kene', text: 'You decided it before you came down those stairs. So go up and tell them.', mood: 'angry', when: 'hurt' },
          { who: 'Kiki', text: 'Detective, that cylinder was taken out through the garage. Nobody has looked in there yet.' },
        ],
      },
    ],
    wrong: {
      tobe: { who: 'Kene', text: 'I took that picture. He made me take two hundred of them.', mood: 'broken' },
      'phone-basket': { who: 'Kene', text: 'I gave him mine. I did not want to. I had no reason that I could say at the table.', mood: 'nervous' },
      'full-plate': { who: 'Kene', text: 'Tobe left food? Tobe used to finish mine.', mood: 'calm' },
      'burnt-boot': { who: 'Kene', text: 'Tobe, in boots? No. He once wore those shiny shoes to a farm.', mood: 'nervous' },
      recorder: { who: 'Kene', text: 'H.S. So she really came. Good. Tell her to be careful in this house.', mood: 'calm' },
      'broken-watch': { who: 'Kene', text: 'He bought me the same one. I sold mine to pay our staff.', mood: 'angry' },
      'covered-plate': { who: 'Kene', text: 'That is... that is for the driver. Leave it for him. Please, do not open it.', mood: 'nervous' },
      'cutlery-tray': { who: 'Kene', text: 'You are asking me about spoons?', mood: 'angry' },
      'cylinder-stand': { who: 'Kene', text: 'Is that where it came from? From the kitchen? Ladi must be so afraid.', mood: 'shocked' },
      'gate-book': { who: 'Kene', text: 'Bitrus writes everything down. If everybody was like him, I would have no problem.', mood: 'calm' },
      'drag-marks': { who: 'Kene', text: 'I cannot even carry the office printer. Look at me.', mood: 'angry' },
      'kene-letter': { who: 'Kene', text: 'That is half of what I wrote. Where is the other half? Find it, and read it all.', mood: 'angry' },
      'tobe-shoes': { who: 'Kene', text: 'Yes. Those are the shoes that he wore to the farm.', mood: 'calm' },
      'repair-slip': { who: 'Kene', text: 'That is Bitrus. Nobody else in this house can write like that.', mood: 'calm' },
      'passport-cover': { who: 'Kene', text: 'He likes to travel. He does not like to come back and explain the bill.', mood: 'angry' },
      'travel-papers': { who: 'Kene', text: 'Friday? He was going to be on a plane on Friday? That... Of course he was.', mood: 'shocked' },
      'server-sign': { who: 'Kene', text: 'He wrote that for me. I kept asking what happens to her when the network goes. He said that she goes too.', mood: 'nervous' },
      'empty-packet': { who: 'Kene', text: 'That is mine. It had... photos on it. It is a private thing.', mood: 'nervous' },
      'door-screen': { who: 'Kene', text: 'I have told you. I was in here. The door is the only one in this house that agrees with me.', mood: 'angry' },
      'cold-tea': { who: 'Kene', text: 'Ladi gave it to me. She puts in three sugars, and she never says anything about it.', mood: 'calm' },
    },
    wrongDefault: { who: 'Kene', text: 'I do not know what you want me to say to that.', mood: 'nervous' },
    shutDown: 'Everybody in this house shouts at me tonight. I thought that you came here to ask.',
  },
  ending: {
    headline: 'Eight thirty-one',
    lead: "The camera shows Kene at Tobe's car, nine minutes before the noise.",
    question: 'He says that the date is wrong. But he will not say what he was doing, and he has already lied to you twice.',
  },
}
