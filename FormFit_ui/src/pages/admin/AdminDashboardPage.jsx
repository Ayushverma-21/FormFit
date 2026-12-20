import PolicyManager from './PolicyManager';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ClipboardList,
  FileCheck2,
  FolderTree,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Settings,
  Wrench,
} from '../../components/common/icons';
import { adminApi } from '../../services/api';
import { clearCredentials, setCredentials } from '../../store/authSlice';
import { addToast } from '../../store/uiSlice';
import useDocumentHead from '../../hooks/useDocumentHead';
import RecordManager from '../../features/admin/RecordManager';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'categories', label: 'Examination Categories', Icon: FolderTree },
  { id: 'exams', label: 'Examinations', Icon: GraduationCap },
  { id: 'notifications', label: 'Recruitment Notifications', Icon: Bell },
  { id: 'requirements', label: 'Document Requirements', Icon: FileCheck2 },
  { id: 'tools', label: 'Tool Management', Icon: Wrench },
  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
  { id: 'feedback', label: 'Feedback', Icon: MessageSquare },
  { id: 'ads', label: 'Advertisements', Icon: Megaphone },
  { id: 'seo', label: 'SEO Management', Icon: Globe },
  { id: 'compliance', label: 'Privacy & Compliance', Icon: Settings },
  { id: 'settings', label: 'Website Settings', Icon: Settings },
  { id: 'audit', label: 'Audit Logs', Icon: ClipboardList },
];

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, admin } = useSelector((state) => state.auth);
  const [checkingSession, setCheckingSession] = useState(!isAuthenticated);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [dashboard, setDashboard] = useState(null);
  const [usageStats, setUsageStats] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [settingsList, setSettingsList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [announcementText, setAnnouncementText] = useState('');

  useDocumentHead({
    title: 'Admin Dashboard – FormFit',
    description: 'FormFit protected administration panel.',
    canonicalPath: '/admin',
  });

  useEffect(() => {
    if (isAuthenticated) {
      setCheckingSession(false);
      return;
    }
    adminApi
      .refresh()
      .then((res) => {
        const d = res.data?.data;
        if (d?.access_token) {
          dispatch(setCredentials({ accessToken: d.access_token, admin: d.admin }));
        }
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, [isAuthenticated, dispatch]);

  const loadSectionData = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [
        dashRes,
        usageRes,
        fbRes,
        setRes,
        auditRes,
      ] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getUsageAnalytics({ days: 30 }),
        adminApi.listFeedback({ page_size: 50 }),
        adminApi.listSettings(),
        adminApi.getAuditLogs({ page_size: 50 }),
      ]);
      setDashboard(dashRes.data?.data || null);
      setUsageStats(usageRes.data?.data || []);
      setFeedbackList(fbRes.data?.items || []);
      const sItems = setRes.data?.data || [];
      setSettingsList(sItems);
      const ann = sItems.find((s) => s.setting_key === 'announcement');
      setAnnouncementText(ann?.setting_value?.text || '');
      setAuditLogs(auditRes.data?.items || []);
    } catch {
      dispatch(addToast({ type: 'error', message: 'Failed to load admin data' }));
    }
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    loadSectionData();
  }, [loadSectionData]);

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      dispatch(addToast({ type: 'error', message: 'Server logout failed. Retry to revoke this session.' }));
      return;
    }
    dispatch(clearCredentials());
    navigate('/admin/login', { replace: true });
  };

  const runAction = async (fn, successMsg) => {
    try {
      await fn();
      dispatch(addToast({ type: 'success', message: successMsg }));
      loadSectionData();
      return true;
    } catch (err) {
      dispatch(
        addToast({
          type: 'error',
          message: err.response?.data?.error?.message || 'Operation failed',
        })
      );
      return false;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:flex">
        <div className="mb-6 px-2">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            Form<span className="text-[#2563EB]">Fit</span> Admin
          </p>
          <p className="truncate text-xs text-slate-500">{admin?.email}</p>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                activeTab === id
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/50"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-auto p-4 sm:p-8">
        {/* Mobile Tab Switcher */}
        <div className="mb-4 flex items-center justify-between gap-2 md:hidden">
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            className="ff-input"
          >
            {NAV_ITEMS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <button type="button" onClick={handleLogout} className="ff-btn-secondary shrink-0 px-3 py-2 text-xs text-[#DC2626]">
            Logout
          </button>
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Overview</h1>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Exam Categories', val: dashboard?.exam_categories ?? 0 },
                { label: 'Examinations', val: dashboard?.examinations ?? 0 },
                { label: 'Verified Notifications', val: dashboard?.verified_notifications ?? 0 },
                { label: 'Draft Notifications', val: dashboard?.draft_notifications ?? 0 },
                { label: 'Registered Tools', val: dashboard?.tools ?? 0 },
                { label: 'Total Tool Runs', val: dashboard?.total_tool_runs ?? 0 },
                { label: 'New Feedback', val: dashboard?.new_feedback ?? 0 },
              ].map((stat) => (
                <div key={stat.label} className="ff-card p-5">
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{stat.val}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {['categories', 'exams', 'notifications', 'requirements', 'tools', 'ads', 'seo'].includes(activeTab) && <RecordManager key={activeTab} resource={activeTab} role={admin?.role} />}

        {activeTab === 'analytics' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Anonymous Daily Usage Summary (Last 30 Days)</h1>
            <div className="ff-card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                  <tr><th className="p-3">Tool</th><th className="p-3">Total Runs</th><th className="p-3">Success</th><th className="p-3">Failed</th></tr>
                </thead>
                <tbody>
                  {usageStats.map((u) => (
                    <tr key={u.tool_slug} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="p-3 font-medium">{u.tool_name}</td>
                      <td className="p-3">{u.total_usage}</td>
                      <td className="p-3 text-[#16A34A]">{u.successful_processing}</td>
                      <td className="p-3 text-[#DC2626]">{u.failed_processing}</td>
                    </tr>
                  ))}
                  {usageStats.length === 0 && (
                    <tr><td colSpan={4} className="p-6 text-center text-xs text-slate-500">No anonymous usage events recorded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">User Feedback</h1>
            <div className="space-y-3">
              {feedbackList.map((f) => (
                <div key={f.id} className="ff-card p-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-semibold text-sm">{f.subject} <span className="text-xs font-normal text-slate-500">({f.name} • {f.email})</span></p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{f.message}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={f.status}
                      onChange={(e) => runAction(() => adminApi.updateFeedback(f.id, { status: e.target.value }), 'Feedback status updated')}
                      className="ff-input w-32 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'compliance' && <PolicyManager />}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Website Settings</h1>
            <div className="ff-card p-5 space-y-3">
              <label className="block text-xs font-semibold text-slate-500">
                Global Announcement Banner (leave empty to hide)
              </label>
              <input
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                placeholder="e.g. Verified SSC & RRB presets updated!"
                className="ff-input"
              />
              <button
                type="button"
                onClick={() =>
                  runAction(
                    () => adminApi.upsertSetting('announcement', { text: announcementText.trim() || null }),
                    'Announcement updated'
                  )
                }
                className="ff-btn-primary"
              >
                Save Announcement
              </button>
            </div>
            <div className="ff-card p-5">
              <h2 className="text-sm font-semibold mb-2">All Stored Keys</h2>
              <pre className="overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">
                {JSON.stringify(settingsList, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-4">
            <h1 className="text-xl font-bold">Audit Logs</h1>
            <div className="ff-card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
                  <tr><th className="p-3">Action</th><th className="p-3">Entity</th><th className="p-3">Changes</th><th className="p-3">Timestamp</th></tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="p-3 font-semibold">{log.action}</td>
                      <td className="p-3 text-xs">{log.entity_type}</td>
                      <td className="p-3 text-xs text-slate-500">{JSON.stringify(log.changes)}</td>
                      <td className="p-3 text-xs">{new Date(log.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
