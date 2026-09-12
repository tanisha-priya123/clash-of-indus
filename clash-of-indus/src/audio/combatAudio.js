// Local combat-audio hooks. Add only licensed local files to SOUND_PATHS.
const SOUND_PATHS = Object.freeze({
  meleeWhoosh: "/assets/audio/early-age/melee-whoosh.mp3",
  physicalImpact: "/assets/audio/early-age/physical-impact.mp3",
  rangedRelease: "/assets/audio/early-age/ranged-release.mp3",
  fireIgnition: "/assets/audio/early-age/fire-ignition.mp3",
  naturalHeal: "/assets/audio/early-age/natural-heal.mp3",
  stoneMove: "/assets/audio/early-age/stone-move.mp3",
  stoneImpact: "/assets/audio/early-age/stone-impact.mp3",
});

const sounds = new Map();

function getSound(name) {
  const src = SOUND_PATHS[name];
  if (!src || typeof Audio === "undefined") return null;
  if (!sounds.has(name)) {
    const audio = new Audio(src);
    audio.preload = "auto";
    sounds.set(name, audio);
  }
  return sounds.get(name);
}

export function preloadCombatAudio() {
  Object.keys(SOUND_PATHS).forEach((name) => getSound(name)?.load());
}

export function playCombatSound(name, { enabled = true, volume = 0.28 } = {}) {
  if (!enabled) return;
  const source = getSound(name);
  if (!source) return;
  const voice = source.cloneNode();
  voice.volume = volume;
  voice.play().catch(() => {});
}

export function combatCues(cardId) {
  if (cardId === "shivaji") return [[100, "rangedRelease"], [390, "physicalImpact"]];
  if (cardId === "prithviraj") return [[90, "fireIgnition"], [390, "physicalImpact"]];
  if (cardId === "ahilya") return [[250, "naturalHeal"]];
  if (cardId === "babar") return [[110, "stoneMove"], [390, "stoneImpact"]];
  if (cardId === "pratap") return [[120, "rangedRelease"]];
  return [[110, "meleeWhoosh"], [390, "physicalImpact"]];
}
