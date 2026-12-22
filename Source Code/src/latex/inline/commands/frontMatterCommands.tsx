import React from 'react';
import { each } from './textCommands';
import type { CommandTable } from './types';

/** Author and address commands of IEEEtran, acmart, llncs, elsarticle and sn-jnl */
export const FRONT_MATTER_COMMANDS: CommandTable = {
  IEEEauthorblockN: ({ text }) => <span className="block font-semibold">{text()}</span>,
  IEEEauthorblockA: ({ text }) => <span className="block text-xs italic leading-snug">{text()}</span>,
  // Address parts are listed with commas between them
  ...each(
    ['institution', 'department', 'orgdiv', 'orgname', 'orgaddress', 'street', 'city', 'state', 'postcode', 'country'],
    ({ text }) => <span className="after:content-[',_'] last:after:content-none">{text()}</span>
  ),
  ...each(['inst', 'affilmark'], ({ text }) => <sup>{text()}</sup>),
  ...each(['email', 'ead'], ({ reader, text }) => {
    reader.optional();
    return <span className="block font-mono text-[0.85em]">{text()}</span>;
  }),
  ...each(['corref', 'fnref', 'tnoteref', 'orcid', 'orcidID'], ({ reader }) => {
    reader.optional();
    reader.mandatory();
    return null;
  }),
  today: ({ doc }) => doc.date || new Date().toLocaleDateString(undefined, { dateStyle: 'long' }),
};
