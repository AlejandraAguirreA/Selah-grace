function adBannerHTML() {
  if (isPremiumUser()) return '';
  return `<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-6 no-print"><div class="bg-parchment/60 border border-dashed border-gold-300 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-taupe"><span><i data-lucide="sparkles" class="w-3.5 h-3.5 inline text-gold-500 mr-1"></i>${t('adLabel')}</span><div class="flex gap-2"><button onclick="openGiftModal()" class="underline text-rose-600 font-medium">${t('giftBtn')}</button><button onclick="openMembershipModal()" class="px-3 py-1 rounded-full bg-espresso text-cream text-[11px] font-semibold">${t('adAction')}</button></div></div></div>`;
}

function studyCardHTML(s) {
  const ok = isStudyUnlocked(s), done = isStudyCompleted(s.id), saved = isStudySaved(s.id);
  const doneDate = state.progress.completedMap?.[s.id];
  return `
    <article class="relative rounded-3xl p-6 shadow-card flex flex-col justify-between transition border ${done ? 'bg-sage-50/70 border-sage-300' : ok ? 'bg-cream border-beige' : 'bg-parchment/75 border-beige/90'}">
      <div>
        <div class="flex justify-between items-center gap-2 mb-3">
          <span class="px-2.5 py-1 rounded-full text-[11px] bg-parchment text-taupe">${esc(s.duration)} ${t('minLabel')} &bull; ${esc(s.reference)}</span>
          <div class="flex items-center gap-1.5">
            ${done ? `<span class="w-6 h-6 rounded-full bg-sage-600 text-white inline-flex items-center justify-center" title="${t('completed')}"><i data-lucide="check" class="w-3.5 h-3.5"></i></span>` : ''}
            <button onclick="toggleSaveStudy('${s.id}')" class="p-1.5 rounded-full ${saved?'text-rose-500 bg-rose-50':'text-taupe hover:text-espresso'}" title="${t('saveLater')}"><i data-lucide="bookmark" class="w-4 h-4"></i></button>
          </div>
        </div>
        <h3 class="font-serif text-2xl font-semibold ${ok?'text-espresso':'text-espresso/60'}">${esc(loc(s,'title'))}</h3>
        <div class="${ok?'':'opacity-45 blur-[1.5px] select-none'}">
          <p class="text-xs text-taupe mt-1">${esc(loc(s,'subtitle'))}</p>
        </div>
        ${done && doneDate ? `<div class="mt-3 text-[11px] text-sage-700 font-medium">${t('completedOn')} ${fmtDate(doneDate)}</div>` : ''}
      </div>
      <div class="mt-5">
        ${ok ? `<button onclick="navigate('study-detail',{studyId:'${s.id}'})" class="w-full py-2.5 rounded-full text-xs font-semibold ${done?'bg-sage-700 text-white':'bg-espresso text-cream hover:bg-sage-700'}">${done?t('completed')+' — '+t('openStudy'):t('openStudy')}</button>`
             : `<button onclick="openMembershipModal()" class="w-full py-2.5 rounded-full text-xs font-semibold bg-gold-100 text-gold-600 border border-gold-300 inline-flex items-center justify-center gap-1.5"><i data-lucide="lock" class="w-3.5 h-3.5"></i><span>${t('unlockToRead')}</span></button>`}
      </div>
    </article>`;
}

function renderHome() {
  const times = [[5,t('t5Desc')],[10,t('t10Desc')],[15,t('t15Desc')],[20,t('t20Desc')],[30,t('t30Desc')],[60,t('t60Desc')]];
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
            <button onclick="navigate('tools',{toolsTab:'calendar'})" class="px-6 py-3 rounded-full bg-cream border border-gold-300 text-espresso text-sm font-medium hover:bg-parchment inline-flex items-center gap-2"><i data-lucide="calendar-heart" class="w-4 h-4 text-gold-500"></i><span>${t('tabCal')}</span></button>
          </div>
          ${state.currentUser ? `<div class="flex items-center gap-3 text-sm text-sage-700 bg-sage-50 border border-sage-200 rounded-2xl px-4 py-3 max-w-xl"><i data-lucide="sun" class="w-4 h-4 text-gold-500"></i><span><strong>${t('welcomeBack')}, ${esc(state.currentUser.name.split(' ')[0])}!</strong> ${t('letsSpend')}</span><button onclick="navigate('account')" class="ml-auto text-xs font-semibold underline">${t('dashboard')}</button></div>` : ''}
        </div>
        <div class="lg:col-span-5 text-center">
          <div class="max-w-xs mx-auto rounded-t-full rounded-b-3xl bg-cream border border-gold-300/70 p-4 shadow-soft">
            <img src="./1798780194230.jpg" alt="Selah & Grace" class="w-40 h-40 mx-auto object-contain rounded-2xl"/>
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
      <div class="text-center max-w-2xl mx-auto mb-8"><div class="editorial-divider text-xs uppercase tracking-[0.22em] font-semibold mb-2">${t('paceTag')}</div><h2 class="font-serif text-3xl sm:text-4xl font-semibold">${t('chooseTimeTitle')}</h2><p class="text-sm text-taupe mt-2">${t('chooseTimeSub')}</p></div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">${times.map(([m,d])=>{const cnt=state.studies.filter(s=>s.published&&Number(s.duration)===m).length; return `<button onclick="navigate('pace',{pace:${m}})" class="group text-left bg-cream border border-beige hover:border-rose-400 rounded-3xl p-5 shadow-card flex items-start gap-4"><div class="w-14 h-14 rounded-2xl bg-parchment border border-gold-300/60 flex flex-col items-center justify-center shrink-0"><span class="font-serif text-2xl font-bold leading-none">${m}</span><span class="text-[10px] uppercase text-taupe">${t('minLabel')}</span></div><div class="flex-1"><div class="font-serif text-xl font-semibold group-hover:text-rose-600">${m}-${t('minLabel')} ${t('studyLabel')}</div><p class="text-xs text-taupe mt-1">${d}</p><div class="text-[11px] font-semibold text-sage-700 mt-1.5">${cnt} ${t('topicsLbl')} &bull; 7 ${t('freeBadge')}</div></div><i data-lucide="arrow-right" class="w-4 h-4 text-taupe mt-1"></i></button>`;}).join('')}</div>
    </section>
    ${adBannerHTML()}
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div class="flex items-end justify-between mb-6"><h2 class="font-serif text-3xl font-semibold">${t('featuredTitle')}</h2><button onclick="navigate('studies',{time:'all',category:'All'})" class="text-sm font-medium text-sage-700 inline-flex items-center gap-1"><span>${t('fullLib')}</span><i data-lucide="arrow-right" class="w-4 h-4"></i></button></div>
      <div class="grid md:grid-cols-3 gap-6">${featured.map(studyCardHTML).join('')}</div>
    </section>
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-2 gap-8">
      <div class="bg-cream border border-beige rounded-3xl p-7 shadow-card flex flex-col justify-between">
        <div><div class="text-xs uppercase tracking-[0.2em] text-rose-500 font-semibold">${t('catTag')}</div><h3 class="font-serif text-3xl font-semibold mt-1">${t('catTitle')}</h3><p class="text-sm text-taupe mt-2">${t('calEmpty')}</p></div>
        <div class="flex flex-wrap gap-3 mt-5"><button onclick="navigate('tools',{toolsTab:'calendar'})" class="px-5 py-2.5 rounded-full bg-sage-700 text-cream text-xs font-medium">${t('tabCal')}</button><button onclick="navigate('plans')" class="px-5 py-2.5 rounded-full bg-parchment text-xs font-medium">${t('plansTitle')}</button></div>
      </div>
      <div class="bg-parchment/70 border border-gold-300/60 rounded-3xl p-7 shadow-card flex flex-col justify-between">
        <div><span class="px-3 py-1 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold">${t('studyRoom')}</span><h3 class="font-serif text-3xl font-semibold mt-3">${t('freeAndPrem')}</h3><p class="text-sm text-taupe mt-2">${t('freeAndPremDesc')}</p></div>
        <div class="flex flex-wrap gap-3 mt-5"><button onclick="openMembershipModal()" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-medium">${t('comparePlans')}</button><button onclick="openGiftModal()" class="px-5 py-2.5 rounded-full bg-cream border border-beige text-xs font-medium">${t('giftBtn')}</button></div>
      </div>
    </section>`;
}
// FIN HOME.JS
