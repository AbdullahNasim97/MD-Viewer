const BUILT_IN = { page: 1, chapter: 0, section: 0, subsection: 0, subsubsection: 0, equation: 0, figure: 0, table: 0, footnote: 0 };

/** Applies counter commands and writes the values where \the<name> and \value{name} ask for them */
export function applyCounters(text: string): string {
  const counters = new Map<string, number>(Object.entries(BUILT_IN));
  const withoutCommands = text.replace(
    /\\(newcounter|setcounter|addtocounter|stepcounter)\{([^}]+)\}(?:\{(-?\d+)\})?/g,
    (_all, command: string, name: string, amount = '0') => {
      const current = counters.get(name) ?? 0;
      const next = { newcounter: 0, setcounter: Number(amount), addtocounter: current + Number(amount), stepcounter: current + 1 }[command]!;
      counters.set(name, next);
      return '';
    }
  );
  return withoutCommands
    .replace(/\\the([a-zA-Z]+)/g, (all, name: string) => String(counters.get(name) ?? all))
    .replace(/\\value\{([^}]+)\}/g, (_all, name: string) => String(counters.get(name) ?? 0));
}
