import React, { useState } from 'react';
import { COLORS } from '../constants';

function PersonCard({ person, stats, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(person.name);

  const hue = (person.id * 137) % 360;
  const firstAttStats = stats ? Object.values(stats)[0] : null;

  const handleSave = () => {
    if (onEdit(person.id, name)) setEditing(false);
  };

  return (
    <div style={{
      background: COLORS.bgCard,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12,
      padding: '12px 14px',
      marginBottom: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Avatar */}
        <div style={{
          width: 40, height: 40, flexShrink: 0,
          background: `hsl(${hue}, 35%, 22%)`,
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 900,
          color: `hsl(${hue}, 75%, 68%)`,
          border: `1px solid hsl(${hue}, 40%, 30%)`,
        }}>
          {person.name.charAt(0).toUpperCase()}
        </div>

        {/* Name / edit */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {editing ? (
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
              style={{
                width: '100%',
                background: '#1a1a3a',
                border: `1px solid ${COLORS.borderActive}`,
                borderRadius: 6,
                color: COLORS.accent,
                fontSize: 13,
                fontFamily: COLORS.font,
                padding: '5px 8px',
                outline: 'none',
              }}
            />
          ) : (
            <div
              onClick={() => setEditing(true)}
              style={{ fontSize: 14, fontWeight: 700, color: COLORS.accent, cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {person.name}
            </div>
          )}

          {firstAttStats ? (
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>
              <span style={{ color: COLORS.green }}>{firstAttStats.present}✓</span>
              {' · '}
              <span style={{ color: '#f87171' }}>{firstAttStats.absent}✗</span>
              {' · '}
              <span>{firstAttStats.total} marked</span>
            </div>
          ) : (
            <div style={{ fontSize: 11, color: COLORS.dim }}>No records yet</div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          {editing && (
            <button
              onClick={handleSave}
              style={{
                width: 30, height: 30,
                background: COLORS.greenBg,
                border: `1px solid ${COLORS.greenBorder}`,
                borderRadius: 8,
                color: COLORS.green,
                cursor: 'pointer', fontSize: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >✓</button>
          )}
          <button
            onClick={() => onDelete(person.id)}
            style={{
              width: 30, height: 30,
              background: COLORS.redBg,
              border: `1px solid ${COLORS.redBorder}`,
              borderRadius: 8,
              color: COLORS.red,
              cursor: 'pointer', fontSize: 13,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >✕</button>
        </div>
      </div>
    </div>
  );
}

export default function PeopleView({ people, getPersonStats, addPerson, deletePerson, editPersonName }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    if (addPerson(newName)) {
      setNewName('');
      setShowAdd(false);
    }
  };

  return (
    <div style={{ flex: 1, padding: 12 }}>
      {/* Add button */}
      <button
        onClick={() => setShowAdd(true)}
        style={{
          width: '100%', padding: '12px',
          background: 'linear-gradient(135deg, #1a1a4a, #0d0d2a)',
          border: `1px dashed ${COLORS.borderActive}`,
          borderRadius: 12,
          color: COLORS.accentDim,
          fontSize: 13,
          fontFamily: COLORS.font,
          cursor: 'pointer',
          marginBottom: 12,
          fontWeight: 700, letterSpacing: 1,
        }}
      >⊕ ADD PERSON</button>

      {/* Add form */}
      {showAdd && (
        <div style={{
          background: COLORS.bgInput,
          border: `1px solid #2a2a5a`,
          borderRadius: 12, padding: 14, marginBottom: 12,
        }}>
          <div style={{ fontSize: 10, color: COLORS.accentMuted, letterSpacing: 2, marginBottom: 10, textTransform: 'uppercase' }}>
            New Person
          </div>
          <input
            autoFocus
            placeholder="Full name..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setShowAdd(false); }}
            style={{
              width: '100%',
              padding: '10px 12px',
              background: COLORS.bg,
              border: `1px solid #2a2a5a`,
              borderRadius: 8,
              color: COLORS.accent,
              fontSize: 14,
              fontFamily: COLORS.font,
              outline: 'none',
              marginBottom: 10,
            }}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleAdd}
              style={{
                flex: 1, padding: 10,
                background: '#2a2a6a', border: `1px solid ${COLORS.borderActive}`,
                borderRadius: 8, color: COLORS.accent,
                fontFamily: COLORS.font, cursor: 'pointer', fontWeight: 700,
              }}
            >Add</button>
            <button
              onClick={() => { setShowAdd(false); setNewName(''); }}
              style={{
                flex: 1, padding: 10,
                background: COLORS.bgInput, border: `1px solid ${COLORS.border}`,
                borderRadius: 8, color: COLORS.muted,
                fontFamily: COLORS.font, cursor: 'pointer',
              }}
            >Cancel</button>
          </div>
        </div>
      )}

      {/* Person list */}
      {people.map(person => (
        <PersonCard
          key={person.id}
          person={person}
          stats={getPersonStats(person.id)}
          onDelete={deletePerson}
          onEdit={editPersonName}
        />
      ))}

      {people.length === 0 && !showAdd && (
        <div style={{ textAlign: 'center', padding: 48, color: COLORS.muted }}>
          <div style={{ fontSize: 36 }}>👥</div>
          <div style={{ fontSize: 13, marginTop: 10 }}>No people added yet</div>
        </div>
      )}
    </div>
  );
}
