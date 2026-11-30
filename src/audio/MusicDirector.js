import { musicCue } from './musicManifest.js';

/** One soundtrack channel. Presentation only; never waits or writes battle state. */
export class MusicDirector {
  constructor({ enabled = true, createAudio = () => new Audio(), resolveCue = musicCue } = {}) {
    this.enabled = enabled;
    this.createAudio = createAudio;
    this.resolveCue = resolveCue;
    this.current = null;
    this.pauses = new Set();
    this.seen = new Set();
  }
  setPage(page) {
    this.stop(); this.seen.clear(); this.pauses.delete('playback'); this.pauses.delete('modal');
    if (page === 'draft') this.play('bp');
  }
  ultimate(characterId, event) {
    const key = `${event.tick}:${event.actorId}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.play('ultimate', characterId);
  }
  play(kind, characterId) {
    const cue = this.resolveCue(kind, characterId);
    this.stop();
    if (!cue) return;
    const audio = this.createAudio();
    const current = { audio, cue, kind, failed: false };
    this.current = current;
    audio.preload = 'none'; audio.loop = cue.loop;
    audio.volume = Math.max(0, Math.min(1, cue.volume));
    audio.src = cue.src;
    audio.onloadedmetadata = () => {
      if (this.current !== current) return;
      const start = Math.max(0, cue.startSeconds || 0);
      audio.currentTime = Number.isFinite(audio.duration) ? Math.min(start, Math.max(0, audio.duration - 0.1)) : start;
      current.start = audio.currentTime;
    };
    audio.ontimeupdate = () => {
      if (this.current === current && cue.duration && audio.currentTime - (current.start || 0) >= cue.duration) this.stop();
    };
    audio.onended = () => { if (this.current === current) this.stop(); };
    audio.onerror = () => { if (this.current === current) { current.failed = true; audio.pause(); } };
    this.resume();
  }
  resume() {
    const current = this.current;
    if (!current || current.failed || !this.enabled || this.pauses.size || !current.audio.paused) return;
    // A blocked autoplay is retried only on another user gesture or explicit resume.
    const attempt = current.audio.play();
    attempt?.catch(error => {
      if (this.current !== current) return;
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') current.failed = true;
    });
  }
  setEnabled(value) { this.enabled = value; if (!value) this.current?.audio.pause(); else this.resume(); }
  pause(reason, value) {
    if (value) { this.pauses.add(reason); this.current?.audio.pause(); }
    else { this.pauses.delete(reason); this.resume(); }
  }
  stop() {
    const current = this.current; this.current = null;
    if (!current) return;
    const audio = current.audio;
    audio.onloadedmetadata = audio.ontimeupdate = audio.onended = audio.onerror = null;
    audio.pause(); audio.removeAttribute('src'); audio.load();
  }
}
