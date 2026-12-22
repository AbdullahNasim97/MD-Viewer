export interface SymbolGroup {
  category: string;
  /** Each symbol followed by the name it is found by */
  symbols: readonly (readonly [symbol: string, name: string])[];
}

export const SYMBOLS: SymbolGroup[] = [
  {
    category: 'Math & Logic',
    symbols: [
      ['±', 'Plus-minus'], ['×', 'Multiplication'], ['÷', 'Division'], ['≠', 'Not equal'], ['≈', 'Approximately equal'],
      ['≤', 'Less than or equal'], ['≥', 'Greater than or equal'], ['∞', 'Infinity'], ['∑', 'Summation'], ['∏', 'Product'],
      ['√', 'Square root'], ['∂', 'Partial derivative'], ['∫', 'Integral'], ['∝', 'Proportional to'], ['∈', 'Element of'],
      ['∉', 'Not element of'], ['∩', 'Intersection'], ['∪', 'Union'], ['⊂', 'Subset of'], ['⊆', 'Subset of or equal to'],
      ['∀', 'For all'], ['∃', 'There exists'], ['∅', 'Empty set'], ['°', 'Degree'],
    ],
  },
  {
    category: 'Greek Alphabet',
    symbols: [
      ['α', 'Alpha'], ['β', 'Beta'], ['γ', 'Gamma'], ['δ', 'Delta'], ['ε', 'Epsilon'], ['ζ', 'Zeta'], ['η', 'Eta'], ['θ', 'Theta'],
      ['ι', 'Iota'], ['κ', 'Kappa'], ['λ', 'Lambda'], ['μ', 'Mu'], ['ν', 'Nu'], ['ξ', 'Xi'], ['π', 'Pi'], ['ρ', 'Rho'],
      ['σ', 'Sigma'], ['τ', 'Tau'], ['υ', 'Upsilon'], ['φ', 'Phi'], ['χ', 'Chi'], ['ψ', 'Psi'], ['ω', 'Omega'],
      ['Δ', 'Delta (Capital)'], ['Ω', 'Omega (Capital)'],
    ],
  },
  {
    category: 'Arrows & Direction',
    symbols: [
      ['←', 'Left arrow'], ['→', 'Right arrow'], ['↑', 'Up arrow'], ['↓', 'Down arrow'], ['↔', 'Left-right arrow'],
      ['↕', 'Up-down arrow'], ['⇐', 'Left double arrow'], ['⇒', 'Right double arrow'], ['⇔', 'Left-right double arrow'],
      ['➔', 'Heavy right arrow'], ['⇄', 'Rightwards arrow over leftwards'], ['↺', 'Anticlockwise open circle arrow'],
      ['↻', 'Clockwise open circle arrow'],
    ],
  },
  {
    category: 'Typography & Legal',
    symbols: [
      ['©', 'Copyright'], ['®', 'Registered trademark'], ['™', 'Trademark'], ['§', 'Section'], ['¶', 'Pilcrow / Paragraph'],
      ['•', 'Bullet'], ['‣', 'Triangular bullet'], ['–', 'En dash'], ['—', 'Em dash'], ['…', 'Horizontal ellipsis'],
      ['‘', 'Left single quote'], ['’', 'Right single quote'], ['“', 'Left double quote'], ['”', 'Right double quote'],
      ['«', 'Left double angle quote'], ['»', 'Right double angle quote'], ['†', 'Dagger'], ['‡', 'Double dagger'],
    ],
  },
  {
    category: 'Currency',
    symbols: [
      ['$', 'Dollar'], ['€', 'Euro'], ['£', 'Pound sterling'], ['¥', 'Yen'], ['₹', 'Indian rupee'], ['¢', 'Cent'], ['₩', 'Won'],
      ['₿', 'Bitcoin'], ['₱', 'Peso'], ['₺', 'Turkish lira'],
    ],
  },
  {
    category: 'Geometric Shapes',
    symbols: [
      ['■', 'Black square'], ['□', 'White square'], ['▲', 'Black up-pointing triangle'], ['△', 'White up-pointing triangle'],
      ['▼', 'Black down-pointing triangle'], ['▽', 'White down-pointing triangle'], ['◆', 'Black diamond'], ['◇', 'White diamond'],
      ['●', 'Black circle'], ['○', 'White circle'], ['★', 'Black star'], ['☆', 'White star'],
    ],
  },
];
