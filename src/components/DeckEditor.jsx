import { useState } from 'react';

function parseImportText(text) {
  const lines = text.split('\n');
  const pairs = [];
  let skipped = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const sepIndex = line.indexOf('|');
    if (sepIndex === -1) {
      skipped++;
      continue;
    }
    const front = line.slice(0, sepIndex).trim();
    const back = line.slice(sepIndex + 1).trim();
    if (!front || !back) {
      skipped++;
      continue;
    }
    pairs.push({ front, back });
  }
  return { pairs, skipped };
}

export function DeckEditor({ deckName, cards, onAddCard, onRemoveCard, onDone }) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importResult, setImportResult] = useState(null);

  const handleAdd = () => {
    if (!front.trim() || !back.trim()) return;
    onAddCard(front, back);
    setFront('');
    setBack('');
  };

  const handleImport = () => {
    const { pairs, skipped } = parseImportText(importText);
    pairs.forEach(({ front: f, back: b }) => onAddCard(f, b));
    setImportResult({ added: pairs.length, skipped });
    setImportText('');
  };

  return (
    <div className="page-stack">
      <div className="flash-header">
        <button type="button" className="btn btn-secondary btn-small" onClick={onDone}>← デッキ一覧</button>
        <span className="flash-deck-name">{deckName}のカード編集</span>
      </div>

      <div className="material-form">
        <div className="form-field">
          <label htmlFor="card-front">表(問題・単語)</label>
          <input id="card-front" type="text" value={front} onChange={(e) => setFront(e.target.value)} placeholder="例: apple" />
        </div>
        <div className="form-field">
          <label htmlFor="card-back">裏(答え・意味)</label>
          <input id="card-back" type="text" value={back} onChange={(e) => setBack(e.target.value)} placeholder="例: りんご" />
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-primary" onClick={handleAdd} disabled={!front.trim() || !back.trim()}>
            カードを追加
          </button>
        </div>
      </div>

      <div className="material-form">
        <button
          type="button"
          className="btn btn-secondary btn-small import-toggle"
          onClick={() => setShowImport((s) => !s)}
        >
          {showImport ? '閉じる' : 'テキストから一括インポート'}
        </button>

        {showImport && (
          <>
            <p className="form-hint">
              1行につき1枚、<code>単語|意味</code> の形式で貼り付けてください(例: apple|りんご)。
              写真から作りたい場合は、チャットで写真を送ればこの形式のテキストを作成します。
            </p>
            <textarea
              className="import-textarea"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={'apple|りんご\nbook|本'}
              rows={6}
            />
            <div className="form-actions">
              <button type="button" className="btn btn-primary" onClick={handleImport} disabled={!importText.trim()}>
                インポートする
              </button>
            </div>
            {importResult && (
              <p className="form-hint">
                {importResult.added}件インポートしました
                {importResult.skipped > 0 ? `(${importResult.skipped}件は形式が合わずスキップ)` : ''}。
              </p>
            )}
          </>
        )}
      </div>

      {cards.length === 0 ? (
        <p className="empty-message">まだカードがありません。上のフォームから追加してください。</p>
      ) : (
        <ul className="card-list">
          {cards.map((c) => (
            <li key={c.id} className="card-list-item">
              <span className="card-list-front">{c.front}</span>
              <span className="card-list-back">{c.back}</span>
              <button type="button" className="card-list-remove" onClick={() => onRemoveCard(c.id)} aria-label="削除">×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
