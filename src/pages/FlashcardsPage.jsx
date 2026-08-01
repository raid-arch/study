import { useMemo, useState } from 'react';
import { useCategories } from '../hooks/useCategories';
import { useFlashcards } from '../hooks/useFlashcards';
import { CategoryChips } from '../components/CategoryChips';
import { DeckEditor } from '../components/DeckEditor';
import { FlashcardStudyView } from '../components/FlashcardStudyView';

export function FlashcardsPage() {
  const { categories, addCategory, removeCategory } = useCategories();
  const {
    decks, cards, addDeck, removeDeck, addCard, removeCard, gotIds, againIds, judge,
  } = useFlashcards();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [mode, setMode] = useState('list'); // 'list' | 'edit' | 'study'
  const [newDeckName, setNewDeckName] = useState('');

  const filteredDecks = useMemo(() => {
    if (selectedCategory === 'all') return decks;
    return decks.filter((d) => d.categoryId === selectedCategory);
  }, [decks, selectedCategory]);

  const cardsForDeck = (deckId) => cards.filter((c) => c.deckId === deckId);
  const activeDeck = decks.find((d) => d.id === activeDeckId) || null;
  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '未分類';

  // judge() 等でこのコンポーネントが再レンダーされても cardsForDeck() が毎回新しい配列を返すと、
  // それを見ている FlashcardStudyView 側のセッション状態がリセットされてしまうため、参照を安定させる。
  const activeDeckCards = useMemo(
    () => (activeDeck ? cards.filter((c) => c.deckId === activeDeck.id) : []),
    [cards, activeDeck],
  );

  const handleAddDeck = () => {
    if (!newDeckName.trim()) return;
    const categoryId = selectedCategory === 'all' ? null : selectedCategory;
    addDeck(newDeckName, categoryId);
    setNewDeckName('');
  };

  if (mode === 'edit' && activeDeck) {
    return (
      <DeckEditor
        deckName={activeDeck.name}
        cards={activeDeckCards}
        onAddCard={(front, back) => addCard(activeDeck.id, front, back)}
        onRemoveCard={removeCard}
        onDone={() => setMode('list')}
      />
    );
  }

  if (mode === 'study' && activeDeck) {
    return (
      <FlashcardStudyView
        deckName={activeDeck.name}
        cards={activeDeckCards}
        gotIds={gotIds}
        againIds={againIds}
        onJudge={judge}
        onExit={() => setMode('list')}
      />
    );
  }

  return (
    <div className="page-stack">
      <CategoryChips
        categories={categories}
        selectedId={selectedCategory}
        onSelect={setSelectedCategory}
        onAdd={addCategory}
        onRemove={removeCategory}
      />

      <div className="form-field-row">
        <input
          type="text"
          value={newDeckName}
          onChange={(e) => setNewDeckName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddDeck()}
          placeholder="新しいデッキ名(例: 英単語 Lesson1)"
          className="chip-add-input"
        />
        <button type="button" className="btn btn-primary btn-small" onClick={handleAddDeck}>
          ＋ 作成
        </button>
      </div>

      {filteredDecks.length === 0 ? (
        <p className="empty-message">まだデッキがありません。上のフォームから作成してください。</p>
      ) : (
        <ul className="deck-list">
          {filteredDecks.map((d) => {
            const deckCards = cardsForDeck(d.id);
            const masteredCount = deckCards.filter((c) => gotIds.has(c.id)).length;
            return (
              <li key={d.id} className="deck-list-item">
                <div className="deck-list-info">
                  <span className="deck-list-name">{d.name}</span>
                  <span className="deck-list-meta">
                    {d.categoryId ? `${categoryName(d.categoryId)} · ` : ''}{deckCards.length}枚中{masteredCount}枚 習得
                  </span>
                </div>
                <div className="deck-list-actions">
                  <button type="button" className="btn btn-secondary btn-small" onClick={() => { setActiveDeckId(d.id); setMode('edit'); }}>
                    編集
                  </button>
                  <button type="button" className="btn btn-primary btn-small" onClick={() => { setActiveDeckId(d.id); setMode('study'); }}>
                    学習する
                  </button>
                  <button
                    type="button"
                    className="card-list-remove"
                    aria-label="デッキを削除"
                    onClick={() => { if (confirm(`「${d.name}」を削除しますか？`)) removeDeck(d.id); }}
                  >
                    ×
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
