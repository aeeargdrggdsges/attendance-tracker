import React, { useState } from 'react';
import { COLORS } from '../constants';

function ColumnCard({ col, onDelete, onRename }) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(col.label);
  const isAtt = col.id.startsWith('att_');

  const handleSave = async () => {
    const ok = await onRename(col.id, label);
    if (ok) setEditing(false);
  };

  return (
    <div style={{
      background: COLORS.bgCard, border: `1px solid ${COLORS.border}`,
      borderRadius: 12, padding: '12px 14px', marginBottom: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
        <div style={{
          width: 34, height: 34, flexShrink: 0,
          background: isAtt ? COLORS.greenBg : COLORS.bgInput,
          border: `1px solid ${isAtt ? COLORS.greenBorder : COLORS.border}`,
          borderRadius: 8, fontSize: 15,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: isAtt ? COLORS.green : COLORS.accentDim,
        }}>
          {isAtt ? '✓' : '✎'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {editing ? (
            <input autoFocus value={label} onChange={e => setLabel(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
              style={{
                width: '100%', background: '#1a1a3a', border: `1px solid ${COLORS.borderActive}`,
                borderRadius: 6, color: COLORS.accent, fontSize: 13,
                fontFamily: COLORS.font, padding: '5px 8px', outline: 'none',
              }}
            />
          ) : (
            <div onClick={() => !col.fixed && setEditing(true)} style={{
              fontSize: 13, fontWeight: 700, color: COLORS.accent,
              cursor: col.fixed ? 'default' : 'pointer',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{col.label}</div>
          )}
          <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: 1 }}>
            {isAtt ? 'Attendance (✓/✗/½)' : 'Text Note'}{!col.fixed && ' · tap to rename'}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexShrink: 0, marginLeft: 8 }}>
        {editing && (
          <button onClick={handleSave} style={{
            width: 30, height: 30, background: COLORS.greenBg, border: `1px solid ${COLORS.greenBorder}`,
            borderRadius: 8, color: COLORS.green, cursor: 'pointer', fontSize: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✓</button>
        )}
        {!col.fixed && (
          <button onClick={() => onDelete(col.id)} style={{
            width: 30, height: 30, background: COLORS.redBg, border: `1px solid ${COLORS.redBorder}`,
            borderRadius: 8, color: COLORS.red, cursor: 'pointer', fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        )}
      </div>
    </div>
  );
}

export default function ColumnsView({ columns, people, allDates, addColumn, deleteColumn, renameColumn, resetAll }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState('attendance');
  const [showReset, setShowReset] = useState(false);

  const handleAdd = async () => {
    const ok = await addColumn(newLabel, newType);
    if (ok) { setNewLabel(''); setShowAdd(false); }
  };

  return (
    <div style={{ flex: 1, padding: 12 }}>
      <button onClick={() => setShowAdd(true)} style={{
        width: '100%', padding: '12px',
        background: 'linear-gradient(135deg, #1a3a2a, #0d1a12)',
        border: `1px dashed ${COLORS.greenBorder}`, borderRadius: 12,
        color: COLORS.green, fontSize: 13, fontFamily: COLORS.font,
        cursor: 'pointer', marginBottom: 12, fontWeight: 700, letterSpacing: 1,
      }}>⊕ ADD COLUMN</button>

      {showAdd && (
        <div style={{ background: COLORS.bgInput, border: '1px solid #2a2a5a', borderRadius: 12, padding: 14, marginBottom: 12 }}>
          <div style={{ fontSize: 10, color: COLORS.accentMuted, letterSpacing: 2, marginBottom: 10, textTransform: 'uppercase' }}>New Column</div>
          <input autoFocus placeholder="Column name..." value={newLabel}
            onChange={e => setNewLabel(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setShowAdd(false); }}
            style={{
              width: '100%', padding: '10px 12px', background: COLORS.bg,
              border: '1px solid #2a2a5a', borderRadius: 8, color: COLORS.accent,
              fontSize: 14, fontFamily: COLORS.font, outline: 'none', marginBottom: 10,
            }}
          />
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 10, color: COLORS.muted, letterSpacing: 1, marginBottom: 6, textTransform: 'uppercase' }}>Type</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['attendance', '✓ Attendance', COLORS.greenBg, COLORS.green],
                ['text', '✎ Text Note', COLORS.bgInput, COLORS.accentDim]].map(([t, lbl, bg, color]) => (
                <button key={t} onClick={() => setNewType(t)} style={{
                  flex: 1, padding: '9px 4px',
                  background: newType === t ? bg : COLORS.bg,
                  border: `1px solid ${newType === t ? color : COLORS.border}`,
                  borderRadius: 8, color: newType === t ? color : COLORS.muted,
                  fontFamily: COLORS.font, fontSize: 11, cursor: 'pointer', fontWeight: 700,
                }}>{lbl}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleAdd} style={{
              flex: 1, padding: 10, background: COLORS.greenBg,
              border: `1px solid ${COLORS.greenBorder}`, borderRadius: 8,
              color: COLORS.green, fontFamily: COLORS.font, cursor: 'pointer', fontWeight: 700,
            }}>Add Column</button>
            <button onClick={() => { setShowAdd(false); setNewLabel(''); }} style={{
              flex: 1, padding: 10, background: COLORS.bgInput,
              border: `1px solid ${COLORS.border}`, borderRadius: 8,
              color: COLORS.muted, fontFamily: COLORS.font, cursor: 'pointer',
            }}>Cancel</button>
          </div>
        </div>
      )}

      {columns.map(col => (
        <ColumnCard key={col.id} col={col} onDelete={deleteColumn} onRename={renameColumn} />
      ))}

      {/* Stats */}
      <div style={{ marginTop: 16, padding: 14, background: COLORS.bgCard, border: `1px solid ${COLORS.border}`, borderRadius: 12 }}>
        <div style={{ fontSize: 10, color: COLORS.muted, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Summary</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            [people.length, 'People', COLORS.accent],
            [columns.filter(c => c.id.startsWith('att_')).length, 'Att Cols', COLORS.green],
            [columns.filter(c => c.id.startsWith('txt_')).length, 'Text Cols', COLORS.accentDim],
            [allDates.length, 'Days', '#fbbf24'],
          ].map(([val, label, color]) => (
            <div key={label} style={{ flex: 1, minWidth: 60, background: COLORS.bgInput, borderRadius: 10, padding: '10px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 900, color, fontFamily: COLORS.font }}>{val}</div>
              <div style={{ fontSize: 10, color: COLORS.muted, textTransform: 'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div style={{ marginTop: 12, marginBottom: 16, padding: 14, background: '#1a0d0d', border: '1px solid #3a1a1a', borderRadius: 12 }}>
        <div style={{ fontSize: 10, color: '#6a2a2a', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Danger Zone</div>
        {!showReset ? (
          <button onClick={() => setShowReset(true)} style={{
            width: '100%', padding: 10, background: COLORS.redBg,
            border: `1px solid ${COLORS.redBorder}`, borderRadius: 8,
            color: COLORS.red, fontFamily: COLORS.font, fontSize: 12, cursor: 'pointer', fontWeight: 700,
          }}>⚠ Reset All Data</button>
        ) : (
          <div>
            <div style={{ fontSize: 12, color: COLORS.red, marginBottom: 10, lineHeight: 1.6 }}>
              This will permanently delete ALL people, columns, and records from Supabase. Cannot be undone.
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={resetAll} style={{
                flex: 1, padding: 10, background: '#3a1a1a', border: `1px solid ${COLORS.red}`,
                borderRadius: 8, color: COLORS.red, fontFamily: COLORS.font, cursor: 'pointer', fontWeight: 700,
              }}>Yes, Delete All</button>
              <button onClick={() => setShowReset(false)} style={{
                flex: 1, padding: 10, background: COLORS.bgInput, border: `1px solid ${COLORS.border}`,
                borderRadius: 8, color: COLORS.muted, fontFamily: COLORS.font, cursor: 'pointer',
              }}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
