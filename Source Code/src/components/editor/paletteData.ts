export interface PaletteItem {
  display: string;
  code: string;
  name: string;
}

export interface PaletteCategory {
  category: string;
  items: PaletteItem[];
}

export const PALETTE_DATA: PaletteCategory[] = [
  {
    category: 'Greek Letters',
    items: [
      { display: 'α', code: '\\alpha', name: 'alpha' },
      { display: 'β', code: '\\beta', name: 'beta' },
      { display: 'γ', code: '\\gamma', name: 'gamma' },
      { display: 'δ', code: '\\delta', name: 'delta' },
      { display: 'ε', code: '\\epsilon', name: 'epsilon' },
      { display: 'θ', code: '\\theta', name: 'theta' },
      { display: 'λ', code: '\\lambda', name: 'lambda' },
      { display: 'μ', code: '\\mu', name: 'mu' },
      { display: 'π', code: '\\pi', name: 'pi' },
      { display: 'σ', code: '\\sigma', name: 'sigma' },
      { display: 'ω', code: '\\omega', name: 'omega' },
      { display: 'Δ', code: '\\Delta', name: 'Delta' },
      { display: 'Σ', code: '\\Sigma', name: 'Sigma' },
      { display: 'Ω', code: '\\Omega', name: 'Omega' },
    ],
  },
  {
    category: 'Math Operators & Relations',
    items: [
      { display: '±', code: '\\pm', name: 'plus-minus' },
      { display: '×', code: '\\times', name: 'times' },
      { display: '÷', code: '\\div', name: 'divide' },
      { display: '·', code: '\\cdot', name: 'center dot' },
      { display: '≤', code: '\\le', name: 'less than equal' },
      { display: '≥', code: '\\ge', name: 'greater than equal' },
      { display: '≠', code: '\\ne', name: 'not equal' },
      { display: '≈', code: '\\approx', name: 'approx' },
      { display: '≡', code: '\\equiv', name: 'equivalent' },
      { display: '°', code: '^\\circ', name: 'degree' },
    ],
  },
  {
    category: 'Calculus, Sums & Templates',
    items: [
      { display: 'a/b', code: '\\frac{a}{b}', name: 'fraction' },
      { display: '√x', code: '\\sqrt{x}', name: 'square root' },
      { display: '∫', code: '\\int_{a}^{b} f(x)\\,dx', name: 'definite integral' },
      { display: '∑', code: '\\sum_{i=1}^{n}', name: 'summation' },
      { display: '∏', code: '\\prod_{i=1}^{n}', name: 'product' },
      { display: 'lim', code: '\\lim_{x \\to \\infty}', name: 'limit' },
      { display: '∂', code: '\\partial', name: 'partial derivative' },
      { display: '∞', code: '\\infty', name: 'infinity' },
    ],
  },
  {
    category: 'Sets, Logic & Arrows',
    items: [
      { display: '∈', code: '\\in', name: 'element of' },
      { display: '∉', code: '\\notin', name: 'not element of' },
      { display: '⊂', code: '\\subset', name: 'subset' },
      { display: '∪', code: '\\cup', name: 'union' },
      { display: '∩', code: '\\cap', name: 'intersection' },
      { display: '∅', code: '\\emptyset', name: 'empty set' },
      { display: '→', code: '\\rightarrow', name: 'right arrow' },
      { display: '⇒', code: '\\Rightarrow', name: 'implies' },
    ],
  },
];
