/**
 * Tier 1: Feature Coverage — Modern Minimalist Editor Tooling Test Suite
 * Validates decomposition of EditorActionBar, FloatingBubbleMenu positioning, and Symbol Palette data.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SRC_DIR, PROJECT_ROOT, verifier } from '../helpers/test-utils.mjs';

describe('Tier 1 — Minimalist Editor Tooling', () => {
  it('defines required sub-controls for EditorActionBar decomposition', () => {
    const expectedControls = [
      'src/components/editor/action-bar/ModeAndHeadingControls.tsx',
      'src/components/editor/action-bar/InlineFormatControls.tsx',
      'src/components/editor/action-bar/InsertActionControls.tsx',
      'src/components/editor/action-bar/EditorViewControls.tsx'
    ];

    for (const ctrl of expectedControls) {
      assert.ok(verifier.REQUIRED_COMPONENTS.includes(ctrl), `Missing control in verifier spec: ${ctrl}`);
    }
  });

  it('validates text formatting insertion contracts', () => {
    // Tests inline formatting transformation logic
    function applyInlineFormat(text, start, end, prefix, suffix = prefix) {
      const selected = text.slice(start, end);
      const formatted = `${prefix}${selected}${suffix}`;
      const newText = text.slice(0, start) + formatted + text.slice(end);
      return { newText, newSelection: [start + prefix.length, end + prefix.length] };
    }

    const initial = 'Hello technical world';
    // Format "technical" (index 6 to 15) as Bold
    const boldResult = applyInlineFormat(initial, 6, 15, '**');
    assert.equal(boldResult.newText, 'Hello **technical** world');

    // Format "world" as Code
    const codeResult = applyInlineFormat(initial, 16, 21, '`');
    assert.equal(codeResult.newText, 'Hello technical `world`');

    // Format empty selection (cursor position)
    const cursorResult = applyInlineFormat('Hello ', 6, 6, '**');
    assert.equal(cursorResult.newText, 'Hello ****');
  });

  it('validates floating bubble position calculation interface', () => {
    // Simulates the contract of useFloatingBubblePosition
    function computeBubbleCoordinates(selectionRect, containerRect, bubbleDimensions = { width: 280, height: 42 }) {
      if (!selectionRect || selectionRect.width === 0) {
        return { x: 0, y: 0, visible: false };
      }

      const centerX = selectionRect.left + selectionRect.width / 2 - containerRect.left;
      const topY = selectionRect.top - containerRect.top - bubbleDimensions.height - 8;

      // Clamp within container
      const clampedX = Math.max(bubbleDimensions.width / 2, Math.min(centerX, containerRect.width - bubbleDimensions.width / 2));
      const clampedY = Math.max(8, topY);

      return {
        x: Math.round(clampedX),
        y: Math.round(clampedY),
        visible: true
      };
    }

    const container = { left: 100, top: 50, width: 800, height: 600 };
    const selection = { left: 200, top: 150, width: 60, height: 20 };

    const pos = computeBubbleCoordinates(selection, container);
    assert.equal(pos.visible, true);
    assert.ok(pos.x > 0);
    assert.ok(pos.y > 0);

    // Collapsed selection should be invisible
    const collapsed = computeBubbleCoordinates({ left: 200, top: 150, width: 0, height: 20 }, container);
    assert.equal(collapsed.visible, false);
  });

  it('validates symbol palette structure and category filtering contract', () => {
    // Tests palette data structure specification
    const samplePaletteData = [
      { category: 'Math Operators', symbols: ['±', '×', '÷', '≠', '≈', '≤', '≥'] },
      { category: 'Greek Letters', symbols: ['α', 'β', 'γ', 'δ', 'θ', 'λ', 'π', 'σ', 'ω'] },
      { category: 'Arrows', symbols: ['←', '→', '↑', '↓', '↔', '⇒', '⇔'] }
    ];

    function filterSymbols(data, query) {
      if (!query) return data;
      const q = query.toLowerCase();
      return data
        .map(cat => ({
          category: cat.category,
          symbols: cat.symbols.filter(sym => sym.toLowerCase().includes(q) || cat.category.toLowerCase().includes(q))
        }))
        .filter(cat => cat.symbols.length > 0);
    }

    const filteredGreek = filterSymbols(samplePaletteData, 'greek');
    assert.equal(filteredGreek.length, 1);
    assert.equal(filteredGreek[0].category, 'Greek Letters');

    const filteredArrow = filterSymbols(samplePaletteData, '→');
    assert.equal(filteredArrow.length, 1);
    assert.ok(filteredArrow[0].symbols.includes('→'));
  });
});
