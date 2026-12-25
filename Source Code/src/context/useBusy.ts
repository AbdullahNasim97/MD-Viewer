import { useCallback, useState } from 'react';

interface Job {
  id: number;
  label: string;
}

export type RunBusy = <T>(label: string, work: () => Promise<T>) => Promise<T>;

let lastJobId = 0;

/** Work that takes a while, shown by BusyIndicator until it ends */
export function useBusy() {
  const [jobs, setJobs] = useState<Job[]>([]);

  const runBusy: RunBusy = useCallback(async (label, work) => {
    const id = ++lastJobId;
    setJobs((prev) => [...prev, { id, label }]);
    try {
      return await work();
    } finally {
      setJobs((prev) => prev.filter((job) => job.id !== id));
    }
  }, []);

  return { busyLabel: jobs[jobs.length - 1]?.label ?? null, runBusy };
}
