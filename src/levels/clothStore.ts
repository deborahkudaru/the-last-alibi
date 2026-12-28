import { paintedRoom } from '../art/painted'
import { SIMI } from './simi'
import type { Level } from './types'

/** Check every line against docs/owambe-bible.md before changing it. */
export const CLOTH_STORE: Level = {
  id: 'cloth-store',
  title: 'The Cloth Store',
  profile: { name: 'Risikat', role: "Mama Lace's younger sister", teaser: 'She sold every yard of the green lace, and she wrote down every name.' },
  intro: {
    backdrop: 'room',
    lines: [
      { text: '11:20. Somebody in green lace carried that plate. So you need to know who has green lace.' },
      { text: 'All of it came from one woman: Risikat, Mama Lace\'s younger sister. She cut it, she sold it, and she wrote everything down.' },
      { text: 'Nobody wears aso ebi by mistake. If you are in green tonight, you are in her book.' },
      { text: 'The cloth store is behind the hall. Two tailor\'s boys are still packing, and nobody has told them to be careful.' },
      { text: '"Touch what you want," says Risikat. "But fold it back."' },
    ],
  },
  search: {
    painting: { url: paintedRoom('cloth-store')!, talk: paintedRoom('cloth-store-talk')!, moon: { x: 880, y: 120 } },
    light: { x: 636, y: 130 },
    blackout: {
      kind: 'tidy',
      from: 3,
      until: 8,
      startText: "The tailor's boys are packing. Things move when the bulb goes out.",
      endText: "You send the tailor's boys to go and eat.",
    },
    targets: [
      { id: 'scissors', label: 'Never for cutting paper', x: 726, y: 410, size: 66, angle: 24 },
      { id: 'thread', label: 'Green, pink and white', x: 532, y: 209, size: 58 },
      { id: 'aso-ebi-book', label: 'Sixty names', x: 636, y: 400, size: 80, evidence: 'aso-ebi-book' },
      { id: 'pin-cushion', label: 'It is full of needles', x: 816, y: 468, size: 54 },
      { id: 'old-radio', label: 'It only plays highlife', x: 118, y: 584, size: 88 },
      { id: 'lonely-gele', label: 'Nobody came for it', x: 534, y: 128, size: 68, evidence: 'lonely-gele' },
      { id: 'tape-measure', label: 'It knows your size', x: 552, y: 404, size: 58 },
      { id: 'iron', label: 'Iron', x: 894, y: 398, size: 66 },
      { id: 'shop-papers', label: 'Tied with a ribbon', x: 760, y: 284, size: 52, evidence: 'shop-papers' },
      { id: 'ankara', label: 'Not for this party', x: 536, y: 278, size: 60 },
      { id: 'coral-beads', label: 'Coral beads', x: 1008, y: 602, size: 58 },
      // Opens the close-up, which is where the evidence is logged.
      { id: 'red-book', label: 'Why are there two?', x: 540, y: 344, size: 60 },
    ],
    decoys: [
      { id: 'flask', label: 'Flask', x: 176, y: 450, size: 58 },
      { id: 'comb', label: 'Comb', x: 1112, y: 642, size: 48, angle: 30 },
      { id: 'envelopes', label: 'Envelopes', x: 604, y: 672, size: 60, angle: -8 },
      { id: 'raffia-fan', label: 'Raffia fan', x: 190, y: 666, size: 68, angle: 48 },
      { id: 'enamel-cup', label: 'Enamel cup', x: 288, y: 414, size: 46 },
    ],
  },
  closeUp: { kind: 'receipts', evidence: 'red-book' },
  help: SIMI['cloth-store'],
  interrogation: {
    suspect: 'Risikat',
    briefing: 'Risikat runs everything and says very little. She is proud of her book. Find out what is not in it.',
    opening: [
      { who: 'Risikat', text: 'I will stand. Ask me quickly. Somebody has to tell the caterer, the band and the pastor what to do now, and it is always me.', mood: 'calm' },
      { who: 'You', text: 'You sold the green lace. I need to know who is wearing it.' },
    ],
    rounds: [
      {
        testimony: [
          {
            who: 'Risikat',
            text: 'That lace was my work. I chose it, I cut it, and I collected every naira.',
            mood: 'calm',
            approach: {
              comfort: { say: 'It is beautiful lace.', reply: { who: 'Risikat', text: 'Look at the edge. Look at it! My sister got the thank-you. I got the needle holes in my fingers.', mood: 'calm' } },
              press: 'And where did the money go?',
              bluff: { say: 'People say you cheated them.', reply: { who: 'Risikat', text: 'Which people? Bring them here. Let them say it in front of these scissors.', mood: 'angry' } },
            },
            press: { who: 'Risikat', text: 'To my sister. Everything goes to my sister. That is how this family works.', mood: 'angry' },
          },
          {
            who: 'Risikat',
            text: 'Sixty sets. Sixty names. I know every face.',
            mood: 'calm',
            brokenBy: ['red-book'],
            approach: {
              comfort: { say: 'You have a good memory.', reply: { who: 'Risikat', text: 'I can tell you who paid late, who begged, and who is still owing. Yinka did not even come for her gele.', mood: 'calm' } },
              press: 'And nobody else has it?',
              bluff: { say: 'I counted more than sixty.', works: true, reply: { who: 'Risikat', text: 'Counted? At an owambe? People move around! You counted... you must have counted somebody twice.', mood: 'shocked' } },
            },
            press: { who: 'Risikat', text: 'Nobody. If you saw green lace in this building tonight, it came from my hand.', mood: 'nervous' },
          },
          {
            who: 'Risikat',
            text: 'When the trumpet started I was on the stage with the microphone. The whole hall heard me.',
            mood: 'calm',
            approach: {
              comfort: { say: 'You sang for her?', reply: { who: 'Risikat', text: 'At every birthday. Tonight I was singing for her, and she was in that room, and she was...', mood: 'broken' } },
              press: 'For how long?',
              bluff: { say: 'Nobody remembers you singing.', reply: { who: 'Risikat', text: 'The band has it on video. Go and watch it. And respect yourself during the last note.', mood: 'angry' } },
            },
            press: { who: 'Risikat', text: 'From half past nine until quarter to ten. Then my voice finished, and the MC started calling her name.', mood: 'calm' },
          },
          {
            who: 'Risikat',
            text: 'My sister and I were fine. Every family has its small small things.',
            mood: 'nervous',
            approach: {
              comfort: { say: 'Sisters are not easy.', reply: { who: 'Risikat', text: 'She was the one everybody came to see. I was the one who came early to open the shop.', mood: 'broken' } },
              press: 'What small things?',
              bluff: { say: 'Yinka told me about the shop.', works: true, effect: 'Your bluff worked. That shop still hurts her.', reply: { who: 'Risikat', text: 'Yinka should face her own front! It was our mother\'s shop. Our mother\'s! And there is only one name on the door.', mood: 'angry' } },
            },
            press: { who: 'Risikat', text: 'A shop. One old shop with a bad roof. It is not important.', mood: 'nervous' },
          },
        ],
        breakdown: [
          { who: 'You', text: 'You have two books, Risikat. The green one stops at sixty. The red one goes up to seventy-five.' },
          { who: 'Risikat', text: 'Who told you to open that?', mood: 'shocked' },
          { who: 'Risikat', text: 'Fifteen. I sold fifteen more, to people I do not even know, and I kept the money.', mood: 'nervous' },
          { who: 'Risikat', text: 'Because it was our mother\'s shop! I opened it every morning for thirty years. And whose name is on the door? Morenike!', mood: 'angry' },
          { who: 'You', text: 'So there were fifteen strangers here in green lace.' },
          { who: 'Risikat', text: 'I put them outside, under the canopy, where she would not see them. When the rain started at eight, they took their takeaway and ran home.', mood: 'nervous' },
          { who: 'You', text: 'That plate left the kitchen after twenty past nine. So it was not a stranger.' },
          { who: 'Risikat', text: 'Then it was one of us.', mood: 'shocked' },
          { who: 'You', text: 'There is something else. These are the papers for the shop. Your sister signed them this morning. Read the name.' },
          { who: 'Risikat', text: 'That is... that is my name.', mood: 'shocked' },
          { who: 'Risikat', text: 'She was going to give it to me. Tonight, after the cake. And I was stealing from her.', mood: 'broken' },
          { who: 'Risikat', text: 'You did not have to show me that. Thank you. So hear me: while I was singing, my nephew came in from the rain. He was soaked, and he would not look at me.', mood: 'calm', when: 'trusting' },
          { who: 'Risikat', text: 'You let me shout about that shop with the papers in your hand. That was wicked.', mood: 'angry', when: 'hurt' },
          { who: 'Simi', text: 'It was not Aunty Risi. She was singing. I had to cover my ears.' },
          { who: 'Risikat', text: 'There is a camera at the gate, and the band filmed the whole night. And somebody took the spray money. Start there.', mood: 'calm' },
        ],
      },
    ],
    wrong: {
      'aso-ebi-book': { who: 'Risikat', text: 'Yes, that is my book. Sixty names. Is that not what I just told you?', mood: 'calm' },
      'lonely-gele': { who: 'Risikat', text: 'That is Yinka\'s. I kept it for her all day. But she has no lace to wear it with, so.', mood: 'calm' },
      'shop-papers': { who: 'Risikat', text: 'What is that? That ribbon is from my sister\'s sewing box.', mood: 'nervous' },
      'bag-form': { who: 'Risikat', text: 'Peckham! As if there are no tailors in Surulere.', mood: 'angry' },
      'house-picture': { who: 'Risikat', text: 'She showed me that house so many times that I know the cat.', mood: 'calm' },
      transfers: { who: 'Risikat', text: 'All of that, for London? And she told me there was no money to fix the roof.', mood: 'angry' },
      'torn-note': { who: 'Risikat', text: 'M. She only signs like that when she is angry.', mood: 'nervous' },
      suya: { who: 'Risikat', text: 'Gbenga and his stomach. Tell me that is not what killed her. Please.', mood: 'broken' },
      'plate-list': { who: 'Risikat', text: 'Family? You mean me? I was holding a microphone, not a plate.', mood: 'angry' },
      'spray-box': { who: 'Risikat', text: 'Empty? People were spraying her from five o\'clock! Where is it?', mood: 'shocked' },
      'mama-lace': { who: 'Risikat', text: 'I am the one who found her. I was going to shout at her for being late.', mood: 'broken' },
    },
    wrongDefault: { who: 'Risikat', text: 'And what does that have to do with lace?', mood: 'angry' },
    shutDown: 'I have a hall to close and a sister to bury. Come back with something serious.',
  },
  ending: {
    headline: 'One of us',
    lead: 'The strangers in green went home when the rain started. Whoever carried that plate was somebody she knew.',
    question: 'There are cameras in this building. What did they see?',
  },
}
