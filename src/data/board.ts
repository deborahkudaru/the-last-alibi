import type { Character } from '../levels/types'
import { EVIDENCE, isEvidenceId, type EvidenceId } from './evidence'

/** Things pinned to the player's board: people by name, evidence by id. */
export type CardId = Character | EvidenceId

export const BOARD = { width: 1600, height: 900 }

export const isVictim = (id: CardId) => isEvidenceId(id) && 'person' in EVIDENCE[id]

export const cardSize = (id: CardId) =>
  !isEvidenceId(id) ? { w: 160, h: 196 } : isVictim(id) ? { w: 170, h: 196 } : { w: 124, h: 144 }

/** Where each card is pinned until the player moves it. Every story has the whole board to itself. */
export const START_AT: Record<CardId, [number, number]> = {
  Joshua: [40, 40], Emmanuel: [1400, 40], Elizabeth: [40, 664], Abigail: [1400, 664],
  victor: [715, 340],
  'pill-bottle': [250, 40], 'whisky-glass': [440, 130], 'speech-draft': [620, 40],
  'trophy-mark': [960, 230], 'key-register': [1110, 716],
  'kitchen-clock': [1050, 36], kettle: [1230, 36], 'gas-cylinder': [1190, 226], footprints: [1420, 300],
  suitcase: [250, 716], lease: [50, 470], 'bank-slips': [230, 500], 'torn-page': [420, 610],
  'spare-key': [1010, 570], 'tea-tray': [870, 550], 'family-photo': [700, 550], 'three-letters': [430, 330],
  'pit-warning': [1200, 420], 'buried-trophy': [1010, 420], 'crash-file': [560, 380], 'casualty-list': [1240, 580],
  'anonymous-letter': [230, 250], 'printer-match': [640, 716], 'old-photo': [830, 40], diary: [880, 716],

  Dapo: [40, 40], Gbenga: [1400, 40], Yinka: [40, 664], Risikat: [1400, 664],
  'mama-lace': [715, 340],
  'betting-slips': [330, 90], 'spray-box': [250, 330], 'jollof-plate': [560, 610], bracelet: [860, 640], 'pen-case': [1060, 460],
  'groundnut-notice': [1230, 60], suya: [1230, 260], 'pepper-spoon': [960, 200], 'plate-list': [400, 640],
  'house-picture': [60, 480], transfers: [240, 490], 'bag-form': [230, 700], 'torn-note': [470, 420],
  'aso-ebi-book': [1240, 440], 'red-book': [1240, 640], 'shop-papers': [1070, 640], 'lonely-gele': [500, 200],
  'gate-photo': [60, 280], 'souvenir-carton': [480, 30], 'band-video': [700, 30], 'medicine-pen': [900, 30], 'simi-drawing': [700, 184], 'big-photo': [1096, 250],
  'peckham-lace': [910, 440], trainers: [730, 600], 'delivery-slip': [1420, 270], 'house-advert': [1420, 460],

  Halima: [40, 40], Ladi: [1400, 40], Zara: [40, 664], Kene: [1400, 664],
  tobe: [715, 340], recorder: [260, 90], 'phone-basket': [440, 220], 'full-plate': [960, 248], 'burnt-boot': [560, 610],
  'broken-watch': [900, 600], 'covered-plate': [1220, 40], 'cylinder-stand': [1230, 240], 'cutlery-tray': [1050, 49], 'gate-book': [440, 395],
  'drag-marks': [1181, 440], 'kene-letter': [1194, 650], 'travel-papers': [249, 480], 'passport-cover': [249, 690], 'tobe-shoes': [420, 706],
  'repair-slip': [732, 620], 'server-sign': [560, 48], 'cold-tea': [720, 60], 'empty-packet': [884, 44], 'camera-pictures': [1048, 460],
  'door-screen': [1060, 690], 'mended-glasses': [1420, 270], 'jacket-hanger': [60, 280], 'cylinder-cap': [1460, 470], 'cylinder-key': [60, 480],
  'dirty-plate': [1094, 201], 'desk-microphone': [572, 200], 'gate-card': [392, 20], 'kiki-settings': [194, 244], 'stolen-ticket': [382, 549],
  'two-flowerpots': [896, 400], 'kene-drive': [1326, 512], 'voice-message': [572, 352],
}

export interface Deduction {
  between: [CardId, CardId]
  note: string
  /** The chapter that must be finished before this can be proven. Until then it is only a theory. */
  after?: string
}

export const DEDUCTIONS: Deduction[] = [
  { between: ['Joshua', 'pill-bottle'], note: 'His name is on the label. He was in the study tonight.' },
  { between: ['pill-bottle', 'whisky-glass'], note: 'That bitter smell. The tablets went into the drink.' },
  { between: ['whisky-glass', 'victor'], note: 'The glass is still full. Whatever killed Victor, it was not the whisky.' },
  { between: ['kitchen-clock', 'kettle'], note: 'No light from 8:35 to 9:05, so nobody boiled a kettle.' },
  { between: ['Emmanuel', 'gas-cylinder'], note: 'He says he lit the cooker. There was no gas.' },
  { between: ['Emmanuel', 'footprints'], note: 'Somebody in smooth shoes came in from outside. He admits he was out there, and now he is in slippers.' },
  { between: ['Elizabeth', 'suitcase'], note: 'She was packing by candlelight at quarter to nine. That is her alibi.' },
  { between: ['Elizabeth', 'lease'], note: 'She was leaving him. She had been planning it since September.' },
  { between: ['bank-slips', 'torn-page'], note: 'First she practised his signature. Then she used it.' },
  { between: ['anonymous-letter', 'Joshua'], note: 'This is what brought him here so angry.' },
  { between: ['anonymous-letter', 'printer-match'], note: 'The letter was printed inside this house.' },
  { between: ['Abigail', 'printer-match'], note: 'She printed it. She says Victor asked her to.', after: 'living-room' },
  { between: ['old-photo', 'trophy-mark'], note: 'Pit No. 7 again. The missing trophy is from the day they opened it.' },
  { between: ['old-photo', 'Emmanuel'], note: 'He was there from the start, standing next to Daniel.' },
  { between: ['Abigail', 'key-register'], note: 'That neat handwriting is hers. She controls every spare key.', after: 'living-room' },
  { between: ['trophy-mark', 'buried-trophy'], note: 'From the shelf to the rice. This is what killed Victor.' },
  { between: ['footprints', 'buried-trophy'], note: 'The hidden shoes fit the prints on the kitchen floor.' },
  { between: ['Emmanuel', 'pit-warning'], note: 'He was warned, and he signed to keep digging.' },
  { between: ['pit-warning', 'casualty-list'], note: 'One signature, and eleven people died.' },
  { between: ['pit-warning', 'speech-draft'], note: 'This is what Victor was going to put right tonight.' },
  { between: ['Emmanuel', 'crash-file'], note: 'He paid the mechanic the day before Daniel and Ruth died.' },
  { between: ['Joshua', 'crash-file'], note: 'His parents. The letter told him the truth.' },
  { between: ['Emmanuel', 'buried-trophy'], note: 'His shoes, and his weapon.', after: 'storage-room' },
  { between: ['key-register', 'spare-key'], note: 'Her own register says it. Storage room, two keys.' },
  { between: ['Abigail', 'spare-key'], note: 'She told you there was only one.' },
  { between: ['tea-tray', 'whisky-glass'], note: 'The fifth ring fits the glass. It left the study on her tray.' },
  { between: ['three-letters', 'printer-match'], note: 'Joshua, Emmanuel and you. One printer called all of you here.' },
  { between: ['family-photo', 'casualty-list'], note: 'The same man, and the same little girl.' },
  // These give away the ending, so they stay theories until then. See docs/case-bible.md.
  { between: ['speech-draft', 'diary'], note: 'Victor listed four guests. Her diary has a fifth: you. He never invited you.', after: 'finale' },
  { between: ['Abigail', 'trophy-mark'], note: '"Whoever hit Oga." Nobody had said he was hit.', after: 'finale' },
  { between: ['Abigail', 'family-photo'], note: 'She came here for him.', after: 'finale' },
  { between: ['Abigail', 'casualty-list'], note: 'Danjuma Gyang had a daughter. She never really hid her name.', after: 'finale' },

  // The Last Owambe
  { between: ['Dapo', 'betting-slips'], note: 'His name, and tonight\'s time. He was in her room after all.' },
  { between: ['mama-lace', 'jollof-plate'], note: 'The last thing she ate. The pink ribbon told her that it was safe.' },
  { between: ['bracelet', 'pen-case'], note: 'The pen was the one thing that could have saved her. Somebody took it.' },
  { between: ['bracelet', 'jollof-plate'], note: 'She could not eat groundnut, and there is something under that rice.' },
  { between: ['Gbenga', 'suya'], note: 'He searched every bag at the gate, and the groundnut came in with him.' },
  { between: ['groundnut-notice', 'suya'], note: 'One rule in the whole kitchen, and it was broken in the ice chest.' },
  { between: ['pepper-spoon', 'jollof-plate'], note: 'The same red-brown dust. It was mixed under her rice, on purpose.' },
  { between: ['suya', 'pepper-spoon'], note: 'All the meat is still there. Only the little paper of pepper is gone.' },
  { between: ['plate-list', 'jollof-plate'], note: 'No waiter carried it. One of the family did.' },
  { between: ['transfers', 'house-picture'], note: 'Ten years of money, all of it for this one house.' },
  { between: ['Yinka', 'house-picture'], note: 'Mama Lace trusted her to buy it.' },
  { between: ['Yinka', 'bag-form'], note: 'Her lace was in that suitcase. That is why she is in orange.' },
  { between: ['mama-lace', 'torn-note'], note: 'M is for Morenike. She wanted something said before the cake.' },
  { between: ['Yinka', 'torn-note'], note: 'It was for her. Some of the money for the house is gone.', after: 'vip-lounge' },
  { between: ['aso-ebi-book', 'red-book'], note: 'Sixty sets in one, seventy-five in the other. Fifteen strangers were here in green.' },
  { between: ['Risikat', 'red-book'], note: 'She sold fifteen extra sets, and she kept the money.' },
  { between: ['mama-lace', 'shop-papers'], note: 'It is her own birthday, and she had a present ready for somebody else.' },
  { between: ['Risikat', 'shop-papers'], note: 'The shop was going to be hers tonight. Nobody told her.', after: 'cloth-store' },
  { between: ['Yinka', 'lonely-gele'], note: 'She had no lace to wear with it, so she never came for it.' },
  { between: ['Dapo', 'gate-photo'], note: 'Out into the rain at 9:33, with a bag. Back at 9:41.' },
  { between: ['gate-photo', 'souvenir-carton'], note: 'The road was under water, so the money came back inside.' },
  { between: ['spray-box', 'souvenir-carton'], note: 'So this is where all the spray money went.' },
  { between: ['pen-case', 'medicine-pen'], note: 'Long and narrow, like a fat pen. It fits exactly.' },
  { between: ['Risikat', 'band-video'], note: 'She was singing the whole time. She could not have carried a plate.' },
  { between: ['souvenir-carton', 'medicine-pen'], note: 'The money is wet and the pen is dry. Somebody put it there afterwards, for you to find.', after: 'party-hall' },
  { between: ['Gbenga', 'big-photo'], note: 'In the middle of the dance floor at 9:36, just as he said.' },
  { between: ['simi-drawing', 'big-photo'], note: 'Green lace and enormous white shoes. Simi drew exactly what she saw.' },
  { between: ['bag-form', 'delivery-slip'], note: 'Lost on Wednesday, delivered on Thursday. Everybody only heard the first part.' },
  { between: ['bag-form', 'peckham-lace'], note: 'One set of green lace, sewn in Peckham. It was never lost at all.' },
  { between: ['simi-drawing', 'trainers'], note: 'Ugly shoes. She said it from the beginning.' },
  { between: ['house-picture', 'house-advert'], note: 'Not only the same house. The same photograph.' },
  { between: ['lonely-gele', 'big-photo'], note: 'Somebody had the lace but no pink gele. So they tied on a white scarf.', after: 'party-hall' },
  { between: ['Yinka', 'peckham-lace'], note: '"It scratches you under the arms like a cat." But she said that she had never worn it.', after: 'backstage' },
  { between: ['Yinka', 'suya'], note: '"Looking left and right." She knew how he hid it, because she was watching.', after: 'backstage' },
  { between: ['Yinka', 'medicine-pen'], note: 'She put it with the money, and gave you Dapo to blame.', after: 'backstage' },
  { between: ['mama-lace', 'house-advert'], note: 'She found out, and she only asked for the truth.', after: 'backstage' },

  // The Last Message
  { between: ['Halima', 'recorder'], note: 'H.S. She came here to ask him where the money is.' },
  { between: ['recorder', 'phone-basket'], note: 'All the phones were off, so nobody was supposed to be recording.' },
  { between: ['tobe', 'broken-watch'], note: 'It is his watch, so everybody said that it was him.' },
  { between: ['tobe', 'full-plate'], note: 'His own party, and he did not eat.' },
  { between: ['Ladi', 'covered-plate'], note: 'She keeps asking for her husband, and nobody answers her.' },
  { between: ['cylinder-stand', 'drag-marks'], note: 'From the iron ring to the garage. It was full, and too heavy to carry.' },
  { between: ['cylinder-stand', 'gate-book'], note: 'Nobody drove in to bring gas, and nobody drove out to fill it. It never left this house.' },
  { between: ['Ladi', 'cylinder-stand'], note: 'She knew that it was gone. She was afraid that they would call her a thief.', after: 'smart-kitchen' },
  { between: ['Halima', 'gate-book'], note: 'The last car in. She hit the big flowerpot at ten to seven.' },
  { between: ['covered-plate', 'gate-book'], note: 'His food is still here, and no car has gone out. So where is he?' },
  { between: ['Kene', 'kene-letter'], note: 'His name is at the top. "After that I will end it myself."' },
  { between: ['kene-letter', 'travel-papers'], note: 'Both of them say Friday.' },
  { between: ['tobe', 'travel-papers'], note: 'His face, and another man\'s name.' },
  { between: ['passport-cover', 'travel-papers'], note: 'It fits. Somebody took the passport out, and left him the cover.' },
  { between: ['repair-slip', 'broken-watch'], note: 'The pin was broken before tonight. The fire did not do it.' },
  { between: ['repair-slip', 'gate-book'], note: 'The same very fine handwriting.' },
  { between: ['Zara', 'travel-papers'], note: 'She found them on Tuesday, and she waited all week for him to explain.', after: 'smart-study' },
  { between: ['Kene', 'camera-pictures'], note: 'Beside the car at 8:31. He says that it was another night.' },
  { between: ['Kene', 'door-screen'], note: 'He said that he was lying down. The door says that he was in there.' },
  { between: ['door-screen', 'camera-pictures'], note: 'In a locked room and at the gate at the same time. Kiki says that a card can stay when a man goes.' },
  { between: ['Kene', 'empty-packet'], note: 'He copied something tonight, and he will not say what.' },
  { between: ['kene-letter', 'camera-pictures'], note: 'First the threat, and then the car.' },
  { between: ['server-sign', 'phone-basket'], note: 'The network is gone, so no phone works. Kiki says that she is on backup.' },
  { between: ['cylinder-cap', 'cylinder-stand'], note: 'From the iron ring to the garage floor. It lost its cap down here.' },
  { between: ['cylinder-cap', 'cylinder-key'], note: 'The cap and the key of the same cylinder.' },
  { between: ['Kene', 'cylinder-key'], note: 'It was in his bag. He says that he never uses that pocket.' },
  { between: ['tobe', 'jacket-hanger'], note: 'He wore it at dinner, and it went down to the car. So why did it hang in here in between?' },
  { between: ['mended-glasses', 'gate-book'], note: 'All of that fine handwriting. He needs these to write it.' },
  { between: ['mended-glasses', 'covered-plate'], note: 'His food is still here, and so are his glasses. Who travels like that?' },
  { between: ['burnt-boot', 'tobe-shoes'], note: 'Size 45 and size 42. That boot was never his.', after: 'smart-garage' },
  { between: ['cutlery-tray', 'dirty-plate'], note: 'The missing spoon, and the plate that nobody could find. He was having his dinner behind the wall.' },
  { between: ['server-sign', 'desk-microphone'], note: 'No network, no Kiki. This is what was talking.' },
  { between: ['Zara', 'kiki-settings'], note: 'Kiki always says "Madam". Only one person says "Biscuit".' },
  { between: ['gate-book', 'gate-card'], note: 'Nobody could go out. Only one person always could.' },
  { between: ['travel-papers', 'stolen-ticket'], note: 'You found it for him, and you put it in his tray.' },
  { between: ['camera-pictures', 'two-flowerpots'], note: 'Broken, whole, and broken again. The picture in the middle is from another night.' },
  { between: ['gate-book', 'two-flowerpots'], note: 'Bitrus wrote it down: broken at ten to seven.' },
  { between: ['empty-packet', 'kene-drive'], note: 'This is what came out of it.' },
  { between: ['covered-plate', 'kene-drive'], note: 'Kiki told everybody that this plate was not important. Kene had put the truth under it.' },
  { between: ['kene-letter', 'kene-drive'], note: 'The other half of the letter. He was going to end the lie.' },
  { between: ['Ladi', 'voice-message'], note: 'Two minutes before the noise. Her phone was in the basket.' },
  { between: ['broken-watch', 'voice-message'], note: 'Bitrus was going to have it mended. It was in his pocket.' },
  { between: ['jacket-hanger', 'voice-message'], note: 'He hung it up while he worked, and then he gave it away.', after: 'smart-tunnel' },
  { between: ['tobe', 'desk-microphone'], note: 'He helped you all night.', after: 'smart-tunnel' },
]

export function findDeduction(a: CardId, b: CardId): Deduction | undefined {
  return DEDUCTIONS.find(({ between: [x, y] }) => (x === a && y === b) || (x === b && y === a))
}
