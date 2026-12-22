import { CommandDefinition } from '../types';
import { DIALOG_COMMANDS } from './dialogCommands';
import { EDIT_COMMANDS } from './editCommands';
import { FILE_COMMANDS } from './fileCommands';
import { VIEW_COMMANDS } from './viewCommands';

export const BUILT_IN_COMMANDS: CommandDefinition[] = [
  ...FILE_COMMANDS,
  ...EDIT_COMMANDS,
  ...VIEW_COMMANDS,
  ...DIALOG_COMMANDS,
];
