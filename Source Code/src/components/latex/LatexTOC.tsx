import React from 'react';
import { ParsedLatexDocument, TOCItem, FloatIndexItem } from '../../latex/types';

export const TableOfContentsRenderer: React.FC<{
  items: TOCItem[];
}> = ({ items }) => {
  return (
    <div className="my-5 p-4 border border-black/30 dark:border-gray-600 bg-gray-50/50 dark:bg-[#12151d] break-inside-avoid">
      <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-center border-b border-black/20 dark:border-gray-600 pb-1 mb-3">
        Contents
      </h3>
      <div className="space-y-1 text-xs">
        {items.map((item, tIdx) => (
          <div
            key={tIdx}
            style={{ paddingLeft: `${(item.level - 1) * 1}rem` }}
            className="flex items-center justify-between hover:underline cursor-pointer py-0.5"
            onClick={() => {
              const target = document.getElementById(item.id);
              if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            <span>
              <span className="font-bold mr-1.5">{item.numberPrefix}</span>
              {item.title}
            </span>
            <span className="border-b border-dotted border-gray-400 flex-1 mx-2" />
            <span className="font-serif text-xs text-gray-600 dark:text-gray-400 font-normal">
              {item.page || 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ListOfFiguresRenderer: React.FC<{
  figures: FloatIndexItem[];
}> = ({ figures }) => {
  return (
    <div className="my-5 p-4 border border-black/30 dark:border-gray-600 bg-gray-50/50 dark:bg-[#12151d] break-inside-avoid">
      <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-center border-b border-black/20 dark:border-gray-600 pb-1 mb-3">
        List of Figures
      </h3>
      <div className="space-y-1 text-xs">
        {figures.map((fig, fIdx) => (
          <div
            key={fIdx}
            className="flex items-center justify-between hover:underline cursor-pointer py-0.5"
            onClick={() => {
              const target = document.getElementById(fig.id);
              if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            <span>
              <strong className="mr-1.5">Fig. {fig.number}:</strong> {fig.caption}
            </span>
            <span className="border-b border-dotted border-gray-400 flex-1 mx-2" />
            <span className="font-serif text-xs text-gray-600 dark:text-gray-400 font-normal">
              {fig.page || 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ListOfTablesRenderer: React.FC<{
  tables: FloatIndexItem[];
}> = ({ tables }) => {
  return (
    <div className="my-5 p-4 border border-black/30 dark:border-gray-600 bg-gray-50/50 dark:bg-[#12151d] break-inside-avoid">
      <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-center border-b border-black/20 dark:border-gray-600 pb-1 mb-3">
        List of Tables
      </h3>
      <div className="space-y-1 text-xs">
        {tables.map((tab, tIdx) => (
          <div
            key={tIdx}
            className="flex items-center justify-between hover:underline cursor-pointer py-0.5"
            onClick={() => {
              const target = document.getElementById(tab.id);
              if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            <span>
              <strong className="mr-1.5">Table {tab.number}:</strong> {tab.caption}
            </span>
            <span className="border-b border-dotted border-gray-400 flex-1 mx-2" />
            <span className="font-serif text-xs text-gray-600 dark:text-gray-400 font-normal">
              {tab.page || 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const IndexRenderer: React.FC<{
  doc: ParsedLatexDocument;
  page?: number;
}> = ({ doc, page }) => {
  return (
    <div className="my-6 break-inside-avoid">
      <h2 className="text-xl font-bold font-serif text-left text-black dark:text-gray-100 mb-3 border-b border-black/30 dark:border-gray-600 pb-1">
        Index
      </h2>
      {doc.indexEntries.length === 0 ? (
        <p className="text-xs italic text-gray-500">[No index entries registered]</p>
      ) : (
        <div className="columns-2 gap-8 text-xs font-serif space-y-1.5">
          {doc.indexEntries.map((entry, eIdx) => (
            <div key={eIdx} className="flex items-baseline justify-between py-0.5">
              <span className="font-medium text-black dark:text-gray-200">{entry}</span>
              <span className="border-b border-dotted border-gray-400 flex-1 mx-2" />
              <span className="text-gray-500 text-[11px]">{page || 1}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
