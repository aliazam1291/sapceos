/** Everything you hear in the game, made in the browser: no files to load. */
export function flightSound() {
  const ac = new AudioContext(), out = ac.createGain();
  out.gain.value = 0.22;
  out.connect(ac.destination);
  const hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  hiss.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));
  const node = <T extends AudioNode>(n: T, to: AudioNode) => (n.connect(to), n);

  // The engine: filtered air over a low hum.
  const air = ac.createBiquadFilter(), hum = ac.createOscillator(), level = ac.createGain(), low = ac.createGain();
  air.type = "lowpass";
  air.frequency.value = 500;
  level.gain.value = 0;
  low.gain.value = 0.3;
  hum.type = "sawtooth";
  hum.frequency.value = 48;
  const wind = ac.createBufferSource();
  wind.buffer = hiss;
  wind.loop = true;
  node(wind, node(air, node(level, out)));
  node(hum, node(low, air));
  wind.start();
  hum.start();

  const tone = (type: OscillatorType, from: number, to: number, time: number, gain: number, wait = 0) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wait;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + time);
    node(o, node(g, out));
    o.start(t);
    o.stop(t + time);
  };
  const burst = (from: number, time: number, gain: number) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = hiss;
    f.type = "lowpass";
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(60, t + time);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + time);
    node(s, node(f, node(g, out)));
    s.start(t);
    s.stop(t + time);
  };
  const play = {
    fire: () => tone("sawtooth", 1100, 180, 0.1, 0.16),
    lock: () => (tone("square", 1500, 1500, 0.05, 0.07), tone("square", 1900, 1900, 0.07, 0.07, 0.08)),
    boom: () => (burst(2600, 1.1, 1.6), tone("sine", 120, 32, 0.8, 1)),
    hit: () => (burst(900, 0.35, 1.2), tone("square", 160, 60, 0.25, 0.3)),
    sorted: () => [392, 523, 659, 784].forEach((f, i) => tone("sine", f, f, 1.1, 0.22, i * 0.13)),
  };
  return {
    play: (name: keyof typeof play) => void play[name](),
    engine: (power: number) => {
      level.gain.setTargetAtTime(power * 0.35, ac.currentTime, 0.15);
      air.frequency.setTargetAtTime(300 + power * 900, ac.currentTime, 0.15);
    },
    hush: (quiet: boolean) => void (quiet ? ac.suspend() : ac.resume()),
    stop: () => void ac.close(),
  };
}
export type FlightSound = ReturnType<typeof flightSound>;
export type Noise = Parameters<FlightSound["play"]>[0];
