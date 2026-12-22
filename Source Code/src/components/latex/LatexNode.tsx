import React from 'react';
import type { LatexNodeType } from '../../latex/types';
import { Algorithm, Proof, Theorem } from './LatexAcademic';
import { Figure, WrapFigure } from './LatexFloat';
import { PageBreak } from './LatexFootnotes';
import { List } from './LatexList';
import { AbstractBlock, CodeListing, Columns, Diagram, Minipage, QuoteBlock, VerseBlock } from './LatexStructure';
import { Table } from './LatexTable';
import { Heading, MarginNote, MathBlock, RunInHeading, TextBlock } from './LatexText';
import { Glossary, IndexList, ListOfFigures, ListOfTables, TableOfContents } from './LatexTOC';
import type { NodeViewProps } from './nodeView';

const VIEWS: Record<LatexNodeType, React.FC<NodeViewProps>> = {
  part: Heading,
  chapter: Heading,
  section: Heading,
  subsection: Heading,
  subsubsection: Heading,
  paragraph: RunInHeading,
  subparagraph: RunInHeading,
  text: TextBlock,
  frame: TextBlock,
  marginpar: MarginNote,
  abstract: AbstractBlock,
  quote: QuoteBlock,
  verse: VerseBlock,
  list: List,
  math: MathBlock,
  theorem: Theorem,
  proof: Proof,
  algorithm: Algorithm,
  code: CodeListing,
  diagram: Diagram,
  figure: Figure,
  wrapfigure: WrapFigure,
  table: Table,
  minipage: Minipage,
  multicols: Columns,
  pagebreak: PageBreak,
  toc: TableOfContents,
  lof: ListOfFigures,
  lot: ListOfTables,
  index: IndexList,
  glossary: Glossary,
};

/** Shows one parsed block */
export const LatexNode = React.memo(function LatexNode(props: NodeViewProps) {
  const View = VIEWS[props.el.type];
  return <View {...props} />;
});
