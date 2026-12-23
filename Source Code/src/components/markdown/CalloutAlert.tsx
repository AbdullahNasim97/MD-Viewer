import React from 'react';
import { Info, Lightbulb, AlertTriangle, AlertCircle, Flame } from 'lucide-react';

export type CalloutType = 'NOTE' | 'TIP' | 'IMPORTANT' | 'WARNING' | 'CAUTION';

const CALLOUTS: Record<CalloutType, { icon: React.ReactNode; title: string; cls: string }> = {
  NOTE: {
    icon: <Info className="w-4 h-4 text-blue-500 shrink-0" />,
    title: 'Note',
    cls: 'bg-blue-50/60 dark:bg-blue-950/20 border-blue-500 text-blue-900 dark:text-blue-300',
  },
  TIP: {
    icon: <Lightbulb className="w-4 h-4 text-emerald-500 shrink-0" />,
    title: 'Tip',
    cls: 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500 text-emerald-900 dark:text-emerald-300',
  },
  IMPORTANT: {
    icon: <AlertCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />,
    title: 'Important',
    cls: 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-600 dark:border-sky-500 text-sky-950 dark:text-sky-200',
  },
  WARNING: {
    icon: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />,
    title: 'Warning',
    cls: 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-500 text-amber-900 dark:text-amber-300',
  },
  CAUTION: {
    icon: <Flame className="w-4 h-4 text-red-500 shrink-0" />,
    title: 'Caution',
    cls: 'bg-red-50/60 dark:bg-red-950/20 border-red-500 text-red-900 dark:text-red-300',
  },
};

export const isCalloutType = (value: unknown): value is CalloutType =>
  typeof value === 'string' && value in CALLOUTS;

export const CalloutAlert: React.FC<{ type: CalloutType; children: React.ReactNode }> = ({ type, children }) => {
  const config = CALLOUTS[type];
  return (
    <div className={`my-4 p-3.5 border-l-4 ${config.cls}`}>
      <div className="flex items-center space-x-2 font-semibold text-xs mb-1.5">
        {config.icon}
        <span>{config.title}</span>
      </div>
      <div className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed pl-6">{children}</div>
    </div>
  );
};
