import { WhenContext } from './types';

/**
 * Evaluates a boolean 'when' expression against the active application context.
 * Supports identifiers, negation (!), and logical AND (&&).
 *
 * Examples:
 *   evaluateWhenClause('editorTextFocus', ctx)
 *   evaluateWhenClause('!modalVisible && editorTextFocus', ctx)
 *   evaluateWhenClause('isLatex', ctx)
 */
export function evaluateWhenClause(when: string | undefined, ctx: WhenContext): boolean {
  if (!when || !when.trim()) {
    return true;
  }

  // Split clauses by '&&'
  const subClauses = when.split('&&').map((s) => s.trim()).filter(Boolean);

  for (const clause of subClauses) {
    const isNegated = clause.startsWith('!');
    const key = isNegated ? clause.substring(1).trim() : clause;

    let value = false;
    if (key in ctx) {
      value = Boolean((ctx as any)[key]);
    } else {
      // Unknown context property defaults to false
      value = false;
    }

    if (isNegated && value) {
      return false;
    }
    if (!isNegated && !value) {
      return false;
    }
  }

  return true;
}

/**
 * Calculates specificity score of a 'when' clause to resolve shortcut collisions.
 * Clauses with more conditions have higher specificity.
 */
export function getWhenSpecificity(when?: string): number {
  if (!when || !when.trim()) return 0;
  return when.split('&&').length;
}
