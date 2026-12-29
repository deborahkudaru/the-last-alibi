import type { Help } from './types'

/**
 * What Kiki, the voice of the house, says to a player who is stuck in The Last Message.
 * Everything she says about where a thing is or what it looks like is true. Check docs/message-bible.md before changing a word.
 */
const VOICE = { who: 'Kiki', button: 'Ask Kiki', look: 'I have put a light on it for you.' } as const

export const KIKI: Record<string, Help> = {
  'smart-dining': {
    ...VOICE,
    search: {
      tobe: 'He is smiling at you from the wall. He chose that picture himself. We took two hundred.',
      'full-plate': 'White rice, red stew and four pieces of beef. It has gone cold.',
      'phone-basket': 'A round basket with a black pattern. There are five phones in it.',
      recorder: 'It is small and silver, with one red button. It is not one of mine.',
      'burnt-boot': 'A brown boot. The front of it is burnt black.',
      'sooty-watch': 'A silver watch, and it is very dirty.',
      'pepper-grinder': 'It is made of dark wood, and it looks like a chess piece. It is not the chess piece.',
      'water-jug': 'It is made of glass. There is lemon in it.',
      'name-card': 'A small folded card. The guests did not need them. I know every face.',
      umbrella: 'It is black and it is closed. In August, in Jos, somebody was being sensible.',
      champagne: 'A green bottle with gold at the top. It was for the end of the evening.',
      knight: 'A horse with no legs. It belongs to the chess set.',
    },
    rounds: [[
      'She says that she does not know what his company does. I would listen to that one again.',
      'There was a small recorder on the shelf, with writing on the back. I would show her that.',
    ]],
  },
  'smart-kitchen': {
    ...VOICE,
    search: {
      'covered-plate': 'A blue and white cloth, tied at the top. It is only the food of the driver.',
      'cutlery-tray': 'A wooden tray with four places in it. One place is empty.',
      'cylinder-stand': 'A black iron ring on four short legs. There is nothing on it.',
      'gate-book': 'A dark red book, with a pen tied to it. It should be at the gate.',
      'kiki-speaker': 'It is round and grey, with a thin blue light. That one is me.',
      'copper-pan': 'It hangs on the wall with two black ones. It is the smallest, and it shines.',
      cardigan: 'It is grey, and it is hanging on a stool. The driver leaves it everywhere.',
      bananas: 'They are yellow, and they are all still together.',
      blender: 'A glass jug with a handle, on a silver base.',
      'groundnut-oil': 'A plastic bottle with a yellow cap. The label has come off.',
      'pantry-basket': 'It is on the floor of the pantry, under the shelves. I cannot see it well from here.',
      matchbox: 'A small box with a red line round it. Some of the matches are showing.',
    },
    rounds: [
      [
        'She says that she has seen both cylinders tonight. I would listen to that one again.',
        'You found an empty iron ring by the wall. I would show her that.',
      ],
      [
        'She says that a gas man came after seven. I did not open the gate for anybody after seven.',
        'Everybody who comes in is written in the red gate book. I would show her that.',
      ],
    ],
  },
  'smart-study': {
    ...VOICE,
    search: {
      'kene-letter': 'Half a page, with typed words on it. The bottom has been torn off.',
      'tobe-shoes': 'Two brown shoes, very clean. He polished them himself. He enjoyed it.',
      'repair-slip': 'A small yellow label on a string. Somebody has written on it in blue.',
      'passport-cover': 'It is green leather, and it is open like a book. It is empty.',
      'first-day': 'It hangs on the wall, and it is blue. There is a date at the bottom. I would remember that date.',
      'coin-jar': 'It is a prize. A glass jar with a gold lid, on a black foot.',
      laptop: 'It is thin and silver, and it is closed.',
      'watch-box': 'A small black box with a cushion in it. The lid is up.',
      'yoga-mat': 'It is black, and it is rolled up. He used it once.',
      sunglasses: 'Two dark glasses. In August, in this mist. He was an optimist.',
      football: 'It is round, detective. It is black and white.',
      throw: 'It is folded over the arm of the sofa. It has a fringe.',
    },
    rounds: [
      [
        'She says that nobody had a problem with him. I would listen to that one again.',
        'There was half of a letter on the desk, with a name at the top. I would show her that.',
      ],
      [
        'She says that he was not going anywhere. I would listen to that one again.',
        'You opened the drawer, detective. I would show her what was in it.',
      ],
    ],
  },
  'smart-server': {
    ...VOICE,
    search: {
      'server-sign': 'A white paper on the wall, with tape at the top. It is an old joke. It is not a very good one.',
      'door-screen': 'The small black screen beside the door. Every card that opens the door is written on it.',
      'cold-tea': 'A grey mug. The tea bag is still in it.',
      'empty-packet': 'Clear plastic, and somebody has torn the top open.',
      'spare-camera': 'It is white, on a small arm. It is not switched on. I would know.',
      'tape-measure': 'It is small and yellow, and it is on the shelf with the tools.',
      'blue-cable': 'It is blue, and it is rolled up like a snake.',
      'red-pliers': 'They have red handles. They are at the end of the tool shelf.',
      'walkie-talkie': 'A black radio with a short aerial. The guards used it when there were guards.',
      screwdriver: 'It has a yellow and black handle. There is more than one, and any of them will do.',
      torch: 'It is for when the light goes. I hope that you will not need it.',
      'black-case': 'A black box with a handle, on the shelf. It has two locks on the front.',
    },
    rounds: [
      [
        'He says that he was in the guest room. I would listen to that one again.',
        'The screen by that door remembers every card. I would show him that.',
      ],
      [
        'He says that he did not go near the car. I would listen to that one again.',
        'You put the pictures from my camera in order. I would show him those.',
      ],
    ],
  },
  'smart-garage': {
    ...VOICE,
    search: {
      'mended-glasses': 'They are lying on the front of the old car. They are only the driver\'s. He has another pair.',
      'cylinder-cap': 'It is red and round, like the top of a very big bottle. It is on the floor, near the door.',
      'jacket-hanger': 'It is made of wood, and it is on the hooks above the chair. It is only a hanger, detective.',
      'driver-cap': 'A dark blue cap with a shiny front. He takes it off when he thinks that nobody is watching.',
      hammer: 'It hangs on the board with the other tools. It is the last one on the right.',
      'car-jack': 'It is red, and it folds. It lifts a car when a tyre is flat.',
      radio: 'It is black, and it is sitting on the chair. It only knows one station.',
      'car-polish': 'A black bottle with a yellow label, and a yellow sponge beside it.',
      'red-can': 'There are two cans beside the tyres. I mean the red one.',
      'car-keys': 'They are hanging on the hooks above the chair. They are for the old car.',
      'paint-tin': 'It is old and rusty, and the green paint has run down the side. It is under the bench.',
      padlock: 'It is old and brown, with a keyhole in the middle. It is on the floor.',
    },
  },
}
