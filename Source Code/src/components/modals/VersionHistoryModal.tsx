import React, { useState, useEffect } from 'react';
import { History, X, Plus, RotateCcw, Clock, Trash2, CheckCircle2, FileText } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { DocumentSnapshot } from '../../types';

export const VersionHistoryModal: React.FC = () => {
  const { activeModal, setActiveModal, activeDocument, updateActiveContent } = useViewer();
  const [snapshots, setSnapshots] = useState<DocumentSnapshot[]>([]);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string | null>(null);
  const [newSnapshotName, setNewSnapshotName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const storageKey = `luminamd_snapshots_${activeDocument?.path || activeDocument?.id || 'default'}`;

  // Load snapshots from local storage on modal open
  useEffect(() => {
    if (activeModal === 'versionHistory') {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed: DocumentSnapshot[] = JSON.parse(saved);
          setSnapshots(parsed);
          if (parsed.length > 0) {
            setSelectedSnapshotId(parsed[0].id);
          }
        } else {
          // Create initial current state snapshot
          const currentSnap: DocumentSnapshot = {
            id: 'snap-' + Date.now(),
            timestamp: Date.now(),
            name: 'Initial Checkpoint',
            content: activeDocument?.content || '',
            lines: (activeDocument?.content || '').split('\n').length,
          };
          setSnapshots([currentSnap]);
          setSelectedSnapshotId(currentSnap.id);
          localStorage.setItem(storageKey, JSON.stringify([currentSnap]));
        }
      } catch (err) {
        console.error('Failed to load version snapshots:', err);
      }
    }
  }, [activeModal, storageKey, activeDocument?.content, activeDocument?.id, activeDocument?.path]);

  if (activeModal !== 'versionHistory') return null;

  const saveSnapshotsToStorage = (list: DocumentSnapshot[]) => {
    setSnapshots(list);
    try {
      localStorage.setItem(storageKey, JSON.stringify(list));
    } catch {}
  };

  const handleCreateCheckpoint = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newSnapshotName.trim() || `Checkpoint ${snapshots.length + 1}`;
    const newSnap: DocumentSnapshot = {
      id: 'snap-' + Date.now(),
      timestamp: Date.now(),
      name,
      content: activeDocument?.content || '',
      lines: (activeDocument?.content || '').split('\n').length,
    };

    const updated = [newSnap, ...snapshots];
    saveSnapshotsToStorage(updated);
    setSelectedSnapshotId(newSnap.id);
    setNewSnapshotName('');
    setIsCreating(false);
  };

  const handleDeleteSnapshot = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = snapshots.filter((s) => s.id !== id);
    saveSnapshotsToStorage(updated);
    if (selectedSnapshotId === id && updated.length > 0) {
      setSelectedSnapshotId(updated[0].id);
    }
  };

  const handleRestore = (snap: DocumentSnapshot) => {
    if (window.confirm(`Restore document to "${snap.name}"? Your current unsaved changes will be replaced.`)) {
      updateActiveContent(snap.content);
      setActiveModal(null);
    }
  };

  const selectedSnapshot = snapshots.find((s) => s.id === selectedSnapshotId);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 select-none">
      <div className="bg-white dark:bg-[#1b1f27] border border-gray-200 dark:border-[#2e3540] rounded-none shadow-2xl w-full max-w-4xl h-[85vh] max-h-[640px] flex flex-col overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-[#282d37] flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            <History className="w-4 h-4 stroke-[1.75] text-blue-600 dark:text-blue-400" />
            <span>Document Version History & Snapshots</span>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-sm hover:bg-gray-100 dark:hover:bg-[#252a34] transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Content: Left Timeline, Right Content Preview */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Snapshots List */}
          <div className="w-80 border-r border-gray-200 dark:border-[#282d37] bg-gray-50/50 dark:bg-[#15171e] flex flex-col shrink-0">
            {/* Create Snapshot Button */}
            <div className="p-3 border-b border-gray-200 dark:border-[#282d37]">
              {isCreating ? (
                <form onSubmit={handleCreateCheckpoint} className="space-y-2">
                  <input
                    type="text"
                    autoFocus
                    placeholder="Checkpoint name..."
                    value={newSnapshotName}
                    onChange={(e) => setNewSnapshotName(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-blue-400 dark:border-blue-600 bg-white dark:bg-[#1b1f28] rounded-none outline-none text-gray-900 dark:text-gray-100 font-sans"
                  />
                  <div className="flex items-center space-x-1.5 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="px-2 py-0.5 text-[11px] text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-none"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-2.5 py-0.5 text-[11px] bg-blue-600 text-white font-medium rounded-none hover:bg-blue-700"
                    >
                      Save Checkpoint
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setIsCreating(true)}
                  className="w-full py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-none text-xs font-semibold flex items-center justify-center space-x-1.5 shadow-xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Checkpoint</span>
                </button>
              )}
            </div>

            {/* Timeline List */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-[#202430]">
              {snapshots.map((snap) => {
                const isSelected = snap.id === selectedSnapshotId;
                const dateStr = new Date(snap.timestamp).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={snap.id}
                    onClick={() => setSelectedSnapshotId(snap.id)}
                    className={`p-3 cursor-pointer transition-colors relative group select-none ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/50 border-l-2 border-blue-600 dark:border-blue-400'
                        : 'hover:bg-gray-100/70 dark:hover:bg-[#1b1f28]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center space-x-1.5">
                          <span>{snap.name}</span>
                        </div>
                        <div className="text-[10px] text-gray-400 dark:text-gray-500 flex items-center space-x-1 font-mono">
                          <Clock className="w-3 h-3" />
                          <span>{dateStr}</span>
                          <span>•</span>
                          <span>{snap.lines} lines</span>
                        </div>
                      </div>

                      {snapshots.length > 1 && (
                        <button
                          onClick={(e) => handleDeleteSnapshot(snap.id, e)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-opacity"
                          title="Delete snapshot"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Snapshot Content Preview & Restore Header */}
          <div className="flex-1 flex flex-col bg-white dark:bg-[#11141b] overflow-hidden">
            {selectedSnapshot ? (
              <>
                {/* Preview Action Header */}
                <div className="p-3 border-b border-gray-200 dark:border-[#222734] bg-gray-50 dark:bg-[#161922] flex items-center justify-between shrink-0">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                      {selectedSnapshot.name}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">
                      ({selectedSnapshot.lines} lines, {selectedSnapshot.content.length} characters)
                    </span>
                  </div>

                  <button
                    onClick={() => handleRestore(selectedSnapshot)}
                    className="flex items-center space-x-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-none text-xs font-semibold transition-colors shadow-xs"
                    title="Restore active editor buffer to this version"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Version</span>
                  </button>
                </div>

                {/* Source Preview */}
                <div className="flex-1 overflow-auto p-4 font-mono text-xs text-gray-800 dark:text-gray-200 leading-5 bg-white dark:bg-[#0e1117] whitespace-pre select-text">
                  {selectedSnapshot.content}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-gray-400">
                Select a version snapshot to preview
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
