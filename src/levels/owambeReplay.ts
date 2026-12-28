import type { Moment } from './replay'

/** What really happened, in order. Only for players who reached the best ending. Check every line against docs/owambe-bible.md. */
export const OWAMBE_REPLAY: Moment[] = [
  { time: 'Ten years ago', room: 'vip-lounge', who: 'Yinka', mood: 'calm', clue: 'transfers', text: 'Mama Lace starts to send money to London, to buy a house. Yinka uses the first of it for her own rent. After that, she cannot stop.' },
  { time: 'Every Christmas', room: 'vip-lounge', who: 'Yinka', mood: 'nervous', clue: 'house-picture', text: "There is no house. So Yinka sends a picture from an estate agent's website, and Mama Lace shows it to the whole market." },
  { time: 'Wednesday', room: 'vip-lounge', who: 'Yinka', mood: 'nervous', clue: 'bag-form', text: 'Mama Lace wants to see the house papers. Yinka says that the airline has lost her bag, with the papers and her green lace inside.' },
  { time: 'Thursday', room: 'backstage', who: 'Yinka', mood: 'calm', clue: 'delivery-slip', text: 'The bag comes. Yinka tells nobody. Now she has a set of green lace that nobody knows about.' },
  { time: '8:50', place: 'The dressing room', room: 'dressing-room', who: 'Dapo', mood: 'angry', clue: 'betting-slips', text: 'Dapo asks his mother for money, and she says no. Later he will steal the spray money. But he will not hurt her.' },
  { time: '9:00', place: 'The kitchen', room: 'party-kitchen', who: 'Gbenga', mood: 'nervous', clue: 'suya', text: 'Gbenga hides his suya under the ice. He thinks that nobody has seen him. Yinka is standing behind him.' },
  { time: '9:15', place: 'The VIP lounge', room: 'vip-lounge', who: 'Yinka', mood: 'shocked', clue: 'torn-note', shock: true, text: 'Simi has shown her grandmother how to search with a picture. Mama Lace has found the house, and it is for sale. She gives Yinka until the cake to tell everybody.' },
  { time: '9:25', place: 'Backstage', room: 'backstage', who: 'Yinka', mood: 'nervous', clue: 'lonely-gele', text: 'Yinka puts on the lace. She has no pink gele, so she ties on a white scarf. She forgets about her shoes.' },
  { time: '9:28', place: 'The kitchen', room: 'party-kitchen', who: 'Yinka', mood: 'nervous', clue: 'pepper-spoon', text: 'She stirs the pepper from the suya in under the rice. To the cook, she is only one more person from the family.' },
  { time: '9:33', place: 'The gate', room: 'party-hall', who: 'Dapo', mood: 'nervous', clue: 'gate-photo', text: 'Dapo runs to his car with the money. The road is under water, so he comes back and hides it in a carton of mugs.' },
  { time: '9:35', place: 'The hall', room: 'party-hall', who: 'Yinka', mood: 'calm', clue: 'simi-drawing', text: 'The trumpet plays, and everybody runs to dance. Somebody in green lace carries a plate past the cake. Only Simi looks at her shoes.' },
  { time: '9:37', place: 'The dressing room', room: 'dressing-room', who: 'Yinka', mood: 'broken', other: 'Mama Lace', clue: 'jollof-plate', shock: true, text: 'Mama Lace sees her in the lace, and she is so happy. "At last. Now you look like family." She takes the plate, and Yinka takes the pen.' },
  { time: '9:45', place: 'The hall', room: 'party-hall', who: 'Yinka', mood: 'calm', clue: 'big-photo', text: 'Yinka is in orange again, dancing where everybody can see her. The band is so loud that nobody hears anything.' },
  { time: 'After midnight', place: 'The hall', room: 'party-hall', who: 'Yinka', mood: 'nervous', clue: 'medicine-pen', text: 'The pen is already in Dapo\'s carton, where she knew you would look. But Simi keeps talking about shoes. So Yinka invents a game of hide and seek.' },
  { time: 'Who killed Mama Lace', room: 'backstage', who: 'Yinka', mood: 'broken', other: 'Mama Lace', clue: 'house-advert', text: 'Her best friend did, so that nobody would ever know there was no house. Mama Lace only wanted her to say it herself.' },
]
