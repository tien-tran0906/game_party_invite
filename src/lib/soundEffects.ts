// Procedural Web Audio API synthesizer + optional local MP3 background music player

export type MusicTrack = "none" | "gta" | "lol" | "kda";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private _muted = false;
  private currentTrack: MusicTrack = "none";
  private slots: [HTMLAudioElement | null, HTMLAudioElement | null] = [null, null];
  private activeSlotIdx: 0 | 1 = 0;
  private fadeTimers = new Map<HTMLAudioElement, number>();
  private rocketAudio: HTMLAudioElement | null = null;
  private matchFoundAudio: HTMLAudioElement | null = null;
  private loopTimer: number | null = null;
  private stepIndex = 0;

  private readonly TARGET_VOLUME = 0.45;
  private readonly MATCH_FOUND_VOLUME = 0.85;

  get muted(): boolean {
    return this._muted;
  }

  set muted(value: boolean) {
    this._muted = value;
    this.slots.forEach((el) => {
      if (el) el.muted = value;
    });
    if (this.matchFoundAudio) {
      this.matchFoundAudio.muted = value;
    }
    if (value) {
      this.stopSynthLoop();
    } else if (this.currentTrack !== "none") {
      const active = this.slots[this.activeSlotIdx];
      if (!active || active.paused) {
        this.setBackgroundTrack(this.currentTrack);
      }
    }
  }

  private getContext(): AudioContext | null {
    if (this._muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getTrackUrl(track: Exclude<MusicTrack, "none">): string {
    const rawPath =
      track === "gta"
        ? "/audio/gta san andreas.mp3"
        : track === "kda"
        ? "/audio/legends never die.mp3"
        : "/audio/Locke the Ashen Exorcist Champion Theme League of Legends.mp3";
    return encodeURI(rawPath);
  }

  private getSlot(idx: 0 | 1): HTMLAudioElement {
    let el = this.slots[idx];
    if (!el) {
      el = new Audio();
      el.preload = "auto";
      el.loop = true;
      el.volume = 0;
      el.muted = this._muted;
      this.slots[idx] = el;
    }
    return el;
  }

  /** Call inside the initial user tap to unlock both crossfade audio slots */
  primeAllAudio() {
    if (typeof window === "undefined") return;
    this.preloadRocketSound();
    this.preloadMatchFoundSound();
    this.getSlot(0);
    this.getSlot(1);
  }

  private clearFade(el: HTMLAudioElement) {
    const timer = this.fadeTimers.get(el);
    if (timer !== undefined && typeof window !== "undefined") {
      window.clearInterval(timer);
      this.fadeTimers.delete(el);
    }
  }

  private fadeIn(el: HTMLAudioElement, durationMs = 900) {
    this.clearFade(el);
    const startVol = 0.08;
    el.volume = startVol;
    const steps = 18;
    const stepTime = durationMs / steps;
    let step = 0;

    const timer = window.setInterval(() => {
      step++;
      const progress = Math.min(1, step / steps);
      el.volume = startVol + (this.TARGET_VOLUME - startVol) * progress;
      if (step >= steps) {
        this.clearFade(el);
        el.volume = this.TARGET_VOLUME;
      }
    }, stepTime);
    this.fadeTimers.set(el, timer);
  }

  private fadeOut(el: HTMLAudioElement, durationMs = 900, onDone?: () => void) {
    this.clearFade(el);
    if (el.paused) {
      el.volume = 0;
      onDone?.();
      return;
    }
    const startVol = el.volume || this.TARGET_VOLUME;
    const steps = 18;
    const stepTime = durationMs / steps;
    let step = 0;

    const timer = window.setInterval(() => {
      step++;
      const ratio = Math.max(0, 1 - step / steps);
      el.volume = startVol * ratio;
      if (step >= steps) {
        this.clearFade(el);
        el.pause();
        el.currentTime = 0;
        el.volume = 0;
        onDone?.();
      }
    }, stepTime);
    this.fadeTimers.set(el, timer);
  }

  /** Fade volume down quietly without pausing, keeping mobile audio unlocked */
  duckBackgroundMusic(durationMs = 600) {
    const el = this.slots[this.activeSlotIdx];
    if (!el || el.paused) return;
    this.clearFade(el);
    const startVol = el.volume || this.TARGET_VOLUME;
    const steps = 12;
    const stepTime = durationMs / steps;
    let step = 0;

    const timer = window.setInterval(() => {
      step++;
      const ratio = Math.max(0.02, 1 - step / steps);
      el.volume = startVol * ratio;
      if (step >= steps) {
        this.clearFade(el);
        el.volume = 0.01;
      }
    }, stepTime);
    this.fadeTimers.set(el, timer);
  }

  setBackgroundTrack(track: MusicTrack, onBlocked?: () => void) {
    if (typeof window === "undefined") return;

    const prevIdx = this.activeSlotIdx;
    const prevEl = this.slots[prevIdx];

    if (this.currentTrack === track) {
      if (track !== "none" && prevEl && prevEl.paused && !this._muted) {
        prevEl
          .play()
          .then(() => this.fadeIn(prevEl, 800))
          .catch(() => onBlocked?.());
      }
      return;
    }

    this.currentTrack = track;
    this.stopSynthLoop();

    if (track === "none") {
      if (prevEl) this.fadeOut(prevEl, 700);
      return;
    }

    // Crossfade: ease out previous slot while immediately starting next track on the other slot
    if (prevEl && !prevEl.paused) {
      this.fadeOut(prevEl, 900);
    }

    const nextIdx: 0 | 1 = prevIdx === 0 ? 1 : 0;
    this.activeSlotIdx = nextIdx;
    const nextEl = this.getSlot(nextIdx);
    const url = this.getTrackUrl(track);

    nextEl.src = url;
    nextEl.load();
    nextEl.currentTime = 0;
    nextEl.muted = this._muted;
    nextEl.volume = 0.08;

    nextEl
      .play()
      .then(() => {
        if (this.currentTrack !== track) {
          nextEl.pause();
          return;
        }
        this.fadeIn(nextEl, 900);
      })
      .catch(() => {
        // Fallback for strict iOS Safari: reuse prevEl if the second slot wasn't unlocked
        if (this.currentTrack !== track) return;
        if (prevEl) {
          this.activeSlotIdx = prevIdx;
          this.clearFade(prevEl);
          prevEl.src = url;
          prevEl.load();
          prevEl.currentTime = 0;
          prevEl.muted = this._muted;
          prevEl.volume = 0.08;
          prevEl
            .play()
            .then(() => this.fadeIn(prevEl, 700))
            .catch(() => onBlocked?.());
        } else {
          onBlocked?.();
        }
      });
  }

  stopBackgroundMusic(resetTrack = true) {
    if (resetTrack) {
      this.currentTrack = "none";
    }
    this.slots.forEach((el) => {
      if (el) {
        this.clearFade(el);
        el.pause();
        el.currentTime = 0;
        el.volume = 0;
      }
    });
    this.stopMatchFound();
    this.stopSynthLoop();
  }

  private stopSynthLoop() {
    if (this.loopTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private startSynthLoop(track: Exclude<MusicTrack, "none">) {
    this.stopSynthLoop();
    this.stepIndex = 0;

    if (track === "gta") {
      // West Coast G-funk inspired bass + electric piano groove
      const bassPattern = [98.0, 0, 98.0, 116.54, 130.81, 0, 116.54, 98.0, 87.31, 0, 87.31, 98.0, 116.54, 0, 130.81, 146.83];
      const leadPattern = [392.0, 0, 466.16, 523.25, 0, 466.16, 392.0, 0, 349.23, 0, 392.0, 466.16, 0, 523.25, 587.33, 0];

      this.loopTimer = window.setInterval(() => {
        const ctx = this.getContext();
        if (!ctx || this._muted) return;
        const i = this.stepIndex % bassPattern.length;
        const now = ctx.currentTime;

        const bassFreq = bassPattern[i];
        if (bassFreq > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(bassFreq, now);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(420, now);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        }

        const leadFreq = leadPattern[i];
        if (leadFreq > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(leadFreq, now);
          gain.gain.setValueAtTime(0.045, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        }

        this.stepIndex++;
      }, 210);
    } else {
      // Dark Hextech / Ashen boss-theme orchestral synth arpeggio
      const padRoots = [146.83, 146.83, 130.81, 116.54, 110.0, 110.0, 130.81, 138.59];
      const arpNotes = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 440.0];

      this.loopTimer = window.setInterval(() => {
        const ctx = this.getContext();
        if (!ctx || this._muted) return;
        const i = this.stepIndex % arpNotes.length;
        const now = ctx.currentTime;

        if (i % 4 === 0) {
          const root = padRoots[Math.floor(this.stepIndex / 4) % padRoots.length];
          const sub = ctx.createOscillator();
          const subGain = ctx.createGain();
          sub.type = "sawtooth";
          sub.frequency.setValueAtTime(root, now);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(340, now);
          subGain.gain.setValueAtTime(0.06, now);
          subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
          sub.connect(filter);
          filter.connect(subGain);
          subGain.connect(ctx.destination);
          sub.start(now);
          sub.stop(now + 0.75);
        }

        const arp = ctx.createOscillator();
        const arpGain = ctx.createGain();
        arp.type = "sine";
        arp.frequency.setValueAtTime(arpNotes[i], now);
        arpGain.gain.setValueAtTime(0.055, now);
        arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        arp.connect(arpGain);
        arpGain.connect(ctx.destination);
        arp.start(now);
        arp.stop(now + 0.24);

        this.stepIndex++;
      }, 190);
    }
  }

  preloadRocketSound() {
    if (typeof window === "undefined" || this.rocketAudio) return;
    const audio = new Audio("/audio/jinxed-rocket-sound.mp3");
    audio.preload = "auto";
    audio.volume = 1;
    audio.load();
    this.rocketAudio = audio;
  }

  preloadMatchFoundSound() {
    if (typeof window === "undefined" || this.matchFoundAudio) return;
    const audio = new Audio(encodeURI("/audio/Match Found Sound League Of Legends.mp3"));
    audio.preload = "auto";
    audio.loop = false;
    audio.volume = this.MATCH_FOUND_VOLUME;
    audio.muted = this._muted;
    audio.load();
    this.matchFoundAudio = audio;
  }

  playMatchFound() {
    if (this._muted || typeof window === "undefined") return;
    if (!this.matchFoundAudio) {
      this.preloadMatchFoundSound();
    }
    const audio = this.matchFoundAudio;
    if (!audio) return;
    this.clearFade(audio);
    audio.muted = this._muted;
    audio.volume = this.MATCH_FOUND_VOLUME;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  stopMatchFound() {
    const audio = this.matchFoundAudio;
    if (!audio) return;
    this.fadeOut(audio, 400);
  }

  // Audio elements cap at volume 1, so the rocket clip goes through a gain node to play louder
  private rocketBoosted = false;
  private static readonly ROCKET_BOOST = 1.8;

  playRocketLaunch() {
    if (this._muted || typeof window === "undefined") return;

    if (!this.rocketAudio) {
      this.preloadRocketSound();
    }
    const audio = this.rocketAudio;
    if (!audio) return;
    if (!this.rocketBoosted) {
      const ctx = this.getContext();
      if (ctx) {
        try {
          const source = ctx.createMediaElementSource(audio);
          const boost = ctx.createGain();
          boost.gain.value = SoundEngine.ROCKET_BOOST;
          source.connect(boost);
          boost.connect(ctx.destination);
          this.rocketBoosted = true;
        } catch {
          // Fall back to the plain element at full volume
        }
      }
    }
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  playExplosion() {
    // Handled by the Jinxed Rocket audio clip itself
  }

  playGtaSelect() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(940, now + 0.07);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  // Rising wind rush while the meteor falls from the sky
  playMeteorWhoosh(durationSec = 1.2) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, durationSec);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + durationSec);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.32, now + durationSec * 0.92);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + durationSec);
  }

  // Minimal high tick for each letter on the envelope screen
  private keyNoise: AudioBuffer | null = null;
  playTypeKey() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (!this.keyNoise) this.keyNoise = this.createNoiseBuffer(ctx, 0.02);
    const src = ctx.createBufferSource();
    src.buffer = this.keyNoise;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 4500;
    filter.Q.value = 0.9;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.007);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.02);
  }

  playQueuePop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [293.66, 440, 587.33, 880];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);

      gain.gain.setValueAtTime(0.001, now + idx * 0.04);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.04 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + 1.15);
    });
  }

  playAcceptLockIn() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const chord = [392.0, 493.88, 587.33, 783.99];
    chord.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.9);
    });
  }
}

export const soundEngine = new SoundEngine();
