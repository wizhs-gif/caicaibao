/** Presentation deadline only. Does not alter the DraftSystem turn sequence. */
export class DraftClock {
  reset(turnKey, now, duration = 30000) {
    this.key = turnKey;
    this.duration = duration;
    this.deadline = now + duration;
    this.pausedAt = null;
    this.consumed = false;
  }
  pause(now) { if (this.pausedAt === null) this.pausedAt = now; }
  resume(now) {
    if (this.pausedAt !== null) this.deadline += Math.max(0, now - this.pausedAt);
    this.pausedAt = null;
  }
  remaining(now) { return Math.max(0, this.deadline - (this.pausedAt ?? now)); }
  expire(turnKey, now) {
    if (turnKey !== this.key || this.consumed || this.pausedAt !== null || this.remaining(now) > 0) return false;
    this.consumed = true;
    return true;
  }
}
