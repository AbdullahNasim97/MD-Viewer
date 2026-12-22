import { CommandDefinition, CommandExecutionContext, Keybinding, WhenContext } from './types';
import { BUILT_IN_COMMANDS } from './commands';
import { DEFAULT_KEYBINDINGS } from './defaultKeybindings';
import { isMac, normalizeChord } from './keyCodes';
import { evaluateWhenClause, getWhenSpecificity } from './whenContext';

export const activeChord = (binding: Keybinding) =>
  normalizeChord(isMac && binding.mac ? binding.mac : binding.keyChord);

/** Contexts overlap unless one requires what the other forbids */
function canOverlap(a = '', b = ''): boolean {
  const clauses = (when: string) => when.split('&&').map((c) => c.trim()).filter(Boolean);
  const opposite = (c: string) => (c.startsWith('!') ? c.slice(1) : `!${c}`);
  return !clauses(a).some((clause) => clauses(b).includes(opposite(clause)));
}

export class CommandRegistry {
  private commands = new Map<string, CommandDefinition>();

  constructor(commands: CommandDefinition[], private readonly keybindings: Keybinding[]) {
    commands.forEach((command) => this.commands.set(command.id, command));
  }

  getCommand(id: string) {
    return this.commands.get(id);
  }

  getAllCommands(): CommandDefinition[] {
    return [...this.commands.values()];
  }

  getKeybindings(): Keybinding[] {
    return [...this.keybindings];
  }

  /** Other bindings on the same chord that are equally specific, so neither clearly wins */
  detectConflicts(binding: Keybinding): Keybinding[] {
    return this.keybindings.filter(
      (other) =>
        other.id !== binding.id &&
        activeChord(other) === activeChord(binding) &&
        getWhenSpecificity(other.when) === getWhenSpecificity(binding.when) &&
        canOverlap(other.when, binding.when)
    );
  }

  /** The most specific binding for a chord in this context, ignoring commands that do not exist */
  resolveBinding(chord: string, context: WhenContext): Keybinding | null {
    const target = normalizeChord(chord);
    const matches = this.keybindings.filter(
      (b) => activeChord(b) === target && this.commands.has(b.commandId) && evaluateWhenClause(b.when, context)
    );
    matches.sort((a, b) => getWhenSpecificity(b.when) - getWhenSpecificity(a.when));
    return matches[0] ?? null;
  }

  async dispatch(commandId: string, context: CommandExecutionContext): Promise<boolean> {
    try {
      const command = this.commands.get(commandId);
      await command?.run(context);
      return command !== undefined;
    } catch (err) {
      console.error(`Command ${commandId} failed:`, err);
      return false;
    }
  }
}

export const commandRegistry = new CommandRegistry(BUILT_IN_COMMANDS, DEFAULT_KEYBINDINGS);
