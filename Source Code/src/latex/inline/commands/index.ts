import { BOX_COMMANDS } from './boxCommands';
import { FRONT_MATTER_COMMANDS } from './frontMatterCommands';
import { REFERENCE_COMMANDS } from './referenceCommands';
import { TEXT_COMMANDS } from './textCommands';
import type { CommandTable } from './types';
import { UNIT_COMMANDS } from './unitCommands';

/** Inline commands with a rendering of their own */
export const INLINE_COMMANDS: CommandTable = {
  ...TEXT_COMMANDS,
  ...BOX_COMMANDS,
  ...REFERENCE_COMMANDS,
  ...UNIT_COMMANDS,
  ...FRONT_MATTER_COMMANDS,
};
