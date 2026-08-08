import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Activity, ArrowUpRight, Bell, CalendarDays, CheckCircle2, ChevronRight, FileText, HeartPulse, LogIn, LogOut, Menu, Pill, ShieldCheck, Stethoscope, Upload, UserRound, X } from 'lucide-react'
import { hasSupabase, missingSupabaseMessage, supabase } from './lib/supabase'
import './styles.css'

const bp = [{ day: 'Mon', value: 118 }, { day: 'Tue', value: 122 }, { day: 'Wed', value: 119 }, { day: 'Thu', value: 126 }, { day: 'Fri', value: 121 }, { day: 'Sat', value: 124 }, { day: 'Sun', value: 120 }]
const roles = [{ key: 'patient', label: 'Patient', icon: UserRound, copy: 'Upload reports and see your personal health dashboard.' }, { key: 'doctor', label: 'Doctor', icon: Stethoscope, copy: 'Review assigned patient reports and care notes.' }, { key: 'admin', label: 'Admin', icon: ShieldCheck, copy: 'Manage users, roles, and system records.' }]

function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [reports, setReports] = useState([])
  const [authMode, setAuthMode] = useState('login')
  const [role, setRole] = useState('patient')
  const [active, setActive] = useState('Dashboard')
  const [mobile, setMobile] = useState(false)
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(true)

  const notify = (message) => { setToast(message); window.clearTimeout(window.__prmsToast); window.__prmsToast = window.setTimeout(() => setToast(''), 3000) }

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (data.session) loadAccount(data.session.user) ; else setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { setSession(nextSession); if (nextSession) loadAccount(nextSession.user); else { setProfile(null); setReports([]); setLoading(false) } })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function loadAccount(user) {
    setLoading(true)
    const { data: existing } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
    setProfile(existing || { id: user.id, full_name: user.user_metadata?.full_name || user.email, role: user.user_metadata?.role || 'patient' })
    const { data } = await supabase.from('reports').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setReports(data || [])
    setLoading(false)
  }

  if (!session) return <AuthScreen mode={authMode} setMode={setAuthMode} role={role} setRole={setRole} notify={notify} toast={toast} />
  if (loading) return <div className="loading-screen"><HeartPulse size={28} /><b>Loading your secure records…</b></div>
  const isPatient = (profile?.role || 'patient') === 'patient'
  const hasReport = reports.length > 0
  return <div className="app">
    <aside className={mobile ? 'sidebar open' : 'sidebar'}><div className="brand"><div className="brand-mark"><HeartPulse size={21} /></div><div><strong>PRMS</strong><span>Care beyond records</span></div><button className="close-mobile" onClick={() => setMobile(false)}><X size={18} /></button></div>
      <div className="workspace-label">{(profile?.role || 'patient').toUpperCase()} PORTAL</div><nav>{(isPatient ? ['Dashboard', 'Upload report', 'My reports', 'Appointments', 'Prescriptions'] : ['Dashboard', 'Patient reports', 'Appointments', 'Settings']).map(label => <button key={label} className={active === label ? 'nav-item active' : 'nav-item'} onClick={() => { setActive(label); setMobile(false) }}><FileText size={18} /><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><Bell size={16} /></span><div><b>Need help?</b><small>Support center</small></div><ChevronRight size={15} /></div><button className="logout" onClick={async () => { await supabase.auth.signOut(); notify('Logged out safely') }}><LogOut size={17} /> Log out</button></div>
    </aside>
    <main className="main"><header className="topbar"><button className="menu" onClick={() => setMobile(true)}><Menu size={21} /></button><div className="crumb"><span>{profile?.role || 'Patient'} portal</span><ChevronRight size={14} /><b>{active}</b></div><div className="top-actions"><div className="user"><div className="avatar">{(profile?.full_name || session.user.email || 'U').slice(0, 2).toUpperCase()}</div><div className="user-copy"><b>{profile?.full_name || session.user.email}</b><span>{session.user.email}</span></div></div></div></header>
      {isPatient && !hasReport && <UploadGate user={session.user} onUploaded={() => loadAccount(session.user)} notify={notify} />}
      {(!isPatient || hasReport) && (active === 'Dashboard' ? <Dashboard reports={reports} profile={profile} /> : active === 'Upload report' ? <UploadGate user={session.user} onUploaded={() => loadAccount(session.user)} notify={notify} /> : active === 'My reports' || active === 'Patient reports' ? <Reports reports={reports} /> : <Section title={active} />)}
    </main>{toast && <div className="toast"><CheckCircle2 size={18} />{toast}</div>}
  </div>
}

function AuthScreen({ mode, setMode, role, setRole, notify, toast }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(event) { event.preventDefault(); if (!supabase) { notify(missingSupabaseMessage()); return } setBusy(true); const result = mode === 'login' ? await supabase.auth.signInWithPassword({ email, password }) : await supabase.auth.signUp({ email, password, options: { data: { full_name: name, role }, emailRedirectTo: import.meta.env.VITE_SUPABASE_REDIRECT_URL || window.location.origin } }); setBusy(false); if (result.error) notify(mode === 'login' ? 'Invalid email or password.' : result.error.message.includes('confirm') ? 'Check your email to confirm your account.' : 'Could not create this account. Check your details.'); else if (mode === 'signup') notify('Account created. Check your email if confirmation is required.'); }
  return <div className="auth-shell"><div className="auth-card"><div className="auth-brand"><div className="brand-mark"><HeartPulse size={21} /></div><div><strong>PRMS</strong><span>Secure medical records</span></div></div><div className="auth-copy"><p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}</p><h1>{mode === 'login' ? 'Sign in to your care portal' : 'Create your care portal'}</h1><p>{mode === 'login' ? 'Access your protected health records and dashboard.' : 'Choose your role, then securely manage your medical information.'}</p></div><div className="role-picker">{roles.map(item => <button key={item.key} className={role === item.key ? 'role-choice selected' : 'role-choice'} onClick={() => setRole(item.key)}><item.icon size={19} /><span><b>{item.label}</b><small>{item.copy}</small></span></button>)}</div><form onSubmit={submit}>{mode === 'signup' && <label>Full name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Your name" /></label>}<label>Email address<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<input required minLength="6" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" /></label><button className="primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? <><LogIn size={17} /> Sign in</> : 'Create account'}</button></form><button className="auth-switch" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'New to PRMS? Create an account' : 'Already have an account? Sign in'}</button>{toast && <div className="inline-message">{toast}</div>} {!hasSupabase && <p className="config-note">Preview mode: connect Supabase environment variables to enable real accounts.</p>}</div></div>
}

function UploadGate({ user, onUploaded, notify }) {
  const [file, setFile] = useState(null); const [busy, setBusy] = useState(false); const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); const [metrics, setMetrics] = useState({ blood_pressure: '', blood_sugar: '', heart_rate: '', weight: '' })
  async function upload(event) { event.preventDefault(); if (!file) return notify('Choose a PDF, JPG, or PNG report first.'); setBusy(true); const path = `${user.id}/${crypto.randomUUID()}-${file.name}`; const { error: storageError } = await supabase.storage.from('medical-reports').upload(path, file, { contentType: file.type, upsert: false }); if (storageError) { setBusy(false); notify('Upload failed. Please try again.'); return } const extractedText = file.type.startsWith('text/') ? await file.text() : `Uploaded ${file.name}`; const { error } = await supabase.from('reports').insert({ user_id: user.id, file_name: file.name, storage_path: path, mime_type: file.type, extracted_text: extractedText, report_date: date, metrics }); setBusy(false); if (error) notify('Report metadata could not be saved.'); else { notify('Report uploaded. Your dashboard is now ready.'); onUploaded() } }
  return <div className="content"><div className="welcome-row"><div><p className="eyebrow">SECURE REPORT INTAKE</p><h1>Upload your report first</h1><p className="subhead">Your personal dashboard stays locked until a report is saved to your account.</p></div></div><section className="panel upload-panel"><div className="upload-header"><div className="upload-icon"><Upload size={25} /></div><div><h2>Build your health dashboard</h2><p>Upload a PDF, JPG, or PNG. Add key values so your dashboard reflects this report.</p></div></div><form onSubmit={upload} className="upload-form"><label className="dropzone"><Upload size={24} /><b>{file ? file.name : 'Choose a medical report'}</b><span>PDF, JPG, or PNG · private to your account</span><input type="file" accept="application/pdf,image/jpeg,image/png" onChange={e => setFile(e.target.files?.[0] || null)} /></label><label>Report date<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label><div className="metric-fields">{[['blood_pressure','Blood pressure'],['blood_sugar','Blood sugar'],['heart_rate','Heart rate'],['weight','Weight']].map(([key,label]) => <label key={key}>{label}<input value={metrics[key]} onChange={e => setMetrics({ ...metrics, [key]: e.target.value })} placeholder="Optional" /></label>)}</div><button className="primary" disabled={busy}><Upload size={17} />{busy ? 'Uploading…' : 'Upload and open dashboard'}</button></form></section></div>
}

function Dashboard({ reports, profile }) { const latest = reports[0]; const metrics = latest?.metrics || {}; return <div className="content"><div className="welcome-row"><div><p className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p><h1>Good morning, {(profile?.full_name || 'there').split(' ')[0]}</h1><p className="subhead">This dashboard is based on your uploaded report.</p></div><div className="report-badge"><CheckCircle2 size={17} /> {reports.length} report{reports.length === 1 ? '' : 's'} connected</div></div><section className="stats-grid">{[['Blood pressure', metrics.blood_pressure || 'Not provided', 'Latest report'], ['Blood sugar', metrics.blood_sugar || 'Not provided', 'Latest report'], ['Heart rate', metrics.heart_rate || 'Not provided', 'Latest report'], ['Weight', metrics.weight || 'Not provided', 'Latest report']].map(([label, value, status]) => <div className="stat-card" key={label}><div className="metric-icon teal"><HeartPulse size={19} /></div><div className="stat-meta"><span>{label}</span><b>{value}</b><small>{status}</small></div><ArrowUpRight className="stat-arrow" size={16} /></div>)}</section><div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Health overview</h2><p>Use the report timeline to discuss trends with your clinician.</p></div></div><div className="chart"><ResponsiveContainer width="100%" height={230}><AreaChart data={bp}><XAxis dataKey="day" axisLine={false} tickLine={false} /><YAxis domain={[100, 140]} axisLine={false} tickLine={false} /><Tooltip /><Area type="monotone" dataKey="value" stroke="#0f9f9a" fill="#e6f7f5" /></AreaChart></ResponsiveContainer></div></section><section className="panel appointment"><div className="panel-heading"><div><h2>Latest report</h2><p>{latest?.report_date || 'Recently uploaded'}</p></div><FileText size={20} /></div><div className="report-file"><FileText size={22} /><div><b>{latest?.file_name}</b><span>{latest?.mime_type}</span></div></div><p className="subhead">Your dashboard data is informational and not a diagnosis. Share the original report with your doctor.</p></section></div></div> }
function Reports({ reports }) { return <div className="content"><div className="welcome-row"><div><p className="eyebrow">SECURE RECORDS</p><h1>Medical reports</h1><p className="subhead">Only records visible to your signed-in account are shown.</p></div></div><section className="panel records">{reports.length ? reports.map(report => <div className="record" key={report.id}><span className="record-icon"><FileText size={17} /></span><div><b>{report.file_name}</b><span>{report.report_date || 'No date'} · {report.mime_type}</span></div><ChevronRight size={15} /></div>) : <p>No reports yet.</p>}</section></div> }
function Section({ title }) { return <div className="content"><div className="welcome-row"><div><p className="eyebrow">SECURE PORTAL</p><h1>{title}</h1><p className="subhead">This role-aware workspace is ready for protected healthcare workflows.</p></div></div><section className="panel empty-panel"><div className="empty-icon"><FileText size={24} /></div><h2>{title} workspace</h2><p>Only authorized records for your role will appear here.</p></section></div> }

createRoot(document.getElementById('root')).render(<App />)
