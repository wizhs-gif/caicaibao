function hashSeed(seed) {
  const text = String(seed ?? 'caicaibao');
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0 || 0x9e3779b9;
}

export function createRandom(seed) {
  let state = hashSeed(seed);
  const random = () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  random.int = (max) => Math.floor(random() * max);
  random.pick = (items) => items[random.int(items.length)];
  return random;
}

export function deriveSeed(seed, ...parts) {
  return hashSeed([seed, ...parts].join(':'));
}

