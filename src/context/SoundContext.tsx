import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  isSoundMuted,
  playSound,
  setSoundMuted,
  subscribeSoundMuted,
  toggleSoundMuted,
} from '../audio/soundEngine';

interface SoundContextValue {
  muted: boolean;
  setMuted: (muted: boolean) => void;
  toggleMuted: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  muted: false,
  setMuted: () => {},
  toggleMuted: () => {},
});

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [muted, setMutedState] = useState<boolean>(() => isSoundMuted());

  useEffect(() => subscribeSoundMuted(setMutedState), []);

  const setMuted = (next: boolean) => {
    setSoundMuted(next);
  };

  const toggleMuted = () => {
    const next = toggleSoundMuted();
    if (!next) {
      playSound('select');
    }
  };

  return (
    <SoundContext.Provider value={{ muted, setMuted, toggleMuted }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
