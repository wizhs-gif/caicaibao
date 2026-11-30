import { motionPresets } from './motionPresets.js';
export const timing = Object.freeze({ enter: 800, attack: 600, attackHit:210, skill:760, skillHit:280, ultimateHit:740, impact: motionPresets.impact.duration, death: 850, ultimate: motionPresets.ultimate.duration, combo: 2300, kill: 1500, draftLock:1700 });
export const easeOut = 'cubic-bezier(.16,1,.3,1)';
const common = { idle:'float', enter:'zoom-in', attack:'dash', skill:'burst', hit:'shake', death:'fade-out', ultimate:'slash' };
export const animationProfiles = Object.freeze({
  faker: { ...common, color:'#9b94ff', effect:'rift' },
  bin: { ...common, color:'#ff6754', effect:'slash' },
  jamie: { ...common, color:'#f6c36a', effect:'drunken' },
  sakiko: { ...common, color:'#a8bcff', effect:'music' },
  anon: { ...common, color:'#ff96c8', effect:'music' },
});
export const profileFor = character => {
  const definition=character.definition||character;
  return {...common,color:definition.color||'#a9dfef',effect:'slash',...animationProfiles[definition.id],...definition.animationProfile};
};
export { characterArt } from '../data/characterAssets.js';
export const formation = {
  blue:[[22,24],[35,39],[22,55],[38,70],[22,82]],
  red:[[77,22],[63,38],[78,54],[63,69],[79,82]],
};
