import React, { createContext, useContext, useEffect, useState } from 'react';

export type SimpleTextScale = 'normal' | 'large' | 'xlarge';

interface SimpleModeContextValue {
  simpleMode: boolean;
  setSimpleMode: (next: boolean) => void;
  toggleSimpleMode: () => void;
  textScale: SimpleTextScale;
  setTextScale: (scale: SimpleTextScale) => void;
  focusOneMonth: boolean;
  setFocusOneMonth: (next: boolean) => void;
}

const STORAGE_KEY = 'luach:simple-mode:v1';

interface StoredSimplePrefs {
  simpleMode: boolean;
  textScale: SimpleTextScale;
  focusOneMonth: boolean;
}

function readStoredPrefs(): StoredSimplePrefs {
  if (typeof window === 'undefined') {
    return { simpleMode: false, textScale: 'large', focusOneMonth: true };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { simpleMode: false, textScale: 'large', focusOneMonth: true };
    const parsed = JSON.parse(raw) as Partial<StoredSimplePrefs>;
    return {
      simpleMode: Boolean(parsed.simpleMode),
      textScale:
        parsed.textScale === 'normal' ||
        parsed.textScale === 'large' ||
        parsed.textScale === 'xlarge'
          ? parsed.textScale
          : 'large',
      focusOneMonth: parsed.focusOneMonth !== false,
    };
  } catch {
    return { simpleMode: false, textScale: 'large', focusOneMonth: true };
  }
}

const SimpleModeContext = createContext<SimpleModeContextValue | null>(null);

export function SimpleModeProvider({ children }: { children: React.ReactNode }) {
  const initial = readStoredPrefs();
  const [simpleMode, setSimpleMode] = useState<boolean>(initial.simpleMode);
  const [textScale, setTextScale] = useState<SimpleTextScale>(initial.textScale);
  const [focusOneMonth, setFocusOneMonth] = useState<boolean>(initial.focusOneMonth);

  useEffect(() => {
    const root = document.documentElement;
    if (simpleMode) {
      root.classList.add('simple-mode');
      root.setAttribute('data-simple-scale', textScale);
    } else {
      root.classList.remove('simple-mode');
      root.removeAttribute('data-simple-scale');
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ simpleMode, textScale, focusOneMonth })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [simpleMode, textScale, focusOneMonth]);

  const toggleSimpleMode = () => setSimpleMode((v) => !v);

  return (
    <SimpleModeContext.Provider
      value={{
        simpleMode,
        setSimpleMode,
        toggleSimpleMode,
        textScale,
        setTextScale,
        focusOneMonth,
        setFocusOneMonth,
      }}
    >
      {children}
    </SimpleModeContext.Provider>
  );
}

export function useSimpleMode(): SimpleModeContextValue {
  const ctx = useContext(SimpleModeContext);
  if (!ctx) {
    throw new Error('useSimpleMode must be used within a SimpleModeProvider');
  }
  return ctx;
}
