'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBoardStore } from '@/stores/boardStore';
import { useUIStore } from '@/stores/uiStore';

export default function CardEditor() {
  const board = useBoardStore((s) => s.board);
  const updateCard = useBoardStore((s) => s.updateCard);
  const deleteCard = useBoardStore((s) => s.deleteCard);
  const selectedCardId = useUIStore((s) => s.selectedCardId);
  const activeModal = useUIStore((s) => s.activeModal);
  const closeModal = useUIStore((s) => s.closeModal);
  const setSelectedCard = useUIStore((s) => s.setSelectedCard);

  const card = selectedCardId && board ? board.cards[selectedCardId] : null;

  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [deps, setDeps] = useState('');

  useEffect(() => {
    if (card) {
      setContent(card.content);
      setDescription(card.description);
      setTagInput(card.tags.join(', '));
      setDeps(card.dependencies.join(', '));
    }
  }, [card]);

  const isOpen = activeModal === 'card-edit' && card;

  const handleSave = () => {
    if (!card) return;
    updateCard(card.id, {
      content,
      description,
      tags: tagInput.split(',').map((t) => t.trim()).filter(Boolean),
      dependencies: deps.split(',').map((d) => d.trim()).filter(Boolean),
    });
    handleClose();
  };

  const handleDelete = () => {
    if (!card) return;
    deleteCard(card.id);
    handleClose();
  };

  const handleClose = () => {
    closeModal();
    setSelectedCard(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
          <motion.div
            className="relative z-10 w-full max-w-lg bg-[#141416] border border-[#2a2a2e] rounded-xl p-6 shadow-2xl"
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
          >
            <h3 className="text-sm font-medium text-[#6b6966] mb-4">Edit Card</h3>

            <input
              className="w-full bg-[#0a0a0b] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-[#e8e6e0] outline-none focus:border-[#c4a052]/50 mb-3"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Card title"
              autoFocus
            />

            <textarea
              className="w-full bg-[#0a0a0b] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-[#e8e6e0] outline-none focus:border-[#c4a052]/50 mb-3 resize-none h-24"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
            />

            <input
              className="w-full bg-[#0a0a0b] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-[#e8e6e0] outline-none focus:border-[#c4a052]/50 mb-3"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Tags (comma separated)"
            />

            <input
              className="w-full bg-[#0a0a0b] border border-[#2a2a2e] rounded-lg px-3 py-2 text-sm text-[#e8e6e0] outline-none focus:border-[#c4a052]/50 mb-4"
              value={deps}
              onChange={(e) => setDeps(e.target.value)}
              placeholder="Dependencies (card IDs, comma separated)"
            />

            <div className="flex items-center justify-between">
              <button
                onClick={handleDelete}
                className="text-xs text-red-400/60 hover:text-red-400 transition-colors"
              >
                Delete card
              </button>
              <div className="flex gap-2">
                <button
                  onClick={handleClose}
                  className="px-3 py-1.5 text-xs text-[#6b6966] hover:text-[#e8e6e0] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-3 py-1.5 text-xs bg-[#c4a052] text-[#0a0a0b] rounded-lg font-medium hover:bg-[#d4b062] transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
