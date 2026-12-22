import React from 'react';
import { parseDimension } from '../dimensions';
import { resolveColor } from '../symbols';
import { each } from './textCommands';
import type { CommandTable } from './types';

const FRAME = 'inline-block border border-current px-1';

export const BOX_COMMANDS: CommandTable = {
  ...each(['fbox', 'boxed'], ({ text }) => <span className={FRAME}>{text()}</span>),
  ...each(['framebox', 'makebox'], ({ name, reader, text }) => {
    reader.optional();
    reader.optional();
    return <span className={name === 'framebox' ? FRAME : ''}>{text()}</span>;
  }),
  parbox: ({ reader, text }) => {
    reader.optional();
    const width = parseDimension(reader.mandatory());
    return <span className="inline-block align-top" style={{ width }}>{text()}</span>;
  },
  colorbox: ({ reader, text }) => {
    reader.optional();
    const backgroundColor = resolveColor(reader.mandatory());
    return <span className="px-1" style={{ backgroundColor }}>{text()}</span>;
  },
  fcolorbox: ({ reader, text }) => {
    const borderColor = resolveColor(reader.mandatory());
    const backgroundColor = resolveColor(reader.mandatory());
    return <span className="inline-block px-1 border" style={{ borderColor, backgroundColor }}>{text()}</span>;
  },
  rotatebox: ({ reader, text }) => {
    reader.optional();
    const degrees = parseFloat(reader.mandatory()) || 0;
    return <span className="inline-block" style={{ transform: `rotate(${-degrees}deg)` }}>{text()}</span>;
  },
  scalebox: ({ reader, text }) => {
    const factor = parseFloat(reader.mandatory()) || 1;
    reader.optional();
    return <span className="inline-block" style={{ transform: `scale(${factor})` }}>{text()}</span>;
  },
  raisebox: ({ reader, text }) => {
    const lift = parseDimension(reader.mandatory());
    reader.optional();
    reader.optional();
    return <span className="relative inline-block" style={{ top: lift.startsWith('-') ? lift.slice(1) : `-${lift}` }}>{text()}</span>;
  },
  rule: ({ reader }) => {
    reader.optional();
    const width = parseDimension(reader.mandatory());
    const height = parseDimension(reader.mandatory());
    return <span className="inline-block bg-current align-middle" style={{ width, height }} />;
  },
  hspace: ({ reader }) => <span className="inline-block" style={{ width: parseDimension(reader.mandatory()) }} />,
  hrulefill: () => <span className="inline-block w-16 border-b border-current align-middle mx-1" />,
  dotfill: () => <span className="inline-block w-16 border-b border-dotted border-current align-middle mx-1" />,
};
