"use client";

/** Синтезированный тон вместо музыки (прав на аудио нет). Тихий бас с пульсацией. */
export function createTone(bpm = 140) {
  let ctx: AudioContext | null = null;
  let nodes: { osc: OscillatorNode; lfo: OscillatorNode; gain: GainNode } | null = null;
  return {
    start() {
      if (nodes) return;
      ctx ??= new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 55;
      gain.gain.value = 0.05;
      lfo.frequency.value = bpm / 60;
      lfoGain.gain.value = 0.045;
      lfo.connect(lfoGain).connect(gain.gain);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      lfo.start();
      nodes = { osc, lfo, gain };
    },
    stop() {
      if (!nodes) return;
      nodes.osc.stop();
      nodes.lfo.stop();
      nodes = null;
    },
  };
}
