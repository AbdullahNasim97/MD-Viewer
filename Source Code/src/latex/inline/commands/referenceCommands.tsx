import React from 'react';
import { openExternalLink } from '../../../utils/openExternalLink';
import { isSafeUrl } from '../../../utils/safeUrl';
import { each } from './textCommands';
import type { CommandCall, CommandTable } from './types';

const LINK = 'text-blue-700 dark:text-blue-300 hover:underline';
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

interface JumpProps {
  to: string;
  missing?: string;
  onNavigate?: (id: string) => void;
  children: React.ReactNode;
}

/** A link to another place in the preview */
const Jump: React.FC<JumpProps> = ({ to, missing, onNavigate, children }) => {
  const jump = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(to)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    onNavigate?.(to);
  };
  return <a href={`#${to}`} onClick={jump} className={missing ? 'font-bold' : LINK} title={missing}>{children}</a>;
};

const web = (url: string, className: string, children: React.ReactNode) => (
  <a
    href={isSafeUrl(url) ? url : undefined}
    className={className}
    onClick={(e) => {
      e.preventDefault();
      openExternalLink(url);
    }}
  >
    {children}
  </a>
);

/** In an address, `\%` and `\_` stand for the character itself */
const address = ({ reader }: CommandCall) => reader.mandatory().trim().replace(/\\([%#&_{}~])/g, '$1');

const reference = ({ name, reader, doc, onNavigate }: CommandCall) => {
  const key = reader.mandatory().trim();
  const entry = doc.symbolTable.get(key);
  const value = !entry ? '??' : name === 'pageref' ? entry.page ?? 1 : entry.number;
  const prefix = entry && /^(?:autoref|[cC]ref)$/.test(name) ? `${capitalize(entry.type)} ` : '';
  return (
    <Jump to={key} missing={entry ? undefined : `Undefined reference: ${key}`} onNavigate={onNavigate}>
      {name === 'eqref' ? `(${value})` : `${prefix}${value}`}
    </Jump>
  );
};

const citation = ({ reader, doc }: CommandCall) => {
  const first = reader.optional();
  const note = reader.optional() ?? first;
  const keys = reader.mandatory().split(',').map((key) => key.trim()).filter(Boolean);
  const links = keys.map((key, i) => {
    const found = doc.references.find((ref) => ref.key === key);
    return (
      <React.Fragment key={key}>
        {i > 0 && ', '}
        <Jump to={`ref-${key}`} missing={found ? undefined : `Undefined citation: ${key}`}>{found?.number ?? '?'}</Jump>
      </React.Fragment>
    );
  });
  return <span>[{links}{note ? `, ${note}` : ''}]</span>;
};

export const REFERENCE_COMMANDS: CommandTable = {
  ...each(['ref', 'autoref', 'cref', 'Cref', 'eqref', 'pageref'], reference),
  ...each(['cite', 'citep', 'citet', 'parencite', 'textcite', 'autocite', 'citealp'], citation),
  ...each(['url', 'nolinkurl'], (call) => {
    const url = address(call);
    return web(url, `${LINK} font-mono text-[0.9em] break-all`, url);
  }),
  href: (call) => web(address(call), LINK, call.text()),
  // The parser numbers footnotes across the document and leaves \footnotemark[n]
  footnotemark: ({ reader }) => {
    const number = reader.optional();
    return number ? <sup><Jump to={`fn-${number}`}>{number}</Jump></sup> : null;
  },
  footnote: ({ reader }) => {
    reader.optional();
    reader.mandatory();
    return null;
  },
};
