import { useMemo, useState } from 'react';
import { useStudyData } from '../hooks/useStudyData';
import { useMaterials } from '../hooks/useMaterials';
import { useCategories } from '../hooks/useCategories';
import { useExams } from '../hooks/useExams';
import { getTodayKey } from '../utils/storage';
import { daysUntil, formatDaysUntil } from '../utils/date';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
const STRIP_WEEKS = 26;

function formatJapaneseDate(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return `${y}年${m}月${d}日(${WEEKDAYS[date.getDay()]})`;
}

// 今日から遡って連続で1本以上こなした日数。今日がまだ0本でも、それだけでは連続記録を途切れさせない。
function computeStreak(records, today) {
  const todayKey = getTodayKey(today);
  let streak = 0;
  let skippedToday = false;
  const cursor = new Date(today);
  while (true) {
    const key = getTodayKey(cursor);
    const completed = records[key]?.completed || 0;
    if (completed > 0) {
      streak++;
    } else if (key === todayKey && !skippedToday) {
      skippedToday = true;
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function buildStripWeeks(referenceDate, weekCount) {
  const end = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const endSunday = new Date(end);
  endSunday.setDate(end.getDate() - end.getDay());
  const startSunday = new Date(endSunday);
  startSunday.setDate(endSunday.getDate() - (weekCount - 1) * 7);

  const weeks = [];
  for (let w = 0; w < weekCount; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(startSunday);
      day.setDate(startSunday.getDate() + w * 7 + d);
      week.push(day);
    }
    weeks.push(week);
  }
  return weeks;
}

function heatLevel(completed) {
  if (!completed) return 0;
  if (completed <= 2) return 1;
  if (completed <= 4) return 2;
  return 3;
}

// 大テストの試験期間に含まれる日付をすべて列挙し、dateKey -> { exam, dayIndex, totalDays } の形にまとめる。
function buildBigExamRanges(exams) {
  const map = new Map();
  exams.forEach((exam) => {
    if (exam.type !== 'big' || !exam.startDate || !exam.days) return;
    const [y, m, d] = exam.startDate.split('-').map(Number);
    for (let i = 0; i < exam.days; i++) {
      const day = new Date(y, m - 1, d + i);
      map.set(getTodayKey(day), { exam, dayIndex: i + 1, totalDays: exam.days });
    }
  });
  return map;
}

export function CalendarPage() {
  const { records } = useStudyData();
  const { materials } = useMaterials();
  const { categories } = useCategories();
  const { exams } = useExams();

  const today = useMemo(() => new Date(), []);
  const todayKey = getTodayKey(today);

  const [mode, setMode] = useState('month'); // 'month' | 'strip'
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '未分類';

  const testsByDate = useMemo(() => {
    const map = new Map();
    materials.forEach((m) => {
      if (!m.isTestRange || !m.testDate) return;
      if (!map.has(m.testDate)) map.set(m.testDate, []);
      map.get(m.testDate).push(m);
    });
    return map;
  }, [materials]);

  const monthCells = useMemo(
    () => buildMonthGrid(viewDate.getFullYear(), viewDate.getMonth()),
    [viewDate],
  );

  const stripWeeks = useMemo(() => buildStripWeeks(today, STRIP_WEEKS), [today]);

  const streak = useMemo(() => computeStreak(records, today), [records, today]);

  const bigExamRanges = useMemo(() => buildBigExamRanges(exams), [exams]);

  const nearestTest = useMemo(() => {
    let best = null;
    materials.forEach((m) => {
      if (!m.isTestRange || !m.testDate) return;
      const d = daysUntil(m.testDate);
      if (d === null || d < 0) return;
      if (!best || d < best.days) {
        best = { days: d, text: `${formatDaysUntil(d)} · ${categoryName(m.categoryId)} ${m.unitName}` };
      }
    });
    exams.forEach((exam) => {
      if (exam.type !== 'big' || !exam.startDate || !exam.days) return;
      const d = daysUntil(exam.startDate);
      if (d === null) return;
      const lastDayOffset = d + exam.days - 1;
      if (lastDayOffset < 0) return; // 期間が既に終わっている
      if (d > 0) {
        if (!best || d < best.days) {
          best = { days: d, text: `${formatDaysUntil(d)} · ${exam.name}(試験期間)` };
        }
      } else {
        const dayIndex = -d + 1;
        if (!best || best.days > 0) {
          best = { days: 0, text: `試験期間中 · ${exam.name}(${dayIndex}/${exam.days}日目)` };
        }
      }
    });
    return best;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materials, exams, categories]);

  const changeMonth = (delta) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const switchMode = (nextMode) => {
    if (nextMode === 'month' && mode !== 'month') {
      const [y, m] = selectedKey.split('-').map(Number);
      setViewDate(new Date(y, m - 1, 1));
    }
    setMode(nextMode);
  };

  const selectedTests = testsByDate.get(selectedKey) || [];
  const selectedCompleted = records[selectedKey]?.completed || 0;

  return (
    <div className="page-stack">
      <div className="calendar-summary">
        <div className="calendar-summary-row">
          <span className="calendar-summary-date">{formatJapaneseDate(today)}</span>
          {streak > 0 && <span className="calendar-summary-streak">🔥 連続{streak}日</span>}
        </div>
        {nearestTest ? (
          <p className="calendar-summary-test">{nearestTest.text}</p>
        ) : (
          <p className="calendar-summary-test calendar-detail-muted">今のところ予定されているテストはありません</p>
        )}
      </div>

      <div className="calendar-mode-toggle">
        <button
          type="button"
          className={`chip ${mode === 'month' ? 'chip--active' : ''}`}
          onClick={() => switchMode('month')}
        >
          月表示
        </button>
        <button
          type="button"
          className={`chip ${mode === 'strip' ? 'chip--active' : ''}`}
          onClick={() => switchMode('strip')}
        >
          一覧表示
        </button>
      </div>

      {mode === 'month' ? (
        <>
          <div className="calendar-nav">
            <button type="button" className="icon-btn" onClick={() => changeMonth(-1)} aria-label="前の月">←</button>
            <span className="calendar-month-label">{viewDate.getFullYear()}年{viewDate.getMonth() + 1}月</span>
            <button type="button" className="icon-btn" onClick={() => changeMonth(1)} aria-label="次の月">→</button>
          </div>

          <div className="calendar-grid">
            {WEEKDAYS.map((w) => (
              <div key={w} className="calendar-weekday">{w}</div>
            ))}
            {monthCells.map((date, i) => {
              if (!date) return <div key={`pad-${i}`} className="calendar-day calendar-day--empty" />;
              const dateKey = getTodayKey(date);
              const completed = records[dateKey]?.completed || 0;
              const level = heatLevel(completed);
              const hasTest = testsByDate.has(dateKey);
              const inBigExam = bigExamRanges.has(dateKey);
              return (
                <button
                  type="button"
                  key={dateKey}
                  className={`calendar-day calendar-day--level-${level} ${dateKey === selectedKey ? 'calendar-day--selected' : ''} ${dateKey === todayKey ? 'calendar-day--today' : ''} ${inBigExam ? 'calendar-day--exam-period' : ''}`}
                  onClick={() => setSelectedKey(dateKey)}
                >
                  <span className="calendar-day-num">{date.getDate()}</span>
                  {hasTest && <span className="calendar-day-dot" />}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="calendar-strip-wrap">
          <div className="calendar-strip">
            {stripWeeks.map((week, wi) => (
              <div key={wi} className="calendar-strip-week">
                {week.map((date) => {
                  const dateKey = getTodayKey(date);
                  const completed = records[dateKey]?.completed || 0;
                  const level = heatLevel(completed);
                  const isFuture = date > today;
                  return (
                    <button
                      type="button"
                      key={dateKey}
                      disabled={isFuture}
                      className={`calendar-strip-day calendar-strip-day--level-${level} ${dateKey === selectedKey ? 'calendar-strip-day--selected' : ''} ${dateKey === todayKey ? 'calendar-strip-day--today' : ''}`}
                      onClick={() => setSelectedKey(dateKey)}
                      aria-label={dateKey}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="calendar-detail">
        <h3 className="calendar-detail-title">{selectedKey}</h3>
        <p className="calendar-detail-line">ポモドーロ {selectedCompleted} 本</p>
        {bigExamRanges.has(selectedKey) && (
          <p className="calendar-detail-line calendar-detail-exam">
            『{bigExamRanges.get(selectedKey).exam.name}』試験期間 {bigExamRanges.get(selectedKey).dayIndex}/{bigExamRanges.get(selectedKey).totalDays}日目
          </p>
        )}
        {selectedTests.length > 0 ? (
          <ul className="calendar-detail-tests">
            {selectedTests.map((m) => (
              <li key={m.id}>{categoryName(m.categoryId)} · {m.unitName}</li>
            ))}
          </ul>
        ) : (
          <p className="calendar-detail-line calendar-detail-muted">この日のテストはありません</p>
        )}
      </div>
    </div>
  );
}
