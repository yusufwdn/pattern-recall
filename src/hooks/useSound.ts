/*
  useSound.ts — Web Audio API sound effects for Pattern Recall.

  The Web Audio API is a browser-native system for generating and
  processing audio programmatically. No files, no libraries — just math.

  How it works:
    AudioContext (the sound engine)
      └── OscillatorNode (generates a waveform at a frequency)
            └── GainNode (controls the volume)
                  └── AudioContext.destination (the speakers)

  We connect nodes like pipes: oscillator → gain → speakers.
*/

import { useRef } from 'react'
import type { ButtonColor } from '../types/game'

/*
  Each button maps to a note in the C major pentatonic scale.
  These four notes always sound harmonious together — no matter
  what order the pattern plays, it sounds like music, not noise.

  Frequencies are in Hertz (Hz) — the number of sound wave cycles per second.
    C4 = 261.63 Hz (middle C on a piano)
    E4 = 329.63 Hz
    G4 = 392.00 Hz
    C5 = 523.25 Hz (one octave above middle C)
*/
const BUTTON_FREQUENCIES: Record<ButtonColor, number> = {
  red:    261.63,  // C4 — warm, grounded
  blue:   329.63,  // E4
  green:  392.00,  // G4
  yellow: 523.25,  // C5 — bright, high
}

function useSound() {
  /*
    We store the AudioContext in a ref, not state, because:
    1. Creating it does not need to trigger a re-render
    2. It persists across renders without being recreated
    3. It is created lazily (on first sound) to satisfy the browser's
       requirement that AudioContext be created inside a user gesture
  */
  const audioContextRef = useRef<AudioContext | null>(null)

  function getContext(): AudioContext {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext()
    }
    /*
      Browsers may suspend the AudioContext if the page was in the background.
      resume() wakes it back up. This is a no-op if already running.
    */
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume()
    }
    return audioContextRef.current
  }

  /*
    Play a tone for the given button color.

    durationSeconds defaults to 0.5s for pattern playback (matches BUTTON_LIT_MS),
    and is passed as 0.2s for player input clicks (briefer — confirms the tap).
  */
  function playTone(color: ButtonColor, durationSeconds = 0.5): void {
    const ctx = getContext()

    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    // Build the signal chain: source → volume control → speakers
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    // Sine wave sounds clean and musical (like a tuning fork)
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(BUTTON_FREQUENCIES[color], ctx.currentTime)

    // Start at volume 0.3 (30% of max), then fade to near-zero.
    // exponentialRampToValueAtTime creates a natural-feeling fade-out.
    // We ramp to 0.001 (not 0) because exponential curves cannot reach zero.
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSeconds)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + durationSeconds)
    // OscillatorNodes are single-use — they clean themselves up after stop()
  }

  /*
    Play a descending buzzer sound for a wrong answer.
    A sawtooth wave is harsher than a sine — it signals "error" intuitively.
    The pitch slides down from 160Hz to 80Hz, mimicking a classic game-over sound.
  */
  function playError(): void {
    const ctx = getContext()

    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(160, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.4)

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.4)
  }

  /*
    Play a quick ascending arpeggio to celebrate completing a round.
    We schedule four notes 80ms apart using AudioContext's internal clock,
    which is more precise than using multiple setTimeouts.
  */
  function playSuccess(): void {
    const ctx = getContext()
    const notes: ButtonColor[] = ['red', 'blue', 'green', 'yellow']

    notes.forEach((color, i) => {
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      // Schedule each note to start 80ms after the previous one
      const startTime = ctx.currentTime + i * 0.08

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(BUTTON_FREQUENCIES[color], startTime)
      gainNode.gain.setValueAtTime(0.22, startTime)
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18)

      oscillator.start(startTime)
      oscillator.stop(startTime + 0.18)
    })
  }

  return { playTone, playError, playSuccess }
}

export default useSound
