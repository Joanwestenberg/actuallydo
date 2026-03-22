'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/stores/uiStore';
import { useBoardStore } from '@/stores/boardStore';
import { parseBrainDump, brainDumpToCards } from '@/lib/brainDumpParser';

export default function BrainDump() {
  const activeModal = useUIStore((s) => s.activeModal);
  const closeModal = useUIStore((s) => s.closeModal);
  const board = useBoardStore((s) => s.board);
  const addCards = useBoardStore((s) => s.addCards);

  const [text, setText] = useState('');

  const isOpen = activeModal === 'braindump';

  // Find first non-done, non-entropy column for placing cards
  const targetColumn = board?.columns.find((c) => !c.isDone && !c.isEntropy);

  const parsed = parseBrainDump(text);

  const handleSubmit = () => {
    if (!targetColumn || !text.trim()) return;
    const existingCount = targetColumn.cardIds.length;
    const cards = brainDumpToCards(text, targetColumn.id, existingCount);
    addCards(cards);
    setText('');
    closeModal();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-[#050506]/95 backdrop-blur-xl" />

          <div className="relative z-10 flex w-full max-w-5xl mx-auto p-8 gap-8">
            {/* Input area */}
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-[#e8e6e0]">Brain Dump</h2>
                <button
                  onClick={closeModal}
                  className="text-xs text-[#4a4845] hover:text-[#e8e6e0] transition-colors"
                >
                  ESC to close
                </button>
              </div>

              <p className="text-xs text-[#4a4845] mb-4">
                Type freely. Each line becomes a card. Use <code className="text-[#c4a052]">-&gt;</code> for dependencies.
                {targetColumn && (
                  <span> Cards go to <strong className="text-[#6b6966]">{targetColumn.name}</strong>.</span>
                )}
              </p>

              <textarea
                className="flex-1 bg-transparent border border-[#1a1a1c] rounded-xl px-6 py-4 text-base text-[#e8e6e0] font-mono leading-relaxed outline-none focus:border-[#c4a052]/30 resize-none placeholder:text-[#2a2a2e]"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Write your next essay about AI ethics\nResearch competitor pricing -> Update pitch deck\n#urgent Fix the landing page copy\nBrainstorm newsletter topics`}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    handleSubmit();
                  }
                  if (e.key === 'Escape') {
                    closeModal();
                  }
                }}
              />

              <div className="flex items-center justify-between mt-4">
                <span className="text-[10px] text-[#3a3835]">
                  {parsed.length} card{parsed.length !== 1 ? 's' : ''} parsed
                </span>
                <button
                  onClick={handleSubmit}
                  disabled={parsed.length === 0}
                  className="px-4 py-2 text-sm bg-[#c4a052] text-[#0a0a0b] rounded-lg font-medium hover:bg-[#d4b062] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Add cards ({'\u2318'}+Enter)
                </button>
              </div>
            </div>

            {/* Preview panel */}
            <div className="w-72 flex flex-col">
              <h3 className="text-xs font-medium text-[#4a4845] mb-3">Preview</h3>
              <div className="flex-1 space-y-2 overflow-y-auto">
                <AnimatePresence mode="popLayout">
                  {parsed.map((card, i) => (
                    <motion.div
                      key={`${card.content}-${i}`}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="rounded-lg border border-[#2a2a2e] bg-[#141416] p-3"
                    >
                      <p className="text-xs text-[#e8e6e0]">{card.content}</p>
                      {card.tags.length > 0 && (
                        <div className="flex gap-1 mt-1.5">
                          {card.tags.map((tag) => (
                            <span key={tag} className="text-[9px] px-1 py-0.5 rounded bg-[#2a2a2e] text-[#6b6966]">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      {card.dependsOn && (
                        <p className="text-[9px] text-[#c4a052]/50 mt-1">
                          depends on: {card.dependsOn}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {parsed.length === 0 && (
                  <div className="text-[10px] text-[#2a2a2e] text-center py-8">
                    Start typing to see cards
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
