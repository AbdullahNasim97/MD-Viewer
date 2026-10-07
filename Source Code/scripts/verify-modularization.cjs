/**
 * verify-modularization.cjs
 * Automated Architectural Verifier for Lumina Document Studio
 *
 * Enforces:
 * 1. One Screen Rule: Every file in src/ <= 100 lines (target 50-90 LOC).
 * 2. Zero Ribbon Invariant: No files in src/components/ribbon/, no RibbonTab / WordRibbon imports or state.
 * 3. Deprecated Files Absent: FileContextHub.tsx and RightSidePanel.tsx must not exist.
 * 4. Required New Components Present: Verified presence of all decoupled components & custom hooks.
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.resolve(PROJECT_ROOT, 'src');

const REQUIRED_COMPONENTS = [
  // Navigation Subsystem
  'src/components/navigation/CommandPaletteTrigger.tsx',
  'src/components/navigation/TabItem.tsx',
  'src/components/navigation/TabContextMenu.tsx',
  'src/components/navigation/ThemeDropdown.tsx',
  'src/components/navigation/ExportDropdown.tsx',
  // Editor Subsystem
  'src/components/editor/action-bar/ModeAndHeadingControls.tsx',
  'src/components/editor/action-bar/InlineFormatControls.tsx',
  'src/components/editor/action-bar/InsertActionControls.tsx',
  'src/components/editor/action-bar/EditorViewControls.tsx',
  'src/components/editor/FloatingBubbleMenu.tsx',
  'src/components/editor/paletteData.ts',
  // Inspector Dock Subsystem
  'src/components/inspector/InspectorDock.tsx',
  'src/components/inspector/InspectorHeader.tsx',
  'src/components/inspector/OutlineNavigator.tsx',
  'src/components/inspector/InspectorStatsFooter.tsx',
  'src/components/inspector/ProjectExplorer.tsx',
  'src/components/inspector/ProjectTreeNode.tsx',
  // Home Hub Subsystem
  'src/components/home/HomeSidebar.tsx',
  'src/components/home/QuickStartGrid.tsx',
  'src/components/home/TemplateCard.tsx',
  // Modals Subsystem
  'src/components/modals/CommandPaletteModal.tsx',
  'src/components/modals/CommandPaletteItem.tsx',
  // Domain Hooks
  'src/hooks/useHeaderActions.ts',
  'src/hooks/useOutlineNavigator.ts',
  'src/hooks/useProjectExplorer.ts',
  'src/hooks/useCommandPalette.ts',
  'src/hooks/useFloatingBubblePosition.ts',
  'src/hooks/useHomeHub.ts'
];

const DEPRECATED_FILES = [
  'src/components/navigation/FileContextHub.tsx',
  'src/components/workspace/RightSidePanel.tsx'
];

const RIBBON_TOKENS = [
  'WordRibbon',
  'HomeRibbonTab',
  'InsertRibbonTab',
  'ReviewRibbonTab',
  'ViewRibbonTab',
  'RibbonTab'
];

const IGNORED_EXTENSIONS = new Set(['.ico', '.png', '.jpg', '.jpeg', '.woff', '.woff2', '.ttf', '.eot']);

function getAllFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (!IGNORED_EXTENSIONS.has(ext)) {
        arrayOfFiles.push(fullPath);
      }
    }
  }
  return arrayOfFiles;
}

function countLines(content) {
  if (!content) return 0;
  // Normalize Windows CRLF to LF
  const normalized = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return normalized.split('\n').length;
}

function verifyModularization(options = {}) {
  const root = options.projectRoot || PROJECT_ROOT;
  const src = options.srcDir || path.resolve(root, 'src');

  const results = {
    timestamp: new Date().toISOString(),
    totalFilesScanned: 0,
    oneScreenRule: {
      passed: true,
      hardLimit: 100,
      violations: []
    },
    zeroRibbonInvariant: {
      passed: true,
      ribbonDirFiles: [],
      tokenViolations: []
    },
    deprecatedFiles: {
      passed: true,
      found: []
    },
    requiredComponents: {
      passed: true,
      missing: [],
      present: []
    }
  };

  const allSrcFiles = getAllFiles(src);
  results.totalFilesScanned = allSrcFiles.length;

  // 1. One Screen Rule
  for (const filePath of allSrcFiles) {
    const relPath = path.relative(root, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = countLines(content);

    if (lines > 100) {
      results.oneScreenRule.violations.push({
        file: relPath,
        lines,
        excess: lines - 100
      });
    }
  }
  results.oneScreenRule.passed = results.oneScreenRule.violations.length === 0;

  // 2. Zero Ribbon Invariant
  const ribbonDir = path.resolve(src, 'components', 'ribbon');
  if (fs.existsSync(ribbonDir)) {
    const ribbonFiles = getAllFiles(ribbonDir);
    for (const rf of ribbonFiles) {
      const relPath = path.relative(root, rf).replace(/\\/g, '/');
      results.zeroRibbonInvariant.ribbonDirFiles.push(relPath);
    }
  }

  for (const filePath of allSrcFiles) {
    const relPath = path.relative(root, filePath).replace(/\\/g, '/');
    // Skip checking ribbon tokens in the deprecated ribbon dir itself if files are listed there
    if (relPath.startsWith('src/components/ribbon/')) continue;

    const content = fs.readFileSync(filePath, 'utf8');
    for (const token of RIBBON_TOKENS) {
      const regex = new RegExp(`\\b${token}\\b`, 'g');
      const matches = content.match(regex);
      if (matches) {
        results.zeroRibbonInvariant.tokenViolations.push({
          file: relPath,
          token,
          count: matches.length
        });
      }
    }

    // Check specific context state tokens
    if (relPath === 'src/context/ViewerContext.tsx' || relPath === 'src/types/index.ts') {
      const stateTokens = ['ribbonTab', 'setRibbonTab'];
      for (const st of stateTokens) {
        if (content.includes(st)) {
          results.zeroRibbonInvariant.tokenViolations.push({
            file: relPath,
            token: st,
            count: 1
          });
        }
      }
    }
  }

  results.zeroRibbonInvariant.passed =
    results.zeroRibbonInvariant.ribbonDirFiles.length === 0 &&
    results.zeroRibbonInvariant.tokenViolations.length === 0;

  // 3. Deprecated Files Absent
  for (const depFile of DEPRECATED_FILES) {
    const fullDepPath = path.resolve(root, depFile);
    if (fs.existsSync(fullDepPath)) {
      results.deprecatedFiles.found.push(depFile);
    }
  }
  results.deprecatedFiles.passed = results.deprecatedFiles.found.length === 0;

  // 4. Required New Components Present
  for (const reqFile of REQUIRED_COMPONENTS) {
    const fullReqPath = path.resolve(root, reqFile);
    if (fs.existsSync(fullReqPath)) {
      results.requiredComponents.present.push(reqFile);
    } else {
      results.requiredComponents.missing.push(reqFile);
    }
  }
  results.requiredComponents.passed = results.requiredComponents.missing.length === 0;

  results.allPassed =
    results.oneScreenRule.passed &&
    results.zeroRibbonInvariant.passed &&
    results.deprecatedFiles.passed &&
    results.requiredComponents.passed;

  return results;
}

function printReport(results) {
  console.log('\n======================================================');
  console.log('   LUMINA ARCHITECTURAL MODULARIZATION VERIFIER       ');
  console.log('======================================================');
  console.log(`Timestamp: ${results.timestamp}`);
  console.log(`Total Source Files Scanned: ${results.totalFilesScanned}\n`);

  // 1. One Screen Rule
  console.log('--- 1. ONE SCREEN RULE (Hard Limit <= 100 LOC) ---');
  if (results.oneScreenRule.passed) {
    console.log('  [PASS] All scanned files satisfy the One Screen Rule (<= 100 lines).');
  } else {
    console.log(`  [FAIL] ${results.oneScreenRule.violations.length} files exceed 100 lines:`);
    const sorted = [...results.oneScreenRule.violations].sort((a, b) => b.lines - a.lines);
    for (const v of sorted.slice(0, 15)) {
      console.log(`    - ${v.file}: ${v.lines} lines (+${v.excess} over limit)`);
    }
    if (sorted.length > 15) {
      console.log(`    ... and ${sorted.length - 15} more files.`);
    }
  }

  // 2. Zero Ribbon Invariant
  console.log('\n--- 2. ZERO RIBBON INVARIANT ---');
  if (results.zeroRibbonInvariant.passed) {
    console.log('  [PASS] Zero ribbon files and zero ribbon tokens found.');
  } else {
    console.log('  [FAIL] Legacy ribbon artifacts detected:');
    if (results.zeroRibbonInvariant.ribbonDirFiles.length > 0) {
      console.log(`    Directory src/components/ribbon/ contains ${results.zeroRibbonInvariant.ribbonDirFiles.length} files:`);
      for (const rf of results.zeroRibbonInvariant.ribbonDirFiles) {
        console.log(`      - ${rf}`);
      }
    }
    if (results.zeroRibbonInvariant.tokenViolations.length > 0) {
      console.log(`    Ribbon tokens detected in source:`);
      for (const tv of results.zeroRibbonInvariant.tokenViolations.slice(0, 10)) {
        console.log(`      - ${tv.file}: "${tv.token}" (${tv.count} occurrence(s))`);
      }
    }
  }

  // 3. Deprecated Files
  console.log('\n--- 3. DEPRECATED FILES RETIREMENT ---');
  if (results.deprecatedFiles.passed) {
    console.log('  [PASS] All deprecated files have been cleanly deleted.');
  } else {
    console.log(`  [FAIL] ${results.deprecatedFiles.found.length} deprecated file(s) still present:`);
    for (const df of results.deprecatedFiles.found) {
      console.log(`    - ${df}`);
    }
  }

  // 4. Required Components
  console.log('\n--- 4. REQUIRED MODULAR COMPONENTS ---');
  console.log(`  Present: ${results.requiredComponents.present.length}/${REQUIRED_COMPONENTS.length}`);
  if (results.requiredComponents.passed) {
    console.log('  [PASS] All required modular components and hooks exist.');
  } else {
    console.log(`  [FAIL] ${results.requiredComponents.missing.length} required component(s) missing:`);
    for (const mf of results.requiredComponents.missing) {
      console.log(`    - ${mf}`);
    }
  }

  console.log('\n======================================================');
  if (results.allPassed) {
    console.log('  OVERALL RESULT: [PASS] ARCHITECTURE COMPLIANT       ');
  } else {
    console.log('  OVERALL RESULT: [FAIL] ARCHITECTURAL VIOLATIONS     ');
  }
  console.log('======================================================\n');
}

function cli() {
  const args = process.argv.slice(2);
  const isSummary = args.includes('--summary') || args.includes('--report-only');
  const isJson = args.includes('--json');

  const results = verifyModularization();

  if (isJson) {
    console.log(JSON.stringify(results, null, 2));
    process.exit(results.allPassed || isSummary ? 0 : 1);
  }

  printReport(results);

  if (isSummary) {
    process.exit(0);
  }

  process.exit(results.allPassed ? 0 : 1);
}

if (require.main === module) {
  cli();
}

module.exports = {
  verifyModularization,
  countLines,
  REQUIRED_COMPONENTS,
  DEPRECATED_FILES,
  RIBBON_TOKENS
};
