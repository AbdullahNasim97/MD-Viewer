import React from 'react';
import { formatInlineLatex } from '../../latex/latexStyler';
import type { FloatIndexItem } from '../../latex/types';
import { NodeViewProps, sourceProps } from './nodeView';

interface Entry {
  target?: string;
  label?: string;
  text: string;
  page?: number;
  level?: number;
}

const ContentsList: React.FC<{ title: string; entries: Entry[]; node: NodeViewProps }> = ({ title, entries, node }) => (
  <nav {...sourceProps(node)} aria-label={title} className="my-6 text-xs">
    <h2 className="mb-2.5 text-lg font-bold text-left text-neutral-950 dark:text-neutral-100">{title}</h2>
    {entries.map(({ target, label, text, page = 1, level = 1 }, i) => (
      <a
        key={i}
        href={target && `#${target}`}
        onClick={(e) => {
          e.preventDefault();
          if (target) document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
        style={{ paddingLeft: `${level - 1}rem` }}
        className={`flex items-baseline gap-2 py-0.5 text-left ${level === 1 ? 'font-semibold' : ''} ${target ? 'hover:underline' : ''}`}
      >
        <span>{label && <span className="mr-2">{label}</span>}{formatInlineLatex(text, node.doc)}</span>
        <span className="flex-1 border-b border-dotted border-neutral-400" />
        <span>{page}</span>
      </a>
    ))}
  </nav>
);

export const TableOfContents: React.FC<NodeViewProps> = (props) => (
  <ContentsList
    title="Contents"
    node={props}
    entries={props.doc.tocItems.map(({ id, numberPrefix, title, page, level }) => ({ target: id, label: numberPrefix, text: title, page, level }))}
  />
);

const floats = (items: FloatIndexItem[]): Entry[] => items.map(({ id, number, caption, page }) => ({ target: id, label: String(number), text: caption, page }));

export const ListOfFigures: React.FC<NodeViewProps> = (props) => (
  <ContentsList title="List of Figures" node={props} entries={floats(props.doc.figuresList)} />
);

export const ListOfTables: React.FC<NodeViewProps> = (props) => (
  <ContentsList title="List of Tables" node={props} entries={floats(props.doc.tablesList)} />
);

export const IndexList: React.FC<NodeViewProps> = (props) => (
  <section {...sourceProps(props)} className="my-6">
    <h2 className="mb-2.5 text-xl font-bold text-left text-neutral-950 dark:text-neutral-100">Index</h2>
    <ul className="columns-2 gap-8 text-xs text-left">
      {props.doc.indexEntries.map((entry, i) => <li key={i} className="py-0.5">{formatInlineLatex(entry, props.doc)}</li>)}
    </ul>
  </section>
);

export const Glossary: React.FC<NodeViewProps> = (props) => (
  <section {...sourceProps(props)} className="my-6">
    <h2 className="mb-2.5 text-xl font-bold text-left text-neutral-950 dark:text-neutral-100">Glossary</h2>
    <dl className="text-xs text-left space-y-1">
      {[...props.doc.acronyms.values()].map(({ short, long }) => (
        <div key={short}><dt className="inline font-bold mr-2">{short}</dt><dd className="inline">{long}</dd></div>
      ))}
    </dl>
  </section>
);
