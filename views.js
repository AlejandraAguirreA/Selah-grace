function renderPace() {
  const durs = [5,10,15,20,30,60];
  const list = state.studies.filter(s => s.published && Number(s.duration) === Number(state.paceDuration));
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <button onclick="navigate('home')" class="inline-flex items-center gap-1 text-xs text-taupe mb-4"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>${t('backPace')}</span></button>
      <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div><div class="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold">${t('paceTag')}</div><h1 class="font-serif text-4xl font-semibold">${state.paceDuration}-${t('minLabel')} ${t('studyLabel')}</h1><p class="text-sm text-taupe mt-1">${list.length} ${t('topicsLbl')} &bull; 7 ${t('freeBadge')}</p></div>
        <div class="flex flex-wrap gap-1.5">${durs.map(d=>`<button onclick="navigate('pace',{pace:${d}})" class="px-3.5 py-1.5 rounded-full text-xs font-semibold ${d===state.paceDuration?'bg-espresso text-cream':'bg-cream border border-beige text-taupe'}">${d} ${t('minLabel')}</button>`).join('')}</div>
      </div>
      ${adBannerHTML()}
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">${list.map(studyCardHTML).join('')}</div>
    </div>`;
}

function renderStudies() {
  const cats = [['All',t('catAll')],['Women of the Bible',t('catWomen')],['Books of the Bible',t('catBooks')],['Biblical Topics',t('catTopics')]];
  const times = ['all',5,10,15,20,30,60], q = state.librarySearch.trim().toLowerCase();
  const list = state.studies.filter(s => {
    if (!s.published && state.currentUser?.role !== 'admin') return false;
    if (state.libraryCategory !== 'All' && s.category !== state.libraryCategory) return false;
    if (state.selectedTime !== 'all' && Number(s.duration) !== Number(state.selectedTime)) return false;
    if (state.libraryTier === 'free' && !isStudyFree(s)) return false;
    if (state.libraryTier === 'premium' && isStudyFree(s)) return false;
    if (!q) return true;
    const es = window.ES_STUDIES?.[s.id] || {};
    return [s.title,s.subtitle,s.topic,s.book,s.reference,es.title,es.subtitle].some(f=>(f||'').toLowerCase().includes(q));
  });
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div class="flex flex-col md:flex-row justify-between gap-4 mb-6"><h1 class="font-serif text-4xl font-semibold">${t('libTitle')}</h1><input type="text" value="${esc(state.librarySearch)}" oninput="state.librarySearch=this.value;render();" placeholder="${t('searchPlaceholder')}" class="w-full md:w-80 px-4 py-2.5 rounded-full bg-cream border border-beige text-sm"></div>
      <div class="bg-cream border border-beige rounded-3xl p-4 mb-6 space-y-3">
        <div class="flex flex-wrap gap-2">${cats.map(([v,l])=>`<button onclick="state.libraryCategory='${v}';render();" class="px-3 py-1.5 rounded-full text-xs font-medium ${state.libraryCategory===v?'bg-espresso text-cream':'bg-parchment text-taupe'}">${l}</button>`).join('')}</div>
        <div class="flex flex-wrap items-center gap-2">${times.map(tm=>`<button onclick="state.selectedTime=${tm==='all'?"'all'":tm};render();" class="px-3 py-1 rounded-full text-xs ${state.selectedTime==tm?'bg-sage-600 text-white':'bg-ivory border border-beige text-taupe'}">${tm==='all'?t('catAll'):tm+'m'}</button>`).join('')}<span class="ml-auto flex gap-1.5">${[['all',t('catAll')],['free',t('freeBadge')],['premium',t('premBadge')]].map(([tr,l])=>`<button onclick="state.libraryTier='${tr}';render();" class="px-3 py-1 rounded-full text-xs ${state.libraryTier===tr?'bg-gold-500 text-white':'bg-ivory border border-beige text-taupe'}">${l}</button>`).join('')}</span></div>
      </div>
      ${adBannerHTML()}
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">${list.map(studyCardHTML).join('')||`<div class="col-span-3 text-center py-12 bg-cream rounded-3xl border border-beige">${t('noMatch')}</div>`}</div>
    </div>`;
}

function renderStudyDetail() {
  const s = state.studies.find(x => x.id === state.activeStudyId) || state.studies[0]; if (!s) return renderStudies();
  const ok = isStudyUnlocked(s), done = isStudyCompleted(s.id), saved = isStudySaved(s.id), doneDate = state.progress.completedMap?.[s.id];
  const body = window.getStudyBody ? window.getStudyBody(s) : {};
  const es = (state.lang === 'es' && window.ES_STUDIES?.[s.id]) || {};
  const pass = es.passageText || body.passageText || '', ctx = es.historicalBackground || body.context || '', refl = es.shortExplanation || body.reflection || '';
  const qs = es.reflectionQuestions || body.questions || [], appTxt = (es.practicalApplications && es.practicalApplications[0]) || body.application || '', pray = es.prayer || body.prayer || '';
  return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <button onclick="navigate('pace',{pace:${s.duration}})" class="inline-flex items-center gap-1 text-xs text-taupe mb-5 no-print"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>${t('back')} (${s.duration} ${t('minLabel')})</span></button>
      <article class="bg-cream border border-beige rounded-3xl p-6 sm:p-10 shadow-soft space-y-6">
        <div class="border-b border-beige pb-5">
          <div class="flex flex-wrap gap-2 mb-2"><span class="px-3 py-1 rounded-full text-xs bg-parchment">${esc(loc(s,'category'))}</span><span class="px-3 py-1 rounded-full text-xs bg-sage-50 text-sage-700">${s.duration} ${t('minLabel')}</span></div>
          <h1 class="font-serif text-3xl sm:text-5xl font-semibold">${esc(loc(s,'title'))}</h1>
          <p class="text-taupe mt-1">${esc(loc(s,'subtitle'))}</p>
          <div class="flex flex-wrap gap-2 mt-4 no-print">
            <button onclick="toggleSaveStudy('${s.id}')" class="px-4 py-2 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 ${saved?'bg-rose-50 border-rose-200 text-rose-600':'bg-ivory border-beige text-taupe'}"><i data-lucide="bookmark" class="w-3.5 h-3.5"></i><span>${saved?t('savedBadge'):t('saveLater')}</span></button>
            <button onclick="quickHighlight('${s.id}')" class="px-4 py-2 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs">${t('saveHighlight')}</button>
            <button onclick="window.print()" class="px-4 py-2 rounded-full bg-parchment text-xs">${t('print')}</button>
          </div>
        </div>
        ${!ok?`<div class="bg-gold-50 border border-gold-300 rounded-3xl p-8 text-center space-y-3"><h3 class="font-serif text-3xl font-semibold">${t('unlockRoomTitle')}</h3><p class="text-sm text-taupe">${t('unlockRoomDesc')}</p><button onclick="openMembershipModal()" class="px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('exploreMem')}</button></div>`:`
          <section class="bg-parchment/70 border-l-4 border-gold-400 rounded-r-2xl p-5"><div class="text-[11px] uppercase tracking-widest text-gold-600 font-semibold mb-1">${t('scriptureText')} &bull; ${esc(loc(s,'reference'))} (${t('bibleTrans')})</div><blockquote class="font-scripture text-lg italic leading-relaxed">${esc(pass)}</blockquote></section>
          <section><h2 class="font-serif text-2xl font-semibold mb-1">${t('bibContext')}</h2><p class="text-sm sm:text-base leading-relaxed">${esc(ctx)}</p></section>
          <section><h2 class="font-serif text-2xl font-semibold mb-1">${t('reflExpl')}</h2><p class="text-sm sm:text-base leading-relaxed">${esc(refl)}</p><p class="text-xs italic text-taupe mt-2">${t('teachingNote')}</p></section>
          <section class="bg-ivory border border-beige rounded-2xl p-5"><h2 class="font-serif text-xl font-semibold mb-2">${t('reflQ')}</h2><ul class="list-disc pl-5 space-y-1 text-sm">${qs.map(q=>`<li>${esc(q)}</li>`).join('')}</ul></section>
          <section class="bg-rose-50/60 border border-rose-200 rounded-2xl p-5"><h2 class="font-serif text-xl font-semibold mb-1">${t('pracApp')}</h2><p class="text-sm">${esc(appTxt)}</p></section>
          <section class="bg-parchment/50 border border-gold-300/60 rounded-2xl p-5"><div class="text-xs uppercase text-gold-600 font-semibold mb-1">${t('prayer')}</div><p class="font-scripture italic text-sm">${esc(pray)}</p></section>
          <div class="bg-sage-50/80 border border-sage-200 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
            <div><div class="font-serif text-xl font-semibold text-espresso">${done?t('completed'):t('markAsComp')}</div>${done&&doneDate?`<div class="text-xs text-sage-700">${t('completedOn')} ${fmtDate(doneDate)}</div>`:''}</div>
            <button onclick="toggleStudyComplete('${s.id}')" class="px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition ${done?'bg-sage-600 text-white':'bg-espresso text-cream hover:bg-sage-700'}"><span class="w-5 h-5 rounded-full border border-current inline-flex items-center justify-center"><i data-lucide="check" class="w-3.5 h-3.5"></i></span><span>${done?t('completed'):t('markAsComp')}</span></button>
          </div>
          <section class="border-t border-beige pt-5 no-print"><h3 class="font-serif text-xl font-semibold mb-2">${t('personalNote')}</h3><textarea id="inline-note-text" rows="3" placeholder="${t('writeRefl')}" class="w-full rounded-2xl bg-ivory border border-beige p-3 text-sm"></textarea><button onclick="saveInlineStudyNote('${s.id}')" class="mt-2 px-5 py-2 rounded-full bg-espresso text-cream text-xs font-semibold">${t('saveNote')}</button></section>
        `}
      </article>
      ${adBannerHTML()}
    </div>`;
}

async function toggleStudyComplete(id) {
  if(!requireAuth())return;
  state.progress.completedMap = state.progress.completedMap || {};
  state.progress.completedStudies = state.progress.completedStudies || [];
  if (isStudyCompleted(id)) { delete state.progress.completedMap[id]; state.progress.completedStudies = state.progress.completedStudies.filter(x=>x!==id); }
  else { state.progress.completedMap[id] = todayKey(); if (!state.progress.completedStudies.includes(id)) state.progress.completedStudies.push(id); showToast(t('completed')+' ✓'); }
  await saveProgress(); render();
}
async function toggleSaveStudy(id) {
  if(!requireAuth())return;
  const arr = state.progress.savedStudies || [], i = arr.indexOf(id);
  if (i >= 0) arr.splice(i, 1); else { arr.push(id); showToast(t('savedBadge')); }
  state.progress.savedStudies = arr; await saveProgress(); render();
}
async function quickHighlight(id) { if(!requireAuth())return; const s=state.studies.find(x=>x.id===id); if(!s)return; const b=window.getStudyBody?window.getStudyBody(s):{}; const h={id:uid('hl'),userId:state.currentUser.id,reference:loc(s,'reference'),text:(b.passageText||s.reference).slice(0,220),insight:loc(s,'subtitle'),color:'rose',createdAt:new Date().toISOString()}; await dbPut('highlights',h); state.highlights.unshift(h); showToast(t('saveHighlight')+' ✓'); }
async function saveInlineStudyNote(id) { if(!requireAuth())return; if(!isPremiumUser()&&state.notes.length>=5){showToast(t('supportMinistry'),'gold');openMembershipModal();return;} const txt=document.getElementById('inline-note-text')?.value.trim(); if(!txt)return showToast(t('writeRefl'),'rose'); const s=state.studies.find(x=>x.id===id); const n={id:uid('note'),userId:state.currentUser.id,title:loc(s,'title'),book:s.book||'General',chapter:'1',verseRef:loc(s,'reference'),tags:[s.topic||'Study'],content:txt,updatedAt:new Date().toISOString()}; await dbPut('notes',n); state.notes.unshift(n); document.getElementById('inline-note-text').value=''; showToast(t('saveNote')+' ✓'); }

function renderPlans() {
  return `<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in"><div class="flex flex-wrap justify-between items-end gap-4 mb-6"><h1 class="font-serif text-4xl font-semibold">${t('plansTitle')}</h1><button onclick="openPlannerModal()" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('recPlan')}</button></div>${adBannerHTML()}<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">${state.plans.map(p=>{const d=state.progress.enrolledPlans?.[p.id]||[],pct=Math.min(100,Math.round((d.length/p.durationDays)*100));return `<article class="bg-cream border border-beige rounded-3xl p-6 shadow-card flex flex-col justify-between"><div><div class="flex justify-between mb-3"><span class="px-2.5 py-1 rounded-full text-[11px] bg-parchment">${p.durationDays} ${t('days')}</span><span class="px-2.5 py-1 rounded-full text-[11px] bg-rose-50 text-rose-600">1–7 ${t('freeBadge')}</span></div><h3 class="font-serif text-2xl font-semibold">${esc(loc(p,'title',window.ES_PLANS))}</h3><p class="text-xs text-taupe mt-2">${esc(loc(p,'description',window.ES_PLANS))}</p><div class="mt-4 text-[11px] text-taupe flex justify-between mb-1"><span>${t('progress')}</span><span>${d.length}/${p.durationDays} (${pct}%)</span></div><div class="h-1.5 rounded-full bg-parchment overflow-hidden"><div class="h-full bg-sage-600" style="width:${pct}%"></div></div></div><button onclick="navigate('plan-detail',{planId:'${p.id}',day:1})" class="mt-5 w-full py-2.5 rounded-full text-xs font-semibold bg-espresso text-cream">${t('openPlan')}</button></article>`;}).join('')}</div></div>`;
}

function renderPlanDetail() {
  const p=state.plans.find(x=>x.id===state.activePlanId)||state.plans[0]; if(!p)return renderPlans();
  const done=state.progress.enrolledPlans?.[p.id]||[], cur=state.activePlanDay||1, dayOk=isPremiumUser()||cur<=7;
  const daysSrc=(state.lang==='es'&&window.ES_PLANS?.[p.id]?.days)||p.days||[];
  const dayTitle=(p.dayTitles&&p.dayTitles[cur-1])||(daysSrc.find(d=>d.day===cur)?.title)||`${t('dayLbl')} ${cur}`;
  const l=daysSrc.find(d=>d.day===cur)||{day:cur,title:dayTitle,passage:dayTitle,text:'Open your Bible and meditate thoughtfully on today’s passage.',reflection:'What does this chapter teach about God’s character and faithfulness?',prayer:'Lord, open my heart to Your Word today. Amen.'};
  return `<div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in space-y-6"><button onclick="navigate('plans')" class="inline-flex items-center gap-1 text-xs text-taupe"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>${t('back')}</span></button><div class="bg-cream border border-beige rounded-3xl p-6 shadow-soft"><h1 class="font-serif text-3xl font-semibold">${esc(loc(p,'title',window.ES_PLANS))}</h1><p class="text-xs text-taupe">${done.length}/${p.durationDays} ${t('days')} &bull; ${t('includedRoom')}</p><div class="grid sm:grid-cols-2 md:grid-cols-3 gap-2 mt-4">${Array.from({length:p.durationDays},(_,i)=>i+1).map(d=>{const okD=isPremiumUser()||d<=7, dTitle=(p.dayTitles&&p.dayTitles[d-1])||(daysSrc.find(x=>x.day===d)?.title)||`${t('dayLbl')} ${d}`, isD=done.includes(d); return `<button onclick="state.activePlanDay=${d};render();" class="text-left px-3 py-2 rounded-xl text-xs border transition ${d===cur?'bg-espresso text-cream border-espresso':okD?(isD?'bg-sage-50 border-sage-300 text-sage-700':'bg-ivory border-beige text-espresso'):'bg-parchment/70 border-beige/70 text-espresso/55'}"><div class="flex justify-between font-semibold"><span>${t('dayLbl')} ${d}</span><span>${isD?'✓':okD?'':'🔒'}</span></div><div class="truncate text-[11px]">${esc(dTitle)}</div></button>`;}).join('')}</div></div>${!dayOk?`<div class="bg-gold-50 border border-gold-300 rounded-3xl p-7 text-center space-y-3"><h3 class="font-serif text-2xl font-semibold">${esc(dayTitle)}</h3><p class="text-xs text-taupe">${t('includedRoom')} &bull; ${t('supportMinistry')}</p><button onclick="openMembershipModal()" class="px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('unlockPlans')}</button></div>`:`<div class="bg-cream border border-beige rounded-3xl p-6 sm:p-8 shadow-card space-y-4"><div class="flex justify-between items-center border-b border-beige pb-4"><div><div class="text-xs uppercase text-rose-500 font-semibold">${t('dayLbl')} ${cur}</div><h2 class="font-serif text-3xl font-semibold">${esc(dayTitle)}</h2></div><button onclick="togglePlanDay('${p.id}',${cur})" class="px-4 py-2 rounded-full text-xs font-semibold ${done.includes(cur)?'bg-sage-600 text-white':'bg-espresso text-cream'}">${done.includes(cur)?t('completed'):t('completeDay')}</button></div><div class="bg-parchment/70 border-l-4 border-gold-400 rounded-r-2xl p-4"><div class="text-xs font-semibold text-gold-600">${esc(l.passage)} (${t('bibleTrans')})</div><p class="font-scripture italic mt-1">${esc(l.text)}</p></div><p class="text-sm"><strong>${t('reflection')}:</strong> ${esc(l.reflection)}</p><p class="font-scripture italic text-sm bg-ivory border border-beige rounded-2xl p-4">${esc(l.prayer)}</p></div>`}</div>`;
}
async function togglePlanDay(pid, day) { if(!requireAuth())return; const m=state.progress.enrolledPlans||{}, a=m[pid]||[], i=a.indexOf(day); if(i>=0)a.splice(i,1); else{a.push(day);showToast(t('completed'));} m[pid]=a; state.progress.enrolledPlans=m; await saveProgress(); render(); }
// FIN VIEWS.JS
