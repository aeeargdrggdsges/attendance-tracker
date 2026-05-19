import React, { useState } from 'react';
import useAttendance from './useAttendance';
import GridView from './components/GridView';
import PeopleView from './components/PeopleView';
import ColumnsView from './components/ColumnsView';
import { COLORS } from './constants';

const today = new Date().toISOString().split('T')[0];

export default function App() {
  const [view, setView] = useState('grid');
  const [selectedDate, setSelectedDate] = useState(today);

  const {
    people, columns, loading, error,
    getCellValue, cycleAttendance, setCellText,
    addPerson, deletePerson, editPersonName,
    addColumn, deleteColumn, renameColumn,
    getPersonStats, getDateStats,
    allDates, resetAll,
  } = useAttendance();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: COLORS.bg,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: COLORS.font,
      }}>
        <div style={{ fontSize: 32, marginBottom: 16 }}>⟳</div>
        <div style={{ fontSize: 12, color: COLORS.accentMuted, letterSpacing: 3, textTransform: 'uppercase' }}>
          Loading...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        minHeight: '100vh', background: COLORS.bg,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: COLORS.font, padding: 24,
      }}>
        <div style={{ fontSize: 32, marginBottom: 16 }}>⚠</div>
        <div style={{ fontSize: 14, color: COLORS.red, textAlign: 'center', maxWidth: 300, lineHeight: 1.6 }}>
          {error}
        </div>
        <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 12, textAlign: 'center' }}>
          Check your SUPABASE_URL and SUPABASE_ANON_KEY in src/supabase.js
        </div>
        <button onClick={() => window.location.reload()} style={{
          marginTop: 20, padding: '10px 24px',
          background: COLORS.bgInput, border: `1px solid ${COLORS.border}`,
          borderRadius: 10, color: COLORS.accent,
          fontFamily: COLORS.font, fontSize: 13, cursor: 'pointer',
        }}>Retry</button>
      </div>
    );
  }

  const dateStats = getDateStats(selectedDate);

  return (
    <div style={{
      minHeight: '100vh', background: COLORS.bg,
      color: '#e0e0f0', fontFamily: COLORS.font,
      display: 'flex', flexDirection: 'column',
      maxWidth: 700, margin: '0 auto',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 16px 10px',
        borderBottom: `1px solid ${COLORS.border}`,
        background: 'linear-gradient(180deg, #0d0d22 0%, #0d0d1a 100%)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 10, color: COLORS.accentMuted, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 2 }}>
              ▸ ATTENDANCE LOG
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: COLORS.accent, letterSpacing: -1 }}>
              {people.length}{' '}
              <span style={{ color: COLORS.muted, fontWeight: 400, fontSize: 13 }}>members</span>
              {dateStats && (
                <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 10 }}>
                  <span style={{ color: COLORS.green }}>{dateStats.present}✓</span>{' '}
                  <span style={{ color: COLORS.red }}>{dateStats.absent}✗</span>{' '}
                  <span style={{ color: COLORS.dim }}>{dateStats.unmarked}—</span>
                </span>
              )}
            </div>
          </div>
          <input
            type="date" value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            style={{
              background: COLORS.bgInput, border: `1px solid #2a2a5a`,
              color: COLORS.accentDim, borderRadius: 8,
              padding: '6px 8px', fontSize: 12,
              fontFamily: COLORS.font, outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {[['grid', '▦ Grid'], ['people', '⊕ People'], ['columns', '⚙ Columns']].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)} style={{
              flex: 1, padding: '7px 0',
              background: view === v ? '#2a2a6a' : COLORS.bgInput,
              border: `1px solid ${view === v ? COLORS.borderActive : COLORS.border}`,
              color: view === v ? COLORS.accent : COLORS.muted,
              borderRadius: 8, fontSize: 11, fontFamily: COLORS.font,
              cursor: 'pointer', fontWeight: view === v ? 700 : 400,
              letterSpacing: 0.5, WebkitTapHighlightColor: 'transparent',
            }}>{label}</button>
          ))}
        </div>
      </div>

      {/* Views */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {view === 'grid' && (
          <GridView people={people} columns={columns} selectedDate={selectedDate}
            getCellValue={getCellValue} cycleAttendance={cycleAttendance} setCellText={setCellText} />
        )}
        {view === 'people' && (
          <PeopleView people={people} getPersonStats={getPersonStats}
            addPerson={addPerson} deletePerson={deletePerson} editPersonName={editPersonName} />
        )}
        {view === 'columns' && (
          <ColumnsView columns={columns} people={people} allDates={allDates}
            addColumn={addColumn} deleteColumn={deleteColumn} renameColumn={renameColumn} resetAll={resetAll} />
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: '8px 16px', borderTop: `1px solid ${COLORS.border}`,
        background: COLORS.bg, display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', fontSize: 10, color: COLORS.dim,
      }}>
        <span>ATTENDANCE LOG v2.0 · Supabase</span>
        <span style={{ color: COLORS.green }}>● live</span>
      </div>
    </div>
  );
}
