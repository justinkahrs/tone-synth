"use client";

import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";

// Note frequency mapping
const getFrequency = (note: number): string => {
  // MIDI note number to frequency
  const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const octave = Math.floor(note / 12) - 1;
  const noteName = noteNames[note % 12];
  return `${noteName}${octave}`;
};

interface SynthParams {
  osc1Detune: number;
  osc2Detune: number;
  subLevel: number;
  filterCutoff: number;
  filterResonance: number;
}

interface MonoSynthProps {
  params: SynthParams;
}

export default function MonoSynth({ params }: MonoSynthProps) {
  const [isAudioStarted, setIsAudioStarted] = useState(false);
  const osc1Ref = useRef<Tone.Oscillator | null>(null);
  const osc2Ref = useRef<Tone.Oscillator | null>(null);
  const subOscRef = useRef<Tone.Oscillator | null>(null);
  const filterRef = useRef<Tone.Filter | null>(null);
  const ampRef = useRef<Tone.Gain | null>(null);
  const activeNotesRef = useRef<Set<number>>(new Set());

  // Initialize the synth
  useEffect(() => {
    if (!isAudioStarted) return;

    // Create filter
    filterRef.current = new Tone.Filter({
      frequency: params.filterCutoff,
      type: "lowpass",
      Q: params.filterResonance,
    }).toDestination();

    // Create main gain for amplitude envelope
    ampRef.current = new Tone.Gain(0).connect(filterRef.current);

    // Create oscillators
    osc1Ref.current = new Tone.Oscillator({
      type: "sawtooth",
      volume: -6,
    }).connect(ampRef.current);

    osc2Ref.current = new Tone.Oscillator({
      type: "sawtooth",
      volume: -6,
    }).connect(ampRef.current);

    subOscRef.current = new Tone.Oscillator({
      type: "sine",
      volume: -12,
    }).connect(ampRef.current);

    // Start oscillators
    osc1Ref.current.start();
    osc2Ref.current.start();
    subOscRef.current.start();

    return () => {
      osc1Ref.current?.dispose();
      osc2Ref.current?.dispose();
      subOscRef.current?.dispose();
      filterRef.current?.dispose();
      ampRef.current?.dispose();
    };
  }, [isAudioStarted]);

  // Update synth parameters when they change
  useEffect(() => {
    if (!isAudioStarted) return;

    const updateParams = async () => {
      await Tone.loaded();

      if (osc1Ref.current) {
        osc1Ref.current.detune.value = params.osc1Detune;
      }
      if (osc2Ref.current) {
        osc2Ref.current.detune.value = params.osc2Detune;
      }
      if (subOscRef.current) {
        subOscRef.current.volume.value = Tone.gainToDb(params.subLevel);
      }
      if (filterRef.current) {
        filterRef.current.frequency.value = params.filterCutoff;
        filterRef.current.Q.value = params.filterResonance;
      }
    };

    updateParams();
  }, [params, isAudioStarted]);

  const startAudio = async () => {
    if (isAudioStarted) return;
    await Tone.start();
    setIsAudioStarted(true);
  };

  const noteOn = (noteNumber: number) => {
    if (!isAudioStarted || !osc1Ref.current || !osc2Ref.current || !subOscRef.current || !ampRef.current) {
      return;
    }

    if (activeNotesRef.current.size === 0) {
      // Attack
      ampRef.current.gain.rampTo(0.5, 0.01);
    }

    const freq = getFrequency(noteNumber);

    osc1Ref.current.frequency.value = freq;
    osc2Ref.current.frequency.value = freq;
    // Sub oscillator is one octave down
    const subFreq = Tone.Frequency(freq).transpose(-12).toFrequency();
    subOscRef.current.frequency.value = subFreq;

    activeNotesRef.current.add(noteNumber);
  };

  const noteOff = (noteNumber: number) => {
    if (!isAudioStarted) return;

    activeNotesRef.current.delete(noteNumber);

    if (activeNotesRef.current.size === 0 && ampRef.current) {
      // Release
      ampRef.current.gain.rampTo(0, 0.1);
    }
  };

  return {
    isAudioStarted,
    startAudio,
    noteOn,
    noteOff,
  };
}

export type { MonoSynthProps, SynthParams };
