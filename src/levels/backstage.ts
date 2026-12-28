import { paintedRoom } from '../art/painted'
import { SIMI } from './simi'
import type { Level } from './types'

/** The last chapter. Check every line against docs/owambe-bible.md. */
export const BACKSTAGE: Level = {
  id: 'backstage',
  title: 'Backstage',
  secret: true,
  profile: { name: 'The last dance', role: 'The last chapter', tab: 'Backstage', teaser: 'You locked up the wrong person. And now the only witness is missing.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '12:45. Simi is not under the cake table. Nobody in the hall has seen her.', shock: true },
      { text: 'Then you hear it. Behind the stage curtain, somebody very small is singing.' },
      { text: 'She is sitting behind a costume trunk, with the top of the birthday cake in her lap. "Shh! I am winning."' },
      { text: '"Somebody whispered through the curtain. We are playing hide and seek, and I must not come out until morning."' },
      { text: 'She points at the dancers\' costumes. "One of those is not a costume. I tried it on. It scratches."' },
      { text: 'No game lasts until morning. Somebody wants her out of the way, and that person may come back.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('backstage')!, talk: paintedRoom('backstage-talk')!, moon: { x: 640, y: 200 } },
    light: { x: 824, y: 160 },
    blackout: {
      kind: 'footsteps',
      from: 3,
      until: 10,
      startText: 'Somebody is behind the curtain. When you hear footsteps, touch nothing.',
      endText: 'The footsteps go away for good.',
    },
    targets: [
      { id: 'headphones', label: 'For when the band is too loud', x: 1180, y: 132, size: 66 },
      { id: 'smallest-drum', label: 'The smallest drum', x: 206, y: 364, size: 72, painted: true },
      { id: 'bow-tie', label: 'Somebody danced it off', x: 1010, y: 620, size: 52, angle: -12 },
      { id: 'trainers', label: 'Simi was right about these', x: 142, y: 436, size: 74, evidence: 'trainers' },
      { id: 'feather-fan', label: 'For the dancers', x: 214, y: 636, size: 84, angle: 14 },
      { id: 'wig', label: 'Spare hair', x: 962, y: 262, size: 62 },
      { id: 'delivery-slip', label: 'It arrived on Thursday', x: 1062, y: 264, size: 54, angle: 6, evidence: 'delivery-slip' },
      { id: 'small-chops', label: 'Simi did not go hungry', x: 716, y: 440, size: 60 },
      { id: 'rope', label: 'It pulls the curtain', x: 316, y: 540, size: 82 },
      { id: 'peckham-lace', label: 'Not a costume', x: 334, y: 396, size: 80, evidence: 'peckham-lace' },
      { id: 'lamp', label: 'Somebody left it on', x: 826, y: 146, size: 76, painted: true },
      // Leads to the two pictures of the house.
      { id: 'house-advert', label: 'Simi drew on the back of it', x: 566, y: 450, size: 66, angle: -8 },
    ],
    decoys: [
      { id: 'powder-compact', label: 'Face powder', x: 1010, y: 288, size: 38 },
      { id: 'hairbrush', label: 'Hairbrush', x: 930, y: 520, size: 50, angle: 40 },
      { id: 'champagne', label: 'Champagne', x: 82, y: 560, size: 78 },
      { id: 'thread', label: 'Thread', x: 1150, y: 600, size: 42 },
      { id: 'coral-beads', label: 'Coral beads', x: 700, y: 684, size: 54 },
    ],
  },
  closeUp: { kind: 'houses', evidence: 'house-advert' },
  help: SIMI.backstage,
  accusation: {
    killer: 'Yinka',
    prompt: { title: 'Who killed Mama Lace?', text: 'You have been wrong once tonight. This time, you cannot take it back.' },
    wrong: {
      Dapo: [
        { who: 'Dapo', text: 'Again? You have locked me up for this once already!', mood: 'angry' },
        { who: 'You', text: 'Her medicine was in your carton.' },
        { who: 'Dapo', text: 'I was at the gate, in the rain. You have the picture in your pocket!', mood: 'broken' },
        { who: 'Yinka', text: 'He is only a boy. I will find him a good lawyer from London.', mood: 'calm' },
      ],
      Gbenga: [
        { who: 'Gbenga', text: 'I asked her for one dance tonight. She said, "After the cake."', mood: 'broken' },
        { who: 'You', text: 'You brought the suya. You lied about it.' },
        { who: 'Gbenga', text: 'Then look at your own photo! I am in the middle of it!', mood: 'angry' },
        { who: 'Yinka', text: 'Leave him, abeg. Come, Gbenga. Come and sit down with me.', mood: 'calm' },
      ],
      Risikat: [
        { who: 'Risikat', text: 'I was singing for her! You have it on video!', mood: 'angry' },
        { who: 'You', text: 'You sold her lace behind her back.' },
        { who: 'Risikat', text: 'Yes. And I will be ashamed of that until I die. But I did not do this.', mood: 'broken' },
        { who: 'Yinka', text: 'Breathe, Risi. I am here. I am not going anywhere.', mood: 'calm' },
      ],
    },
    opening: [
      { who: 'You', text: 'Yinka. Come and sit down.' },
      { who: 'Yinka', text: 'At last, somebody who loves me. My feet are killing me.', mood: 'calm' },
      { who: 'You', text: 'It was you.' },
      { who: 'Yinka', text: 'Me? Darling, look at me! I am the only one here who is not in green!', mood: 'shocked' },
    ],
    questions: [
      {
        claim: { who: 'Yinka', text: 'My lace is in Addis Ababa, still in its bag. How could I wear it?', mood: 'calm' },
        proof: ['peckham-lace', 'delivery-slip'],
        hit: [
          { who: 'You', text: 'The airline brought your bag to your hotel on Thursday. And this was hanging with the dancers\' costumes. "Sewn in Peckham."' },
          { who: 'Yinka', text: 'So they found it! You see? I have been praying about that bag.', mood: 'nervous' },
        ],
        miss: { who: 'Yinka', text: 'That is not my lace, darling. Mine is on holiday.', mood: 'calm' },
        hint: 'She says that the bag never came. What did you find behind the stage?',
      },
      {
        claim: { who: 'Yinka', text: 'Then somebody borrowed it. Half of this party was in green! Why must it be me?', mood: 'nervous' },
        proof: ['trainers', 'simi-drawing', 'big-photo'],
        hit: [
          { who: 'You', text: '"Somebody in green lace. With ugly shoes." Everybody laughed at Simi. But she was telling us exactly what she saw.' },
          { who: 'You', text: 'You changed your clothes, and you forgot your feet. That is why you have no shoes on.' },
          { who: 'Yinka', text: 'The doctor told me to wear them. For my back.', mood: 'nervous' },
        ],
        miss: { who: 'Yinka', text: 'That could belong to anybody here.', mood: 'calm' },
        hint: 'Simi noticed one thing that everybody else laughed at. What was on that person\'s feet?',
      },
      {
        claim: { who: 'Yinka', text: 'Even so! It was Gbenga\'s suya. If I carried a plate, how would I know? It was a terrible accident.', mood: 'broken' },
        proof: ['medicine-pen', 'pen-case', 'pepper-spoon', 'suya'],
        hit: [
          { who: 'You', text: '"Pushing suya under the ice, looking left and right." You told me that. Gbenga never knew that anybody was watching.' },
          { who: 'You', text: 'And an accident does not stir the pepper in with a spoon. It does not take her medicine, and hide it with the stolen money.' },
          { who: 'You', text: 'You held him when he was a baby. And you let me lock him up.' },
          { who: 'Yinka', text: 'I was going to get him out. I was going to pay for everything.', mood: 'broken' },
        ],
        miss: { who: 'Yinka', text: 'That only shows how sad it is. It was nobody\'s fault.', mood: 'broken' },
        hint: 'One thing could have saved her. An accident would have left it where it was.',
      },
      {
        claim: { who: 'Yinka', text: 'But I was dancing! In this colour! Everybody saw me!', mood: 'angry' },
        proof: ['big-photo', 'lonely-gele'],
        hit: [
          { who: 'You', text: 'They saw you at quarter to ten. At 9:36 there is no orange on that dance floor. There is only a white scarf.' },
          { who: 'You', text: 'Everybody in green had something pink on their head. You never collected yours.' },
          { who: 'Yinka', text: 'I looked everywhere for something pink. In a party like this one! Can you imagine?', mood: 'shocked' },
        ],
        miss: { who: 'Yinka', text: 'And where does that say I was not dancing? Ask the pastor!', mood: 'angry' },
        hint: 'Somebody took a picture of that whole dance floor. Can you see any orange in it?',
      },
      {
        claim: { who: 'Yinka', text: 'She was my sister. Forty-five years! Why would I hurt her?', mood: 'broken' },
        proof: ['house-advert', 'house-picture', 'transfers', 'torn-note'],
        hit: [
          { who: 'You', text: 'Because there is no house. You took that picture from an estate agent\'s website. The same family has lived there for thirty years.' },
          { who: 'You', text: 'She found out. And she gave you until the cake to say it yourself.' },
          { who: 'Yinka', text: 'Every year she asked me for a picture. What do you send, when there is no house?', mood: 'broken' },
        ],
        miss: { who: 'Yinka', text: 'You see? You have no reason. There is no reason.', mood: 'broken' },
        hint: 'Ten years of money went to London. What did it buy?',
      },
    ],
    finale: {
      whole: {
        title: 'Thank you for coming',
        lines: [
          { who: 'Yinka', text: 'The first time, it was only my rent. I was going to put it back before she noticed.', mood: 'broken' },
          { who: 'Yinka', text: 'I went in with the plate, and she saw me in the lace. She was so happy. She said, "At last. Now you look like family."', mood: 'broken' },
          { who: 'Yinka', text: 'And I gave her the plate.', mood: 'calm' },
          { who: 'You', text: 'And you took the pen.' },
          { who: 'Yinka', text: 'She looked down at my shoes, and she laughed. That is the last thing I have of her.', mood: 'broken' },
          { who: 'Risikat', text: 'You did her eyebrows, Yinka. This afternoon. You were singing.', mood: 'broken' },
        ],
        epilogue: [
          { text: '5:50. The rain stops. The water goes down, and at last the police can cross the street.', dawn: true },
          { text: 'Yinka walks out in her own shoes. For the first time tonight, she does not make a joke.' },
          { text: 'You unlock the door yourself. Dapo puts back every naira. Then he sits down beside his father, and neither of them says anything.' },
          { text: 'On Monday, Risikat will open the shop. There will be two names over the door.' },
          { text: 'The band plays Mama Lace\'s song, very quietly. And Simi cuts the cake. Most of the top is missing.' },
        ],
        lead: 'You found out who, and how, and why.',
        question: 'And at last, everybody danced for Mama Lace.',
      },
      half: {
        title: 'Half a story',
        lines: [
          { who: 'Yinka', text: 'So you have a blouse, and a pair of shoes. But you still do not know why.', mood: 'calm' },
          { who: 'You', text: 'Then tell me.' },
          { who: 'Yinka', text: 'No, darling. Leave them something nice to talk about.', mood: 'broken' },
        ],
        epilogue: [
          { text: '5:50. The rain stops, and the police can cross the street.', dawn: true },
          { text: 'They take Yinka away. She does not say one word to them.' },
          { text: 'Dapo is free, but nobody can explain it to him. They were best friends for forty-five years.' },
          { text: 'In March, Gbenga and Risikat will fly to London. They want to see Mama\'s house.' },
        ],
        lead: 'You caught her, but the family still believes in that house.',
        question: 'What did you miss?',
      },
      free: {
        title: 'Safe journey',
        lines: [
          { who: 'Yinka', text: 'You are tired, darling. It is this rain. It makes everybody see things.', mood: 'calm' },
        ],
        epilogue: [
          { text: '5:50. The rain stops, and the street is open.', dawn: true },
          { text: 'Yinka hugs everybody twice. She makes Risikat promise to eat something. Then she goes to catch her flight.' },
          { text: 'A week later you get a message from a London number.' },
          { text: 'It is a picture of a red brick house, with a green door and a cat in the window.' },
          { text: '"Come and visit me, darling."', shock: true },
        ],
        lead: 'Yinka is gone, and everybody waved.',
        question: 'She made you laugh all night. Did you ever ask why she had no shoes on?',
      },
    },
  },
  // Used until an ending has been reached.
  ending: { headline: 'Safe journey', lead: '', question: '' },
}
