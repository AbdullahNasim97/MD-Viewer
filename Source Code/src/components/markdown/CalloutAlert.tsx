import React from 'react';

export type CalloutType = 'NOTE' | 'TIP' | 'IMPORTANT' | 'WARNING' | 'CAUTION';

const TITLES: Record<CalloutType, string> = {
  NOTE: 'Note',
  TIP: 'Tip',
  IMPORTANT: 'Important',
  WARNING: 'Warning',
  CAUTION: 'Caution',
};

export const isCalloutType = (value: unknown): value is CalloutType => typeof value === 'string' && value in TITLES;

/** Set like a remark in a textbook: a labelled, indented block between two rules */
export const CalloutAlert: React.FC<{ type: CalloutType; children: React.ReactNode }> = ({ type, children }) => (
  <div role="note" className="my-4 px-4 pt-2 pb-0.5 border-y border-neutral-400 dark:border-neutral-600 text-[0.94em] break-inside-avoid">
    <div className="font-bold mb-1">{TITLES[type]}</div>
    <div>{children}</div>
  </div>
);
