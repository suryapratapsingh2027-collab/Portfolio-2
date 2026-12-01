import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiArrowDown, FiArrowUp, FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from './ConfirmDialog';
import { Button, EmptyState, IconButton, PageHeader, Toggle } from './ui';

/**
 * Generic list + create/edit/delete/reorder/visibility screen for a REST collection.
 *  endpoint    '/projects'
 *  toggleField field flipped by the inline switch ('published', 'enabled', 'visible')
 *  renderRow   (item) => JSX for the main cell
 *  Form        ({ initial, onSubmit, saving, onCancel }) => JSX
 *  groupBy     optional (item) => group label
 */
export default function ResourceManager({ title, description, singular, endpoint, toggleField, toggleLabel, renderRow, Form, defaults, searchKeys = [], groupBy, emptyIcon }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | {} (new) | item
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`${endpoint}?all=true`);
      setItems(data.data);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => { load(); }, [load]);

  const save = async (values) => {
    setSaving(true);
    try {
      if (editing?._id) {
        const { data } = await api.put(`${endpoint}/${editing._id}`, values);
        setItems((list) => list.map((i) => (i._id === editing._id ? data.data : i)));
        toast.success(`${singular} updated`);
      } else {
        await api.post(endpoint, values);
        await load();
        toast.success(`${singular} added`);
      }
      setEditing(null);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (item) => {
    const next = !item[toggleField];
    setItems((list) => list.map((i) => (i._id === item._id ? { ...i, [toggleField]: next } : i)));
    try {
      await api.put(`${endpoint}/${item._id}`, { [toggleField]: next });
    } catch (e) {
      setItems((list) => list.map((i) => (i._id === item._id ? { ...i, [toggleField]: !next } : i)));
      toast.error(errMsg(e));
    }
  };

  const move = async (index, dir) => {
    const list = [...items];
    const j = index + dir;
    if (j < 0 || j >= list.length) return;
    [list[index], list[j]] = [list[j], list[index]];
    setItems(list);
    try {
      const { data } = await api.put(`${endpoint}/reorder`, { ids: list.map((i) => i._id) });
      setItems(data.data);
    } catch (e) {
      toast.error(errMsg(e));
      load();
    }
  };

  const remove = async () => {
    setBusyDelete(true);
    try {
      await api.delete(`${endpoint}/${deleting._id}`);
      setItems((list) => list.filter((i) => i._id !== deleting._id));
      toast.success(`${singular} deleted`);
      setDeleting(null);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyDelete(false);
    }
  };

  const term = q.trim().toLowerCase();
  const filtered = useMemo(
    () => (term ? items.filter((i) => searchKeys.some((k) => String(Array.isArray(i[k]) ? i[k].join(' ') : i[k] ?? '').toLowerCase().includes(term))) : items),
    [items, term, searchKeys]
  );
  const canReorder = !term;

  const rows = filtered.map((item) => {
    const index = items.indexOf(item);
    return (
      <li key={item._id} className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-white/[0.02] ${toggleField && !item[toggleField] ? 'opacity-60' : ''}`}>
        {canReorder && (
          <div className="flex flex-col">
            <IconButton label="Move up" onClick={() => move(index, -1)} disabled={index === 0} className="!h-6 !w-6"><FiArrowUp size={14} /></IconButton>
            <IconButton label="Move down" onClick={() => move(index, 1)} disabled={index === items.length - 1} className="!h-6 !w-6"><FiArrowDown size={14} /></IconButton>
          </div>
        )}
        <div className="min-w-0 flex-1">{renderRow(item)}</div>
        {toggleField && <Toggle size="sm" checked={item[toggleField]} onChange={() => toggle(item)} label={<span className="hidden text-xs text-gray-500 sm:inline">{toggleLabel}</span>} />}
        <IconButton label={`Edit ${singular}`} onClick={() => setEditing(item)}><FiEdit2 /></IconButton>
        <IconButton label={`Delete ${singular}`} onClick={() => setDeleting(item)} className="hover:!text-red-500"><FiTrash2 /></IconButton>
      </li>
    );
  });

  let body;
  if (loading) {
    body = <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200/60 dark:bg-white/5" />)}</div>;
  } else if (!items.length) {
    body = (
      <EmptyState icon={emptyIcon} title={`No ${title.toLowerCase()} yet`}>
        <Button className="mt-4" onClick={() => setEditing({})}><FiPlus /> Add {singular.toLowerCase()}</Button>
      </EmptyState>
    );
  } else if (groupBy && !term) {
    const groups = {};
    filtered.forEach((item, i) => { (groups[groupBy(item)] ||= []).push(rows[i]); });
    body = (
      <div className="space-y-4">
        {Object.entries(groups).map(([g, list]) => (
          <div key={g} className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/5 dark:bg-grey-800">
            <p className="border-b border-gray-100 bg-gray-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-white/5 dark:bg-white/[0.02]">{g} · {list.length}</p>
            <ul className="divide-y divide-gray-100 dark:divide-white/5">{list}</ul>
          </div>
        ))}
      </div>
    );
  } else {
    body = <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white dark:divide-white/5 dark:border-white/5 dark:bg-grey-800">{rows}</ul>;
  }

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={<Button onClick={() => setEditing({})}><FiPlus /> Add {singular.toLowerCase()}</Button>}
      />
      {items.length > 4 && searchKeys.length > 0 && (
        <div className="relative mb-4 max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} aria-label={`Search ${title}`}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-grey-800" />
        </div>
      )}
      {body}
      {term && !filtered.length && <p className="py-8 text-center text-sm text-gray-500">No matches for “{q}”.</p>}

      <Modal open={editing !== null} onClose={() => !saving && setEditing(null)} title={editing?._id ? `Edit ${singular}` : `Add ${singular}`} wide>
        {editing !== null && (
          <div className="p-5 md:p-6">
            <h2 className="mb-5 pr-10 text-lg font-semibold">{editing._id ? `Edit ${singular.toLowerCase()}` : `Add ${singular.toLowerCase()}`}</h2>
            <Form initial={{ ...defaults, ...editing }} onSubmit={save} saving={saving} onCancel={() => setEditing(null)} />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete ${singular.toLowerCase()}?`}
        message="This permanently removes it from the database and the public site."
        loading={busyDelete}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

export function FormActions({ saving, onCancel, label = 'Save' }) {
  return (
    <div className="sticky bottom-0 -mx-5 -mb-5 mt-6 flex justify-end gap-2 border-t border-gray-100 bg-white px-5 py-4 dark:border-white/5 dark:bg-grey-800 md:-mx-6 md:-mb-6 md:px-6">
      <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      <Button type="submit" loading={saving}>{label}</Button>
    </div>
  );
}
