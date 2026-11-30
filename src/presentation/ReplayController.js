/** Read-only playback clock. Simulation has already finished before this runs. */
export class ReplayController {
  constructor(recording, callbacks = {}) {
    this.recording = recording;
    this.callbacks = callbacks;
    this.elapsed = 0;
    this.speed = 1;
    this.paused = true;
    this.finished = false;
    this.eventIndex = 0;
    this.frameIndex = 0;
  }
  get tick() { return Math.min(this.recording.result.tick, Math.floor(this.elapsed / 100)); }
  get frame() { return this.recording.frames[this.frameIndex]; }
  play() { if (!this.finished) { this.paused = false; this.flush(); } }
  pause() { this.paused = true; }
  setSpeed(speed) {
    if (![0.5, 1, 2, 4].includes(speed)) throw new RangeError('播放速度必须为 0.5、1、2 或 4');
    this.speed = speed;
  }
  advance(ms) {
    if (this.paused || this.finished) return;
    this.elapsed = Math.min(this.recording.result.tick * 100, this.elapsed + Math.max(0, ms) * this.speed);
    this.flush();
  }
  flush() {
    while (this.eventIndex < this.recording.events.length && this.recording.events[this.eventIndex].tick <= this.tick) {
      const event = this.recording.events[this.eventIndex++];
      this.callbacks.onEvent?.(event);
    }
    while (this.frameIndex + 1 < this.recording.frames.length && this.recording.frames[this.frameIndex + 1].tick <= this.tick) this.frameIndex++;
    this.callbacks.onFrame?.(this.frame, this.tick);
    if (!this.finished && this.tick >= this.recording.result.tick) {
      this.finished = true;
      this.paused = true;
      this.callbacks.onEnd?.(this.recording.result);
    }
  }
  skip() {
    if (this.finished) return;
    this.elapsed = this.recording.result.tick * 100;
    this.flush();
  }
}
