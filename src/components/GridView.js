import React, { useState } from 'react';
import { STATUS_CYCLE, STATUS_COLORS, COLORS } from '../constants';

export default function GridView({ people, columns, selectedDate, getCellValue, cycleAttendance, setCellText }) {
  const [editingCell, setEditingCell] = useState(null);
  const [tempText, setTempText] = useState('');

  const displayCols = columns.filter(c => c.id !== 'date');

  const minWidth = Math.max(320, 150 + displayCols.length * 90);

  return (
    <div style={{ flex: 1, overflowX: 'auto', padding: '12px 0' }}>
      <div style={{ minWidth }}>
        {/* Column headers */}
        <div style={{ display: 'flex', padding: '0 12px', marginBottom: 6, gap: 4 }}>
          <div style={{ width: 150, flexShrink: 0, fontSize: 10, color: COLORS.muted, letterSpacing: 1, textTransform: 'uppercase' }}>
            NAME
          </div>
          {displayCols.map(col => (
            <div key={col.id} style={{
              width: 82, flexShrink: 0, textAlign: 'center',
              fontSize: 10, color: COLORS.muted, letterSpacing: 1,
              textTransform: 'uppercase', overflow: 'hidden',
              textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {col.label}
            </div>
          ))}
        </div>

        {/* Rows */}
        {people.map((person, i) => (
          <div key={person.id} style={{
            display: 'flex', alignItems: 'center',
            padding: '6px 12px', gap: 4,
            background: i % 2 === 0 ? '#0f0f1f' : COLORS.bg,
            borderTop: `1px solid #161626`,
          }}>
            {/* Name cell */}
            <div style={{ width: 150, flexShrink: 0 }}>
              <div style={{
                fontSize: 13, fontWeight: 700, color: COLORS.accent,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {person.name}
              </div>
            </div>

            {/* Data cells */}
            {displayCols.map(col => {
              const val = getCellValue(person.id, col.id, selectedDate);
              const isAtt = col.id.startsWith('att_');
              const statusStyle = isAtt ? (STATUS_COLORS[val] || STATUS_COLORS['—']) : null;
              const cellKey = `${person.id}-${col.id}`;
              const isEditing = editingCell === cellKey;

              return (
                <div key={col.id} style={{ width: 82, flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
                  {isAtt ? (
                    <button
                      onClick={() => cycleAttendance(person.id, col.id, selectedDate)}
                      style={{
                        width: 44, height: 36,
                        background: statusStyle.bg,
                        border: `1px solid #2a2a4a`,
                        borderRadius: 8,
                        color: statusStyle.color,
                        fontSize: 16,
                        cursor: 'pointer',
                        fontFamily: COLORS.font,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.12s',
                        WebkitTapHighlightColor: 'transparent',
                      }}
                    >
                      {val}
                    </button>
                  ) : isEditing ? (
                    <input
                      autoFocus
                      value={tempText}
                      onChange={e => setTempText(e.target.value)}
                      onBlur={() => {
                        setCellText(person.id, col.id, selectedDate, tempText);
                        setEditingCell(null);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          setCellText(person.id, col.id, selectedDate, tempText);
                          setEditingCell(null);
                        }
                        if (e.key === 'Escape') setEditingCell(null);
                      }}
                      style={{
                        width: 76, height: 36,
                        background: '#1a1a3a',
                        border: `1px solid ${COLORS.borderActive}`,
                        borderRadius: 8,
                        color: COLORS.accent,
                        fontSize: 11,
                        fontFamily: COLORS.font,
                        padding: '0 6px',
                        outline: 'none',
                      }}
                    />
                  ) : (
                    <div
                      onClick={() => { setEditingCell(cellKey); setTempText(val); }}
                      style={{
                        width: 76, height: 36,
                        background: COLORS.bgInput,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 8,
                        color: val ? COLORS.accentDim : COLORS.dim,
                        fontSize: 10,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'text',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        padding: '0 4px',
                      }}
                    >
                      {val || <span style={{ color: '#2a2a4a' }}>tap</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {people.length === 0 && (
          <div style={{ textAlign: 'center', padding: 48, color: COLORS.muted }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>⊕</div>
            <div style={{ fontSize: 13 }}>No people yet</div>
            <div style={{ fontSize: 11, color: COLORS.dim, marginTop: 4 }}>Go to People tab to add</div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{
        margin: '14px 12px 0',
        padding: '10px 12px',
        background: COLORS.bgCard,
        borderRadius: 10,
        border: `1px solid ${COLORS.border}`,
      }}>
        <div style={{ fontSize: 10, color: COLORS.dim, letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' }}>
          Legend — tap to cycle
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {STATUS_CYCLE.map(s => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{
                width: 24, height: 24,
                background: STATUS_COLORS[s].bg,
                border: '1px solid #2a2a4a',
                borderRadius: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, color: STATUS_COLORS[s].color,
              }}>{s}</div>
              <span style={{ fontSize: 10, color: COLORS.muted }}>{STATUS_COLORS[s].label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
