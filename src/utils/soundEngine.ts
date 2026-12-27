/**
 * Zero-asset Web Audio API synthesizer for Axiom CS Studio.
 * Produces crisp, subtle, low-volume marimba/chime micro-sounds and pentatonic audible sorting.
 */

export type SoundEffectName = 'click' | 'correct' | 'wrong' | 'xpTick' | 'fanfare';

// Pleasant C-major pentatonic scale from C4 to C6
const PENTATONIC_FREQS = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(next: boolean): void {
    this.enabled = next;
  }

  public isEnabled(): boolean {
    return this.enabled;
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
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    peakGain = 0.08,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public play(name: SoundEffectName, force = false): void {
    if (!this.enabled && !force) return;
    switch (name) {
      case 'click':
        this.playTone(420, 0.035, 'triangle', 0.055);
        break;
      case 'correct':
        this.playTone(523.25, 0.11, 'sine', 0.075, 0);
        this.playTone(783.99, 0.16, 'sine', 0.08, 0.07);
        break;
      case 'wrong':
        // Gentle muted wood thud — never a harsh buzzer
        this.playTone(175, 0.13, 'triangle', 0.07, 0);
        this.playTone(145, 0.11, 'sine', 0.05, 0.04);
        break;
      case 'xpTick':
        this.playTone(880, 0.045, 'sine', 0.045, 0);
        break;
      case 'fanfare':
        this.playTone(523.25, 0.18, 'sine', 0.07, 0);
        this.playTone(659.25, 0.2, 'sine', 0.075, 0.09);
        this.playTone(783.99, 0.32, 'triangle', 0.085, 0.18);
        break;
    }
  }

  /**
   * Maps a bar's numeric value linearly onto a pleasant C4–C6 pentatonic marimba note.
   */
  public playSortNote(value: number, minVal: number, maxVal: number, force = true): void {
    if (!force && !this.enabled) return;
    const span = Math.max(1, maxVal - minVal);
    const ratio = Math.max(0, Math.min(1, (value - minVal) / span));
    const idx = Math.min(
      PENTATONIC_FREQS.length - 1,
      Math.round(ratio * (PENTATONIC_FREQS.length - 1))
    );
    this.playTone(PENTATONIC_FREQS[idx], 0.09, 'triangle', 0.065);
  }

  /**
   * Plays a crisp ascending pentatonic sweep when a sort finishes.
   */
  public playSortArpeggio(count: number, force = true): void {
    if (!force && !this.enabled) return;
    const notes = Math.min(count, PENTATONIC_FREQS.length);
    for (let i = 0; i < notes; i++) {
      this.playTone(PENTATONIC_FREQS[i], 0.11, 'sine', 0.055, i * 0.042);
    }
  }
}

export const soundEngine = new SoundEngine();
