import React from 'react';
import { formatUnit } from '../units';
import { each } from './textCommands';
import type { CommandCall, CommandTable } from './types';

const acronym = ({ doc, reader }: CommandCall) => doc.acronyms.get(reader.mandatory().trim());

/** siunitx quantities and glossary acronyms */
export const UNIT_COMMANDS: CommandTable = {
  ...each(['SI', 'qty'], ({ reader }) => {
    reader.optional();
    const value = reader.mandatory();
    return `${value}\u00A0${formatUnit(reader.mandatory())}`;
  }),
  ...each(['si', 'unit'], ({ reader }) => {
    reader.optional();
    return formatUnit(reader.mandatory());
  }),
  num: ({ reader }) => {
    reader.optional();
    return reader.mandatory();
  },
  ...each(['gls', 'glspl', 'Gls', 'acrshort', 'acs'], (call) => {
    const entry = acronym(call);
    return entry ? <abbr title={entry.long} className="no-underline">{entry.short}</abbr> : null;
  }),
  ...each(['acrlong', 'acl'], (call) => acronym(call)?.long ?? null),
  ...each(['acrfull', 'acf'], (call) => {
    const entry = acronym(call);
    return entry ? `${entry.long} (${entry.short})` : null;
  }),
};
