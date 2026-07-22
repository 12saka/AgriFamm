import { useEffect, useRef } from 'react';

type KeyCombo = string;

export function useKeyboardShortcut(
  combo: KeyCombo,
  callback: (e: KeyboardEvent) => void
) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Basic parser for combo strings like 'Ctrl+K', 'Escape', 'Shift+?'
      const keys = combo.toLowerCase().split('+');
      
      const ctrlRequired = keys.includes('ctrl') || keys.includes('cmd');
      const shiftRequired = keys.includes('shift');
      const altRequired = keys.includes('alt');
      const key = keys[keys.length - 1];

      const ctrlPressed = event.ctrlKey || event.metaKey;
      const shiftPressed = event.shiftKey;
      const altPressed = event.altKey;

      if (
        ctrlRequired === ctrlPressed &&
        shiftRequired === shiftPressed &&
        altRequired === altPressed &&
        event.key.toLowerCase() === key
      ) {
        callbackRef.current(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [combo]);
}
