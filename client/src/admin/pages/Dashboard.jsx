import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiAward, FiBookOpen, FiBriefcase, FiFolder, FiInbox, FiMail, FiPlus, FiSettings, FiUser } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import { Badge, Card, PageHeader } from '../components/ui';
import { useAuth } from '../../context/AuthContext';

function Stat({ icon: Icon, label, value, to, sub, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
      <Link to={to} className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/5 dark:bg-grey-800">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300"><Icon size={20} /></span>
        <div>
          <p className="text-2xl font-semibold leading-none">{value ?? '–'}</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{label}{sub ? <span className="text-xs"> · {sub}</span> : null}</p>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Dashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then((r) => setData(r.data.data)).catch((e) => toast.error(errMsg(e)));
  }, []);

  const c = data?.counts || {};
  const stats = [
    { icon: FiFolder, label: 'Projects', value: c.projects, to: '/admin/projects', sub: c.projects != null ? `${c.publishedProjects} published` : '' },
    { icon: FiAward, label: 'Skills', value: c.skills, to: '/admin/skills' },
    { icon: FiBriefcase, label: 'Experience', value: c.experience, to: '/admin/experience' },
    { icon: FiBookOpen, label: 'Education', value: c.education, to: '/admin/education' },
    { icon: FiMail, label: 'Messages', value: c.messages, to: '/admin/messages' },
    { icon: FiInbox, label: 'Unread', value: c.unread, to: '/admin/messages' },
  ];

  return (
    <div>
      <PageHeader title={`Welcome back${admin?.name ? `, ${admin.name.split(' ')[0]}` : ''}`} description="Here is what's on your portfolio right now." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s, i) => <Stat key={s.label} {...s} i={i} />)}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Recent messages" className="lg:col-span-2" actions={<Link to="/admin/messages" className="text-sm text-violet-600 hover:underline">View all</Link>}>
          {!data ? (
            <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-gray-100 dark:bg-white/5" />)}</div>
          ) : data.recentMessages.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">No messages yet. They will appear here when visitors use the contact form.</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-white/5">
              {data.recentMessages.map((m) => (
                <li key={m._id}>
                  <Link to={`/admin/messages?open=${m._id}`} className="flex items-start gap-3 py-3 hover:opacity-80">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.read ? 'bg-transparent' : 'bg-violet-600'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm"><span className={m.read ? '' : 'font-semibold'}>{m.name}</span>{!m.read && <Badge tone="violet">new</Badge>}</p>
                      <p className="truncate text-sm text-gray-500 dark:text-gray-400">{m.subject ? `${m.subject} — ` : ''}{m.message}</p>
                    </div>
                    <time className="shrink-0 text-xs text-gray-400">{new Date(m.createdAt).toLocaleDateString()}</time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick actions">
          <div className="grid gap-2">
            {[
              ['/admin/projects', FiPlus, 'Add a project'],
              ['/admin/skills', FiPlus, 'Add a skill'],
              ['/admin/experience', FiPlus, 'Add experience'],
              ['/admin/profile', FiUser, 'Edit profile & resume'],
              ['/admin/settings', FiSettings, 'Sections & SEO'],
            ].map(([to, Icon, label]) => (
              <Link key={label} to={to} className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2.5 text-sm transition hover:border-violet-400 hover:text-violet-700 dark:border-white/10 dark:hover:text-violet-300">
                <Icon /> {label}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
