import { paintedRoom } from '../art/painted'
import { KIKI } from './kiki'
import type { Level } from './types'

/** Check every line against docs/message-bible.md before changing it. */
export const SMART_KITCHEN: Level = {
  id: 'smart-kitchen',
  title: 'The Kitchen',
  profile: { name: 'Ladi Dalyop', role: 'The cook', teaser: 'Eight years in this family, and nobody asks her anything.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: 'From the kitchen window you can see all of the drive. The fire is nearly out, and what is left of the car is black.' },
      { text: 'There is something round in the boot of it. You know that shape. Every kitchen in the country has one.' },
      { text: 'A gas cylinder.', shock: true },
      { text: '"Detective, please mind the plate with the cloth. It is my husband\'s." This is Ladi, the cook. She is washing a pot that is already clean.', guest: 'Ladi', mood: 'nervous' },
      { text: '"Please look for anything that is not in its place, detective," says Kiki. "You are good at that."' },
    ],
  },
  search: {
    painting: {
      url: paintedRoom('smart-kitchen')!,
      talk: paintedRoom('smart-kitchen-talk')!,
      moon: { x: 758, y: 155 },
    },
    light: { x: 339, y: 165 },
    blackout: {
      kind: 'corners',
      from: 4,
      until: 8,
      startText: 'Kiki: "I must save power. I can light one corner at a time."',
      endText: 'Kiki: "That is enough. Here is the whole room again."',
    },
    targets: [
      { id: 'covered-plate', label: 'Kept for somebody', x: 640, y: 328, size: 106, evidence: 'covered-plate' },
      { id: 'bananas', label: 'Bananas', x: 868, y: 346, size: 88 },
      { id: 'copper-pan', label: 'Copper pan', x: 248, y: 218, size: 60, painted: true },
      { id: 'cutlery-tray', label: 'One of them is missing', x: 436, y: 346, size: 118, evidence: 'cutlery-tray' },
      { id: 'kiki-speaker', label: 'The house is listening', x: 690, y: 268, size: 58 },
      { id: 'cylinder-stand', label: 'Something stood here', x: 1108, y: 436, size: 94, evidence: 'cylinder-stand' },
      { id: 'cardigan', label: 'Warm cardigan', x: 202, y: 490, size: 120, painted: true },
      { id: 'blender', label: 'Blender', x: 580, y: 250, size: 86 },
      { id: 'gate-book', label: 'Who came, and when', x: 1208, y: 256, size: 78, evidence: 'gate-book' },
      { id: 'groundnut-oil', label: 'Groundnut oil', x: 838, y: 250, size: 86 },
      { id: 'pantry-basket', label: 'Pantry basket', x: 78, y: 358, size: 66, painted: true },
      { id: 'matchbox', label: 'Matchbox', x: 762, y: 364, size: 44, angle: -8 },
    ],
    decoys: [
      { id: 'onion', label: 'Onion', x: 542, y: 362, size: 46 },
      { id: 'tomato', label: 'Tomato', x: 334, y: 362, size: 42 },
      { id: 'enamel-cup', label: 'Enamel cup', x: 952, y: 354, size: 50 },
      { id: 'yam', label: 'Yam', x: 1090, y: 628, size: 104, angle: 14 },
      { id: 'broom', label: 'Broom', x: 1200, y: 540, size: 118, angle: 8 },
      { id: 'tomato-tin', label: 'Tin of tomatoes', x: 184, y: 266, size: 50 },
    ],
  },
  closeUp: { kind: 'marks', evidence: 'drag-marks' },
  help: KIKI['smart-kitchen'],
  interrogation: {
    suspect: 'Ladi',
    briefing: 'Ladi cooked dinner tonight. She has worked for this family for eight years, and people forget that she is in the room.',
    opening: [
      { who: 'Kiki', text: 'I am here too, detective. Please (clink) begin.', sound: 'clink' },
      { who: 'Ladi', text: 'What was that?', mood: 'nervous' },
      { who: 'Kiki', text: 'That is the pipes. They complain when it is cold.' },
      { who: 'You', text: 'Sit down, Ladi. You have been standing since we came.' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Ladi',
            text: 'I cooked for seven people tonight. Soup, rice, stew and beef. I have not sat down since morning.',
            mood: 'calm',
            approach: {
              comfort: { say: 'It was the best food I have eaten this year.', reply: { who: 'Ladi', text: 'Thank you. You are the first person to say so. They eat, and then they talk about the plates.', mood: 'calm' } },
              press: 'Seven? We were five at the table.',
              bluff: { say: 'Kiki says that you sat down for an hour.', reply: { who: 'Ladi', text: 'Then let Kiki come and wash these pots.', mood: 'angry' } },
            },
            press: { who: 'Ladi', text: 'Five of you, my husband, and me. And then somebody took one more plate from my pot, and did not even greet me. People like to eat standing up.', mood: 'nervous' },
          },
          {
            who: 'Ladi',
            text: 'That cylinder in the car is not from my kitchen. I have two of them, and tonight I have seen both.',
            mood: 'nervous',
            brokenBy: ['cylinder-stand', 'drag-marks'],
            approach: {
              comfort: { say: 'Nobody is saying that you did it.', reply: { who: 'Ladi', text: 'Not yet. In a house like this they ask the cook first, and they ask her loudest.', mood: 'broken' } },
              press: 'Where do you keep them?',
              bluff: { say: 'Kiki counted only one.', works: true, reply: { who: 'Ladi', text: 'It counts my gas now? I mean... it has made a mistake. There are two.', mood: 'shocked' } },
            },
            press: { who: 'Ladi', text: 'One is behind the cooker. The other one stands there, by the wall. It... you can look later. There is no light on that side.', mood: 'nervous' },
          },
          {
            who: 'Ladi',
            // Never reword this one without checking docs/message-bible.md.
            text: 'I was at the sink when Oga went out. He waved at my window before he entered the car. Eight years, Oga has never waved at me.',
            mood: 'calm',
            approach: {
              comfort: { say: 'Maybe he was saying goodbye.', reply: { who: 'Ladi', text: 'That is what I keep thinking. That he knew something. And I had soap on my hands, so I did not wave back.', mood: 'broken' } },
              press: 'How well could you see him?',
              bluff: { say: 'You cannot see the car from that sink.', reply: { who: 'Ladi', text: 'Stand here, detective. Now look. Is that a car, or is it not a car?', mood: 'angry' } },
            },
            press: { who: 'Ladi', text: 'There was mist outside and steam inside. I saw the jacket, and I saw his hand go up. Like this.', mood: 'nervous' },
          },
          {
            who: 'Ladi',
            text: 'I only want to know where my husband is. Bitrus does not go anywhere without telling me.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'I will ask everybody about him.', reply: { who: 'Ladi', text: 'Thank you. He is not a man who disappears. He rings me from the car wash to say that he is at the car wash.', mood: 'broken' } },
              press: 'When did you see him last?',
              bluff: { say: 'Kiki says that he travelled this afternoon.', reply: { who: 'Ladi', text: 'This afternoon? At six o\'clock he was in that chair, peeling my yam!', mood: 'angry' } },
            },
            press: { who: 'Ladi', text: 'At eight. He came to the door for water. He said that Oga may want the car, so I should not wait to eat. I am still waiting.', mood: 'broken' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'One of them is behind the cooker. The other one left an empty iron ring, and scratches on the floor all the way to the garage.' },
          { who: 'Ladi', text: 'You went down on the floor?', mood: 'shocked' },
          { who: 'Ladi', text: 'Okay. It is not there. But it is not what you are thinking, detective. Let me explain it.', mood: 'nervous' },
        ],
      },
      {
        testimony: [
          {
            who: 'Ladi',
            text: 'It was empty. So the gas man came this evening, after seven, and he took it to fill it.',
            mood: 'nervous',
            brokenBy: ['gate-book'],
            approach: {
              comfort: { say: 'Take your time.', reply: { who: 'Ladi', text: 'I am not good at this. My daughter always says that I should not play cards.', mood: 'nervous' } },
              press: 'What is his name?',
              bluff: { say: 'I will ask Kiki to ring the gas man.', reply: { who: 'Ladi', text: 'With which network? You also have that phone in your hand, doing nothing.', mood: 'angry' } },
            },
            press: { who: 'Ladi', text: 'His name? We call him Gas.', mood: 'nervous' },
          },
          {
            who: 'Ladi',
            text: 'I did not mention it, because it is only gas. Who talks about gas at a dinner party?',
            mood: 'nervous',
            approach: {
              comfort: { say: 'You were busy tonight.', reply: { who: 'Ladi', text: 'I am busy every night. Tonight I was busy with a detective at the table. My hand was shaking on the soup.', mood: 'calm' } },
              press: 'There was a cylinder in the car, Ladi.',
              bluff: { say: 'Zara already told me about the gas.', reply: { who: 'Ladi', text: 'Madam does not know how many cylinders we have. Madam does not know where the salt is.', mood: 'angry' } },
            },
            press: { who: 'Ladi', text: 'I know. I saw it from this window. I have been looking at it for one hour.', mood: 'broken' },
          },
          {
            who: 'Ladi',
            text: 'And anybody can enter this kitchen. I do not lock it, because the lock is Kiki.',
            mood: 'calm',
            approach: {
              comfort: { say: 'So it could have been anybody.', reply: { who: 'Ladi', text: 'Thank you. Please say it again tomorrow, when they are looking for somebody to shout at.', mood: 'calm' } },
              press: 'Who came in here tonight?',
              bluff: { say: 'The cameras saw everybody who came in.', reply: { who: 'Ladi', text: 'There is a camera over the door. But in the pantry there is none. That is where I go to rest my head.', mood: 'calm' } },
            },
            press: { who: 'Ladi', text: 'Madam came for ice. That her friend came for the toilet, and she opened three wrong doors on the way. Bitrus came for water. This is not a kitchen, it is a motor park.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'This is the gate book. Halima came in at ten to seven, and she is the last line. No gas man came. And nobody has driven out tonight.' },
          { who: 'Ladi', text: 'My husband writes everything in that book. Even the goats.', mood: 'shocked' },
          { who: 'Ladi', text: 'It was full, detective. After dinner it was still there, with my wet cloth on it. At twenty past eight I went round with the tea. When I came back, the cloth was on the floor.', mood: 'broken' },
          { who: 'Ladi', text: 'I thought, they will say that Ladi has sold it. The cook before me, they sacked her for a bag of rice. I have a child in school.', mood: 'broken' },
          { who: 'You', text: 'And then the car.' },
          { who: 'Ladi', text: 'And then that noise. And I knew what it was, before the plates stopped shaking.', mood: 'shocked' },
          { who: 'You', text: 'So nobody brought it from outside. Somebody took it from here, after dinner, while you were out with the tea.' },
          { who: 'Kiki', text: 'Then it was somebody in this house, detective. That makes it a short list.' },
          { who: 'Ladi', text: 'You asked me well, so I will tell you one more thing. Mr Kene came through here just before the noise. He stood by the food for a small time, like somebody who has forgotten something. Then he said sorry, and he went.', mood: 'nervous', when: 'trusting' },
          { who: 'Ladi', text: 'You talk to me the way they talk to me. So I will answer you the way I answer them. Yes, detective. No, detective.', mood: 'angry', when: 'hurt' },
          // Never reword the next two without checking docs/message-bible.md.
          { who: 'Ladi', text: 'I have told you mine. Now help me find Bitrus.', mood: 'broken' },
          { who: 'Kiki', text: 'Detective, Mrs Okafor is ready for you.' },
        ],
      },
    ],
    wrong: {
      tobe: { who: 'Ladi', text: 'He never came in here. If he was hungry, he told the wall, and the wall told me.', mood: 'calm' },
      'phone-basket': { who: 'Ladi', text: 'He took my own too. The glass is broken, but it still plays my messages.', mood: 'calm' },
      'full-plate': { who: 'Ladi', text: 'He did not touch it? Four pieces of beef? He asked me for that stew himself, on Monday.', mood: 'shocked' },
      'burnt-boot': { who: 'Ladi', text: 'Please, not on my table. Take it away from the food. I cannot look at that thing.', mood: 'shocked' },
      recorder: { who: 'Ladi', text: 'I have one voice in this kitchen that listens to me already. Please do not bring another one.', mood: 'angry' },
      'broken-watch': { who: 'Ladi', text: 'I have washed round that watch many times. He used to leave it beside the sink.', mood: 'broken' },
      'covered-plate': { who: 'Ladi', text: 'That is for Bitrus. If I leave it open, it will be finished before he comes.', mood: 'nervous' },
      'cutlery-tray': { who: 'Ladi', text: 'You have seen it too! My mother\'s spoon, the one with flowers on the handle. It was there at six. Who steals one spoon?', mood: 'angry' },
      'gate-book': { who: 'Ladi', text: 'Bitrus keeps that one. He has a very fine handwriting. They said that he should have been a teacher.', mood: 'calm' },
      'cylinder-stand': { who: 'Ladi', text: 'I have already told you that it is not there.', mood: 'nervous' },
      'drag-marks': { who: 'Ladi', text: 'I scrubbed that floor on my knees this morning. Look at it now.', mood: 'broken' },
    },
    wrongDefault: { who: 'Ladi', text: 'I am only the cook, detective. I do not know that one.', mood: 'nervous' },
    shutDown: 'I have pots to wash. When you want to ask me a question, and not to shout one, I am here.',
  },
  ending: {
    headline: 'It came from inside',
    lead: "The gas that destroyed that car was standing in Ladi's kitchen until twenty past eight.",
    question: 'Then somebody dragged it to the garage. And Bitrus has still not come for his food.',
  },
}
