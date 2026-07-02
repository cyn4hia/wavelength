import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES, type CategoryPair } from '@wavelength/engine';

interface DeckEditorProps {
  open: boolean;
  onClose: () => void;
  customCards: CategoryPair[];
  onChangeCustomCards: (cards: CategoryPair[]) => void;
  includeBuiltIn: boolean;
  onChangeIncludeBuiltIn: (v: boolean) => void;
}

export default function DeckEditor({
  open,
  onClose,
  customCards,
  onChangeCustomCards,
  includeBuiltIn,
  onChangeIncludeBuiltIn,
}: DeckEditorProps) {
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');

  const deckSize = (includeBuiltIn ? CATEGORIES.length : 0) + customCards.length;

  const addCard = () => {
    const l = left.trim();
    const r = right.trim();
    if (!l || !r) return;
    const exists = customCards.some((c) => c.left === l && c.right === r);
    if (!exists) onChangeCustomCards([...customCards, { left: l, right: r }]);
    setLeft('');
    setRight('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal"
            initial={{ scale: 0.7, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal__head">
              <h2 className="modal__title">🃏 your deck</h2>
              <button className="modal__close" onClick={onClose} aria-label="Close deck editor">
                ✕
              </button>
            </div>

            <label className="deck-toggle">
              <input
                type="checkbox"
                checked={includeBuiltIn}
                onChange={(e) => onChangeIncludeBuiltIn(e.target.checked)}
              />
              <span>
                include the {CATEGORIES.length} built-in cards
              </span>
            </label>

            <div className="deck-add">
              <input
                className="deck-input"
                placeholder="left side (e.g. girl)"
                value={left}
                maxLength={40}
                onChange={(e) => setLeft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCard()}
              />
              <span className="deck-add__arrow">⟷</span>
              <input
                className="deck-input"
                placeholder="right side (e.g. boy)"
                value={right}
                maxLength={40}
                onChange={(e) => setRight(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCard()}
              />
              <motion.button
                className="deck-add__btn"
                onClick={addCard}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                disabled={!left.trim() || !right.trim()}
                aria-label="Add card"
              >
                +
              </motion.button>
            </div>

            <div className="deck-list">
              {customCards.length === 0 && (
                <p className="deck-empty">no custom cards yet — add your own spectrums! 🫧</p>
              )}
              <AnimatePresence initial={false}>
                {customCards.map((c, i) => (
                  <motion.div
                    key={`${c.left}|${c.right}`}
                    className="deck-card"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  >
                    <span className="deck-card__text">
                      {c.left} <span className="deck-card__sep">⟷</span> {c.right}
                    </span>
                    <button
                      className="deck-card__del"
                      onClick={() => onChangeCustomCards(customCards.filter((_, j) => j !== i))}
                      aria-label={`Remove ${c.left} / ${c.right}`}
                    >
                      🗑
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <p className="deck-count">
              {deckSize > 0 ? `${deckSize} cards in play` : 'empty deck — built-ins will be used'}
              {' · '}no repeats until the deck runs out
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
