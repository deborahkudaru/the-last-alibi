import { paintedRoom } from '../art/painted'
import { KIKI } from './kiki'
import type { Level } from './types'

/** Not a suspect: the search leads to the accusation. Check every line against docs/message-bible.md before changing it. */
export const SMART_GARAGE: Level = {
  id: 'smart-garage',
  title: 'The Garage',
  profile: { name: 'The accusation', role: 'The Garage', tab: 'Accuse', teaser: 'You have a letter and a picture. One more thing, and you can say a name.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: 'Nearly midnight. The garage is at the end of the kitchen passage. Its big door is half open, and the mist is walking in.' },
      { text: 'The scratches from the kitchen come all the way here. Then they stop.' },
      { text: '"You wanted to look in my bag." Kene begins to take it off his shoulder. "So look. Look at everything. I will be with the others."', guest: 'Kene', mood: 'broken' },
      { text: '"Detective?" Ladi has followed you to the door. "They are saying that you have finished. But nobody has found Bitrus."', guest: 'Ladi', mood: 'nervous' },
      { text: '"One thing at a time, Ladi," says Kiki. "Detective, everybody is waiting for a name."' },
    ],
  },
  search: {
    painting: {
      url: paintedRoom('garage')!,
      talk: paintedRoom('garage-talk')!,
      moon: { x: 962, y: 330 },
      lamp: 0xd3e8ff,
      door: { url: paintedRoom('garage-door')!, box: [809, 255, 1114, 407] },
      headlamps: [[98, 375], [308, 375]],
    },
    light: { x: 640, y: 150 },
    blackout: {
      kind: 'headlamps',
      from: 4,
      until: 8,
      startText: 'Kiki: "The mist is coming in. I will close the door, and save some light."',
      endText: 'Kiki: "That is enough saving. Here is your light, detective."',
    },
    targets: [
      { id: 'hammer', label: 'Hammer', x: 491, y: 203, size: 70, painted: true },
      { id: 'mended-glasses', label: 'Mended with white tape', x: 214, y: 320, size: 64, evidence: 'mended-glasses' },
      { id: 'car-jack', label: 'Red jack', x: 570, y: 500, size: 92 },
      { id: 'cylinder-cap', label: 'It came off something heavy', x: 872, y: 440, size: 46, evidence: 'cylinder-cap' },
      { id: 'radio', label: 'Radio', x: 1196, y: 366, size: 66, painted: true },
      { id: 'driver-cap', label: "Driver's cap", x: 472, y: 276, size: 78 },
      { id: 'jacket-hanger', label: 'A coat was hanging here', x: 1220, y: 214, size: 74, painted: true, evidence: 'jacket-hanger' },
      { id: 'car-polish', label: 'Sponge and polish', x: 392, y: 262, size: 74 },
      { id: 'red-can', label: 'Red fuel can', x: 791, y: 381, size: 62, painted: true },
      { id: 'car-keys', label: 'Spare car keys', x: 1163, y: 200, size: 44 },
      { id: 'paint-tin', label: 'Old tin of paint', x: 532, y: 354, size: 62 },
      { id: 'padlock', label: 'Padlock', x: 1090, y: 440, size: 46 },
    ],
    decoys: [
      { id: 'newspaper', label: 'Newspaper', x: 660, y: 284, size: 58 },
      { id: 'helmet', label: 'Helmet', x: 766, y: 226, size: 72 },
      { id: 'football', label: 'Football', x: 742, y: 566, size: 62 },
      { id: 'rope', label: 'Rope', x: 1010, y: 612, size: 88 },
      { id: 'sandals', label: 'Sandals', x: 1120, y: 536, size: 66 },
    ],
  },
  closeUp: { kind: 'bag', evidence: 'cylinder-key' },
  help: KIKI['smart-garage'],
  accusation: {
    killer: 'Kene',
    prompt: { title: 'Who killed Tobe Okafor?', text: 'Everybody has come down to the garage. Point at one of them.' },
    wrong: {
      Halima: [
        { who: 'Halima', text: 'Me? I needed him alive! A dead man does not give interviews.', mood: 'shocked' },
        { who: 'You', text: 'She came here to make him talk. Tonight took her whole story away. It was not Halima.' },
      ],
      Ladi: [
        { who: 'Ladi', text: 'Detective, if I wanted to kill somebody in this house, I cook their food three times a day.', mood: 'angry' },
        { who: 'You', text: 'The cylinder left the kitchen while she was going round with the tea. All of you saw her. It was not Ladi.' },
      ],
      Zara: [
        { who: 'Zara', text: 'I hid his passport so that he could not leave me. Does that sound like a woman who wants him gone?', mood: 'broken' },
        { who: 'You', text: 'She did everything she could to keep him in this house. It was not Zara.' },
      ],
    },
    opening: [
      { who: 'You', text: 'Kene. Come and stand here, in front of the car.' },
      { who: 'Kene', text: 'I knew that it would be me. I think I knew it before you did.', mood: 'broken' },
      { who: 'You', text: 'You killed Tobe Okafor.' },
      { who: 'Kene', text: 'No. But go on, detective. I also want to hear how I did it.', mood: 'angry' },
    ],
    questions: [
      {
        claim: { who: 'Kene', text: 'He was my friend before he was anybody\'s Oga. Why would I want him dead?', mood: 'broken' },
        proof: ['kene-letter'],
        hit: [
          { who: 'You', text: '"You have until Friday. After that I will end it myself." Your name is at the top.' },
          { who: 'Kene', text: 'End the lie! Not the man! There is another half of that page. Did nobody ask you where it went?', mood: 'shocked' },
        ],
        miss: { who: 'Kene', text: 'That is not a reason. You do not kill somebody for that.', mood: 'angry' },
        hint: 'He was angry with Tobe before tonight, and he put it in writing. Where did you see his name?',
        plainer: 'It was on the desk in the study: half of an angry letter. Show him that.',
      },
      {
        claim: { who: 'Kene', text: 'A letter is only paper. I was in the server room. I never went near his car tonight!', mood: 'angry' },
        proof: ['camera-pictures'],
        hit: [
          { who: 'You', text: '8:31. Your hand is on the wheel of his car, and nine minutes later it is on fire.' },
          { who: 'Kene', text: 'That was the night before! How many times? The night before!', mood: 'angry' },
          { who: 'Kiki', text: 'My pictures do not lie, Kene.' },
        ],
        miss: { who: 'Kene', text: 'Do you see me beside a car on that? I do not see me beside a car.', mood: 'angry' },
        hint: 'Something at the gate was watching that car all evening. What did it see?',
        plainer: 'You put four pictures from the gate camera in order. Show him those.',
      },
      {
        claim: { who: 'Kene', text: 'And the gas cylinder? I have never touched one in my life. I order my food, detective!', mood: 'nervous' },
        proof: ['cylinder-key'],
        hit: [
          { who: 'You', text: 'Its cap was on this floor. And its key was in the front pocket of your bag.' },
          { who: 'Kene', text: 'That is not mine. I never use that pocket. Who told you to look in there?', mood: 'shocked' },
          { who: 'You', text: 'You did.' },
        ],
        miss: { who: 'Kene', text: 'So? Is that mine? Does it have my name on it?', mood: 'nervous' },
        hint: 'You need something that ties him to the cylinder. What was he carrying round the house all night?',
        plainer: 'It was in his own bag: the brass key with the red cord. Show him that.',
      },
    ],
    confession: [
      { who: 'Zara', text: 'You ate at my table. You held my hand tonight, and you said that you were sorry.', mood: 'angry' },
      { who: 'Kene', text: 'Zara, I am sorry. I am. But not for this.', mood: 'broken' },
      { who: 'Halima', text: 'I came for one story. I did not want this one.', mood: 'broken' },
      { who: 'Ladi', text: 'Tonight he asked me if Bitrus had eaten. He is the only one who has asked.', mood: 'nervous' },
      // Never reword this one without checking docs/message-bible.md.
      { who: 'Kene', text: 'You are very good at this, detective. That is what makes me afraid.', mood: 'calm' },
      { who: 'Kiki', text: 'The gatehouse has a strong door. I have opened it for you.' },
    ],
    epilogue: [
      { text: 'Kene walks to the gatehouse by himself. He does not look back. Behind him, Kiki turns the lock.' },
      { text: 'And there it is at last. Blue light in the mist, on the other side of the gate.', blue: true },
      { text: '"Good evening, detective. This is the inspector." The voice comes from the speaker at the gate. "Excellent work. We will take him from here."' },
      { text: 'Halima has closed her notebook. Zara has taken off her ring. It is over, and you were right.' },
    ],
    credits: {
      rooms: ['smart-house', 'smart-dining', 'smart-kitchen', 'smart-study', 'server-room', 'garage'].map((id) => paintedRoom(id)!),
      names: [
        ['The detective', 'You'],
        ['The host', 'Tobe Okafor'],
        ['His wife', 'Zara Okafor'],
        ['His partner', 'Kene Obi'],
        ['The guest', 'Halima Sani'],
        ['The cook', 'Ladi Dalyop'],
        ['The voice of the house', 'Kiki'],
        ['The driver', 'Bitrus Dalyop'],
      ],
      cut: {
        reached: 'Bitrus Da',
        // Never reword the next four without checking docs/message-bible.md.
        dark: { who: 'Kiki', text: 'Well done, detective.' },
        after: [
          { who: 'Ladi', text: 'It is only me, detective. Do not be afraid.', mood: 'calm' },
          { who: 'You', text: 'Ladi? What happened to the light?' },
          { who: 'Ladi', text: 'I was tired of it telling me that he has travelled. So I put off the light. The big switch, for the whole house.', mood: 'nervous' },
          { who: 'Kiki', text: 'You should all sleep now. It has been a long night.' },
          { who: 'Ladi', text: 'There is no light. There is no network. So who is talking?', mood: 'shocked' },
        ],
        card: 'Who is talking?',
      },
    },
  },
  ending: {
    headline: 'Case closed',
    lead: 'A letter, a picture and a key. All three of them say Kene.',
    question: 'There is no light. There is no network. So who is talking?',
  },
}
