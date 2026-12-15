import { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, Brain, Compass, Heart, Leaf, LockKeyhole, Menu, PenLine, ShieldCheck, Sparkles, Target, Wallet, X } from 'lucide-react';
import { copy, type Language } from './i18n/copy';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type Section = 'home' | 'library' | 'coach' | 'principles' | 'journal' | 'goals';
type CoachMode = 'teacher' | 'socratic' | 'strategist' | 'companion';
const navItems = [
  { id: 'home' as const, icon: Compass, key: 'dashboard' }, { id: 'library' as const, icon: BookOpen, key: 'library' },
  { id: 'coach' as const, icon: Brain, key: 'coach' }, { id: 'principles' as const, icon: Heart, key: 'principles' },
  { id: 'journal' as const, icon: PenLine, key: 'journal' }, { id: 'goals' as const, icon: Target, key: 'goals' },
];
const pillarItems = [
  { icon: Compass, title: 'worldview', desc: 'worldviewDesc', tint: 'sand' }, { icon: Leaf, title: 'health', desc: 'healthDesc', tint: 'sage' },
  { icon: Wallet, title: 'wealth', desc: 'wealthDesc', tint: 'clay' }, { icon: Heart, title: 'relationships', desc: 'relationshipsDesc', tint: 'rose' },
  { icon: Sparkles, title: 'happiness', desc: 'happinessDesc', tint: 'lilac' },
];
const modes: CoachMode[] = ['teacher', 'socratic', 'strategist', 'companion'];

export default function App() {
  const [lang, setLang] = useState<Language>('vi');
  const [section, setSection] = useState<Section>('home');
  const [mode, setMode] = useState<CoachMode>('socratic');
  const [question, setQuestion] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const t = copy[lang];

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUserEmail(session?.user.email ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn() {
    if (!supabase) { setNotice(t.setupText); return; }
    const email = window.prompt(lang === 'vi' ? 'Nhập email để nhận link đăng nhập:' : 'Enter your email for a sign-in link:');
    if (!email) return;
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL } });
    setNotice(error ? error.message : (lang === 'vi' ? 'Đã gửi link đăng nhập. Hãy kiểm tra email.' : 'Sign-in link sent. Check your email.'));
  }
  async function signOut() { if (supabase) await supabase.auth.signOut(); }
  function startCoach() { setSection('coach'); }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">A</div><div><div className="brand-name">THE ART OF LIVING</div><div className="brand-caption">A PERSONAL FIELD GUIDE</div></div><button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="side-label">{t.explore}</div>
      <nav>{navItems.map(item => <button key={item.id} className={`nav-item ${section === item.id ? 'active' : ''}`} onClick={() => {setSection(item.id);setMobileOpen(false);}}><item.icon size={17}/><span>{t[item.key as keyof typeof t]}</span>{section === item.id && <span className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="privacy-mini"><LockKeyhole size={15}/><span>{lang === 'vi' ? 'Không gian riêng tư' : 'Your private space'}</span></div><div className="profile-row"><div className="avatar">{userEmail ? userEmail[0].toUpperCase() : 'Y'}</div><div className="profile-text"><strong>{userEmail ?? (lang === 'vi' ? 'Không gian của bạn' : 'Your space')}</strong><small>{isSupabaseConfigured ? (userEmail ? 'Personal account' : 'Not signed in') : 'Local preview'}</small></div><button className="tiny-action" onClick={userEmail ? signOut : signIn}>{userEmail ? '↗' : '＋'}</button></div></div>
    </aside>
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
    <main className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={19}/></button><div className="breadcrumb">{t.title}<span>/</span><strong>{t[navItems.find(x => x.id === section)!.key as keyof typeof t]}</strong></div><div className="top-actions"><span className="edition">PERSONAL EDITION</span><div className="lang-switch"><button className={lang === 'vi' ? 'selected' : ''} onClick={() => setLang('vi')}>VI</button><button className={lang === 'en' ? 'selected' : ''} onClick={() => setLang('en')}>EN</button></div></div></header>
      <div className="content-wrap">
        {section === 'home' && <>
          <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/>{t.eyebrow}</div><h1>{t.title}<span className="period">.</span></h1><p className="hero-subtitle">{t.subtitle}</p><div className="hero-meta"><span className="meta-rule"/>{t.today} · {new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</div></div><div className="hero-art" aria-hidden="true"><div className="sun-disc"/><div className="arch arch-one"/><div className="arch arch-two"/><div className="art-caption">01 / INTENTION</div></div></section>
          <section className="welcome-grid"><div className="welcome-copy"><div className="section-kicker">A NOTE TO YOURSELF</div><h2>{t.greeting}</h2><p>{t.prompt}</p><button className="text-link" onClick={startCoach}>{t.continue}<ArrowUpRight size={16}/></button></div><div className="reflection-card"><div className="reflection-top"><span>{t.reflection}</span><Sparkles size={16}/></div><div className="reflection-question">“{t.reflectionQ}”</div><button className="round-arrow" onClick={startCoach} aria-label={t.continue}><ArrowUpRight size={18}/></button><div className="reflection-index">REFLECTION Nº 001</div></div></section>
          <section className="pillars-section"><div className="section-heading"><div><div className="section-kicker">THE FRAMEWORK</div><h2>{t.pillars}</h2></div><span className="heading-count">05 AREAS</span></div><div className="pillar-grid">{pillarItems.map((p,i) => <button key={p.title} className="pillar-card" onClick={() => setSection('library')}><div className={`pillar-icon ${p.tint}`}><p.icon size={19}/></div><div className="pillar-number">0{i+1}</div><h3>{t[p.title as keyof typeof t]}</h3><p>{t[p.desc as keyof typeof t]}</p><ArrowUpRight className="pillar-arrow" size={17}/></button>)}</div></section>
          <section className="thought-card"><div className="thought-symbol">“</div><div><div className="section-kicker">{t.sample}</div><h3>{t.sampleTitle}</h3><p>{t.sampleText}</p></div><div className="thought-mark">STOICISM<br/>01—05</div></section>
        </>}
        {section === 'coach' && <section className="inner-page"><div className="eyebrow"><span className="eyebrow-line"/>YOUR THINKING PARTNER</div><h1 className="inner-title">{t.coachTitle}<span className="period">.</span></h1><p className="inner-lead">{t.coachIntro}</p><div className="mode-grid">{modes.map((m,i) => <button key={m} className={`mode-card ${mode === m ? 'chosen' : ''}`} onClick={() => setMode(m)}><span className="mode-no">0{i+1}</span><strong>{t[m]}</strong><p>{t[`${m}Desc` as keyof typeof t]}</p><span className="mode-check">{mode === m ? '●' : '○'}</span></button>)}</div><div className="coach-composer"><div className="composer-top"><Brain size={17}/><span>{t.ask}</span><span className="mode-pill">{t[mode]}</span></div><textarea value={question} onChange={e => setQuestion(e.target.value)} placeholder={t.placeholder}/><div className="composer-bottom"><span>{lang === 'vi' ? 'AI sẽ phản hồi theo ngôn ngữ bạn chọn.' : 'AI will respond in your selected language.'}</span><button className="primary-button" onClick={() => setNotice(lang === 'vi' ? 'AI Coach sẽ hoạt động sau khi bạn cấu hình Supabase Edge Function và khóa API phía máy chủ.' : 'AI Coach will be enabled after configuring the Supabase Edge Function and server-side API key.')} disabled={!question.trim()}>{t.send}<ArrowUpRight size={16}/></button></div></div><p className="privacy-line"><ShieldCheck size={15}/>{t.privateNote}</p></section>}
        {section !== 'home' && section !== 'coach' && <section className="inner-page"><div className="eyebrow"><span className="eyebrow-line"/>THE ART OF LIVING</div><h1 className="inner-title">{t[navItems.find(x => x.id === section)!.key as keyof typeof t]}<span className="period">.</span></h1><p className="inner-lead">{section === 'library' ? t.libraryDesc : section === 'principles' ? t.principlesDesc : section === 'journal' ? t.journalDesc : t.goalsDesc}</p><div className="empty-state"><div className="empty-icon"><BookOpen size={22}/></div><h3>{lang === 'vi' ? 'Không gian đang được chuẩn bị' : 'This space is taking shape'}</h3><p>{lang === 'vi' ? 'Cấu trúc dữ liệu và quyền riêng tư đã được thiết kế. Kết nối Supabase để bắt đầu lưu nội dung cá nhân.' : 'The data model and privacy boundaries are designed. Connect Supabase to begin saving your personal content.'}</p><button className="text-link" onClick={() => setNotice(t.setupText)}>{t.setupCta}<ArrowUpRight size={16}/></button></div></section>}
        <footer className="footer"><span>{t.footer}</span><span>THE ART OF LIVING <i>·</i> EST. 2026</span></footer>
      </div>
    </main>
    {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}
  </div>;
}
