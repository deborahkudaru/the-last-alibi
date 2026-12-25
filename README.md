# The Last Alibi: A Night in Rayfield

A 2D mystery game for the browser, set in Jos, Nigeria, on a cold harmattan night in December. Victor is found dead in his study, everyone in the house has a story, and at least one of them is lying.

**[Play the game](https://the-last-alibi-u6af.onrender.com/)**

![The title screen](docs/screenshots/title.jpg)

> **Spoilers:** the story lives in the source code. Play before you read `src/levels` or `src/data`.

## How it plays

- **Search the scene.** Find 12 things in each room, some of them only described. Every room has its own twist: the power fails, dust blows in, things change places.
- **Look closer.** Each room ends with a hands-on puzzle.
- **Question the suspects.** Listen to their statements, spot the lie, and show the evidence that breaks it.
- **Connect the dots.** Tie strings between people and evidence on your own case board.
- **Make your accusation.** There are six chapters and three endings.

| Searching the study | The suspects |
| --- | --- |
| ![Searching the study by lamplight](docs/screenshots/search.jpg) | ![One suspect in focus, with the others blurred on either side](docs/screenshots/suspects.jpg) |

It is made for phones and desktops, can be played with a keyboard, respects reduced-motion settings, and saves progress in the browser.

On a phone it plays sideways: it turns the screen itself where the browser allows that, and asks the player to turn it where it does not.

## Run it

You need a recent version of Node.js.

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the game locally |
| `npm test` | Runs the tests |
| `npm run build` | Checks types and builds to `dist` |
| `npm run preview` | Serves the built game |

## How it is built

Vue 3, TypeScript, Pinia, Tailwind CSS and Vite, with Phaser for the search scenes. There is no backend.

- The people, rooms and objects were painted with an AI image generator. The lights going out, the dust and the movement are done in code.
- All the sound is synthesised with the Web Audio API, so there are no audio files.
- Each chapter is one data file in `src/levels`, so a new chapter is mostly writing, not new code.
- Phaser is loaded only when a search starts, which keeps the first load small.
- The tests check the story as well as the code, for example that every lie can be broken with evidence the player already holds.

```text
src/
  levels/      The chapters: rooms, clues, statements and endings
  data/        Evidence and the case board's connections
  art/         Finds each painting by name
  assets/      The paintings
  game/        The search scene and its scoring
  components/  Every other screen
  stores/      Progress, scores and saving
  audio/       Sound effects
```

## Credits

Fonts: IM Fell Double Pica SC, Alegreya and Alegreya Sans, all under the SIL Open Font License.
