import { paintedRoom } from '../art/painted'
import { KIKI } from './kiki'
import type { Level } from './types'

/** Check every line against docs/message-bible.md before changing it. */
export const SMART_DINING: Level = {
  id: 'smart-dining',
  title: 'The Dining Room',
  profile: { name: 'Halima Sani', role: "Zara's friend from school", teaser: 'She asks more questions than the detective does.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: 'Jos, in August. The mist has come down over the rocks, and it is cold enough for two jackets.', view: { url: paintedRoom('smart-house')!, across: '40%' } },
      { text: '"Detective! You came!" This is Tobe Okafor. Half the country saves money in KoboJar, and KoboJar is his.', guest: 'Tobe' },
      { text: '"Somebody wants me dead. So tonight, I want the best eyes in Nigeria at my table. Phones in the basket, please. Kiki, say hello."', guest: 'Tobe' },
      { text: 'A thin line of light wakes up on the wall. "Good evening, detective. I am Kiki. I am the house. If you need anything tonight, just ask me."' },
      { text: 'At eight, Tobe and his partner Kene shout at each other in the study. At twenty past, Tobe says that he is going for a drive to clear his head.', guest: 'Kene', mood: 'angry' },
      { text: '8:40. The mist turns orange, and every glass on the table jumps.', bang: true },
      { text: "Tobe's car is burning on the drive, with somebody inside it. Nobody can get close.", view: { url: paintedRoom('smart-house-fire')!, across: '96%' } },
      { text: 'Zara, his wife, stands at the window and says his name, again and again.', guest: 'Zara', mood: 'shocked' },
      { text: '"Everyone, please stay calm. The explosion has cut the network, so your phones will not work. I have locked the gate, and I have called the police."' },
      { text: '"Detective, he recorded something last week. He told me to play it if anything ever happened to him."' },
      { text: '"If you are watching this, then I was right to be afraid. Detective, please. Find out who did this to me."', guest: 'Tobe', mood: 'nervous', onScreen: true },
    ],
  },
  search: {
    painting: {
      url: paintedRoom('smart-dining')!,
      talk: paintedRoom('smart-dining-talk')!,
      moon: { x: 560, y: 130 },
      shutters: { url: paintedRoom('smart-dining-shutters')!, panes: [[213, 244], [253, 399], [404, 650], [655, 828], [835, 879]] },
    },
    light: { x: 613, y: 385 },
    blackout: {
      kind: 'shutters',
      from: 4,
      until: 8,
      startText: 'Kiki: "I am closing the shutters. It is for your safety."',
      endText: 'Kiki: "There. You can have the light back."',
    },
    targets: [
      { id: 'tobe', label: 'The man of the house', x: 1127, y: 150, size: 150, painted: true, evidence: 'tobe' },
      { id: 'water-jug', label: 'Water jug', x: 742, y: 446, size: 92 },
      { id: 'umbrella', label: 'Umbrella', x: 1190, y: 566, size: 118 },
      { id: 'phone-basket', label: 'No phones at dinner', x: 1016, y: 276, size: 80, evidence: 'phone-basket' },
      { id: 'pepper-grinder', label: 'Pepper grinder', x: 692, y: 338, size: 84 },
      { id: 'full-plate', label: 'Somebody was not hungry', x: 845, y: 408, size: 100, evidence: 'full-plate' },
      { id: 'knight', label: 'Chess piece', x: 948, y: 270, size: 42 },
      { id: 'burnt-boot', label: 'It came in from the drive', x: 316, y: 650, size: 100, evidence: 'burnt-boot' },
      { id: 'champagne', label: 'For the end of the evening', x: 1088, y: 262, size: 88 },
      { id: 'recorder', label: 'Somebody is listening', x: 976, y: 215, size: 52, angle: 74, evidence: 'recorder' },
      { id: 'name-card', label: 'Name card', x: 470, y: 436, size: 48 },
      // Opens the close-up, which is where the evidence is logged.
      { id: 'sooty-watch', label: 'Found beside the car', x: 566, y: 462, size: 66, angle: -14 },
    ],
    decoys: [
      { id: 'newspaper', label: 'Newspaper', x: 1010, y: 672, size: 82, angle: 8 },
      { id: 'chin-chin', label: 'Chin chin', x: 590, y: 338, size: 56 },
      { id: 'calabash', label: 'Calabash', x: 52, y: 520, size: 74 },
      { id: 'raffia-fan', label: 'Raffia fan', x: 126, y: 500, size: 62, angle: 24 },
      { id: 'remote', label: 'Remote', x: 1010, y: 520, size: 46, angle: 30 },
    ],
  },
  closeUp: { kind: 'watch', evidence: 'broken-watch' },
  help: KIKI['smart-dining'],
  interrogation: {
    suspect: 'Halima',
    briefing: "Zara's old school friend sat opposite you all through dinner. She asked Tobe more questions than you did.",
    opening: [
      { who: 'Halima', text: 'Detective! I have read about you. That house in Rayfield, and then the party in Surulere. Is it true that you only went for the jollof?', mood: 'calm' },
      { who: 'You', text: 'I am the one asking tonight, Halima.' },
      { who: 'Kiki', text: 'I will keep a note of everything, detective. Take your time.' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Halima',
            text: 'Zara and I have been friends since secondary school. We shared one desk.',
            mood: 'calm',
            approach: {
              comfort: { say: 'She must be glad that you are here.', reply: { who: 'Halima', text: 'She is not even crying, detective. She is just sitting there and turning her ring. That is worse.', mood: 'broken' } },
              press: 'Which school was that?',
              bluff: { say: 'Zara says that you met this year.', works: true, reply: { who: 'Halima', text: 'She told you that? I mean... we met again this year. Again.', mood: 'shocked' } },
            },
            press: { who: 'Halima', text: 'Here in Jos. The one with the blue uniform. There are many of them with a blue uniform.', mood: 'nervous' },
          },
          {
            who: 'Halima',
            text: 'I only came to eat. I do not even know what his company does.',
            mood: 'calm',
            brokenBy: ['recorder'],
            approach: {
              comfort: { say: 'It was good food.', reply: { who: 'Halima', text: 'That cook is wonderful. Nobody even told her well done. She has been asking people something all evening, and nobody is answering her.', mood: 'calm' } },
              press: 'You have never heard of KoboJar?',
              bluff: { say: 'Your name is on his list of customers.', reply: { who: 'Halima', text: 'Me? With what money? Try another one, detective.', mood: 'angry' } },
            },
            press: { who: 'Halima', text: 'It is a phone something. Money goes in, a small song plays. I am not a computer person.', mood: 'nervous' },
          },
          {
            who: 'Halima',
            text: 'When it happened I was outside, on the balcony. I needed some air.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'You are still shaking.', reply: { who: 'Halima', text: 'I felt the heat on my face. From up there. I keep feeling it.', mood: 'broken' } },
              press: 'In this cold?',
              bluff: { say: 'Kiki says that the balcony door never opened.', reply: { who: 'Halima', text: 'Then Kiki is not as clever as she thinks. My shoes are still wet from the mist. Look.', mood: 'angry' } },
            },
            press: { who: 'Halima', text: 'Somebody was shouting in that study at eight, and then nobody was talking to anybody. You were there. You would also need air.', mood: 'nervous' },
          },
          {
            who: 'Halima',
            text: 'And everybody liked him. You saw him tonight. How can you not like that man?',
            mood: 'calm',
            approach: {
              comfort: { say: 'He was good to talk to.', reply: { who: 'Halima', text: 'Too good. You ask him one thing, and he answers something nicer. By the time you notice, he is pouring you water.', mood: 'calm' } },
              press: 'Kene did not look as if he liked him.',
              bluff: { say: 'You did not like him. I watched your face.', reply: { who: 'Halima', text: 'That is just my face when I am listening.', mood: 'angry' } },
            },
            press: { who: 'Halima', text: 'Kene? That one has not smiled since he arrived. He did not finish his soup, and he had one hand on his bag the whole time.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'This was between the books on that shelf. It was still recording. There is tape on the back, and somebody has written on it: "KoboJar, number 4. H.S."' },
          { who: 'Halima', text: 'Ah.', mood: 'shocked' },
          { who: 'Halima', text: 'Okay! I am a reporter. I was never in school with Zara. I met her in March, at a salon, on purpose. She does not know. Please, let me be the one to tell her.', mood: 'angry' },
          { who: 'Halima', text: 'I came to ask him one question, detective. Only one. Where is the money?', mood: 'broken' },
          { who: 'You', text: 'What money?' },
          { who: 'Halima', text: 'The money in KoboJar! Since July, people have been asking for their own savings. The app plays that small song, and then it says "Please try again later".', mood: 'angry' },
          { who: 'You', text: 'So you waited for him on the balcony.' },
          { who: 'Halima', text: 'He said he was going for a drive, and I wanted to catch him first. I was too slow. I saw the cream jacket go down to the car, and get in.', mood: 'nervous' },
          { who: 'Halima', text: 'Then I could not see anything. Only orange.', mood: 'shocked' },
          { who: 'Halima', text: 'You were kind to me, so take this. Somebody inside KoboJar has been writing to me since June. No name. They said they had given Tobe until Friday to tell the truth.', mood: 'nervous', when: 'trusting' },
          { who: 'Halima', text: 'And that is all you will get. I know how this works. I also trick people for a living.', mood: 'angry', when: 'hurt' },
          { who: 'Kiki', text: 'Thank you, Halima. Detective, please put everything you find in the tray by the door. I will look after it.' },
          // Never reword the next three without checking docs/message-bible.md.
          { who: 'Ladi', text: 'Sorry, detective. I only came for the plates.', mood: 'calm' },
          { who: 'Ladi', text: 'Please, has anybody seen my husband? Bitrus. He drives for Oga. I have kept his food.', mood: 'nervous' },
          { who: 'Kiki', text: 'He has travelled.' },
        ],
      },
    ],
    wrong: {
      tobe: { who: 'Halima', text: 'That picture is on every bus in Lagos. He looks at you like that until you download it.', mood: 'calm' },
      'phone-basket': { who: 'Halima', text: 'My phone is in there with everybody else\'s. He collected them himself, at seven.', mood: 'calm' },
      'full-plate': { who: 'Halima', text: 'That one is his. He talked from the soup to the fruit. I notice these things.', mood: 'calm' },
      'burnt-boot': { who: 'Halima', text: 'Is that... Please. Put it down. Please.', mood: 'shocked' },
      'broken-watch': { who: 'Halima', text: 'Everybody knows that watch. He wears it in every advert.', mood: 'broken' },
    },
    wrongDefault: { who: 'Halima', text: 'And what is that supposed to say about me?', mood: 'angry' },
    shutDown: 'You are not asking me anything. You are only guessing. I am going to sit with Zara.',
  },
  ending: {
    headline: 'Where is the money?',
    lead: 'People have been asking Tobe for their savings since July. Tonight somebody made sure that he can never answer.',
    question: 'Whoever did it is still in this house. And the gate is locked.',
  },
}
