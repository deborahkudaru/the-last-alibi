import type { Help } from './types'

/** The hints in the last chapter of The Last Message. The first one is a trap, and then Ladi takes over. Check docs/message-bible.md. */
export const LADI: Help = {
  who: 'Ladi',
  button: 'Ask Ladi',
  trap: {
    button: 'Ask Kiki',
    who: 'Kiki',
    text: 'Of course, detective. Go back to the kitchen, and close the wall behind you. What you need is up there.',
    stopped: 'Do not listen to it! Ask me. I know every spoon in this house.',
  },
  look: 'I am holding the torch on it. Look.',
  search: {
    'dirty-plate': 'That is my rice! And that is my mother\'s spoon, with the flowers on it. It is on the table, on the left.',
    'warm-blanket': 'It is brown, with lines, and it is folded. It is up on the wooden boxes.',
    'cot-pillow': 'Look at the small bed. He even has a pillow.',
    'desk-microphone': 'It is black, with a small red light on it. It is on the table, in front of the screens.',
    pickaxe: 'My father had one of those. A long wooden handle, and iron at the top. It is on the ground.',
    'gate-card': 'A white card with a blue line. My husband has one just like it.',
    'big-battery': 'It is under the table, with wires coming out of it, like the one in a car.',
    'kiki-settings': 'It is a page from a notebook, with small boxes on it, like a shopping list.',
    helmet: 'It is yellow, with a lamp in front. The miners wore them.',
    'packed-bag': 'A big brown bag, beside the boxes. Somebody was not going to stay.',
    'stolen-ticket': 'It is a small paper, with a piece that you tear off at the end. It has fallen on the chair.',
    'mine-lantern': 'The yellow light. There are two of them. Take any one.',
  },
}
