import { eventToChord, normalizeChord } from './keyCodes';

export interface ChordResult {
  isHandled: boolean;
  isComplete: boolean;
  fullChord: string | null;
  statusText: string | null;
}

export type ChordStatusListener = (statusText: string | null) => void;

export class ChordStateMachine {
  private firstChord: string | null = null;
  private timeoutId: any = null;
  private listeners: Set<ChordStatusListener> = new Set();
  private chordPrefixes: Set<string> = new Set();

  constructor(prefixes: string[] = ['Ctrl+K', 'Meta+K']) {
    prefixes.forEach((p) => this.chordPrefixes.add(normalizeChord(p)));
  }

  public setPrefixes(prefixes: string[]) {
    this.chordPrefixes = new Set(prefixes.map(normalizeChord));
  }

  public onStatusChange(listener: ChordStatusListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(status: string | null) {
    this.listeners.forEach((fn) => fn(status));
  }

  public reset() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    this.firstChord = null;
    this.notify(null);
  }

  public processEvent(e: KeyboardEvent): ChordResult {
    const chord = eventToChord(e);
    if (!chord) {
      // Modifier key alone (e.g. Shift, Ctrl) - don't reset state machine
      return { isHandled: false, isComplete: false, fullChord: null, statusText: null };
    }

    const normalized = normalizeChord(chord);

    // 1. If currently waiting for the second key of a chord
    if (this.firstChord) {
      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }

      const fullChord = `${this.firstChord} ${normalized}`;
      this.firstChord = null;
      this.notify(null);

      return {
        isHandled: true,
        isComplete: true,
        fullChord,
        statusText: null,
      };
    }

    // 2. If idle, check if this chord is a registered prefix
    if (this.chordPrefixes.has(normalized)) {
      this.firstChord = normalized;
      const statusText = `(${normalized}) was pressed. Waiting for second key of chord...`;
      this.notify(statusText);

      // Auto-reset after 2.5 seconds if second key is never pressed
      this.timeoutId = setTimeout(() => {
        this.reset();
      }, 2500);

      return {
        isHandled: true,
        isComplete: false,
        fullChord: null,
        statusText,
      };
    }

    // 3. Normal single chord
    return {
      isHandled: false,
      isComplete: true,
      fullChord: normalized,
      statusText: null,
    };
  }
}
