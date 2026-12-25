import { paintedRoom } from '../art/painted'
import type { Level } from './types'

export const KITCHEN: Level = {
  id: 'kitchen',
  title: 'The Kitchen',
  profile: { name: 'Emmanuel', role: "Victor's business partner", teaser: 'Fifteen years beside Victor, and he has not asked how he died.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '9:50. Joshua will not say another word.' },
      { text: 'Emmanuel has been Victor\'s business partner for fifteen years. He is the only one who has not asked how Victor died.' },
      { text: 'He says he was in the kitchen when it happened. Making tea.' },
      { text: 'So let us see this kitchen.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('kitchen')!, talk: paintedRoom('kitchen-talk')!, lamp: 0xdcecff, moon: { x: 465, y: 200 } },
    light: { x: 531, y: 30 },
    blackout: {
      kind: 'dust',
      from: 5,
      until: 9,
      startText: 'The back door blew open! Dust everywhere.',
      endText: 'You get the door shut.',
    },
    targets: [
      { id: 'plantain', label: 'Bunch of plantain', x: 690, y: 336, size: 86 },
      { id: 'kettle', label: 'Useless without light', x: 792, y: 330, size: 82, evidence: 'kettle' },
      { id: 'enamel-cup', label: 'Enamel cup', x: 884, y: 352, size: 44 },
      { id: 'palm-oil', label: 'Palm oil', x: 262, y: 214, size: 70 },
      { id: 'grater', label: 'Grater', x: 242, y: 336, size: 62 },
      { id: 'kitchen-clock', label: 'Half an hour slow', x: 976, y: 132, size: 84, evidence: 'kitchen-clock' },
      { id: 'matchbox', label: 'Box of matches', x: 950, y: 364, size: 40, angle: -8 },
      { id: 'gas-cylinder', label: 'It cooks, when it is full', x: 742, y: 484, size: 122, evidence: 'gas-cylinder' },
      { id: 'pure-water', label: 'Sachet of pure water', x: 52, y: 382, size: 54 },
      { id: 'yam', label: 'Tuber of yam', x: 600, y: 672, size: 104, angle: 34 },
      { id: 'broom', label: 'Broom', x: 1022, y: 496, size: 168, angle: 122 },
      // Opens the footprints close-up, which is where the evidence is logged.
      { id: 'footprints', label: 'Somebody came in', x: 926, y: 606, size: 96, painted: true, also: [{ x: 1107, y: 560 }, { x: 704, y: 634 }, { x: 486, y: 613 }, { x: 328, y: 589 }] },
    ],
    decoys: [
      { id: 'onion', label: 'Onion', x: 322, y: 352, size: 42 },
      { id: 'ladle', label: 'Ladle', x: 130, y: 392, size: 66, angle: 48 },
      { id: 'tomato', label: 'Tomato', x: 366, y: 356, size: 36 },
      { id: 'candle', label: 'Candle', x: 704, y: 46, size: 50 },
      { id: 'mortar', label: 'Mortar and pestle', x: 262, y: 650, size: 112 },
    ],
  },
  closeUp: { kind: 'footprints', evidence: 'footprints' },
  interrogation: {
    suspect: 'Emmanuel',
    briefing: 'Emmanuel is smoother than Joshua. When you catch him, he will change his story, so be ready to catch him twice.',
    opening: [
      { who: 'Emmanuel', text: 'Detective. Sit, sit. Terrible night. Terrible.', mood: 'calm' },
      { who: 'You', text: 'You and Victor worked together for fifteen years.' },
      { who: 'Emmanuel', text: 'Like brothers. We had our disagreements, but they were purely professional.', mood: 'calm' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Emmanuel',
            text: 'After dinner I left them to their family matters. It was not my place.',
            mood: 'calm',
            approach: {
              comfort: { say: 'That was good of you.', reply: { who: 'Emmanuel', text: 'I know how to behave in another man\'s house. Fifteen years, and not one quarrel in public.', mood: 'calm' } },
              press: 'What family matters?',
              bluff: { say: 'Joshua says you were the one shouting.', reply: { who: 'Emmanuel', text: 'Me? Ask him again. And this time, watch his face when he answers.', mood: 'angry' } },
            },
            press: { who: 'Emmanuel', text: 'The boy was shouting at Victor. The whole house heard it.', mood: 'calm' },
          },
          {
            who: 'Emmanuel',
            text: 'At quarter to nine I was in the kitchen, boiling water for tea in the electric kettle.',
            mood: 'calm',
            brokenBy: ['kitchen-clock', 'kettle'],
            approach: {
              comfort: { say: 'Tea is a good idea on a night like this.', reply: { who: 'Emmanuel', text: 'You see? This harmattan enters your bones. You understand.', mood: 'calm' } },
              press: 'What kind of tea?',
              bluff: { say: 'Nobody saw any tea.', works: true, reply: { who: 'Emmanuel', text: 'Nobody was... I drank it there. Standing. I washed the cup. Must I show you the sponge?', mood: 'nervous' } },
            },
            press: { who: 'Emmanuel', text: 'Ordinary tea. Two sugars. Do you want the colour of the cup too?', mood: 'angry' },
          },
          {
            who: 'Emmanuel',
            text: 'I was alone, so nobody can confirm it. That is not a crime.',
            mood: 'calm',
            approach: {
              comfort: { say: 'I believe you.', reply: { who: 'Emmanuel', text: 'Thank you. At my age, a man\'s word should be enough.', mood: 'calm' } },
              press: 'So nobody saw you?',
              bluff: { say: 'Abigail saw you leave the kitchen.', reply: { who: 'Emmanuel', text: 'Abigail said that? Then call her. Let her say it to my face.', mood: 'angry' } },
            },
            press: { who: 'Emmanuel', text: 'Elizabeth was in her room. Abigail was in the corridor, up and down, as usual.', mood: 'calm' },
          },
          {
            who: 'Emmanuel',
            text: 'I was still in there when Abigail raised the alarm.',
            mood: 'calm',
            approach: {
              comfort: { say: 'It must have been a shock.', reply: { who: 'Emmanuel', text: 'I have not stopped shaking since. Look at my hands.', mood: 'nervous' } },
              press: 'What did you do?',
              bluff: { say: 'Nobody saw you come out of there.', reply: { who: 'Emmanuel', text: 'Somebody had just found a dead man. Who was counting heads?', mood: 'angry' } },
            },
            press: { who: 'Emmanuel', text: 'I ran out like everybody else. In slippers! My shoes were pinching me.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'There was no light from 8:35 to 9:05. So what was powering the kettle?' },
          { who: 'Emmanuel', text: 'Ah.', mood: 'shocked' },
          { who: 'Emmanuel', text: 'You are right, you are right. My memory! It was the gas cooker I used.', mood: 'nervous' },
        ],
      },
      {
        testimony: [
          {
            who: 'Emmanuel',
            text: 'The light went, so I boiled the water on the gas cooker. Anybody would.',
            mood: 'calm',
            brokenBy: ['gas-cylinder'],
            approach: {
              comfort: { say: 'Of course. I would do the same.', reply: { who: 'Emmanuel', text: 'Exactly! You are a practical person. I like that.', mood: 'calm' } },
              press: 'You lit it yourself?',
              bluff: { say: 'The matches in there were wet.', works: true, reply: { who: 'Emmanuel', text: 'Wet? No, I... I had my own lighter. I always carry one.', mood: 'shocked' } },
            },
            press: { who: 'Emmanuel', text: 'I lit it myself, with a match. It caught the first time.', mood: 'calm' },
          },
          {
            who: 'Emmanuel',
            text: 'It was very dark. I could hear the wind on the veranda.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'That must have been frightening.', reply: { who: 'Emmanuel', text: 'At my age? Small. But I stayed where I was.', mood: 'nervous' } },
              press: 'On the veranda?',
              bluff: { say: 'The kitchen window was shut. I checked.', reply: { who: 'Emmanuel', text: 'Then it was the door. The wind always finds a way in. This is Jos.', mood: 'angry' } },
            },
            press: { who: 'Emmanuel', text: 'From the kitchen, I mean. You can hear everything in this house.', mood: 'nervous' },
          },
          {
            who: 'Emmanuel',
            text: 'I did not see Victor again after dinner.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You will miss him.', reply: { who: 'Emmanuel', text: 'Every day. You do not replace a man like that.', mood: 'calm' } },
              press: 'Where was he?',
              bluff: { say: 'Your name is in his speech.', works: true, effect: 'Your bluff worked. That speech frightens him.', reply: { who: 'Emmanuel', text: 'What did he write? What did you read? I mean... of course he would thank me. Fifteen years.', mood: 'shocked' } },
            },
            press: { who: 'Emmanuel', text: 'He went to his study to practise his big speech. I left him to it.', mood: 'angry' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'The cylinder is empty. The note on it says "Finished, refill tomorrow". Nothing boiled in that kitchen tonight.' },
          { who: 'Emmanuel', text: '...', mood: 'shocked' },
          { who: 'Emmanuel', text: 'All right! There was no tea. I went out for air. I walked round the house. Is that a crime?', mood: 'angry' },
          { who: 'You', text: 'In this haze? At the same time your partner was dying?' },
          { who: 'Emmanuel', text: 'You have been polite to me, so take my advice. Some doors in this house should stay closed.', mood: 'calm', when: 'trusting' },
          { who: 'Emmanuel', text: 'Careful. I have friends in Abuja who will hear how you spoke to me.', mood: 'angry', when: 'hurt' },
          { who: 'Emmanuel', text: 'Why are you wasting time on me? Ask the boy about his tablets.', mood: 'angry' },
          // Abigail is spreading what the player finds. Part of her plan in docs/case-bible.md.
          { who: 'Emmanuel', text: 'Yes, we all know. Abigail told us what you found in that bin.', mood: 'calm' },
        ],
      },
    ],
    wrong: {
      'gas-cylinder': { who: 'Emmanuel', text: 'The gas? I said the kettle, my friend. Not the cooker.', mood: 'calm' },
      footprints: { who: 'Emmanuel', text: 'Dust? It is December. There is dust on everything.', mood: 'nervous' },
      'trophy-mark': { who: 'Emmanuel', text: 'That trophy? It is heavier than it looks. I mean, it always was. We won it together.', mood: 'nervous' },
      'speech-draft': { who: 'Emmanuel', text: 'Victor and his speeches. He did not show it to me.', mood: 'angry' },
      'pill-bottle': { who: 'Emmanuel', text: 'There! You see? That boy. So why are you still talking to me?', mood: 'calm' },
      victor: { who: 'Emmanuel', text: 'Fifteen years. Please, have some respect.', mood: 'angry' },
    },
    wrongDefault: { who: 'Emmanuel', text: 'My friend, what has that got to do with me?', mood: 'calm' },
    shutDown: 'You are guessing. When you have something serious, come back.',
  },
  ending: {
    headline: 'There was never any tea',
    lead: 'Emmanuel was outside when Victor died, and he changed his story twice to hide it.',
    question: 'So what happened to his shoes?',
  },
}
