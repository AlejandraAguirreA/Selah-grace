const DB_NAME = 'SelahGraceDB', DB_VERSION = 1;
let db = null;
const esc = s => (s == null ? '' : String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'));
const uid = (p = 'id') => p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
const todayKey = () => new Date().toISOString().slice(0, 10);
const fmtDate = iso => iso ? new Date(iso.length===10?iso+'T12:00:00':iso).toLocaleDateString(state.lang==='es'?'es-MX':'en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

function fallbackHash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}
async function hashPassword(pw) {
  const inp = `selah_grace_v1:${pw}`;
  if (window.crypto?.subtle) {
    try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(inp)); return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join(''); }
    catch (e) { return fallbackHash(inp); }
  }
  return fallbackHash(inp);
}

function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = e => {
      const d = e.target.result;
      [['users','id'],['studies','id'],['plans','id'],['resources','id'],['notes','id'],['prayers','id'],['highlights','id'],['flashcards','id'],['progress','userId'],['settings','key']]
        .forEach(([n, k]) => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, { keyPath: k }); });
    };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
const dbAll = s => new Promise((res, rej) => { const r = db.transaction(s,'readonly').objectStore(s).getAll(); r.onsuccess = () => res(r.result||[]); r.onerror = () => rej(r.error); });
const dbGet = (s, k) => new Promise((res, rej) => { const r = db.transaction(s,'readonly').objectStore(s).get(k); r.onsuccess = () => res(r.result||null); r.onerror = () => rej(r.error); });
const dbPut = (s, v) => new Promise((res, rej) => { const r = db.transaction(s,'readwrite').objectStore(s).put(v); r.onsuccess = () => res(v); r.onerror = () => rej(r.error); });
const dbDel = (s, k) => new Promise((res, rej) => { const r = db.transaction(s,'readwrite').objectStore(s).delete(k); r.onsuccess = () => res(true); r.onerror = () => rej(r.error); });

const state = {
  lang: getLang(), route: 'home', currentUser: null, studies: [], plans: [], resources: [], notes: [], prayers: [], highlights: [], flashcards: [],
  progress: { userId: 'guest', completedStudies: [], completedMap: {}, savedStudies: [], enrolledPlans: {}, readChapters: {}, masteredCards: [] },
  settings: { stripeEnabled: false, stripePublishableKey: '', stripeMonthlyPriceId: '', stripeAnnualPriceId: '', checkoutEndpoint: '' },
  paceDuration: 5, selectedTime: 'all', libraryCategory: 'All', librarySearch: '', libraryTier: 'all',
  activeStudyId: null, activePlanId: null, activePlanDay: 1,
  toolsTab: 'calendar', adminTab: 'analytics', flashcardIndex: 0, flashcardFlipped: false,
  noteSearch: '', noteBookFilter: 'All', prayerFilter: 'All', trackerBook: 'Ruth', editingNoteId: null
};

const isPremiumUser = () => !!(state.currentUser && (state.currentUser.membership === 'monthly' || state.currentUser.membership === 'annual' || state.currentUser.role === 'admin'));
const canAccessItem = tier => tier === 'free' || isPremiumUser();
const isStudyFree = s => s.tier === 'free' || (Number(s.order || 99) <= 7 && s.tier !== 'premium');
const isStudyUnlocked = s => isPremiumUser() || isStudyFree(s);
const isStudyCompleted = id => !!(state.progress.completedMap?.[id] || state.progress.completedStudies?.includes(id));
const isStudySaved = id => !!(state.progress.savedStudies?.includes(id));

async function seedDatabaseIfEmpty() {
  if ((await dbAll('users')).length === 0) {
    await dbPut('users', { id: 'user_hannah', name: 'Hannah Grace', email: 'hannah@example.com', passwordHash: await hashPassword('grace2026'), role: 'member', membership: 'free', studyTimePref: 10, goalPref: 'Closer to God', joinedAt: new Date().toISOString() });
    await dbPut('users', { id: 'user_admin', name: 'Ministry Owner (Admin)', email: 'admin@selahgrace.org', passwordHash: await hashPassword('admin2026'), role: 'admin', membership: 'annual', studyTimePref: 30, goalPref: 'Deep Book Study', joinedAt: new Date().toISOString() });
    await dbPut('notes', { id: 'note_seed_1', userId: 'user_hannah', title: 'Sitting at Jesus\' Feet', book: 'Luke', chapter: '10', verseRef: 'Luke 10:42', tags: ['Devotion'], content: 'Ten quiet minutes in Scripture resets my heart before morning responsibilities begin.', updatedAt: new Date().toISOString() });
    await dbPut('prayers', { id: 'pray_seed_1', userId: 'user_hannah', title: 'Patience at home', category: 'Motherhood', request: 'Lord, help me speak with gentleness today.', answered: false, answerNote: '', createdAt: new Date().toISOString() });
  }
  const sv = await dbGet('settings', 'seedVersion');
  if (!sv || sv.v < 2) {
    for (const s of window.SEED_STUDIES) await dbPut('studies', s);
    for (const p of window.SEED_PLANS) await dbPut('plans', p);
    await dbPut('settings', { key: 'seedVersion', v: 2 });
  }
  if ((await dbAll('flashcards')).length === 0) for (const f of window.SEED_FLASHCARDS) await dbPut('flashcards', f);
  if ((await dbAll('resources')).length === 0) {
    await dbPut('resources', { id: 'res_1', title: 'Quiet Morning Reflection Sheet', description: 'Printable 1-page guide for daily studies.', tier: 'free', fileName: 'Morning-Reflection.txt', mimeType: 'text/plain', dataUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent('SELAH & GRACE — QUIET MORNING REFLECTION\n'), uploadedAt: new Date().toISOString() });
    await dbPut('resources', { id: 'res_2', title: 'The Study Room: Women of Faith Workbook', description: 'Printable workbook for Hannah, Ruth & Esther.', tier: 'premium', fileName: 'Women-of-Faith-Workbook.txt', mimeType: 'text/plain', dataUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent('THE STUDY ROOM — WORKBOOK\n'), uploadedAt: new Date().toISOString() });
  }
  if (!(await dbGet('settings', 'stripe'))) await dbPut('settings', { key: 'stripe', stripeEnabled: false, stripePublishableKey: '', stripeMonthlyPriceId: '', stripeAnnualPriceId: '', checkoutEndpoint: '' });
}

async function loadAppData() {
  state.studies = (await dbAll('studies')).sort((a,b) => (a.duration - b.duration) || ((a.order||99) - (b.order||99)));
  state.plans = await dbAll('plans'); state.resources = await dbAll('resources'); state.flashcards = await dbAll('flashcards');
  const st = await dbGet('settings', 'stripe'); if (st) state.settings = st;
  const sid = localStorage.getItem('selah_session_user_id');
  state.currentUser = sid ? await dbGet('users', sid) : null;
  await loadUserScopedData();
}

async function loadUserScopedData() {
  if (!state.currentUser) { state.notes = []; state.prayers = []; state.highlights = []; state.progress = { userId: 'guest', completedStudies: [], completedMap: {}, savedStudies: [], enrolledPlans: {}, readChapters: {}, masteredCards: [] }; return; }
  const id = state.currentUser.id;
  state.notes = (await dbAll('notes')).filter(n => n.userId === id).sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  state.prayers = (await dbAll('prayers')).filter(p => p.userId === id).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  state.highlights = (await dbAll('highlights')).filter(h => h.userId === id).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  let prog = await dbGet('progress', id);
  if (!prog) prog = { userId: id, completedStudies: [], completedMap: {}, savedStudies: [], enrolledPlans: { plan_7days: [1] }, readChapters: {}, masteredCards: [] };
  prog.completedMap = prog.completedMap || {};
  prog.savedStudies = prog.savedStudies || [];
  state.progress = prog;
}

const saveProgress = async () => { if (state.currentUser) await dbPut('progress', state.progress); };
const safeIcons = () => { if (window.lucide) lucide.createIcons(); };

function showToast(msg, type = 'sage') {
  const c = document.getElementById('toast-container'), el = document.createElement('div');
  const cls = type === 'rose' ? 'bg-rose-600 text-white' : type === 'gold' ? 'bg-gold-600 text-white' : 'bg-espresso text-cream';
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl shadow-soft text-sm font-medium flex items-center gap-2 fade-in ${cls}`;
  el.innerHTML = `<i data-lucide="sparkles" class="w-4 h-4 shrink-0"></i><span>${esc(msg)}</span>`;
  c.appendChild(el); safeIcons(); setTimeout(() => el.remove(), 3400);
}
function openModal(html) { const m = document.getElementById('modal-root'); m.innerHTML = html; m.classList.remove('hidden'); safeIcons(); }
function closeModal() { const m = document.getElementById('modal-root'); m.classList.add('hidden'); m.innerHTML = ''; }
function toggleMobileMenu(force) { document.getElementById('mobile-menu').classList.toggle('hidden', typeof force === 'boolean' ? !force : undefined); }

function updateHeaderUI() {
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  ['en','es'].forEach(l => {
    const b = document.getElementById('lang-btn-' + l);
    if (b) b.className = state.lang === l ? 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-espresso text-cream' : 'px-2.5 py-1 rounded-full text-[11px] font-semibold text-taupe hover:text-espresso';
  });
  const lbl = document.getElementById('header-auth-label'), adm = document.getElementById('admin-nav-btn'), madm = document.getElementById('mobile-admin-btn');
  if (state.currentUser) {
    lbl.textContent = state.currentUser.name.split(' ')[0];
    const isAdm = state.currentUser.role === 'admin';
    adm.classList.toggle('hidden', !isAdm); adm.classList.toggle('inline-flex', isAdm); madm.classList.toggle('hidden', !isAdm);
  } else { lbl.textContent = t('signIn'); adm.classList.add('hidden'); adm.classList.remove('inline-flex'); madm.classList.add('hidden'); }
  document.querySelectorAll('.nav-link').forEach(btn => {
    const active = btn.dataset.nav === state.route || ((state.route === 'study-detail' || state.route === 'pace') && btn.dataset.nav === 'studies') || (state.route === 'plan-detail' && btn.dataset.nav === 'plans');
    btn.className = active ? 'nav-link px-3.5 py-2 rounded-full text-sm font-semibold bg-parchment text-espresso border border-gold-300/60' : 'nav-link px-3.5 py-2 rounded-full text-sm font-medium text-taupe hover:text-espresso';
  });
}

function navigate(route, params = {}) {
  state.route = route;
  if (params.studyId) state.activeStudyId = params.studyId;
  if (params.pace !== undefined) state.paceDuration = Number(params.pace);
  if (params.planId) { state.activePlanId = params.planId; state.activePlanDay = params.day || 1; }
  if (params.toolsTab) state.toolsTab = params.toolsTab;
  if (params.time !== undefined) state.selectedTime = params.time;
  if (params.category) state.libraryCategory = params.category;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function requireAuth(msg) {
  if (state.currentUser) return true;
  showToast(msg || (state.lang==='es'?'Inicia sesión o crea una cuenta gratis para guardar tu progreso.':'Please sign in or create a free account to save your progress.'), 'rose');
  navigate('account'); return false;
}
// FIN APP.JS
