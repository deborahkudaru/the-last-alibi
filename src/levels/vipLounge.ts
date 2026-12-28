import { paintedRoom } from '../art/painted'
import { SIMI } from './simi'
import type { Level } from './types'

/** Check every line against docs/owambe-bible.md before changing it. */
export const VIP_LOUNGE: Level = {
  id: 'vip-lounge',
  title: 'The VIP Lounge',
  profile: { name: 'Yinka', role: "Mama Lace's best friend, from London", teaser: 'Forty-five years of friendship. She has made everybody laugh tonight, even now.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '10:50. The rain has not stopped. Neither has Yinka.' },
      { text: 'She has found water for Gbenga, a blanket for Simi, and a chair for you. She flew in from London on Wednesday, and now she is holding this family together.' },
      { text: 'She and Mama Lace kept their things in the VIP lounge tonight, away from the crowd.' },
      { text: 'A best friend knows who was angry. So before you ask her, look around.' },
      { text: 'Outside, the generator coughs. "Do not mind it," says the gateman. "It only wants attention."' },
    ],
  },
  search: {
    painting: { url: paintedRoom('vip-lounge')!, talk: paintedRoom('vip-lounge-talk')!, moon: { x: 620, y: 220 } },
    light: { x: 636, y: 70 },
    blackout: {
      kind: 'flicker',
      from: 5,
      until: 9,
      startText: 'The generator is coughing! The light comes and goes.',
      endText: 'Somebody has kicked the generator. It is behaving.',
    },
    targets: [
      { id: 'champagne', label: 'Nobody has opened it', x: 1244, y: 336, size: 66 },
      { id: 'neck-pillow', label: 'For sleeping on a plane', x: 386, y: 440, size: 68 },
      { id: 'house-picture', label: 'A house far away', x: 166, y: 324, size: 74, evidence: 'house-picture' },
      { id: 'newspaper', label: 'News from Jos', x: 312, y: 604, size: 74, angle: -10 },
      { id: 'sunglasses', label: 'Sunglasses, at night', x: 716, y: 460, size: 52 },
      { id: 'transfers', label: 'Ten years of money', x: 556, y: 454, size: 62, evidence: 'transfers' },
      { id: 'feather-fan', label: 'Pink feathers', x: 206, y: 622, size: 78, angle: -14 },
      { id: 'passport', label: 'Passport', x: 1212, y: 456, size: 46, angle: 74 },
      { id: 'phone', label: 'A phone, switched off', x: 566, y: 407, size: 40, angle: 82 },
      { id: 'bag-form', label: 'Lost on the way', x: 946, y: 442, size: 62, evidence: 'bag-form' },
      { id: 'car-keys', label: 'Car keys', x: 420, y: 650, size: 46 },
      // Opens the close-up, which is where the evidence is logged.
      { id: 'scraps', label: 'Somebody tore this up', x: 1030, y: 626, size: 110, painted: true, also: [{ x: 966, y: 634 }, { x: 1098, y: 620 }, { x: 1043, y: 655 }] },
    ],
    decoys: [
      { id: 'perfume', label: 'Perfume', x: 262, y: 322, size: 48 },
      { id: 'reading-glasses', label: 'Reading glasses', x: 636, y: 468, size: 42 },
      { id: 'whot', label: 'Whot cards', x: 610, y: 646, size: 52, angle: 12 },
      { id: 'chin-chin', label: 'Chin-chin', x: 1148, y: 450, size: 48 },
      { id: 'bow-tie', label: 'Bow tie', x: 800, y: 628, size: 44, angle: 16 },
    ],
  },
  closeUp: { kind: 'note', evidence: 'torn-note' },
  help: SIMI['vip-lounge'],
  interrogation: {
    suspect: 'Yinka',
    briefing: 'Everybody likes Yinka, and everybody tells her things. She makes people laugh so that they stop asking. Keep asking.',
    opening: [
      { who: 'Yinka', text: 'Come in, sit. Forgive my bare feet. The flight made them swell like yam, and my shoes have resigned.', mood: 'calm' },
      { who: 'You', text: 'Gbenga says you two told each other everything.' },
      // Never reword this one without checking docs/owambe-bible.md.
      { who: 'Yinka', text: 'Poor Gbenga. Pushing suya under the ice like a schoolboy, looking left and right. Is he all right?', mood: 'calm' },
    ],
    rounds: [
      {
        testimony: [
          {
            // Never reword this one without checking docs/owambe-bible.md.
            who: 'Yinka',
            text: 'Darling, you can cross me off. Look at me.',
            mood: 'calm',
            approach: {
              comfort: { say: 'It must hurt, not to match.', reply: { who: 'Yinka', text: 'I look like a traffic cone at a wedding. When she saw me she laughed until she had to sit down.', mood: 'broken' } },
              press: 'Where is your own lace?',
              bluff: { say: 'Dapo says you came late.', reply: { who: 'Yinka', text: 'Dapo! That boy was late to his own naming ceremony. I was here before the chairs.', mood: 'angry' } },
            },
            press: { who: 'Yinka', text: 'In Addis Ababa, having a holiday without me. My tailor in Peckham finished it the night before I flew. I never even wore it once.', mood: 'calm' },
          },
          {
            who: 'Yinka',
            text: 'Forty-five years, and we never quarrelled. Not once.',
            mood: 'calm',
            brokenBy: ['torn-note'],
            approach: {
              comfort: { say: 'Not many people have that.', reply: { who: 'Yinka', text: 'We shared one bed in boarding school. One bed, one torch and one tin of Milo.', mood: 'calm' } },
              press: 'Not even about money?',
              bluff: { say: 'Somebody heard you two tonight.', works: true, reply: { who: 'Yinka', text: 'Heard what? We were hardly even... with that band? Nobody could hear anything.', mood: 'shocked' } },
            },
            press: { who: 'Yinka', text: 'Money? Darling, we shared one pair of school shoes. Monday was mine, Tuesday was hers.', mood: 'nervous' },
          },
          {
            who: 'Yinka',
            text: 'I was helping her to buy a house in London. That is how much she trusted me.',
            mood: 'calm',
            approach: {
              comfort: { say: 'That is a lot of trust.', reply: { who: 'Yinka', text: 'Every Christmas I sent her a picture of it, and every Christmas she showed it to the whole market.', mood: 'calm' } },
              press: 'What is it like?',
              bluff: { say: 'I know what a house in London costs.', reply: { who: 'Yinka', text: 'Then you know where all my grey hair came from.', mood: 'angry' } },
            },
            press: { who: 'Yinka', text: 'Three steps and a green door. She was going to retire there, and complain about the weather with me.', mood: 'broken' },
          },
          {
            who: 'Yinka',
            text: 'I was dancing. Ask anybody. In this colour, you cannot miss me.',
            mood: 'calm',
            approach: {
              comfort: { say: 'I am sure you dance well.', reply: { who: 'Yinka', text: 'With these feet? I danced like somebody killing ants. She would have loved it.', mood: 'broken' } },
              press: 'Who were you dancing with?',
              bluff: { say: 'Nobody remembers you there.', reply: { who: 'Yinka', text: 'I am wearing orange, my dear. People remember me in the supermarket.', mood: 'angry' } },
            },
            press: { who: 'Yinka', text: 'With everybody. With the pastor! Go and ask him. He is still recovering.', mood: 'calm' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'This was on the carpet, in pieces. "Tell them before the cake, or I will. Please. M." M is for Morenike.' },
          { who: 'Yinka', text: 'You put it back together.', mood: 'shocked' },
          { who: 'Yinka', text: 'Quarter past nine. She put it in my hand and walked away. She did not shout. I wish she had shouted.', mood: 'nervous' },
          { who: 'You', text: 'Tell them what, Yinka?' },
          { who: 'Yinka', text: 'About the house. There were problems. The bank, the builder, the roof. Some of her money is gone.', mood: 'broken' },
          { who: 'Yinka', text: 'I was paying it back, small small. I only wanted to finish before anybody knew.', mood: 'broken' },
          { who: 'You', text: 'So you had a reason to keep her quiet.' },
          { who: 'Yinka', text: 'To hide from her, yes. To cry in the toilet, yes. But she was my sister. And your person was in green, no?', mood: 'broken' },
          { who: 'Simi', text: 'Aunty Yinka is orange. The person was green.' },
          { who: 'Yinka', text: 'You did not make me feel like a thief, so take this. They say Risikat sold sixty sets of that lace. I have eyes. I counted more than sixty.', mood: 'calm', when: 'trusting' },
          { who: 'Yinka', text: 'I have just told you the worst thing about me, and you are looking at me like a receipt. Write that down too.', mood: 'angry', when: 'hurt' },
          { who: 'Yinka', text: 'If you want somebody who was really angry with her, ask Risikat. Ask her who owns their mother\'s shop.', mood: 'nervous' },
        ],
      },
    ],
    wrong: {
      'house-picture': { who: 'Yinka', text: 'That is the house. Do not ask me about the cat. He is not included.', mood: 'nervous' },
      transfers: { who: 'Yinka', text: 'Every one of those was for the house. I wrote it all down, and the book is in my bag, and my bag is in Ethiopia.', mood: 'nervous' },
      'bag-form': { who: 'Yinka', text: 'I call them three times a day. They tell me it is on the next flight. It is always on the next flight.', mood: 'calm' },
      suya: { who: 'Yinka', text: 'Poor man. He has wanted that suya since 1986.', mood: 'calm' },
      'pepper-spoon': { who: 'Yinka', text: 'That belongs to the kitchen, darling. Ask the kitchen.', mood: 'calm' },
      'groundnut-notice': { who: 'Yinka', text: 'Forty-five years I ate no groundnut near that woman. Do you know how hard that is?', mood: 'calm' },
      'plate-list': { who: 'Yinka', text: 'Family. Well. I am only the friend.', mood: 'nervous' },
      'jollof-plate': { who: 'Yinka', text: 'I told her to eat something. She never listened to anybody but her stomach.', mood: 'broken' },
      'pen-case': { who: 'Yinka', text: 'That pen! She once stabbed an orange with it, to teach all of us how.', mood: 'nervous' },
      'mama-lace': { who: 'Yinka', text: 'I did her eyebrows this afternoon. Look how neat they are.', mood: 'broken' },
    },
    wrongDefault: { who: 'Yinka', text: 'That is very interesting, darling, and it is not mine.', mood: 'calm' },
    shutDown: 'I have been nice to you, because I am nice to everybody. Now I am tired. Leave me small.',
  },
  ending: {
    headline: 'The wrong colour',
    lead: 'Yinka had a reason. But Simi saw green lace, and Yinka is the one person here who is not wearing it.',
    question: 'So who else is wearing that lace, and how many of them are there?',
  },
}
