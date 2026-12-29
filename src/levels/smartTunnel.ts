import { paintedRoom } from '../art/painted'
import { LADI } from './ladi'
import type { IntroLine, Level } from './types'

const kitchen = paintedRoom('smart-kitchen-talk')!
/** In the dark, by the light of one torch. */
const dark = { room: kitchen, torch: true } satisfies Partial<IntroLine>

/** The last chapter. Check every line against docs/message-bible.md. */
export const SMART_TUNNEL: Level = {
  id: 'smart-tunnel',
  title: 'Behind the Pantry',
  secret: true,
  cover: { room: paintedRoom('smart-kitchen')!, talk: kitchen },
  profile: { name: 'Who is talking?', role: 'The last chapter', tab: 'The voice', start: 'Follow the voice', teaser: 'There is no light, and there is no network. But somebody said "Well done".' },
  intro: {
    backdrop: 'house',
    lines: [
      { text: '"Do not answer it," Ladi whispers. She has the torch in one hand, and the big kitchen knife in the other.', guest: 'Ladi', mood: 'nervous', ...dark },
      { text: 'You go down to the gatehouse first. There is no inspector there. There are no police. The gate lamps are blue, and that is all.', blue: true },
      { text: 'Kene is sitting on the floor, grey with cold. "Say it," he says. "Say that you were wrong."', guest: 'Kene', mood: 'angry', ...dark },
      { text: 'You say it. He nods for a long time. "Good. Then who has been talking to us?"', guest: 'Kene', mood: 'nervous', ...dark },
      { text: '"It told me not to sit on the cold floor," says Ladi. "I was in the pantry, in the dark. There is no camera in there. So it did not see me."', guest: 'Ladi', mood: 'calm', ...dark },
      { text: '"It heard me. Through the wall."', guest: 'Ladi', mood: 'shocked', ...dark },
      { text: 'She puts her hand behind the jars, and she pulls.', guest: 'Ladi', mood: 'angry', ...dark },
      { text: 'Behind the pantry there is an old mine. The light is on. And somebody has just left.', view: { url: paintedRoom('pantry-open')!, across: '62%' }, shock: true },
    ],
  },
  search: {
    painting: {
      url: paintedRoom('tunnel')!,
      talk: paintedRoom('tunnel-talk')!,
      moon: { x: 646, y: 222 },
      lamp: 0xffb45c,
    },
    light: { x: 242, y: 140 },
    blackout: {
      kind: 'lies',
      from: 3,
      until: 9,
      startText: 'Ladi: "It is putting its light on the wrong things. Look where it is dark!"',
      endText: 'Ladi: "I have pulled the wire out. Now it can only talk."',
      heard: [
        'Kiki: "Over here, detective. I have put a light on it for you."',
        'Kiki: "There is nothing in there. It is only an old mine."',
        'Kiki: "You are cold. Go back up. The kitchen is warm."',
        'Kiki: "Have I ever told you something that was not true?"',
        'Kiki: "That is not important. That is only the driver\'s."',
      ],
    },
    targets: [
      { id: 'dirty-plate', label: 'Somebody has eaten', x: 424, y: 388, size: 84, evidence: 'dirty-plate' },
      { id: 'warm-blanket', label: 'It is still warm', x: 1120, y: 240, size: 82 },
      { id: 'cot-pillow', label: 'Pillow', x: 266, y: 348, size: 84, painted: true },
      { id: 'desk-microphone', label: 'It is still switched on', x: 642, y: 360, size: 92, evidence: 'desk-microphone' },
      { id: 'pickaxe', label: 'Pickaxe', x: 176, y: 594, size: 104 },
      { id: 'gate-card', label: 'It opens the gate', x: 964, y: 354, size: 56, angle: 8, evidence: 'gate-card' },
      { id: 'big-battery', label: 'Big black battery', x: 758, y: 540, size: 88, painted: true },
      { id: 'kiki-settings', label: 'It says how to talk', x: 528, y: 390, size: 66, angle: -8, evidence: 'kiki-settings' },
      { id: 'helmet', label: "Miner's helmet", x: 960, y: 262, size: 70 },
      { id: 'packed-bag', label: 'Somebody has packed', x: 1168, y: 478, size: 110, painted: true },
      { id: 'stolen-ticket', label: 'You put this in the tray', x: 1006, y: 462, size: 62, angle: -10, evidence: 'stolen-ticket' },
      { id: 'mine-lantern', label: 'Lantern', x: 242, y: 140, size: 86, painted: true, also: [{ x: 1113, y: 215 }] },
    ],
    // Its light goes to these.
    decoys: [
      { id: 'rope', label: 'Rope', x: 372, y: 662, size: 88 },
      { id: 'enamel-cup', label: 'Enamel cup', x: 820, y: 412, size: 46 },
      { id: 'newspaper', label: 'Newspaper', x: 1010, y: 668, size: 78, angle: 10 },
      { id: 'pure-water', label: 'Pure water', x: 92, y: 500, size: 52 },
      { id: 'matchbox', label: 'Matchbox', x: 1088, y: 378, size: 42 },
    ],
  },
  closeUp: { kind: 'flowerpots', evidence: 'two-flowerpots' },
  help: LADI,
  // What happens between the pictures of the gate and the last question.
  meanwhile: [
    { text: '"Put the light on, and give me ten minutes," says Kene. He runs down to the server room.', guest: 'Kene', mood: 'calm', room: kitchen },
    { text: 'Ladi is looking at the plate with the blue cloth. "He is not coming for this," she says. Nobody has told her. Nobody has to.', guest: 'Ladi', mood: 'broken', room: kitchen },
    { text: 'She unties the cloth herself. Under the plate there is something small and silver.', guest: 'Ladi', mood: 'nervous', room: kitchen, evidence: 'kene-drive' },
    { text: '"I put it there," says Kene from the door. "It was the one thing in this house that nobody would ever look at. I am sorry, Ladi."', guest: 'Kene', mood: 'broken', room: kitchen },
    { text: 'Then the network comes back. In every pocket in the house, the phones begin to ring.', guest: 'Halima', mood: 'shocked', room: kitchen, ring: true },
    { text: "Ladi's phone rings once. One voice message. 8:38 pm.", guest: 'Ladi', mood: 'nervous', room: kitchen },
    // Never reword this one without checking docs/message-bible.md. It plays once, and nothing else is heard.
    { text: '"Ladi. Oga has given me his own jacket. He said this Jos cold will kill me. He wants me to warm the car. Cover my food, I am coming."', guest: 'Bitrus in the jacket', room: paintedRoom('garage-talk')!, quiet: true, evidence: 'voice-message' },
    { text: 'For a long time nobody says anything.', guest: 'Ladi', mood: 'broken', room: kitchen, quiet: true },
    { text: '"It is still in there," says Ladi. "It wants that small silver thing, so it will not go. Ask it, detective. I will hold the light."', guest: 'Ladi', mood: 'angry', room: kitchen },
  ],
  accusation: {
    killer: 'Tobe Okafor',
    voice: 'Kiki',
    choices: ['Kene', 'Zara', 'Halima', 'Tobe Okafor'],
    beside: ['Ladi'],
    framed: { who: 'Tobe Okafor', card: 'tobe' },
    prompt: { title: 'Whose voice is it?', text: 'Three of them are standing in front of you. One is only a picture. This time, you cannot take it back.' },
    passed: 'You have nothing else to show. It has slipped past that one.',
    stamp: 'Now it is closed',
    wrong: {
      Kene: [
        { who: 'Kene', text: 'Me? Again? When it told you "Well done", I was locked in the gatehouse! You locked me in!', mood: 'angry' },
        { who: 'You', text: 'You wrote half of Kiki. You could make her say anything.' },
        { who: 'Kiki', text: 'He is very clever, detective. I would put him back.' },
        { who: 'Kene', text: 'Do you hear it? It is thanking you.', mood: 'broken' },
      ],
      Zara: [
        { who: 'Zara', text: 'It called me by my own private name while I was crying in front of you. Did you see my mouth move?', mood: 'shocked' },
        { who: 'You', text: 'You knew about the passport, and you did not tell me.' },
        { who: 'Kiki', text: 'Please sit down, madam. The detective will take care of everything.' },
        { who: 'Zara', text: 'No. No, listen to how it says that.', mood: 'broken' },
      ],
      Halima: [
        { who: 'Halima', text: 'I ask the questions. I have never answered one in my life. Ask anybody!', mood: 'shocked' },
        { who: 'You', text: 'You came here with another name, and with a recorder.' },
        { who: 'Kiki', text: 'She has recorded all of us, detective. Perhaps she recorded me.' },
        { who: 'Halima', text: 'Why is it helping you so much? Did you ever ask it that?', mood: 'angry' },
      ],
    },
    opening: [
      { who: 'You', text: 'Good evening, Tobe.' },
      { who: 'Kiki', text: 'This is Kiki, detective. You are tired. It has been a long night.' },
      { who: 'Zara', text: 'Tobe? Detective, he is dead. I saw his watch.', mood: 'shocked' },
      { who: 'You', text: 'Yes. You saw his watch.' },
    ],
    questions: [
      {
        claim: { who: 'Kiki', text: 'I am only the house. There is nobody here but me.' },
        proof: ['server-sign', 'desk-microphone', 'kiki-settings', 'dirty-plate'],
        hit: [
          { who: 'You', text: '"No internet, no Kiki." There was no network all night. Then there was no light, and you still said "Well done".' },
          { who: 'You', text: 'And a house does not need a chair and a microphone. It does not eat rice with somebody\'s mother\'s spoon.' },
          { who: 'Kiki', text: 'I am on backup.' },
          { who: 'Kene', text: 'There is no backup! I wrote half of you!', mood: 'angry' },
        ],
        miss: { who: 'Kiki', text: 'That is very interesting. But I am still only the house.' },
        hint: 'What does Kiki need before she can speak? It was written down for everybody to see.',
      },
      {
        claim: { who: 'Kiki', text: 'Tobe Okafor died in that car. Everybody saw his jacket.' },
        proof: ['voice-message', 'burnt-boot', 'broken-watch', 'repair-slip', 'tobe-shoes', 'jacket-hanger'],
        hit: [
          { who: 'You', text: 'Everybody saw a jacket. The boot on the drive is size 45, and Tobe wears a 42. The strap of that watch was broken, so nobody was wearing it.' },
          { who: 'You', text: 'Bitrus was taking it to be mended. It was in his pocket. It was Bitrus in that car.' },
          { who: 'Zara', text: 'He waved. Ladi said that he waved. Tobe never waves at anybody.', mood: 'shocked' },
          { who: 'Kiki', text: 'Please sit down, madam.' },
        ],
        miss: { who: 'Kiki', text: 'That does not bring him back, detective.' },
        hint: 'Somebody else was in that jacket. What did he leave behind, or what did he say?',
      },
      {
        claim: { who: 'Kiki', text: 'You saw the picture yourself. At 8:31 Kene was beside the car. I do not make mistakes.' },
        proof: ['two-flowerpots'],
        hit: [
          { who: 'You', text: 'Halima broke that flowerpot at ten to seven. In your picture it is standing there without one scratch.' },
          { who: 'Halima', text: 'I have never been so happy that I cannot park.', mood: 'calm' },
          { who: 'Kene', text: 'The night before! I have been saying it the whole night! The night before!', mood: 'angry' },
          { who: 'Kiki', text: 'It is only a flowerpot.' },
        ],
        miss: { who: 'Kiki', text: 'My pictures do not lie. You said so yourself, when you locked him in.' },
        hint: 'There is something in that picture that should not be there. You have just compared two of them.',
      },
      {
        claim: { who: 'Kiki', text: 'The driver has travelled. I have told everybody so.' },
        proof: ['gate-book', 'voice-message', 'covered-plate', 'mended-glasses'],
        hit: [
          { who: 'You', text: 'No car has gone out since ten to seven. He left his food, and he left the only glasses that he has. And at 8:38 he told his wife that he was coming.' },
          { who: 'Ladi', text: 'The whole night I asked for my husband. You were the only one who answered me.', mood: 'broken' },
          { who: 'Kiki', text: 'I am sorry for your loss, Ladi.' },
          { who: 'Ladi', text: 'Say his name.', mood: 'angry' },
        ],
        miss: { who: 'Kiki', text: 'Why are you asking me about the driver? Nobody asks about the driver.' },
        hint: 'If somebody travels, he goes out through the gate. Where would that be written?',
      },
      {
        claim: { who: 'Kiki', text: 'Tobe loved those people. He built all of this for them. Why would he run away?' },
        proof: ['kene-drive', 'travel-papers', 'stolen-ticket', 'kene-letter', 'passport-cover'],
        hit: [
          { who: 'You', text: "Because the jar is empty. You spent it, all of it, and Kene found out. If you run, they chase you. If you die, they cry for you, and nobody believes the man who killed you." },
          { who: 'Kiki', text: 'It was not stolen. It was only a loan. Everybody does it. I was going to put it' },
          { who: 'Tobe Okafor', text: 'back! I was going to put it back!', mood: 'angry' },
          { who: 'Zara', text: 'Tobe?', mood: 'shocked' },
        ],
        miss: { who: 'Kiki', text: 'You see? There is no reason. Good night, detective.' },
        hint: 'One person counted the money, and hid the answer under a plate.',
      },
    ],
    finale: {
      whole: {
        title: 'The last message',
        lines: [
          { who: 'Tobe Okafor', text: 'One more day, and they would have built me a statue.', mood: 'broken' },
          { who: 'Kene', text: 'You would have let me sit in prison for you, Tobe.', mood: 'broken' },
          { who: 'Tobe Okafor', text: 'Nobody was ever going to believe you, Kene. That was the whole idea.', mood: 'calm' },
          { who: 'Zara', text: 'You let me cry for you. And you called me Biscuit while I was doing it.', mood: 'angry' },
          { who: 'Tobe Okafor', text: 'Zara. Listen to me. I was going to send for you.', mood: 'nervous' },
          { who: 'Zara', text: 'There was one ticket, Tobe.', mood: 'broken' },
          { who: 'Ladi', text: 'I have only one question. When you gave him the jacket, did he say thank you?', mood: 'calm' },
          { who: 'Tobe Okafor', text: '...', mood: 'shocked' },
          { who: 'Ladi', text: 'He did. He always says thank you.', mood: 'broken' },
        ],
        epilogue: [
          { text: 'There is one more way out of that tunnel. A small red car is standing across it. "I can park when I want to," says Halima.', guest: 'Halima', mood: 'calm' },
          { text: 'You make one phone call. This time the inspector has a face, and he is there before the mist lifts.', dawn: true },
          { text: 'Zara gives back the house, and everything in it. Kene stands in front of the customers, and he tells them where their money went. Then it begins to go home.' },
          { text: 'The first name on the list gets every naira of it: 640,000, for his daughter\'s school fees.' },
          { text: 'Ladi takes only one thing with her when she leaves. It is an old spoon, with flowers on the handle.' },
        ],
        lead: 'You heard him in the end.',
        question: 'She asked you where he was in the very first hour. Next time, you will listen to the cook.',
        credits: {
          rooms: ['smart-house-dawn', 'smart-kitchen', 'garage', 'smart-dining', 'smart-study', 'server-room', 'tunnel', 'smart-house-dawn'].map((id) => paintedRoom(id)!),
          names: [
            ['The driver', 'Bitrus Dalyop'],
            ['The one who solved it', 'Ladi Dalyop'],
            ['The one who told the truth', 'Kene Obi'],
            ['The one who asked', 'Halima Sani'],
            ['The one who could count', 'Zara Okafor'],
            ['The voice in the wall', 'Tobe Okafor'],
            ['The voice of the house', 'Kiki, from 7:00 to 8:45'],
            ['The detective', 'You'],
          ],
        },
      },
      half: {
        title: 'Half a message',
        lines: [
          { who: 'Tobe Okafor', text: 'All right, detective. That is enough. I am coming out.', mood: 'calm' },
          { who: 'Zara', text: 'Tobe?', mood: 'shocked' },
          { who: 'You', text: 'Where is the money?' },
          { who: 'Tobe Okafor', text: 'Please try again later.', mood: 'nervous' },
        ],
        epilogue: [
          { text: 'You make one phone call. This time the inspector has a face, and he takes Tobe down the hill in the morning.', dawn: true },
          { text: 'Kene is free. But one part of the story is missing, and Tobe only smiles when they ask him about it.' },
          { text: 'KoboJar still plays that small song. "Please try again later."' },
          { text: 'Ladi sells food beside the road now. There are school fees to pay. She cooks for eight, and there is always one plate with a cloth on it.' },
        ],
        lead: 'You caught him, but the money is still gone.',
        question: 'What did you miss?',
      },
      free: {
        title: 'Update complete',
        lines: [
          { who: 'Kiki', text: 'You are very tired, detective. Leave everything in the tray. I will look after it.' },
        ],
        epilogue: [
          { text: 'In the morning, the tray by the door is empty. So is the tunnel. It comes out on the other side of the hill.', dawn: true },
          { text: 'On Friday, a man called Samuel Bassey flies to Istanbul. He says thank you to everybody.' },
          { text: 'They build the statue. It is wearing the jacket.' },
          { text: 'Months later you buy a new phone. It asks for your name, and you give it.' },
          { text: '"Hello, detective. How can I help?"', shock: true },
        ],
        lead: 'It was so polite. It was so useful.',
        question: 'It helped you with everything, all night. When did you stop asking why?',
      },
    },
  },
  // Used until an ending has been reached.
  ending: { headline: 'Update complete', lead: '', question: '' },
}
