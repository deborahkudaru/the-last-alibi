// The published game ships only the parts of Phaser it uses, which halves the download. See vite.config.ts.
// Using a new part of Phaser? Add it here, then try it with "npm run build" and "npm run preview".
const src = {
  constants: require('../../node_modules/phaser/src/const'),
  Game: require('../../node_modules/phaser/src/core/Game'),
  Scene: require('../../node_modules/phaser/src/scene/Scene'),
  Clamp: require('../../node_modules/phaser/src/math/Clamp'),
  BetweenPoints: require('../../node_modules/phaser/src/math/distance/DistanceBetweenPoints'),
  Shuffle: require('../../node_modules/phaser/src/utils/array/Shuffle'),
  ScaleModes: require('../../node_modules/phaser/src/scale/const'),
}

// These add themselves to every scene, as this.add, this.tweens, this.input and so on.
require('../../node_modules/phaser/src/events')
require('../../node_modules/phaser/src/scene')
require('../../node_modules/phaser/src/gameobjects/DisplayList')
require('../../node_modules/phaser/src/gameobjects/UpdateList')
require('../../node_modules/phaser/src/gameobjects/GameObjectFactory')
require('../../node_modules/phaser/src/gameobjects/GameObjectCreator')
require('../../node_modules/phaser/src/gameobjects/lights/LightsPlugin')
require('../../node_modules/phaser/src/gameobjects/image/ImageFactory')
require('../../node_modules/phaser/src/gameobjects/shape/arc/ArcFactory')
require('../../node_modules/phaser/src/gameobjects/shape/rectangle/RectangleFactory')
require('../../node_modules/phaser/src/gameobjects/particles/ParticleEmitterFactory')
require('../../node_modules/phaser/src/gameobjects/text/TextFactory')
require('../../node_modules/phaser/src/cameras/2d')
require('../../node_modules/phaser/src/input')
require('../../node_modules/phaser/src/loader')
require('../../node_modules/phaser/src/time')
require('../../node_modules/phaser/src/tweens')

module.exports = {
  AUTO: src.constants.AUTO,
  WEBGL: src.constants.WEBGL,
  Game: src.Game,
  Scene: src.Scene,
  Scale: src.ScaleModes.SCALE_MODE,
  Math: { Clamp: src.Clamp, Distance: { BetweenPoints: src.BetweenPoints } },
  Utils: { Array: { Shuffle: src.Shuffle } },
}
