// Native Web Audio synthesizer for tactile, optional UI micro-sounds.
// Uses AudioContext oscillators directly so zero external audio files are fetched.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private listeners = new Set<(enabled: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.enabled = window.localStorage.getItem('subslayer_sound') === 'on';
      } catch {
        this.enabled = false;
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(listener: (enabled: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('subslayer_sound', next ? 'on' : 'off');
      } catch {
        // Ignore storage errors
      }
    }
    this.listeners.forEach((fn) => fn(this.enabled));
    if (next) {
      this.playToggle(true);
    }
    return this.enabled;
  }

  public toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.04,
    delay = 0
  ) {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore Web Audio errors in headless / restricted contexts
    }
  }

  public playClick() {
    this.tone(540, 0.06, 'triangle', 0.025);
  }

  public playPing() {
    this.tone(680, 0.14, 'sine', 0.035);
    this.tone(1020, 0.18, 'sine', 0.025, 0.05);
  }

  public playSlay() {
    this.tone(440, 0.12, 'triangle', 0.035, 0);
    this.tone(554.37, 0.14, 'triangle', 0.035, 0.06);
    this.tone(659.25, 0.22, 'sine', 0.04, 0.12);
  }

  public playToggle(on: boolean) {
    if (!this.enabled && !on) return;
    this.tone(on ? 520 : 360, 0.08, 'sine', 0.03);
    if (on) {
      this.tone(780, 0.1, 'sine', 0.028, 0.04);
    }
  }
}

export const soundEngine = new SoundEngine();
