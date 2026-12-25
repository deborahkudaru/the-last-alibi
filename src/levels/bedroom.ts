import { paintedRoom } from '../art/painted'
import type { Level } from './types'

export const BEDROOM: Level = {
  id: 'bedroom',
  title: 'The Bedroom',
  profile: { name: 'Elizabeth Pam', role: "Victor's wife", teaser: 'Her husband is dead. She wants to know how long this will take.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '10:20. Emmanuel has gone quiet. That is new.' },
      { text: 'Elizabeth Pam has not cried in front of anyone. She has asked you one question: "How long will this take?"' },
      { text: 'She says she was resting when her husband died.' },
      { text: 'Her bedroom is at the end of the corridor.' },
    ],
  },
  search: {
    painting: { url: paintedRoom('bedroom')!, talk: paintedRoom('bedroom-talk')!, moon: { x: 512, y: 175 } },
    light: { x: 70, y: 300 },
    blackout: {
      kind: 'flicker',
      from: 4,
      until: 9,
      startText: 'The bulb is dying. Look quickly!',
      endText: 'You tighten the bulb.',
    },
    targets: [
      { id: 'ankara', label: 'Folded Ankara', x: 420, y: 398, size: 84 },
      { id: 'perfume', label: 'Perfume', x: 715, y: 312, size: 52 },
      { id: 'gele', label: 'Gele', x: 860, y: 384, size: 80 },
      { id: 'suitcase', label: 'Ready to travel', x: 300, y: 548, size: 122, evidence: 'suitcase' },
      { id: 'coral-beads', label: 'Coral beads', x: 915, y: 150, size: 66 },
      { id: 'lease', label: 'A new address', x: 556, y: 420, size: 60, angle: -16, evidence: 'lease' },
      { id: 'bible', label: 'Bible', x: 128, y: 420, size: 42 },
      { id: 'slippers', label: 'Bedroom slippers', x: 560, y: 668, size: 84 },
      { id: 'bank-slips', label: 'Money on the move', x: 896, y: 326, size: 52, angle: 12, evidence: 'bank-slips' },
      { id: 'comb', label: 'Afro comb', x: 832, y: 330, size: 42, angle: 20 },
      { id: 'earring', label: 'One earring', x: 790, y: 655, size: 34 },
      // Opens the torn-page close-up, which is where the evidence is logged.
      { id: 'torn', label: 'Torn to pieces', x: 1105, y: 612, size: 116, painted: true },
    ],
    decoys: [
      { id: 'candle', label: 'Candle', x: 600, y: 306, size: 50 },
      { id: 'hairbrush', label: 'Hairbrush', x: 776, y: 332, size: 44, angle: -10 },
      { id: 'handbag', label: 'Handbag', x: 850, y: 572, size: 90 },
      { id: 'heel', label: 'High heel', x: 1200, y: 668, size: 74 },
      { id: 'wristwatch', label: 'Wristwatch', x: 480, y: 462, size: 38, angle: 50 },
    ],
  },
  closeUp: { kind: 'torn', evidence: 'torn-page' },
  interrogation: {
    suspect: 'Elizabeth',
    briefing: 'Elizabeth is not afraid of you. She has a story behind her story, and another one behind that. Be ready to catch her three times.',
    opening: [
      { who: 'Elizabeth', text: 'You have been in my bedroom. I hope you enjoyed yourself.', mood: 'calm' },
      { who: 'You', text: 'I am sorry about your husband, Mrs Pam.' },
      { who: 'Elizabeth', text: 'Everybody is sorry. Ask your questions.', mood: 'calm' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Elizabeth',
            text: 'A little after eight I heard Joshua shouting in the study. Then it went quiet.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You were worried about him.', reply: { who: 'Elizabeth', text: 'I raised that boy too, you know. Nobody remembers that.', mood: 'nervous' } },
              press: 'Only shouting?',
              bluff: { say: 'Joshua says you were listening at the door.', reply: { who: 'Elizabeth', text: 'In my own house? I do not listen at doors. I have never needed to.', mood: 'angry' } },
            },
            press: { who: 'Elizabeth', text: 'He was crying, not only shouting. Write that down as well.', mood: 'nervous' },
          },
          {
            who: 'Elizabeth',
            text: 'I was already in bed when the light went. I stayed there, resting.',
            mood: 'calm',
            brokenBy: ['suitcase'],
            approach: {
              comfort: { say: 'It had been a long evening.', reply: { who: 'Elizabeth', text: 'Twenty-two years of long evenings. You learn when to lie down.', mood: 'calm' } },
              press: 'In the dark?',
              bluff: { say: 'There was light under your door.', works: true, reply: { who: 'Elizabeth', text: 'Light? What light? There was no... I may have lit a candle. For a minute.', mood: 'shocked' } },
            },
            press: { who: 'Elizabeth', text: 'In the dark, yes. What else does one do in the dark?', mood: 'angry' },
          },
          {
            who: 'Elizabeth',
            text: 'I heard nothing else. Only footsteps in the corridor.',
            mood: 'calm',
            approach: {
              comfort: { say: 'This house must feel empty tonight.', reply: { who: 'Elizabeth', text: 'It felt empty when he was alive.', mood: 'broken' } },
              press: 'Whose footsteps?',
              bluff: { say: 'Somebody heard you moving about.', reply: { who: 'Elizabeth', text: 'Old houses make noise. Be careful what you build on noise.', mood: 'angry' } },
            },
            press: { who: 'Elizabeth', text: 'Abigail. I know her walk. That girl never sits down.', mood: 'calm' },
          },
          {
            who: 'Elizabeth',
            text: 'At five past nine I went out and started the generator myself.',
            mood: 'calm',
            approach: {
              comfort: { say: 'That was brave, in this haze.', reply: { who: 'Elizabeth', text: 'Somebody had to do it. In this house, somebody is usually me.', mood: 'calm' } },
              press: 'Where is the generator?',
              bluff: { say: 'You passed the study. You saw something.', works: true, effect: 'Your bluff worked. She saw something out there.', reply: { who: 'Elizabeth', text: 'I saw... no. It was dark, and there was dust in my eyes. Next question.', mood: 'nervous' } },
            },
            press: { who: 'Elizabeth', text: 'It is behind the study. Not a nice walk in that haze.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'There is fresh candle wax on the clothes in your suitcase. You were not resting. You were packing in the dark.' },
          { who: 'Elizabeth', text: 'You went under my bed.', mood: 'shocked' },
          { who: 'Elizabeth', text: 'Fine. I am taking a short trip. To see my sister in Abuja.', mood: 'calm' },
        ],
      },
      {
        testimony: [
          {
            who: 'Elizabeth',
            text: 'It is a visit. Two weeks with my sister, and then home.',
            mood: 'calm',
            brokenBy: ['lease'],
            approach: {
              comfort: { say: 'You need the rest.', reply: { who: 'Elizabeth', text: 'At last, somebody says it.', mood: 'calm' } },
              press: 'Only two weeks?',
              bluff: { say: 'I called your sister. She is not expecting you.', reply: { who: 'Elizabeth', text: 'You called her? With which network? Do not play with me.', mood: 'angry' } },
            },
            press: { who: 'Elizabeth', text: 'She has been asking me since last year. Is that suspicious too?', mood: 'angry' },
          },
          {
            who: 'Elizabeth',
            text: 'I did not want to discuss it in front of guests.',
            mood: 'calm',
            approach: {
              comfort: { say: 'That is understandable.', reply: { who: 'Elizabeth', text: 'It is called manners. This house used to have some.', mood: 'calm' } },
              press: 'Discuss what?',
              bluff: { say: 'Victor already knew.', works: true, effect: 'Your bluff worked. She was hiding something from Victor.', reply: { who: 'Elizabeth', text: 'He knew? Since when? No. He would have said something. He would have laughed.', mood: 'shocked' } },
            },
            press: { who: 'Elizabeth', text: 'Victor likes an audience. I do not.', mood: 'calm' },
          },
          {
            who: 'Elizabeth',
            text: 'We were married for twenty-two years. You learn what not to ask.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'That is a long time.', reply: { who: 'Elizabeth', text: 'I was twenty-eight. I thought I had won something.', mood: 'broken' } },
              press: 'What do you not ask?',
              bluff: { say: 'You know what happened to his brother.', reply: { who: 'Elizabeth', text: 'I know what I was told. An accident. Do not use the dead to frighten me.', mood: 'angry' } },
            },
            press: { who: 'Elizabeth', text: 'Where he goes. Who he pays. What happened to his brother.', mood: 'broken' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'This lease runs for two years. One occupant. You signed it in September.' },
          { who: 'Elizabeth', text: 'I was leaving him.', mood: 'broken' },
          { who: 'Elizabeth', text: 'He hid millions from me. In my own house! I was not going to beg him for it.', mood: 'angry' },
        ],
      },
      {
        testimony: [
          {
            who: 'Elizabeth',
            text: 'Leaving a husband is not the same as killing him.',
            mood: 'calm',
            approach: {
              comfort: { say: 'No. It is not.', reply: { who: 'Elizabeth', text: 'Thank you. You would be surprised how few people see that.', mood: 'calm' } },
              press: 'But you were angry.',
              bluff: { say: 'People have killed for less money.', reply: { who: 'Elizabeth', text: 'And people have stayed for less love. I did neither.', mood: 'angry' } },
            },
            press: { who: 'Elizabeth', text: 'If I wanted him dead, why would I need a lease?', mood: 'angry' },
          },
          {
            who: 'Elizabeth',
            text: 'And the money was mine to take. Victor signed those transfers himself.',
            mood: 'nervous',
            brokenBy: ['torn-page', 'bank-slips'],
            approach: {
              comfort: { say: 'You earned some of that money.', reply: { who: 'Elizabeth', text: 'I earned every naira. I ran his house, his guests and his good name.', mood: 'nervous' } },
              press: 'He signed all three?',
              bluff: { say: 'Abigail says Victor never signed anything.', works: true, reply: { who: 'Elizabeth', text: 'Abigail? What does she know about it? Who showed her those?', mood: 'shocked' } },
            },
            press: { who: 'Elizabeth', text: 'That is his signature. Look at it. It is perfect.', mood: 'nervous' },
          },
          {
            who: 'Elizabeth',
            text: 'By morning I would have been on the road to Abuja. That is all.',
            mood: 'broken',
            approach: {
              comfort: { say: 'You did not have to tell me that.', reply: { who: 'Elizabeth', text: 'No. But I am tired of saying nothing.', mood: 'broken' } },
              press: 'Without telling him?',
              bluff: { say: 'You were seen loading the car.', reply: { who: 'Elizabeth', text: 'I was not. My suitcase is still under the bed. You found it there yourself.', mood: 'angry' } },
            },
            press: { who: 'Elizabeth', text: 'No scene. No shouting. He might have noticed by lunch.', mood: 'broken' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'Nobody signs exactly the same way three times. You practised his signature, then tore up the page.' },
          { who: 'Elizabeth', text: '...', mood: 'shocked' },
          { who: 'Elizabeth', text: 'If this comes out, I go to prison. He hid the money, and I am the thief.', mood: 'broken' },
          { who: 'You', text: 'That wax also tells me where you were at quarter to nine. Right here, packing.' },
          { who: 'Elizabeth', text: 'You did not treat me like a criminal. So I will give you something for it.', mood: 'calm', when: 'trusting' },
          { who: 'Elizabeth', text: 'You enjoyed that. Victor also enjoyed being right.', mood: 'angry', when: 'hurt' },
          { who: 'Elizabeth', text: 'Then listen. When I went out to the generator, the study\'s veranda door was wide open. Victor never opens it in harmattan.', mood: 'nervous' },
          // Points at Abigail, who handles every letter in the house. See docs/case-bible.md.
          { who: 'Elizabeth', text: 'And only one other person could have known about those transfers. The one who opens Victor\'s letters.', mood: 'calm' },
        ],
      },
    ],
    wrong: {
      victor: { who: 'Elizabeth', text: 'Twenty-two years. Please, let somebody cover him.', mood: 'broken' },
      'whisky-glass': { who: 'Elizabeth', text: 'He poured one every night. I stopped counting.', mood: 'calm' },
      'speech-draft': { who: 'Elizabeth', text: 'An announcement! I found out about it with the guests.', mood: 'angry' },
      'pill-bottle': { who: 'Elizabeth', text: 'Those are Joshua\'s. That boy has not slept well since he was nine years old.', mood: 'nervous' },
      'key-register': { who: 'Elizabeth', text: 'Abigail keeps the keys. Abigail keeps everything.', mood: 'calm' },
      'trophy-mark': { who: 'Elizabeth', text: 'That ugly thing is gone? He polished it more than he spoke to me.', mood: 'calm' },
      footprints: { who: 'Elizabeth', text: 'Do those look like my feet to you?', mood: 'angry' },
      lease: { who: 'Elizabeth', text: 'That is private. Where did you get that?', mood: 'nervous' },
      'bank-slips': { who: 'Elizabeth', text: 'Those are family matters. Put them down.', mood: 'angry' },
      'torn-page': { who: 'Elizabeth', text: 'It is rubbish. That is why it was in the rubbish.', mood: 'nervous' },
    },
    wrongDefault: { who: 'Elizabeth', text: 'And how does that concern me?', mood: 'calm' },
    shutDown: 'I have buried better men than you with my silence. We are finished.',
  },
  ending: {
    headline: 'A thief, but not a killer',
    lead: 'Elizabeth stole from Victor, but the candle wax gives her an alibi.',
    question: 'Who opened the veranda door? And who opens the letters?',
  },
}
