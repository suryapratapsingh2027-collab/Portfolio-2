import { useCallback, useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiInbox, FiMail, FiSearch, FiTrash2 } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { Badge, Button, EmptyState, IconButton, PageHeader } from '../components/ui';

const FILTERS = [['all', 'All'], ['unread', 'Unread'], ['read', 'Read']];

export default function Messages() {
  const { setUnread } = useOutletContext() || {};
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [open, setOpen] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/contact', { params: { q: query, status, page, limit: 15 } });
      setRes(data);
      setUnread?.(data.unread);
    } catch (e) {
      toast.error(errMsg(e));
    }
  }, [query, status, page, setUnread]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setTimeout(() => { setQuery(q); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);

  const setRead = async (m, read) => {
    try {
      const { data } = await api.put(`/contact/${m._id}`, { read });
      setRes((r) => ({ ...r, unread: r.unread + (read ? -1 : 1) * (m.read === read ? 0 : 1), data: r.data.map((x) => (x._id === m._id ? data.data : x)) }));
      setUnread?.((u) => Math.max(0, u + (read ? -1 : 1) * (m.read === read ? 0 : 1)));
      if (open?._id === m._id) setOpen(data.data);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const openMsg = useCallback((m) => {
    setOpen(m);
    if (!m.read) setRead(m, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Deep link from dashboard: /admin/messages?open=<id>
  useEffect(() => {
    const id = params.get('open');
    if (!id) return;
    api.get(`/contact/${id}`).then((r) => openMsg(r.data.data)).catch(() => {});
    setParams({}, { replace: true });
  }, [params, setParams, openMsg]);

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/contact/${deleting._id}`);
      toast.success('Message deleted');
      setDeleting(null);
      setOpen(null);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Messages" description={res ? `${res.total} message${res.total === 1 ? '' : 's'} · ${res.unread} unread` : 'Contact form submissions'} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1 sm:max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, subject, message…" aria-label="Search messages"
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-grey-800" />
        </div>
        <div role="tablist" className="flex rounded-lg border border-gray-200 bg-white p-1 dark:border-white/10 dark:bg-grey-800">
          {FILTERS.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={status === k} onClick={() => { setStatus(k); setPage(1); }}
              className={`rounded-md px-3 py-1 text-sm transition ${status === k ? 'bg-violet-600 text-white' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5'}`}>{l}</button>
          ))}
        </div>
      </div>

      {!res ? (
        <div className="space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200/60 dark:bg-white/5" />)}</div>
      ) : res.data.length === 0 ? (
        <EmptyState icon={<FiInbox />} title={query || status !== 'all' ? 'No matching messages' : 'Inbox is empty'}>
          {query || status !== 'all' ? 'Try a different search or filter.' : 'Messages from your contact form will show up here.'}
        </EmptyState>
      ) : (
        <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white dark:divide-white/5 dark:border-white/5 dark:bg-grey-800">
          {res.data.map((m) => (
            <li key={m._id} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
              <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${m.read ? 'bg-transparent' : 'bg-violet-600'}`} aria-label={m.read ? 'read' : 'unread'} />
              <button onClick={() => openMsg(m)} className="min-w-0 flex-1 text-left">
                <p className="flex flex-wrap items-center gap-x-2 text-sm">
                  <span className={m.read ? '' : 'font-semibold'}>{m.name}</span>
                  <span className="text-gray-400">{m.email}</span>
                </p>
                <p className={`truncate text-sm ${m.read ? 'text-gray-500 dark:text-gray-400' : ''}`}>{m.subject || '(no subject)'}</p>
                <p className="truncate text-xs text-gray-400">{m.message}</p>
              </button>
              <time className="hidden shrink-0 text-xs text-gray-400 sm:block">{new Date(m.createdAt).toLocaleString()}</time>
              <IconButton label={m.read ? 'Mark as unread' : 'Mark as read'} onClick={() => setRead(m, !m.read)}><FiMail /></IconButton>
              <IconButton label="Delete message" onClick={() => setDeleting(m)} className="hover:!text-red-500"><FiTrash2 /></IconButton>
            </li>
          ))}
        </ul>
      )}

      {res && res.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span>Page {res.page} of {res.pages}</span>
          <Button variant="secondary" disabled={page >= res.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title="Message" wide>
        {open && (
          <div className="p-6">
            <div className="pr-10">
              <h2 className="text-lg font-semibold">{open.subject || '(no subject)'}</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                From <span className="font-medium text-gray-800 dark:text-gray-200">{open.name}</span> &lt;<a className="text-violet-600 hover:underline" href={`mailto:${open.email}`}>{open.email}</a>&gt;
              </p>
              <p className="mt-0.5 text-xs text-gray-400">{new Date(open.createdAt).toLocaleString()} {open.read ? <Badge>read</Badge> : <Badge tone="violet">unread</Badge>}</p>
            </div>
            <p className="mt-5 whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-4 text-sm leading-relaxed dark:bg-grey-900">{open.message}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => setRead(open, !open.read)}>Mark as {open.read ? 'unread' : 'read'}</Button>
              <Button variant="danger" onClick={() => setDeleting(open)}><FiTrash2 /> Delete</Button>
              <a href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject || 'Your message'}`)}`} className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700">
                <FiMail /> Reply by email
              </a>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} title="Delete message?" message="This cannot be undone." loading={busy} onConfirm={remove} onClose={() => setDeleting(null)} />
    </div>
  );
}
