import type { Help } from './types'

/** Said when she points. */
const look = 'There! I can see it.'

/**
 * What Simi says to somebody who is stuck in the owambe.
 * In a search she says what a thing looks like and never where it is, because things can be moved. Then she points at it.
 * She only knows what the player has already seen, and she never says or hints who did it.
 */
export const SIMI: Record<string, Help> = {
  'dressing-room': {
    // Nobody has met her yet.
    who: 'A small voice',
    look,
    search: {
      'mama-lace': 'The lady in the big chair. I think she is sleeping.',
      'talking-drum': 'A drum with a thin waist and plenty of strings.',
      lipstick: 'It is red, and it goes on your mouth. I am not allowed to touch it.',
      'jollof-plate': 'A plate with a pink ribbon on it. There is chicken.',
      wig: 'Black hair, with nobody under it!',
      'pen-case': 'A small brown box. It is long and open, and it is empty.',
      handbag: 'A brown bag with a gold lock in front.',
      'spray-box': 'A wooden box with its mouth open. There is no money in it.',
      'raffia-fan': 'It is round and red. You use it when NEPA takes the light.',
      'betting-slips': 'Three pieces of paper. One of them says LOST.',
      heel: 'A red shoe. Only one. Somebody is hopping.',
      'powder-compact': 'It is round and gold, with a mirror inside, and the powder is pink.',
    },
    rounds: [[
      'Psst. He said he did not come inside this room again. I do not believe that one.',
      'Psst. There were papers on the floor beside her chair, and one said LOST. Show him those.',
    ]],
  },
  'party-kitchen': {
    who: 'Simi',
    look,
    search: {
      'chef-hat': 'It is tall and white. It makes you look like a mushroom.',
      'groundnut-notice': 'A paper with big red writing. Grandpa was very serious that day.',
      plantain: 'Plantain! The green ones. You cannot eat them yet.',
      'small-chops': 'Puff-puff and samosa, in a silver tray. I only took two.',
      'pepper-spoon': 'A wooden spoon with red powder in it.',
      'tomato-tin': 'A tin with its cover bent up, and red inside.',
      wristwatch: 'A watch with a brown strap.',
      'plate-list': 'A brown board with a paper on it. Somebody wrote the time beside every table.',
      umbrella: 'A black umbrella. It is closed.',
      ladle: 'The big silver spoon for soup.',
      matchbox: 'A small box, with matches inside. I am not allowed to touch that one too.',
      'ice-chest': 'The big blue box with ice inside.',
    },
    rounds: [[
      'Grandpa said no groundnut passed the gate. But you found something in this kitchen.',
      'What was hiding under the ice? Show Grandpa that one.',
    ]],
  },
  'vip-lounge': {
    who: 'Simi',
    look,
    search: {
      champagne: 'A green bottle with gold on top. It goes pop!',
      'neck-pillow': 'A grey pillow. It looks like the letter U.',
      'house-picture': 'A house in a silver frame. There is a cat in the window!',
      newspaper: 'A newspaper. There are big rocks in the picture.',
      sunglasses: 'Big black glasses. Who needs them inside?',
      transfers: 'Plenty of papers, with a black clip holding them together.',
      'feather-fan': 'A pink fan. It looks like a chicken that went to a party.',
      passport: 'A small dark blue book. You need it for the aeroplane.',
      phone: 'A phone, but the screen is black.',
      'bag-form': 'A paper with a tag tied to it. The red part says NOT FOUND.',
      'car-keys': 'Keys on a ring. One of them has buttons.',
      scraps: 'Small small pieces of paper, on the carpet.',
    },
    rounds: [[
      'They never quarrelled? Not once? I quarrel with my best friend every day.',
      'Show her the note, the one you put back together.',
    ]],
  },
  'cloth-store': {
    who: 'Simi',
    look,
    search: {
      scissors: 'Big silver scissors. Aunty Risi will shout if you touch them.',
      thread: 'Three rolls of thread, standing together.',
      'aso-ebi-book': 'A thick green book.',
      'pin-cushion': 'It is red like a tomato, with pins all over its head.',
      'old-radio': 'A brown radio with a handle and two round buttons.',
      'lonely-gele': 'It is pink and shiny, and you tie it on your head.',
      'tape-measure': 'A yellow tape with numbers on it.',
      iron: 'It makes your clothes flat. It is green and white.',
      'shop-papers': 'Rolled papers with a red ribbon, like a present.',
      ankara: 'Three folded cloths, with flowers and plenty of colours.',
      'coral-beads': 'Red beads, joined in a circle.',
      'red-book': 'A thin red book. One of the pages is trying to run away.',
    },
    rounds: [[
      'Sixty sets? I think Aunty Risi forgot to count some.',
      'The red book was hiding at the back. Show her that one.',
    ]],
  },
  'party-hall': {
    who: 'Simi',
    look,
    search: {
      trumpet: 'It is gold, and you blow it. It is very loud.',
      'band-video': 'A black camera, the kind for films.',
      candle: 'A fat white candle on a small plate.',
      cooler: 'A blue box with a white cover.',
      'gate-photo': 'A picture of rain. Somebody in green is walking away.',
      heel: 'A red shoe. There is always one red shoe.',
      'medicine-pen': 'A fat pen, blue and orange. It is not for writing.',
      microphone: 'The silver thing that you sing into.',
      'simi-drawing': 'I drew it! It is a green person with a plate.',
      mug: 'A white cup for tea.',
      'souvenir-carton': 'A brown carton with cups inside. And something else.',
      shekere: 'A round calabash with beads all over it. It goes shaka shaka.',
    },
  },
  backstage: {
    who: 'Simi',
    look,
    search: {
      headphones: 'Big black things that cover your ears.',
      'smallest-drum': 'There are three drums on the bench. I want the baby one.',
      'bow-tie': 'It is black, and people wear it on their neck.',
      trainers: 'The ugly shoes! Big and white. I told you!',
      'feather-fan': 'The pink chicken fan again! It is following us.',
      wig: 'The hair with nobody under it.',
      'delivery-slip': 'A white tag with black lines on it, like in the supermarket.',
      'small-chops': 'Puff-puff and samosa. That is my dinner, please.',
      rope: 'A thick brown rope, going round and round.',
      'peckham-lace': 'It is green, and it scratches. I told you it is not a costume.',
      lamp: 'The tall gold light. It is bending its neck.',
      'house-advert': 'A white paper with a house on it. I only drew on the back.',
    },
  },
}
