/* Times are audio seconds. Each cue has exactly one start and one release. */
globalThis.Judge = class Judge {
  constructor(notes) {
    if (!Array.isArray(notes) || notes.length === 0) throw new TypeError('缺少节拍');
    this.fast = notes.length===60;this._cues = notes.map(([start,end], i) => {
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 ||
          start >= end || (i && start < notes[i-1][1])) throw new RangeError('节拍顺序有误');
      // Include some spare time for human response and wireless transport.
      const stage = this.fast?Math.floor(i/20):i < 3 ? 0 : i < 6 ? 1 : 2;
      const span = end-start;
      const lead = this.fast?[.25,.215,.18][stage]:[.55,.45,.35][stage];
      const lag = this.fast?[.36,.32,.29][stage]:[.75,.65,.55][stage];
      return {
        start, end, first:start-lead,
        last:start+Math.min(lag,span*(this.fast?.43:.35)),
        release:end-Math.min(lead+(this.fast?0:.10),span*(this.fast?.43:.35)), limit:end+lag
      };
    });
    this.results = notes.map(()=>0);
    this.hits = this.combo = this.best = 0;
    this.down = false;
    this.at = -1000;
    this.message = '';
    this._active = -1;
    this._next = 0;
    this._time = -Infinity;
  }
  get passed(){ return this.hits >= (this.fast?Rush.goal:6) }
  _say(t,message){
    this.at = t;
    this.message = message;
  }
  _finish(t,hit,message){
    this.results[this._next++] = hit ? 1 : -1;
    this._active = -1;
    if (hit) {
      ++this.hits;
      this.best = Math.max(this.best, ++this.combo);
    } else {
      this.combo = 0;
    }
    this._say(t,message);
  }
  step(t){
    if (!Number.isFinite(t) || t < this._time) return;
    this._time = t;
    while (this._next < this._cues.length) {
      const cue = this._cues[this._next];
      const started = this._active >= 0;
      const limit = started ? cue.limit : cue.last;
      if (t <= limit + 1e-7) break;
      // Expiration never generates a hit or a synthetic release.
      this._finish(limit,false,started ? '放松一下' : '这拍跳过');
    }
  }
  input(t,down){
    if (!Number.isFinite(t) || typeof down !== 'boolean') return;
    // Ignore outdated starts. A delayed release must still clear the button.
    if (t < this._time) {
      if (!down && this.down) this.cancel(this._time);
      return;
    }
    this.step(t);
    if (this.down === down) return;
    this.down = down;
    const cue = this._cues[this._next];
    if (!cue) return;
    if (down) {
      if (t + 1e-7 < cue.first) {
        this._say(t,'放松等拍');
        return;
      }
      this._active = this._next;
      this._say(t,'踩中节拍');
    } else if (this._active >= 0) {
      // A release ends the attempt, including an early release. No retries
      // or strength bonuses, even if the switch bounces repeatedly.
      const hit = t + 1e-7 >= cue.release && t <= cue.limit + 1e-7;
      this._finish(t,hit,hit ? (this.combo >= 2 ? '丝滑连击' : '刚刚好') : '松早了');
    }
  }
  cancel(t){
    const time = Number.isFinite(t) ? Math.max(this._time,t) : this._time;
    this.down = false;
    if (this._active >= 0) this._finish(time,false,'本拍取消');
    this.step(time);
  }
};
