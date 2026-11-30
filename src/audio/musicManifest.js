// Set src to a local URL when a licensed track is ready. Null never sends a request.
// Each character owns ONE theme: ultimate and MVP both resolve this same entry.
export const musicManifest = {
  bp: { src: null, volume: 0.45 }, // e.g. 'assets/audio/bp/theme.mp3'
  characters: {
    faker: { src: null }, bin: { src: null }, jamie: { src: null },
    sakiko: { src: null }, anon: { src: null }, chovy: { src: null },
    knight: { src: null }, '369': { src: null }, jackeylove: { src: null },
    zmjjkk: { src: null }, danking: { src: null }, uzi: { src: null },
    theshy: { src: null }, tomori: { src: null }, mutsumi: { src: null },
    gojo: { src: null }, chunli: { src: null }, akuma: { src: null },
    mai: { src: null }, kurumi: { src: null }, taffy: { src: null },
    jibo: { src: null }, dafeiyu: { src: null }, machikane: { src: null },
    teio: { src: null }, peashooter: { src: null }, sunflower: { src: null },
    cherry: { src: null }, jerry: { src: null }, doraemon: { src: null },
    tom: { src: null }, kirby: { src: null },
  },
  characterDefaults: { volume: 0.65, startSeconds: 0, ultimateSeconds: 6 },
};

export function musicCue(kind, characterId) {
  const theme = kind === 'bp' ? musicManifest.bp : musicManifest.characters[characterId];
  if (!theme?.src) return null;
  return {
    ...musicManifest.characterDefaults, ...theme,
    loop: kind !== 'ultimate',
    duration: kind === 'ultimate' ? (theme.ultimateSeconds ?? musicManifest.characterDefaults.ultimateSeconds) : null,
  };
}
