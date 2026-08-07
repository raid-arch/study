import { useState, useCallback } from 'react';

const DECKS_KEY = 'study-flashcard-decks-v1';
const CARDS_KEY = 'study-flashcard-cards-v1';
const MASTERY_KEY = 'study-flashcard-mastery-v1';

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

// デッキ・カードのCRUDと「覚えた/もう一度」の習得状況を管理するフック。
export function useFlashcards() {
  const [decks, setDecks] = useState(() => loadJson(DECKS_KEY, []));
  const [cards, setCards] = useState(() => loadJson(CARDS_KEY, []));
  const [mastery, setMastery] = useState(() => loadJson(MASTERY_KEY, { got: [], again: [] }));

  const addDeck = useCallback((name, categoryId) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const id = crypto.randomUUID();
    setDecks((prev) => {
      const next = [...prev, { id, name: trimmed, categoryId: categoryId || null, createdAt: Date.now() }];
      saveJson(DECKS_KEY, next);
      return next;
    });
    return id;
  }, []);

  const removeDeck = useCallback((deckId) => {
    setDecks((prev) => {
      const next = prev.filter((d) => d.id !== deckId);
      saveJson(DECKS_KEY, next);
      return next;
    });
    setCards((prev) => {
      const next = prev.filter((c) => c.deckId !== deckId);
      saveJson(CARDS_KEY, next);
      return next;
    });
  }, []);

  const addCard = useCallback((deckId, front, back) => {
    if (!front.trim() || !back.trim()) return;
    // ID は setState の更新関数の外で1回だけ生成する。更新関数の中で生成すると、
    // StrictModeの二重呼び出しで呼び出しごとに違うIDが作られ、画面の状態と保存内容がズレてしまう。
    const id = crypto.randomUUID();
    setCards((prev) => {
      const next = [...prev, {
        id,
        deckId,
        front: front.trim(),
        back: back.trim(),
        createdAt: Date.now(),
      }];
      saveJson(CARDS_KEY, next);
      return next;
    });
  }, []);

  const removeCard = useCallback((cardId) => {
    setCards((prev) => {
      const next = prev.filter((c) => c.id !== cardId);
      saveJson(CARDS_KEY, next);
      return next;
    });
  }, []);

  const judge = useCallback((cardId, kind) => {
    setMastery((prev) => {
      const got = new Set(prev.got);
      const again = new Set(prev.again);
      if (kind === 'got') {
        got.add(cardId);
        again.delete(cardId);
      } else {
        again.add(cardId);
        got.delete(cardId);
      }
      const next = { got: [...got], again: [...again] };
      saveJson(MASTERY_KEY, next);
      return next;
    });
  }, []);

  const resetMastery = useCallback((cardIds) => {
    setMastery((prev) => {
      const idSet = new Set(cardIds);
      const next = {
        got: prev.got.filter((id) => !idSet.has(id)),
        again: prev.again.filter((id) => !idSet.has(id)),
      };
      saveJson(MASTERY_KEY, next);
      return next;
    });
  }, []);

  return {
    decks,
    cards,
    addDeck,
    removeDeck,
    addCard,
    removeCard,
    gotIds: new Set(mastery.got),
    againIds: new Set(mastery.again),
    judge,
    resetMastery,
  };
}
