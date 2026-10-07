import {
  CommandDefinition,
  CommandExecutionContext,
  Keybinding,
  WhenContext,
} from './types';
import { DEFAULT_KEYBINDINGS } from './defaultKeybindings';
import { normalizeChord, isMac } from './keyCodes';
import { evaluateWhenClause, getWhenSpecificity } from './whenContext';

export class CommandRegistry {
  private commands: Map<string, CommandDefinition> = new Map();
  private keybindings: Keybinding[] = [];

  constructor() {
    this.registerDefaultCommands();
    this.loadKeybindings();
  }

  // Register an executable command definition
  public registerCommand(cmd: CommandDefinition) {
    this.commands.set(cmd.id, cmd);
  }

  public getCommand(id: string): CommandDefinition | undefined {
    return this.commands.get(id);
  }

  public getAllCommands(): CommandDefinition[] {
    return Array.from(this.commands.values());
  }

  public getKeybindings(): Keybinding[] {
    return [...this.keybindings];
  }

  // Load keybindings from localStorage or fall back to defaults
  public loadKeybindings() {
    try {
      const saved = localStorage.getItem('luminamd_custom_keybindings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.keybindings = parsed;
          return;
        }
      }
    } catch {}
    this.keybindings = [...DEFAULT_KEYBINDINGS];
  }

  // Save customized keybindings
  public saveCustomKeybindings(bindings: Keybinding[]) {
    this.keybindings = bindings;
    try {
      localStorage.setItem('luminamd_custom_keybindings', JSON.stringify(bindings));
    } catch {}
  }

  public resetToDefaults() {
    this.keybindings = [...DEFAULT_KEYBINDINGS];
    try {
      localStorage.removeItem('luminamd_custom_keybindings');
    } catch {}
  }

  /**
   * Detects if a key chord conflicts with existing bindings in overlapping contexts
   */
  public detectConflicts(chord: string, when?: string, ignoreBindingId?: string): Keybinding[] {
    const targetChord = normalizeChord(chord);
    const conflicts: Keybinding[] = [];

    for (const b of this.keybindings) {
      if (ignoreBindingId && b.id === ignoreBindingId) continue;
      const bChord = normalizeChord(isMac && b.mac ? b.mac : b.keyChord);
      if (bChord === targetChord) {
        // Check for when-clause overlap: if either is unconditional or they share conditions
        if (!when || !b.when || when === b.when || when.includes(b.when) || b.when.includes(when)) {
          conflicts.push(b);
        }
      }
    }

    return conflicts;
  }

  /**
   * Finds the best matching command for a normalized chord in the current context
   */
  public resolveBinding(chord: string, context: WhenContext): Keybinding | null {
    const normalizedTarget = normalizeChord(chord);

    // Filter matching chord and matching 'when' condition
    const matches: Keybinding[] = [];
    for (const binding of this.keybindings) {
      const activeChord = normalizeChord(isMac && binding.mac ? binding.mac : binding.keyChord);
      if (activeChord === normalizedTarget) {
        if (evaluateWhenClause(binding.when, context)) {
          matches.push(binding);
        }
      }
    }

    if (matches.length === 0) return null;
    if (matches.length === 1) return matches[0];

    // If multiple bindings match, sort by specificity
    matches.sort((a, b) => getWhenSpecificity(b.when) - getWhenSpecificity(a.when));
    return matches[0];
  }

  /**
   * Dispatches command by ID with context
   */
  public async dispatch(commandId: string, context: CommandExecutionContext): Promise<boolean> {
    const cmd = this.commands.get(commandId);
    if (!cmd) {
      console.warn(`[CommandRegistry] Command not found: ${commandId}`);
      return false;
    }

    try {
      await cmd.run(context);
      return true;
    } catch (err) {
      console.error(`[CommandRegistry] Error executing command ${commandId}:`, err);
      return false;
    }
  }

  // ==========================================
  // Default Built-in Command Implementations
  // ==========================================
  private registerDefaultCommands() {
    // 1. File Management
    this.registerCommand({
      id: 'workbench.action.files.save',
      title: 'File: Save',
      category: 'File',
      run: async (ctx) => { await ctx.saveCurrentDocument(false); },
    });
    this.registerCommand({
      id: 'workbench.action.files.saveAs',
      title: 'File: Save As...',
      category: 'File',
      run: async (ctx) => { await ctx.saveCurrentDocument(true); },
    });
    this.registerCommand({
      id: 'workbench.action.files.openFile',
      title: 'File: Open File...',
      category: 'File',
      run: async (ctx) => {
        // The dialog allows multi-select and resolves to an array of files (or null)
        const files = await window.electronAPI?.openFileDialog();
        files?.forEach((file) => ctx.openDocument(file));
      },
    });
    this.registerCommand({
      id: 'workbench.action.quickOpen',
      title: 'Go to File / Quick Open',
      category: 'Navigation',
      run: (ctx) => ctx.setActiveModal('commandPalette'),
    });
    this.registerCommand({
      id: 'workbench.action.files.newUntitledFile',
      title: 'File: New File',
      category: 'File',
      run: (ctx) => ctx.createNewDocument(),
    });
    this.registerCommand({
      id: 'workbench.action.closeActiveEditor',
      title: 'View: Close Tab',
      category: 'View',
      run: (ctx) => ctx.closeTab(ctx.activeDocument.id),
    });
    this.registerCommand({
      id: 'workbench.action.closeAllEditors',
      title: 'View: Close All Tabs',
      category: 'View',
      run: (ctx) => ctx.closeOtherTabs(''),
    });
    this.registerCommand({
      id: 'workbench.action.files.copyPathOfActiveFile',
      title: 'File: Copy Path of Active File',
      category: 'File',
      run: (ctx) => {
        if (ctx.activeDocument.path) {
          navigator.clipboard.writeText(ctx.activeDocument.path);
        }
      },
    });

    // 2. Undo / Redo
    this.registerCommand({
      id: 'undo',
      title: 'Edit: Undo',
      category: 'Edit',
      run: (ctx) => ctx.undo(),
    });
    this.registerCommand({
      id: 'redo',
      title: 'Edit: Redo',
      category: 'Edit',
      run: (ctx) => ctx.redo(),
    });

    // 3. Basic Editing (Lines, Text manipulation)
    this.registerCommand({
      id: 'editor.action.deleteLines',
      title: 'Edit: Delete Line',
      category: 'Edit',
      run: (ctx) => {
        const textarea = ctx.editorTextarea;
        if (!textarea) return;
        const val = textarea.value;
        const pos = textarea.selectionStart;
        const lineStart = val.lastIndexOf('\n', pos - 1) + 1;
        let lineEnd = val.indexOf('\n', pos);
        if (lineEnd === -1) lineEnd = val.length;
        else lineEnd += 1; // remove trailing newline

        const nextVal = val.substring(0, lineStart) + val.substring(lineEnd);
        ctx.updateActiveContent(nextVal);
        setTimeout(() => {
          textarea.focus();
          textarea.selectionStart = textarea.selectionEnd = lineStart;
        }, 0);
      },
    });

    this.registerCommand({
      id: 'editor.action.insertLineAfter',
      title: 'Edit: Insert Line Below',
      category: 'Edit',
      run: (ctx) => {
        const textarea = ctx.editorTextarea;
        if (!textarea) return;
        const val = textarea.value;
        const pos = textarea.selectionStart;
        let lineEnd = val.indexOf('\n', pos);
        if (lineEnd === -1) lineEnd = val.length;

        const nextVal = val.substring(0, lineEnd) + '\n' + val.substring(lineEnd);
        ctx.updateActiveContent(nextVal);
        setTimeout(() => {
          textarea.focus();
          textarea.selectionStart = textarea.selectionEnd = lineEnd + 1;
        }, 0);
      },
    });

    this.registerCommand({
      id: 'editor.action.insertLineBefore',
      title: 'Edit: Insert Line Above',
      category: 'Edit',
      run: (ctx) => {
        const textarea = ctx.editorTextarea;
        if (!textarea) return;
        const val = textarea.value;
        const pos = textarea.selectionStart;
        const lineStart = val.lastIndexOf('\n', pos - 1) + 1;

        const nextVal = val.substring(0, lineStart) + '\n' + val.substring(lineStart);
        ctx.updateActiveContent(nextVal);
        setTimeout(() => {
          textarea.focus();
          textarea.selectionStart = textarea.selectionEnd = lineStart;
        }, 0);
      },
    });

    this.registerCommand({
      id: 'expandLineSelection',
      title: 'Selection: Expand Line Selection',
      category: 'Selection',
      run: (ctx) => {
        const textarea = ctx.editorTextarea;
        if (!textarea) return;
        const val = textarea.value;
        const pos = textarea.selectionStart;
        const lineStart = val.lastIndexOf('\n', pos - 1) + 1;
        let lineEnd = val.indexOf('\n', pos);
        if (lineEnd === -1) lineEnd = val.length;

        textarea.focus();
        textarea.selectionStart = lineStart;
        textarea.selectionEnd = lineEnd;
      },
    });

    this.registerCommand({
      id: 'editor.action.trimTrailingWhitespace',
      title: 'Edit: Trim Trailing Whitespace',
      category: 'Edit',
      run: (ctx) => {
        const textarea = ctx.editorTextarea;
        if (!textarea) return;
        const lines = textarea.value.split('\n').map((l) => l.trimEnd());
        ctx.updateActiveContent(lines.join('\n'));
      },
    });

    // 4. Search & Replace
    this.registerCommand({
      id: 'actions.find',
      title: 'Search: Find',
      category: 'Search',
      run: (ctx) => ctx.setIsSearchOpen((prev) => !prev),
    });
    this.registerCommand({
      id: 'editor.action.startFindReplaceAction',
      title: 'Search: Replace',
      category: 'Search',
      run: (ctx) => ctx.setIsSearchOpen(true),
    });

    // 5. Views & Displays
    this.registerCommand({
      id: 'workbench.action.splitEditor',
      title: 'View: Toggle Split Studio',
      category: 'View',
      run: (ctx) => ctx.setViewMode('split'),
    });
    this.registerCommand({
      id: 'workbench.action.focusFirstEditorGroup',
      title: 'View: Switch to Split Studio',
      category: 'View',
      run: (ctx) => ctx.setViewMode('split'),
    });
    this.registerCommand({
      id: 'workbench.action.focusSecondEditorGroup',
      title: 'View: Switch to Source Editor',
      category: 'View',
      run: (ctx) => ctx.setViewMode('source'),
    });
    this.registerCommand({
      id: 'workbench.action.focusThirdEditorGroup',
      title: 'View: Switch to Continuous Reader',
      category: 'View',
      run: (ctx) => ctx.setViewMode('continuous'),
    });
    this.registerCommand({
      id: 'workbench.action.toggleSidebarVisibility',
      title: 'View: Toggle Sidebar',
      category: 'View',
      run: (ctx) => ctx.setIsRightPanelOpen((prev) => !prev),
    });
    this.registerCommand({
      id: 'workbench.action.zoomIn',
      title: 'View: Zoom In',
      category: 'View',
      run: (ctx) => ctx.setZoomLevel((z) => Math.min(z + 10, 200)),
    });
    this.registerCommand({
      id: 'workbench.action.zoomOut',
      title: 'View: Zoom Out',
      category: 'View',
      run: (ctx) => ctx.setZoomLevel((z) => Math.max(z - 10, 40)),
    });
    this.registerCommand({
      id: 'workbench.action.zoomReset',
      title: 'View: Reset Zoom',
      category: 'View',
      run: (ctx) => ctx.setZoomLevel(100),
    });

    // 6. Navigation & Modals
    this.registerCommand({
      id: 'workbench.action.showCommands',
      title: 'Help: Show All Commands (Command Palette)',
      category: 'Help',
      run: (ctx) => ctx.setActiveModal('commandPalette'),
    });
    this.registerCommand({
      id: 'workbench.action.openSettings',
      title: 'Preferences: Open Settings',
      category: 'Preferences',
      run: (ctx) => ctx.setActiveModal('settings' as any),
    });
    this.registerCommand({
      id: 'workbench.action.openGlobalKeybindings',
      title: 'Preferences: Open Keyboard Shortcuts',
      category: 'Preferences',
      run: (ctx) => ctx.setActiveModal('shortcuts'),
    });
    this.registerCommand({
      id: 'workbench.actions.view.problems',
      title: 'View: Show Diagnostics Panel',
      category: 'View',
      run: (ctx) => ctx.setActiveModal('diagnostics' as any),
    });
    this.registerCommand({
      id: 'workbench.action.tasks.build',
      title: 'Tasks: Build / Recompile Document',
      category: 'Tasks',
      run: (ctx) => {
        if (ctx.recompileDocument) {
          ctx.recompileDocument();
        }
      },
    });

    // 7. Rich Formatting Commands
    this.registerCommand({
      id: 'editor.action.formatBold',
      title: 'Format: Toggle Bold',
      category: 'Format',
      run: (ctx) => {
        const isLatex = ctx.activeDocument.name.endsWith('.tex') || ctx.activeDocument.content.includes('\\documentclass');
        if (isLatex) {
          ctx.insertTextAtCursor('\\textbf{bold text}', { prefix: '\\textbf{', suffix: '}' });
        } else {
          ctx.insertTextAtCursor('**bold text**', { prefix: '**', suffix: '**' });
        }
      },
    });

    this.registerCommand({
      id: 'editor.action.formatItalic',
      title: 'Format: Toggle Italic',
      category: 'Format',
      run: (ctx) => {
        const isLatex = ctx.activeDocument.name.endsWith('.tex') || ctx.activeDocument.content.includes('\\documentclass');
        if (isLatex) {
          ctx.insertTextAtCursor('\\textit{italic text}', { prefix: '\\textit{', suffix: '}' });
        } else {
          ctx.insertTextAtCursor('*italic text*', { prefix: '*', suffix: '*' });
        }
      },
    });

    this.registerCommand({
      id: 'editor.action.formatUnderline',
      title: 'Format: Toggle Underline',
      category: 'Format',
      run: (ctx) => {
        const isLatex = ctx.activeDocument.name.endsWith('.tex') || ctx.activeDocument.content.includes('\\documentclass');
        if (isLatex) {
          ctx.insertTextAtCursor('\\underline{underlined text}', { prefix: '\\underline{', suffix: '}' });
        } else {
          ctx.insertTextAtCursor('<u>underlined text</u>', { prefix: '<u>', suffix: '</u>' });
        }
      },
    });

    this.registerCommand({
      id: 'editor.action.formatCode',
      title: 'Format: Toggle Inline Code',
      category: 'Format',
      run: (ctx) => {
        const isLatex = ctx.activeDocument.name.endsWith('.tex') || ctx.activeDocument.content.includes('\\documentclass');
        if (isLatex) {
          ctx.insertTextAtCursor('\\texttt{code}', { prefix: '\\texttt{', suffix: '}' });
        } else {
          ctx.insertTextAtCursor('`code`', { prefix: '`', suffix: '`' });
        }
      },
    });

    // 8. Insert Dialog Actions
    this.registerCommand({
      id: 'editor.action.insertTable',
      title: 'Insert: Table...',
      category: 'Insert',
      run: (ctx) => ctx.setActiveModal('table'),
    });

    this.registerCommand({
      id: 'editor.action.insertImage',
      title: 'Insert: Image...',
      category: 'Insert',
      run: (ctx) => ctx.setActiveModal('image'),
    });

    this.registerCommand({
      id: 'editor.action.insertEquation',
      title: 'Insert: Math Equation...',
      category: 'Insert',
      run: (ctx) => ctx.setActiveModal('math'),
    });

    this.registerCommand({
      id: 'editor.action.insertSymbol',
      title: 'Insert: Symbol Palette...',
      category: 'Insert',
      run: (ctx) => ctx.setActiveModal('symbol'),
    });

    this.registerCommand({
      id: 'editor.action.insertLink',
      title: 'Insert: Link...',
      category: 'Insert',
      run: (ctx) => ctx.setActiveModal('link'),
    });

    // 9. Document Conversion & Language Mode
    this.registerCommand({
      id: 'workbench.action.editor.changeLanguageMode',
      title: 'Document: Convert Between Markdown and LaTeX...',
      category: 'Document',
      run: (ctx) => ctx.setActiveModal('convert'),
    });
  }
}

// Global singleton instance
export const commandRegistry = new CommandRegistry();
