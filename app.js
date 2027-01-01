const DB_NAME = 'SelahGraceDB', DB_VERSION = 1;
let db = null;
const esc = s => (s == null ? '' : String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'));
const uid = (p = 'id') => p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
const fmtDate = iso => iso ? new Date(iso).toLocaleDateString(state.lang==='es'?'es-MX':'en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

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
  progress: { userId: 'guest', completedStudies: [], enrolledPlans: {}, readChapters: {}, masteredCards: [] },
  settings: { stripeEnabled: false, stripePublishableKey: '', stripeMonthlyPriceId: '', stripeAnnualPriceId: '', checkoutEndpoint: '' },
  selectedTime: 'all', libraryCategory: 'All', librarySearch: '', libraryTier: 'all',
  activeStudyId: null, activePlanId: null, activePlanDay: 1,
  toolsTab: 'prayers', adminTab: 'analytics', flashcardIndex: 0, flashcardFlipped: false,
  noteSearch: '', noteBookFilter: 'All', prayerFilter: 'All', trackerBook: 'Ruth', editingNoteId: null
};

const isPremiumUser = () => !!(state.currentUser && (state.currentUser.membership === 'monthly' || state.currentUser.membership === 'annual' || state.currentUser.role === 'admin'));
const canAccessItem = tier => tier === 'free' || isPremiumUser();

async function seedDatabaseIfEmpty() {
  if ((await dbAll('users')).length === 0) {
    await dbPut('users', { id: 'user_hannah', name: 'Hannah Grace', email: 'hannah@example.com', passwordHash: await hashPassword('grace2026'), role: 'member', membership: 'free', studyTimePref: 10, goalPref: 'Closer to God', joinedAt: new Date().toISOString() });
    await dbPut('users', { id: 'user_admin', name: 'Ministry Owner (Admin)', email: 'admin@selahgrace.org', passwordHash: await hashPassword('admin2026'), role: 'admin', membership: 'annual', studyTimePref: 30, goalPref: 'Deep Book Study', joinedAt: new Date().toISOString() });
    await dbPut('notes', { id: 'note_seed_1', userId: 'user_hannah', title: 'Sitting at Jesus\' Feet', book: 'Luke', chapter: '10', verseRef: 'Luke 10:42', tags: ['Devotion'], content: 'Ten quiet minutes in Scripture resets my heart before morning responsibilities begin.', updatedAt: new Date().toISOString() });
    await dbPut('prayers', { id: 'pray_seed_1', userId: 'user_hannah', title: 'Patience at home', category: 'Motherhood', request: 'Lord, help me speak with gentleness today.', answered: false, answerNote: '', createdAt: new Date().toISOString() });
    await dbPut('highlights', { id: 'hl_seed_1', userId: 'user_hannah', reference: 'Lamentations 3:22–23', text: 'They are new every morning. Great is your faithfulness.', insight: 'Yesterday never limits today\'s grace.', color: 'rose', createdAt: new Date().toISOString() });
  }
  if ((await dbAll('studies')).length === 0) for (const s of window.SEED_STUDIES) await dbPut('studies', s);
  if ((await dbAll('plans')).length === 0) for (const p of window.SEED_PLANS) await dbPut('plans', p);
  if ((await dbAll('flashcards')).length === 0) for (const f of window.SEED_FLASHCARDS) await dbPut('flashcards', f);
  if ((await dbAll('resources')).length === 0) {
    await dbPut('resources', { id: 'res_1', title: 'Quiet Morning Reflection Sheet', description: 'Printable 1-page guide for 5–15m studies.', tier: 'free', fileName: 'Morning-Reflection.txt', mimeType: 'text/plain', dataUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent('SELAH & GRACE — QUIET MORNING REFLECTION\n'), uploadedAt: new Date().toISOString() });
    await dbPut('resources', { id: 'res_2', title: 'The Study Room: Women of Faith Workbook', description: 'Printable workbook for Hannah, Ruth & Esther.', tier: 'premium', fileName: 'Women-of-Faith-Workbook.txt', mimeType: 'text/plain', dataUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent('THE STUDY ROOM — WORKBOOK\n'), uploadedAt: new Date().toISOString() });
  }
  if (!(await dbGet('settings', 'stripe'))) await dbPut('settings', { key: 'stripe', stripeEnabled: false, stripePublishableKey: '', stripeMonthlyPriceId: '', stripeAnnualPriceId: '', checkoutEndpoint: '' });
}

async function loadAppData() {
  state.studies = await dbAll('studies'); state.plans = await dbAll('plans'); state.resources = await dbAll('resources'); state.flashcards = await dbAll('flashcards');
  const st = await dbGet('settings', 'stripe'); if (st) state.settings = st;
  const sid = localStorage.getItem('selah_session_user_id');
  state.currentUser = sid ? await dbGet('users', sid) : null;
  await loadUserScopedData();
}

async function loadUserScopedData() {
  if (!state.currentUser) { state.notes = []; state.prayers = []; state.highlights = []; state.progress = { userId: 'guest', completedStudies: [], enrolledPlans: {}, readChapters: {}, masteredCards: [] }; return; }
  const id = state.currentUser.id;
  state.notes = (await dbAll('notes')).filter(n => n.userId === id).sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  state.prayers = (await dbAll('prayers')).filter(p => p.userId === id).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  state.highlights = (await dbAll('highlights')).filter(h => h.userId === id).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  let prog = await dbGet('progress', id);
  if (!prog) { prog = { userId: id, completedStudies: [], enrolledPlans: { plan_7days: [1] }, readChapters: {}, masteredCards: [] }; await dbPut('progress', prog); }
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
    const active = btn.dataset.nav === state.route || (state.route === 'study-detail' && btn.dataset.nav === 'studies') || (state.route === 'plan-detail' && btn.dataset.nav === 'plans');
    btn.className = active ? 'nav-link px-3.5 py-2 rounded-full text-sm font-semibold bg-parchment text-espresso border border-gold-300/60' : 'nav-link px-3.5 py-2 rounded-full text-sm font-medium text-taupe hover:text-espresso';
  });
}

function navigate(route, params = {}) {
  state.route = route;
  if (params.studyId) state.activeStudyId = params.studyId;
  if (params.planId) { state.activePlanId = params.planId; state.activePlanDay = params.day || 1; }
  if (params.toolsTab) state.toolsTab = params.toolsTab;
  if (params.time !== undefined) state.selectedTime = params.time;
  if (params.category) state.libraryCategory = params.category;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function requireAuth(msg) {
  if (state.currentUser) return true;
  showToast(msg || (state.lang==='es'?'Inicia sesión o crea una cuenta gratis primero.':'Please sign in or create a free account first.'), 'rose');
  navigate('account'); return false;
}

function studyCardHTML(s) {
  const ok = canAccessItem(s.tier), done = state.progress.completedStudies?.includes(s.id);
  return `<article class="bg-cream border border-beige rounded-3xl p-6 shadow-card flex flex-col justify-between"><div><div class="flex justify-between gap-2 mb-3"><span class="px-2.5 py-1 rounded-full text-[11px] bg-parchment text-taupe">${esc(loc(s,'category'))}</span><div class="flex gap-1.5"><span class="px-2.5 py-1 rounded-full text-[11px] bg-sage-50 text-sage-700">${s.duration}m</span><span class="px-2.5 py-1 rounded-full text-[11px] ${s.tier==='premium'?'bg-gold-100 text-gold-600 font-semibold':'bg-rose-50 text-rose-600'}">${s.tier==='premium'?t('premBadge'):t('freeBadge')}</span></div></div><h3 class="font-serif text-2xl font-semibold">${esc(loc(s,'title'))}</h3><p class="text-xs text-taupe mt-1">${esc(loc(s,'subtitle'))}</p><div class="mt-4 pt-3 border-t border-beige/70 flex justify-between text-xs"><span class="font-medium">${esc(loc(s,'reference'))}</span>${done?`<span class="text-sage-600 font-semibold">${t('completed')}</span>`:''}</div></div><button onclick="navigate('study-detail',{studyId:'${s.id}'})" class="mt-5 w-full py-2.5 rounded-full text-xs font-semibold ${ok?'bg-espresso text-cream':'bg-gold-100 text-gold-600 border border-gold-300'}">${ok?t('openStudy'):t('previewUnlock')}</button></article>`;
}

function renderHome() {
  const times = [[5,t('tShortDesc')],[10,t('tShortDesc')],[15,t('tMidDesc')],[30,t('tLongDesc')],[45,t('tLongDesc')],[60,t('tLongDesc')]];
  const featured = state.studies.filter(s => s.published && s.featured).slice(0, 3);
  return `
    <section class="border-b border-beige/80 bg-gradient-to-b from-cream to-ivory">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 grid lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-7 space-y-5">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium"><i data-lucide="feather" class="w-3.5 h-3.5"></i><span>${t('heroBadge')}</span></div>
          <h1 class="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-espresso leading-[1.08]">${t('heroTitle1')} <span class="italic text-rose-500 font-normal">${t('heroTitle2')}</span></h1>
          <p class="text-base text-taupe max-w-2xl leading-relaxed">${t('heroDesc')}</p>
          <div class="flex flex-wrap gap-3">
            <button onclick="document.getElementById('choose-time-sec').scrollIntoView({behavior:'smooth'})" class="px-6 py-3 rounded-full bg-espresso text-cream text-sm font-medium hover:bg-sage-700 shadow-soft inline-flex items-center gap-2"><i data-lucide="clock" class="w-4 h-4"></i><span>${t('chooseTimeBtn')}</span></button>
            <button onclick="openPlannerModal()" class="px-6 py-3 rounded-full bg-cream border border-gold-300 text-espresso text-sm font-medium hover:bg-parchment inline-flex items-center gap-2"><i data-lucide="sparkles" class="w-4 h-4 text-gold-500"></i><span>${t('personalizeBtn')}</span></button>
          </div>
          ${state.currentUser ? `<div class="flex items-center gap-3 text-sm text-sage-700 bg-sage-50 border border-sage-200 rounded-2xl px-4 py-3 max-w-xl"><i data-lucide="sun" class="w-4 h-4 text-gold-500"></i><span><strong>${t('welcomeBack')}, ${esc(state.currentUser.name.split(' ')[0])}!</strong> ${t('letsSpend')}</span><button onclick="navigate('account')" class="ml-auto text-xs font-semibold underline">${t('dashboard')}</button></div>` : ''}
        </div>
        <div class="lg:col-span-5 text-center">
          <div class="max-w-xs mx-auto rounded-t-full rounded-b-3xl bg-cream border border-gold-300/70 p-4 shadow-soft">
            <img src="./1798780194230.jpg" alt="Selah & Grace" class="w-44 h-44 mx-auto object-contain rounded-2xl"/>
            <div class="mt-3 pt-3 border-t border-beige text-left">
              <div class="text-[11px] uppercase tracking-widest text-gold-600 font-semibold">${t('anchorTitle')}</div>
              <p class="font-scripture italic text-sm text-espresso mt-1">${t('anchorVerse')}</p>
              <div class="text-xs text-taupe mt-1">${t('anchorRef')}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section id="choose-time-sec" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="text-center max-w-2xl mx-auto mb-8"><div class="editorial-divider text-xs uppercase tracking-[0.22em] font-semibold mb-2">${t('paceTag')}</div><h2 class="font-serif text-3xl sm:text-4xl font-semibold">${t('chooseTimeTitle')}</h2></div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">${times.map(([m,d])=>`<button onclick="navigate('studies',{time:${m},category:'All'})" class="group text-left bg-cream border border-beige hover:border-rose-400 rounded-3xl p-5 shadow-card flex items-start gap-4"><div class="w-12 h-12 rounded-2xl bg-parchment border border-gold-300/60 flex flex-col items-center justify-center shrink-0"><span class="font-serif text-xl font-bold leading-none">${m}</span><span class="text-[10px] uppercase text-taupe">${t('minLabel')}</span></div><div class="flex-1"><div class="font-serif text-xl font-semibold">${m} ${t('minLabel')} — ${m===60?t('deepStudyLabel'):t('studyLabel')}</div><p class="text-xs text-taupe mt-1">${d}</p></div><i data-lucide="arrow-right" class="w-4 h-4 text-taupe mt-1"></i></button>`).join('')}</div>
    </section>
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div class="flex items-end justify-between mb-6"><h2 class="font-serif text-3xl font-semibold">${t('featuredTitle')}</h2><button onclick="navigate('studies',{time:'all',category:'All'})" class="text-sm font-medium text-sage-700 inline-flex items-center gap-1"><span>${t('fullLib')}</span><i data-lucide="arrow-right" class="w-4 h-4"></i></button></div>
      <div class="grid md:grid-cols-3 gap-6">${featured.map(studyCardHTML).join('')}</div>
    </section>
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-2 gap-8">
      <div class="bg-cream border border-beige rounded-3xl p-7 shadow-card">
        <div class="text-xs uppercase tracking-[0.2em] text-rose-500 font-semibold">${t('catTag')}</div>
        <h3 class="font-serif text-3xl font-semibold mt-1">${t('catTitle')}</h3>
        <div class="flex flex-wrap gap-2 mt-4">${window.WOMEN_LIST.map(w=>`<button onclick="state.librarySearch='${esc(w.split(' ')[0])}';navigate('studies',{category:'Women of the Bible',time:'all'});" class="px-3 py-1 rounded-full bg-parchment border border-beige text-xs font-medium">${esc(w)}</button>`).join('')}</div>
        <div class="flex flex-wrap gap-2 mt-3">${window.TOPIC_LIST.slice(0,6).map(tp=>`<button onclick="state.librarySearch='${esc(tp)}';navigate('studies',{category:'Biblical Topics',time:'all'});" class="px-3 py-1 rounded-full bg-sage-50 border border-sage-200 text-xs text-sage-700">${esc(tp)}</button>`).join('')}</div>
      </div>
      <div class="bg-parchment/70 border border-gold-300/60 rounded-3xl p-7 shadow-card flex flex-col justify-between">
        <div><span class="px-3 py-1 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold">${t('studyRoom')}</span><h3 class="font-serif text-3xl font-semibold mt-3">${t('freeAndPrem')}</h3><p class="text-sm text-taupe mt-2">${t('freeAndPremDesc')}</p></div>
        <div class="flex flex-wrap gap-3 mt-5"><button onclick="openMembershipModal()" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-medium">${t('comparePlans')}</button><button onclick="navigate('tools')" class="px-5 py-2.5 rounded-full bg-cream border border-beige text-xs font-medium">${t('openTools')}</button></div>
      </div>
    </section>`;
}
// FIN APP.JS
