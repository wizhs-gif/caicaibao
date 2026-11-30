import { deepFreeze } from './freeze.js';
import { validateRoster } from './validateRoster.js';
import { openingRoster } from './rosterOpening.js';
import { crossoverRoster } from './rosterCrossover.js';

// Original entertainment mechanics; no assertions about real people's abilities.
const pool = [...openingRoster, ...crossoverRoster];
validateRoster(pool);
export const characters = deepFreeze(pool);
export const characterById = deepFreeze(Object.fromEntries(characters.map((item) => [item.id, item])));
