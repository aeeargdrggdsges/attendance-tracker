import { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { STATUS_CYCLE } from './constants';

export default function useAttendance() {
  const [people, setPeople] = useState([]);
  const [columns, setColumns] = useState([]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getKey = (personId, colId, date) => `${personId}__${colId}__${date}`;

  const buildRecordsMap = (rows) => {
    const map = {};
    rows.forEach(r => {
      map[getKey(r.person_id, r.col_id, r.date)] = r.value;
    });
    return map;
  };

  // ── Initial load ──────────────────────────────────────────
  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [{ data: ppl }, { data: cols }, { data: recs }] = await Promise.all([
          supabase.from('people').select('*').order('created_at'),
          supabase.from('columns').select('*').order('position'),
          supabase.from('records').select('*'),
        ]);
        setPeople(ppl || []);
        setColumns(cols || []);
        setRecords(buildRecordsMap(recs || []));
      } catch {
        setError('Failed to load. Check your Supabase config.');
      }
      setLoading(false);
    }
    loadAll();
  }, []);

  // ── Real-time subscriptions ───────────────────────────────
  useEffect(() => {
    const peopleSub = supabase
      .channel('people-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'people' }, () => {
        supabase.from('people').select('*').order('created_at').then(({ data }) => {
          if (data) setPeople(data);
        });
      })
      .subscribe();

    const colsSub = supabase
      .channel('columns-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'columns' }, () => {
        supabase.from('columns').select('*').order('position').then(({ data }) => {
          if (data) setColumns(data);
        });
      })
      .subscribe();

    const recsSub = supabase
      .channel('records-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'records' }, payload => {
        if (payload.eventType === 'DELETE') {
          setRecords(prev => {
            const next = { ...prev };
            const o = payload.old;
            delete next[getKey(o.person_id, o.col_id, o.date)];
            return next;
          });
        } else {
          const r = payload.new;
          setRecords(prev => ({ ...prev, [getKey(r.person_id, r.col_id, r.date)]: r.value }));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(peopleSub);
      supabase.removeChannel(colsSub);
      supabase.removeChannel(recsSub);
    };
  }, []);

  // ── Cell helpers ──────────────────────────────────────────
  const getCellValue = (personId, colId, date) => {
    const key = getKey(personId, colId, date);
    if (records[key] !== undefined) return records[key];
    return colId.startsWith('att_') ? '—' : '';
  };

  const cycleAttendance = async (personId, colId, date) => {
    const key = getKey(personId, colId, date);
    const cur = records[key] ?? '—';
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(cur) + 1) % STATUS_CYCLE.length];
    setRecords(prev => ({ ...prev, [key]: next })); // optimistic
    await supabase.from('records').upsert(
      { person_id: personId, col_id: colId, date, value: next, updated_at: new Date().toISOString() },
      { onConflict: 'person_id,col_id,date' }
    );
  };

  const setCellText = async (personId, colId, date, value) => {
    setRecords(prev => ({ ...prev, [getKey(personId, colId, date)]: value }));
    await supabase.from('records').upsert(
      { person_id: personId, col_id: colId, date, value, updated_at: new Date().toISOString() },
      { onConflict: 'person_id,col_id,date' }
    );
  };

  // ── People ────────────────────────────────────────────────
  const addPerson = async (name) => {
    if (!name.trim()) return false;
    const { error } = await supabase.from('people').insert({ name: name.trim() });
    return !error;
  };

  const deletePerson = async (id) => {
    await supabase.from('people').delete().eq('id', id);
  };

  const editPersonName = async (id, name) => {
    if (!name.trim()) return false;
    const { error } = await supabase.from('people').update({ name: name.trim() }).eq('id', id);
    return !error;
  };

  // ── Columns ───────────────────────────────────────────────
  const addColumn = async (label, type) => {
    if (!label.trim()) return false;
    const id = `${type === 'attendance' ? 'att' : 'txt'}_${Date.now()}`;
    const { error } = await supabase.from('columns').insert({
      id, label: label.trim(), type, fixed: false, position: columns.length,
    });
    return !error;
  };

  const deleteColumn = async (id) => {
    await supabase.from('columns').delete().eq('id', id);
  };

  const renameColumn = async (id, label) => {
    if (!label.trim()) return false;
    const { error } = await supabase.from('columns').update({ label: label.trim() }).eq('id', id);
    return !error;
  };

  // ── Stats ─────────────────────────────────────────────────
  const getPersonStats = (personId) => {
    const attCols = columns.filter(c => c.id.startsWith('att_'));
    if (!attCols.length) return null;
    const result = {};
    attCols.forEach(col => {
      const vals = Object.entries(records)
        .filter(([k]) => k.startsWith(`${personId}__${col.id}__`))
        .map(([, v]) => v);
      result[col.id] = {
        label: col.label,
        present: vals.filter(v => v === '✓').length,
        absent: vals.filter(v => v === '✗').length,
        half: vals.filter(v => v === '½').length,
        total: vals.filter(v => v !== '—' && v !== '').length,
      };
    });
    return result;
  };

  const getDateStats = (date) => {
    const attCols = columns.filter(c => c.id.startsWith('att_'));
    if (!attCols.length || !people.length) return null;
    const col = attCols[0];
    let present = 0, absent = 0, unmarked = 0;
    people.forEach(p => {
      const v = getCellValue(p.id, col.id, date);
      if (v === '✓') present++;
      else if (v === '✗') absent++;
      else unmarked++;
    });
    return { present, absent, unmarked, total: people.length };
  };

  const allDates = [...new Set(
    Object.keys(records).map(k => k.split('__')[2]).filter(Boolean)
  )].sort().reverse();

  // ── Change password ───────────────────────────────────────
  const changePassword = async (newHash) => {
    const { error } = await supabase.from('app_settings').upsert(
      { key: 'password_hash', value: newHash, updated_at: new Date().toISOString() }
    );
    return !error;
  };

  // ── Reset all data ────────────────────────────────────────
  const resetAll = async () => {
    await supabase.from('records').delete().neq('id', 0);
    await supabase.from('columns').delete().neq('id', '');
    await supabase.from('people').delete().neq('id', 0);
  };

  return {
    people, columns, records, loading, error,
    getCellValue, cycleAttendance, setCellText,
    addPerson, deletePerson, editPersonName,
    addColumn, deleteColumn, renameColumn,
    getPersonStats, getDateStats,
    allDates, resetAll, changePassword,
  };
}
