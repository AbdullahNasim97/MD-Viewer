import React from 'react';
import { resolveColor } from '../symbols';
import type { CommandCall, CommandTable } from './types';

type Render = CommandTable[string];
/** Gives several command names the same rendering */
export const each = (names: string[], render: Render): CommandTable => Object.fromEntries(names.map((name) => [name, render]));

const code = ({ text }: CommandCall) => <code className="font-mono text-[0.92em]">{text()}</code>;

export const TEXT_COMMANDS: CommandTable = {
  ...each(['textit', 'emph', 'textsl'], ({ text }) => <em>{text()}</em>),
  ...each(['underline', 'uline', 'ul'], ({ text }) => <u>{text()}</u>),
  ...each(['sout', 'st'], ({ text }) => <del>{text()}</del>),
  ...each(['textrm', 'textnormal', 'textup', 'textmd', 'mbox', 'hbox', 'text', 'fnm', 'sur'], ({ text }) => text()),
  ...each(['newline', 'linebreak'], ({ reader }) => {
    reader.optional();
    return <br />;
  }),
  textbf: ({ text }) => <strong className="font-bold">{text()}</strong>,
  texttt: code,
  path: code,
  textsc: ({ text }) => <span style={{ fontVariant: 'small-caps' }}>{text()}</span>,
  textsf: ({ text }) => <span className="font-sans">{text()}</span>,
  textsubscript: ({ text }) => <sub>{text()}</sub>,
  textsuperscript: ({ text }) => <sup>{text()}</sup>,
  hl: ({ text }) => <mark className="bg-yellow-200 dark:bg-yellow-500/30 text-inherit px-0.5">{text()}</mark>,
  textcolor: ({ reader, text }) => {
    reader.optional();
    const color = resolveColor(reader.mandatory());
    return <span style={{ color }}>{text()}</span>;
  },
  verb: ({ reader, starred }) => {
    const source = reader.verbatim();
    return <code className="font-mono text-[0.92em] whitespace-pre">{starred ? source.replace(/ /g, '␣') : source}</code>;
  },
};
