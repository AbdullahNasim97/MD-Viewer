const UNITS: Record<string, string> = {
  meter: 'm', metre: 'm', second: 's', gram: 'g', kilogram: 'kg', ampere: 'A', kelvin: 'K',
  mole: 'mol', candela: 'cd', hertz: 'Hz', newton: 'N', pascal: 'Pa', joule: 'J', watt: 'W',
  volt: 'V', ohm: 'Ω', coulomb: 'C', farad: 'F', tesla: 'T', liter: 'L', litre: 'L',
  byte: 'B', bit: 'bit', percent: '%', degree: '°', celsius: '°C', degreeCelsius: '°C',
  minute: 'min', hour: 'h', day: 'd', electronvolt: 'eV',
  kilo: 'k', mega: 'M', giga: 'G', tera: 'T', milli: 'm', micro: 'µ', nano: 'n', pico: 'p', centi: 'c',
  per: '/', squared: '²', cubed: '³', cubic: '³', square: '²',
};

/** Renders siunitx unit macros such as `\kilo\meter\per\second` as plain text. */
export function formatUnit(unit: string): string {
  return unit
    .replace(/\\([a-zA-Z]+)/g, (_m, name: string) => UNITS[name] ?? name)
    .replace(/\^\{?2\}?/g, '²')
    .replace(/\^\{?3\}?/g, '³')
    .replace(/\s+/g, '')
    .replace(/\.(?=[A-Za-zµΩ°])/g, '·');
}
