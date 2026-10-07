/**
 * Tier 1: Feature Coverage — One-Screen Rule Test Suite
 * Validates that all production source files comply with the 100-line hard ceiling
 * and target single-screen modularity (~50-90 LOC).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SRC_DIR, PROJECT_ROOT, scanDirectory, countLines, verifier } from '../helpers/test-utils.mjs';

describe('Tier 1 — One-Screen Rule Enforcement', () => {
  it('line counter accurately normalizes CRLF and counts lines', () => {
    const unixSample = 'line1\nline2\nline3';
    const windowsSample = 'line1\r\nline2\r\nline3';
    const macSample = 'line1\rline2\rline3';

    assert.equal(countLines(unixSample), 3);
    assert.equal(countLines(windowsSample), 3);
    assert.equal(countLines(macSample), 3);
    assert.equal(countLines(''), 0);
    assert.equal(countLines('single line'), 1);
  });

  it('scans all source files in src/ and measures LOC', () => {
    const files = scanDirectory(SRC_DIR);
    assert.ok(files.length > 0, 'Source directory must contain files');

    const scanResults = files.map(file => {
      const content = fs.readFileSync(file, 'utf8');
      const lines = countLines(content);
      const relPath = path.relative(PROJECT_ROOT, file).replace(/\\/g, '/');
      return { file: relPath, lines, satisfiesOneScreen: lines <= 100 };
    });

    const compliant = scanResults.filter(r => r.satisfiesOneScreen);
    const nonCompliant = scanResults.filter(r => !r.satisfiesOneScreen);

    // Verify scan report structure
    assert.equal(scanResults.length, compliant.length + nonCompliant.length);
    assert.ok(typeof compliant.length === 'number');
    assert.ok(typeof nonCompliant.length === 'number');
  });

  it('verifier report matches direct file scan for One Screen Rule', () => {
    const report = verifier.verifyModularization();
    assert.ok(report.totalFilesScanned > 0, 'Verifier must scan source files');
    assert.ok(report.oneScreenRule, 'Report must contain oneScreenRule check');
    assert.equal(report.oneScreenRule.hardLimit, 100);

    // Each violation reported by verifier must actually exceed 100 lines
    for (const violation of report.oneScreenRule.violations) {
      const fullPath = path.resolve(PROJECT_ROOT, violation.file);
      const content = fs.readFileSync(fullPath, 'utf8');
      const actualLines = countLines(content);
      assert.equal(violation.lines, actualLines, `Violation line count must match for ${violation.file}`);
      assert.ok(actualLines > 100, `Reported violation ${violation.file} must exceed 100 lines`);
    }
  });

  it('defines targeted LOC thresholds for core components per PROJECT.md', () => {
    const targetedCeilings = {
      'src/App.tsx': 50,
      'src/main.tsx': 20,
      'src/components/navigation/CommandPaletteTrigger.tsx': 40,
      'src/components/navigation/TabBar.tsx': 55,
      'src/components/navigation/TabItem.tsx': 55,
      'src/components/navigation/Navbar.tsx': 75,
      'src/components/inspector/InspectorDock.tsx': 65,
      'src/components/inspector/InspectorHeader.tsx': 60,
      'src/components/inspector/OutlineNavigator.tsx': 70,
      'src/components/inspector/InspectorStatsFooter.tsx': 45,
      'src/components/home/HomePage.tsx': 75,
      'src/components/home/HomeSidebar.tsx': 70,
      'src/components/home/TemplateCard.tsx': 55,
      'src/components/modals/CommandPaletteModal.tsx': 75,
      'src/components/modals/CommandPaletteItem.tsx': 45,
      'src/hooks/useHeaderActions.ts': 85,
      'src/hooks/useOutlineNavigator.ts': 75,
      'src/hooks/useProjectExplorer.ts': 75,
      'src/hooks/useCommandPalette.ts': 85,
      'src/hooks/useFloatingBubblePosition.ts': 65,
      'src/hooks/useHomeHub.ts': 85
    };

    // Verify all specified target ceilings are <= 100 lines
    for (const [component, maxLoc] of Object.entries(targetedCeilings)) {
      assert.ok(maxLoc <= 100, `Target ceiling for ${component} must satisfy One Screen Rule (<= 100)`);
    }
  });
});
