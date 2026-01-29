"use client";

import React from "react";
import { Piano, KeyboardShortcuts, MidiNumbers } from "react-piano";
import "react-piano/dist/styles.css";

interface PianoProps {
  noteOn: (noteNumber: number) => void;
  noteOff: (noteNumber: number) => void;
  disabled?: boolean;
}

export default function PianoKeyboard({ noteOn, noteOff, disabled = false }: PianoProps) {
  const firstNote = MidiNumbers.fromNote("c3");
  const lastNote = MidiNumbers.fromNote("c5");

  const keyboardShortcuts = KeyboardShortcuts.create({
    firstNote: firstNote,
    lastNote: lastNote,
    keyboardConfig: KeyboardShortcuts.HOME_ROW,
  });

  return (
    <div className={`select-none ${disabled ? "opacity-50 pointer-events-none" : ""}`}>
      <Piano
        playNote={noteOn}
        stopNote={noteOff}
        width={800}
        noteRange={{
          first: firstNote,
          last: lastNote,
        }}
        keyboardShortcuts={keyboardShortcuts}
        disabled={disabled}
      />
    </div>
  );
}
