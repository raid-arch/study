import { useState } from 'react';
import { TabBar } from './components/TabBar';
import { TimerPage } from './pages/TimerPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import './App.css';

const TITLES = {
  timer: '学習トラッカー',
  materials: '教材ライブラリ',
  flashcards: '単語帳',
};

function App() {
  const [activeTab, setActiveTab] = useState('timer');

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>{TITLES[activeTab]}</h1>
      </header>

      <main className="app-main">
        {activeTab === 'timer' && <TimerPage />}
        {activeTab === 'materials' && <MaterialsPage />}
        {activeTab === 'flashcards' && <FlashcardsPage />}
      </main>

      <TabBar active={activeTab} onChange={setActiveTab} />
    </div>
  );
}

export default App;
