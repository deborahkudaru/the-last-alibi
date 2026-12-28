import { paintedRoom } from '../art/painted'
import { SIMI } from './simi'
import type { Level } from './types'

/** Check every line against docs/owambe-bible.md before changing it. */
export const DRESSING_ROOM: Level = {
  id: 'dressing-room',
  title: 'The Dressing Room',
  profile: { name: 'Dapo Coker', role: "Mama Lace's only son", teaser: 'He is the life of every party. Tonight he keeps looking at the door.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: 'Surulere, Lagos. It is raining as if somebody paid for it, and the party has not even noticed.' },
      { text: 'You do not know the celebrant. You only came for the jollof.' },
      { text: 'Mama Lace is sixty today. She sells lace to half of Lagos, so half of Lagos is here, and the whole hall is green with it.' },
      { text: '10:00. The MC calls her to cut the cake. He calls her again. He calls her a third time.' },
      { text: 'Somebody goes to fetch her. Then the music stops.', scream: true },
      { text: '"You! I know your face. You are the one from that house in Jos. Please. Come and look at her."' },
      { text: 'The street outside is flooded to the knee. Nobody can leave, and no police can come. There is only you.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('dressing-room')!, talk: paintedRoom('dressing-room-talk')!, moon: { x: 620, y: 120 } },
    light: { x: 150, y: 170 },
    blackout: {
      kind: 'party',
      from: 4,
      until: 8,
      startText: 'The bulbs are out! Only the party lights are left.',
      endText: 'The bulbs are back.',
    },
    targets: [
      { id: 'mama-lace', label: 'The celebrant', x: 590, y: 330, size: 170, painted: true, also: [{ x: 610, y: 480 }], evidence: 'mama-lace' },
      { id: 'talking-drum', label: 'Talking drum', x: 392, y: 508, size: 86, angle: -8 },
      { id: 'lipstick', label: 'Lipstick', x: 186, y: 318, size: 46 },
      { id: 'jollof-plate', label: 'What she ate last', x: 846, y: 556, size: 84, evidence: 'jollof-plate' },
      { id: 'wig', label: 'Spare hair', x: 255, y: 394, size: 94 },
      { id: 'pen-case', label: 'An empty case', x: 262, y: 326, size: 62, evidence: 'pen-case' },
      { id: 'handbag', label: 'Handbag', x: 990, y: 456, size: 80 },
      { id: 'spray-box', label: 'Where is the money?', x: 1180, y: 410, size: 82, evidence: 'spray-box' },
      { id: 'raffia-fan', label: 'Raffia fan', x: 700, y: 664, size: 74, angle: 62 },
      { id: 'betting-slips', label: 'Somebody is losing', x: 452, y: 584, size: 52, angle: -20, evidence: 'betting-slips' },
      { id: 'heel', label: 'One red shoe', x: 1002, y: 640, size: 66 },
      // Opens the close-up, which is where the evidence is logged.
      { id: 'powder-compact', label: 'Her face powder', x: 78, y: 346, size: 54 },
    ],
    decoys: [
      { id: 'hairbrush', label: 'Hairbrush', x: 134, y: 368, size: 50, angle: 48 },
      { id: 'pure-water', label: 'Pure water', x: 1206, y: 640, size: 52 },
      { id: 'earring', label: 'Earring', x: 540, y: 650, size: 32, angle: 80 },
      { id: 'reading-glasses', label: 'Reading glasses', x: 224, y: 350, size: 44 },
      { id: 'gele', label: 'Gele', x: 1040, y: 540, size: 70, angle: 8 },
    ],
  },
  closeUp: { kind: 'powder', evidence: 'bracelet' },
  help: SIMI['dressing-room'],
  interrogation: {
    suspect: 'Dapo',
    briefing: "Mama Lace's son says he has not entered her room since afternoon. How you treat him decides how much he tells you.",
    opening: [
      { who: 'Dapo', text: 'So you are the one from Jos. My mother would have loved this. A detective, at her own party.', mood: 'calm' },
      { who: 'You', text: 'I am sorry about your mother, Dapo. Tell me about tonight.' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Dapo',
            text: 'It was her heart. It must be her heart. She danced from four o\'clock, and she refused to sit down.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'I am so sorry. On her birthday.', reply: { who: 'Dapo', text: 'I was supposed to spray her when she cut the cake. New notes. I had it all planned.', mood: 'broken' } },
              press: 'Who told you it was her heart?',
              bluff: { say: 'I have spoken to her doctor.', reply: { who: 'Dapo', text: 'In this flood? At this time of the night? Try another one.', mood: 'angry' } },
            },
            press: { who: 'Dapo', text: 'Nobody told me! What else can it be? She was fine, and then she was not.', mood: 'nervous' },
          },
          {
            who: 'Dapo',
            text: 'I have not entered that room since afternoon, when she was tying her gele.',
            mood: 'calm',
            brokenBy: ['betting-slips'],
            approach: {
              comfort: { say: 'She wanted to look good today.', reply: { who: 'Dapo', text: 'She made me hold the mirror for one hour. One hour! For one gele.', mood: 'calm' } },
              press: 'Not even once after that?',
              bluff: { say: 'Somebody saw you at her door.', works: true, reply: { who: 'Dapo', text: 'Who? Who saw me? I mean... nobody can see me in a place I did not go.', mood: 'shocked' } },
            },
            press: { who: 'Dapo', text: 'Not once. I had sixty people to greet. Ask them, I greeted all of them.', mood: 'nervous' },
          },
          {
            who: 'Dapo',
            text: 'I was dancing the whole night. My shoes can testify.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You look tired. Sit down.', reply: { who: 'Dapo', text: 'Thank you. This agbada alone is ten kilos. And it is wet, and it is hot, and... thank you.', mood: 'nervous' } },
              press: 'The whole night?',
              bluff: { say: 'The band did not see you.', reply: { who: 'Dapo', text: 'The band plays with its eyes closed. What does the band know?', mood: 'angry' } },
            },
            press: { who: 'Dapo', text: 'The whole night! When the trumpet started, everybody ran to the floor. Everybody.', mood: 'nervous' },
          },
          {
            who: 'Dapo',
            text: 'And before you ask, nobody had a problem with my mother. Nobody.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'She sounds wonderful.', reply: { who: 'Dapo', text: 'She paid school fees for half of that hall. Go and ask them. They will cry before you finish asking.', mood: 'broken' } },
              press: 'Nobody at all?',
              bluff: { say: 'I heard people quarrelling in here.', reply: { who: 'Dapo', text: 'With that band playing? You could not hear your own mouth. Please.', mood: 'angry' } },
            },
            press: { who: 'Dapo', text: 'Okay, people owed her money. Everybody owed her money. That is not a problem, that is Lagos.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'Three betting slips, Dapo. Your name is on them. They were printed at 7:40 tonight, and they were beside her chair.' },
          { who: 'Dapo', text: 'Beside her... no. No, no, no.', mood: 'shocked' },
          { who: 'Dapo', text: 'Okay! I came to ask her for money. I owe some people, and they are not nice people. She said no.', mood: 'angry' },
          { who: 'Dapo', text: 'But she was alive! She was shouting at me! How can somebody who was shouting like that just die?', mood: 'broken' },
          { who: 'You', text: 'She did not just die. Her bracelet says groundnut, use pen. The pen is gone.' },
          { who: 'Dapo', text: 'Gone? She never goes anywhere without that pen. Never. It lives in her handbag.', mood: 'shocked' },
          { who: 'You', text: 'Then somebody took it. This was not her heart, Dapo.' },
          { who: 'Dapo', text: 'You spoke to me well, so hear this. That kitchen was warned. No groundnut in this building tonight, not one. That is why her plate has a ribbon.', mood: 'nervous', when: 'trusting' },
          { who: 'Dapo', text: 'You see one betting slip and you think you know a person. I am not telling you anything again.', mood: 'angry', when: 'hurt' },
          // Never reword the next three without checking docs/owambe-bible.md.
          { who: 'Yinka', text: 'Leave him, abeg. I was his mother\'s friend for forty-five years. The airline lost my bag, so I did not even get to wear her lace for her. If I do not laugh, I will cry.', mood: 'calm' },
          { who: 'Yinka', text: 'Dapo, open your collar before you faint. That lace! It scratches you under the arms like a cat.', mood: 'calm' },
          { who: 'You', text: 'Who carried the food to her?' },
          { who: 'Simi', text: 'I know who.' },
          { who: 'Dapo', text: 'Simi! How long has my daughter been under that table?', mood: 'shocked' },
          { who: 'Simi', text: 'I was under the cake table before. I was only tasting the icing. I saw the person with Grandma\'s plate.' },
          { who: 'You', text: 'What did the person look like, Simi?' },
          { who: 'Simi', text: 'Somebody in green lace. With ugly shoes.' },
        ],
      },
    ],
    wrong: {
      'mama-lace': { who: 'Dapo', text: 'Please. Somebody should cover her. Please.', mood: 'broken' },
      'jollof-plate': { who: 'Dapo', text: 'That is party jollof. Everybody ate it. I ate two plates, and I am standing here.', mood: 'calm' },
      'pen-case': { who: 'Dapo', text: 'That is for her medicine. What does it have to do with me?', mood: 'nervous' },
      'spray-box': { who: 'Dapo', text: 'The spray money? Why are you looking at me? Ask the MC. Ask the band!', mood: 'nervous' },
      bracelet: { who: 'Dapo', text: 'She hated that bracelet. She said it does not go with anything.', mood: 'calm' },
    },
    wrongDefault: { who: 'Dapo', text: 'And so? This is an owambe. Things are everywhere.', mood: 'angry' },
    shutDown: 'My mother is dead, and you are showing me rubbish. I am done.',
  },
  ending: {
    headline: 'It was not her heart',
    lead: 'Somebody took the pen. And somebody in green lace carried that plate.',
    question: 'But green lace is what the invitation said to wear.',
  },
}
