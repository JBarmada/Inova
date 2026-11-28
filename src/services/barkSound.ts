/**
 * Synthesized small-dog "arf arf" (placeholder until a recorded bark is sourced; see docs/ASSETS.md).
 * Each arf: a voiced tone whose pitch jumps up then drops, lightly saturated for grit,
 * shaped by two mouth-like resonances, plus a short breathy noise puff at the onset.
 */
const ARFS = [{ at: 0, pitch: 1 }, { at: 0.2, pitch: 0.92 }];
/** Length of one arf, so callers can keep sounds from overlapping. */
export const ARF_SECONDS = 0.15;
const LENGTH = 0.15;

let noise: AudioBuffer | undefined;
function noiseBuffer(audio: AudioContext) {
  if (noise && noise.sampleRate === audio.sampleRate) return noise;
  noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * LENGTH), audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

function grit(audio: AudioContext) {
  const shaper = audio.createWaveShaper();
  const curve = new Float32Array(256);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(2.2 * x);
  }
  shaper.curve = curve;
  return shaper;
}

function resonance(audio: AudioContext, frequency: number, q: number) {
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = q;
  return filter;
}

function envelope(gain: GainNode, time: number, peak: number, attack: number, end: number) {
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(peak, time + attack);
  gain.gain.setValueAtTime(peak, time + attack + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + end);
}

function arf(audio: AudioContext, output: AudioNode, time: number, pitch: number) {
  const voice = audio.createOscillator();
  voice.type = "sawtooth";
  voice.frequency.setValueAtTime(540 * pitch, time);
  voice.frequency.exponentialRampToValueAtTime(760 * pitch, time + 0.025);
  voice.frequency.exponentialRampToValueAtTime(360 * pitch, time + LENGTH);
  const level = audio.createGain();
  envelope(level, time, 0.9, 0.008, LENGTH);
  const shaped = grit(audio);
  voice.connect(level).connect(shaped);
  for (const [frequency, q, mix] of [[1100, 2.2, 1], [2500, 4, 0.55]] as const) {
    const mixGain = audio.createGain();
    mixGain.gain.value = mix;
    shaped.connect(resonance(audio, frequency * pitch, q)).connect(mixGain).connect(output);
  }
  const breath = audio.createBufferSource();
  breath.buffer = noiseBuffer(audio);
  const puff = audio.createGain();
  envelope(puff, time, 0.35, 0.004, 0.06);
  breath.connect(resonance(audio, 1800, 1.2)).connect(puff).connect(output);
  voice.start(time);
  voice.stop(time + LENGTH + 0.02);
  breath.start(time);
  breath.stop(time + 0.07);
}

/** One arf by default (matches the single-bark clip); two for a "woof woof". */
export function playBark(audio: AudioContext, count = 1, volume = 0.16) {
  const output = audio.createGain();
  output.gain.value = volume;
  output.connect(audio.destination);
  for (const { at, pitch } of ARFS.slice(0, count)) arf(audio, output, audio.currentTime + at, pitch);
}
