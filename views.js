function renderStudies() {
  const cats = [['All',t('catAll')],['Women of the Bible',t('catWomen')],['Books of the Bible',t('catBooks')],['Biblical Topics',t('catTopics')]];
  const times = ['all',5,10,15,30,45,60], q = state.librarySearch.trim().toLowerCase();
  const list = state.studies.filter(s => {
    if (!s.published && state.currentUser?.role !== 'admin') return false;
    if (state.libraryCategory !== 'All' && s.category !== state.libraryCategory) return false;
    if (state.selectedTime !== 'all' && Number(s.duration) !== Number(state.selectedTime)) return false;
    if (state.libraryTier !== 'all' && s.tier !== state.libraryTier) return false;
    if (!q) return true;
    const es = window.ES_STUDIES?.[s.id] || {};
    return [s.title,s.subtitle,s.topic,s.book,s.reference,es.title,es.subtitle,es.reference].some(f=>(f||'').toLowerCase().includes(q));
  });
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div class="flex flex-col md:flex-row justify-between gap-4 mb-6">
        <h1 class="font-serif text-4xl font-semibold">${t('libTitle')}</h1>
        <input type="text" value="${esc(state.librarySearch)}" oninput="state.librarySearch=this.value;render();" placeholder="${t('searchPlaceholder')}" class="w-full md:w-80 px-4 py-2.5 rounded-full bg-cream border border-beige text-sm">
      </div>
      <div class="bg-cream border border-beige rounded-3xl p-4 mb-8 space-y-3">
        <div class="flex flex-wrap gap-2">${cats.map(([val,lbl])=>`<button onclick="state.libraryCategory='${val}';render();" class="px-3 py-1.5 rounded-full text-xs font-medium ${state.libraryCategory===val?'bg-espresso text-cream':'bg-parchment text-taupe'}">${lbl}</button>`).join('')}</div>
        <div class="flex flex-wrap items-center gap-2">
          ${times.map(tm=>`<button onclick="state.selectedTime=${tm==='all'?"'all'":tm};render();" class="px-3 py-1 rounded-full text-xs ${state.selectedTime==tm?'bg-sage-600 text-white':'bg-ivory border border-beige text-taupe'}">${tm==='all'?t('catAll'):tm+'m'}</button>`).join('')}
          <span class="ml-auto flex gap-1.5">${[['all',t('catAll')],['free',t('freeBadge')],['premium',t('premBadge')]].map(([tr,lbl])=>`<button onclick="state.libraryTier='${tr}';render();" class="px-3 py-1 rounded-full text-xs ${state.libraryTier===tr?'bg-gold-500 text-white':'bg-ivory border border-beige text-taupe'}">${lbl}</button>`).join('')}</span>
        </div>
      </div>
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">${list.map(studyCardHTML).join('')||`<div class="col-span-3 text-center py-12 bg-cream rounded-3xl border border-beige">${t('noMatch')}</div>`}</div>
    </div>`;
}

function renderStudyDetail() {
  const s = state.studies.find(x => x.id === state.activeStudyId) || state.studies[0]; if (!s) return renderStudies();
  const ok = canAccessItem(s.tier), isLong = s.duration >= 30 || !!s.historicalBackground, done = state.progress.completedStudies?.includes(s.id);
  const ws = loc(s,'wordStudies') || [], apps = loc(s,'practicalApplications') || [], refl = loc(s,'reflectionQuestions') || [];
  return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <button onclick="navigate('studies')" class="inline-flex items-center gap-1 text-xs text-taupe mb-5 no-print"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>${t('back')}</span></button>
      <article class="bg-cream border border-beige rounded-3xl p-6 sm:p-10 shadow-soft space-y-6">
        <div class="border-b border-beige pb-5">
          <div class="flex flex-wrap gap-2 mb-2"><span class="px-3 py-1 rounded-full text-xs bg-parchment">${esc(loc(s,'category'))}</span><span class="px-3 py-1 rounded-full text-xs bg-sage-50 text-sage-700">${s.duration} ${t('minLabel')}</span></div>
          <h1 class="font-serif text-3xl sm:text-5xl font-semibold">${esc(loc(s,'title'))}</h1>
          <p class="text-taupe mt-1">${esc(loc(s,'subtitle'))}</p>
          <div class="flex flex-wrap gap-2 mt-4 no-print">
            <button onclick="toggleStudyComplete('${s.id}')" class="px-4 py-2 rounded-full text-xs font-semibold ${done?'bg-sage-600 text-white':'bg-espresso text-cream'}">${done?t('completed'):t('markComplete')}</button>
            <button onclick="quickHighlight('${s.id}')" class="px-4 py-2 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs">${t('saveHighlight')}</button>
            <button onclick="window.print()" class="px-4 py-2 rounded-full bg-parchment text-xs">${t('print')}</button>
          </div>
        </div>
        <section class="bg-parchment/70 border-l-4 border-gold-400 rounded-r-2xl p-5">
          <div class="text-[11px] uppercase tracking-widest text-gold-600 font-semibold mb-1">${t('scriptureText')} &bull; ${esc(loc(s,'reference'))} (${t('bibleTrans')})</div>
          <blockquote class="font-scripture text-lg italic leading-relaxed">${esc(loc(s,'passageText'))}</blockquote>
        </section>
        ${!ok?`<div class="bg-gold-50 border border-gold-300 rounded-3xl p-7 text-center space-y-3"><h3 class="font-serif text-3xl font-semibold">${t('unlockRoomTitle')}</h3><p class="text-sm text-taupe">${t('unlockRoomDesc')}</p><button onclick="openMembershipModal()" class="px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('exploreMem')}</button></div>`:`
          ${isLong?`
            <section><h2 class="font-serif text-2xl font-semibold mb-1">${t('histBg')}</h2><p class="text-sm sm:text-base">${esc(loc(s,'historicalBackground')||loc(s,'shortExplanation'))}</p></section>
            <section><h2 class="font-serif text-2xl font-semibold mb-1">${t('ctxAnalysis')}</h2><p class="text-sm sm:text-base">${esc(loc(s,'biblicalContext')||'')} ${esc(loc(s,'detailedAnalysis')||'')}</p></section>
            ${s.crossReferences?.length?`<div class="flex flex-wrap gap-2">${s.crossReferences.map(r=>`<span class="px-3 py-1 rounded-full bg-ivory border border-beige text-xs">${esc(r)}</span>`).join('')}</div>`:''}
            ${ws.length?`<section class="bg-sage-50 border border-sage-200 rounded-2xl p-4 space-y-1"><div class="text-xs uppercase text-sage-700 font-semibold">${t('wordStudies')}</div>${ws.map(w=>`<div class="text-sm"><strong>${esc(w.term)}:</strong> ${esc(w.detail)}</div>`).join('')}</section>`:''}
            <section><h2 class="font-serif text-2xl font-semibold mb-1">${t('theoObs')}</h2><p class="text-sm sm:text-base">${esc(loc(s,'theologicalObservations')||loc(s,'importantTruth'))}</p></section>
            ${apps.length?`<section class="bg-rose-50/60 border border-rose-200 rounded-2xl p-4"><h2 class="font-serif text-xl font-semibold mb-1">${t('apps')}</h2><ul class="list-disc pl-5 text-sm">${apps.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></section>`:''}
          `:`
            <section><h2 class="font-serif text-2xl font-semibold mb-1">${t('explanation')}</h2><p class="text-sm sm:text-base">${esc(loc(s,'shortExplanation'))}</p></section>
            <section class="bg-sage-50 border border-sage-200 rounded-2xl p-4"><div class="text-xs uppercase text-sage-700 font-semibold">${t('keyTruth')}</div><p class="font-serif text-xl">${esc(loc(s,'importantTruth'))}</p></section>
          `}
          <section class="bg-ivory border border-beige rounded-2xl p-4"><div class="text-xs uppercase text-taupe font-semibold mb-1">${t('reflection')}</div><ul class="list-disc pl-5 text-sm">${refl.map(q=>`<li>${esc(q)}</li>`).join('')}</ul></section>
          <section class="bg-parchment/50 border border-gold-300/60 rounded-2xl p-4"><div class="text-xs uppercase text-gold-600 font-semibold mb-1">${t('prayer')}</div><p class="font-scripture italic text-sm">${esc(loc(s,'prayer'))}</p></section>
          <section class="border-t border-beige pt-5 no-print"><h3 class="font-serif text-xl font-semibold mb-2">${t('personalNote')}</h3><textarea id="inline-note-text" rows="3" placeholder="${t('writeRefl')}" class="w-full rounded-2xl bg-ivory border border-beige p-3 text-sm"></textarea><button onclick="saveInlineStudyNote('${s.id}')" class="mt-2 px-5 py-2 rounded-full bg-espresso text-cream text-xs font-semibold">${t('saveNote')}</button></section>
        `}
      </article>
    </div>`;
}

async function toggleStudyComplete(id) { if(!requireAuth())return; const a=state.progress.completedStudies||[],i=a.indexOf(id); if(i>=0)a.splice(i,1); else{a.push(id);showToast(t('completed'));} state.progress.completedStudies=a; await saveProgress(); render(); }
async function quickHighlight(id) { if(!requireAuth())return; const s=state.studies.find(x=>x.id===id); if(!s)return; const h={id:uid('hl'),userId:state.currentUser.id,reference:loc(s,'reference'),text:loc(s,'passageText').slice(0,220),insight:loc(s,'importantTruth')||loc(s,'subtitle'),color:'rose',createdAt:new Date().toISOString()}; await dbPut('highlights',h); state.highlights.unshift(h); showToast(t('saveHighlight')+' ✓'); }
async function saveInlineStudyNote(id) { if(!requireAuth())return; if(!isPremiumUser()&&state.notes.length>=5){showToast(state.lang==='es'?'Plan gratis permite 5 notas.':'Free plan allows 5 notes.','gold');openMembershipModal();return;} const txt=document.getElementById('inline-note-text')?.value.trim(); if(!txt)return showToast(t('writeRefl'),'rose'); const s=state.studies.find(x=>x.id===id); const n={id:uid('note'),userId:state.currentUser.id,title:loc(s,'title'),book:s.book||'General',chapter:'1',verseRef:loc(s,'reference'),tags:[s.topic||'Study'],content:txt,updatedAt:new Date().toISOString()}; await dbPut('notes',n); state.notes.unshift(n); document.getElementById('inline-note-text').value=''; showToast(t('saveNote')+' ✓'); }

function renderPlans() {
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div class="flex flex-wrap justify-between items-end gap-4 mb-8"><h1 class="font-serif text-4xl font-semibold">${t('plansTitle')}</h1><button onclick="openPlannerModal()" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('recPlan')}</button></div>
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${state.plans.map(p=>{const d=state.progress.enrolledPlans?.[p.id]||[],pct=Math.min(100,Math.round((d.length/p.durationDays)*100)),ok=canAccessItem(p.tier);return `<article class="bg-cream border border-beige rounded-3xl p-6 shadow-card flex flex-col justify-between"><div><div class="flex justify-between mb-3"><span class="px-2.5 py-1 rounded-full text-[11px] bg-parchment">${p.durationDays} ${t('days')} &bull; ${esc(loc(p,'dailyMinutes',window.ES_PLANS))}</span><span class="px-2.5 py-1 rounded-full text-[11px] ${p.tier==='premium'?'bg-gold-100 text-gold-600 font-semibold':'bg-rose-50 text-rose-600'}">${p.tier==='premium'?t('premBadge'):t('freeBadge')}</span></div><h3 class="font-serif text-2xl font-semibold">${esc(loc(p,'title',window.ES_PLANS))}</h3><p class="text-xs text-taupe mt-2">${esc(loc(p,'description',window.ES_PLANS))}</p><div class="mt-4 text-[11px] text-taupe flex justify-between mb-1"><span>${t('progress')}</span><span>${d.length}/${p.durationDays} (${pct}%)</span></div><div class="h-1.5 rounded-full bg-parchment overflow-hidden"><div class="h-full bg-sage-600" style="width:${pct}%"></div></div></div><button onclick="navigate('plan-detail',{planId:'${p.id}',day:1})" class="mt-5 w-full py-2.5 rounded-full text-xs font-semibold ${ok?'bg-espresso text-cream':'bg-gold-100 text-gold-600 border border-gold-300'}">${ok?t('openPlan'):t('previewUnlock')}</button></article>`;}).join('')}
      </div>
    </div>`;
}

function renderPlanDetail() {
  const p=state.plans.find(x=>x.id===state.activePlanId)||state.plans[0]; if(!p)return renderPlans();
  const ok=canAccessItem(p.tier), done=state.progress.enrolledPlans?.[p.id]||[], cur=state.activePlanDay||1;
  const daysSrc=(state.lang==='es'&&window.ES_PLANS?.[p.id]?.days)||p.days;
  const l=daysSrc.find(d=>d.day===cur)||daysSrc[0]||{day:cur,title:`${t('dayLbl')} ${cur}`,passage:'Psalm 119:105',text:'Your word is a lamp to my feet.',reflection:'How does Scripture guide your day?',prayer:'Lord, guide my steps. Amen.'};
  return `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in space-y-6">
      <button onclick="navigate('plans')" class="inline-flex items-center gap-1 text-xs text-taupe"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>${t('back')}</span></button>
      <div class="bg-cream border border-beige rounded-3xl p-6 shadow-soft">
        <h1 class="font-serif text-3xl font-semibold">${esc(loc(p,'title',window.ES_PLANS))}</h1><p class="text-xs text-taupe">${done.length}/${p.durationDays} ${t('days')}</p>
        <div class="flex flex-wrap gap-1.5 mt-4">${Array.from({length:p.durationDays},(_,i)=>i+1).map(d=>`<button onclick="state.activePlanDay=${d};render();" class="w-8 h-8 rounded-full text-xs font-semibold ${d===cur?'bg-espresso text-cream':done.includes(d)?'bg-sage-100 text-sage-700 border border-sage-300':'bg-ivory border border-beige text-taupe'}">${d}</button>`).join('')}</div>
      </div>
      ${!ok?`<div class="bg-gold-50 border border-gold-300 rounded-3xl p-6 text-center"><h3 class="font-serif text-2xl font-semibold">${t('includedRoom')}</h3><p class="text-xs text-taupe mt-1">${t('supportMinistry')}</p><button onclick="openMembershipModal()" class="mt-3 px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('unlockPlans')}</button></div>`:''}
      <div class="bg-cream border border-beige rounded-3xl p-6 sm:p-8 shadow-card space-y-4">
        <div class="flex justify-between items-center border-b border-beige pb-4"><div><div class="text-xs uppercase text-rose-500 font-semibold">${t('dayLbl')} ${cur}</div><h2 class="font-serif text-3xl font-semibold">${esc(l.title)}</h2></div>${ok?`<button onclick="togglePlanDay('${p.id}',${cur})" class="px-4 py-2 rounded-full text-xs font-semibold ${done.includes(cur)?'bg-sage-600 text-white':'bg-espresso text-cream'}">${done.includes(cur)?t('completed'):t('completeDay')}</button>`:''}</div>
        <div class="bg-parchment/70 border-l-4 border-gold-400 rounded-r-2xl p-4"><div class="text-xs font-semibold text-gold-600">${esc(l.passage)} (${t('bibleTrans')})</div><p class="font-scripture italic mt-1">${esc(l.text)}</p></div>
        <p class="text-sm"><strong>${t('reflection')}:</strong> ${esc(l.reflection)}</p>
        <p class="font-scripture italic text-sm bg-ivory border border-beige rounded-2xl p-4">${esc(l.prayer)}</p>
      </div>
    </div>`;
}
async function togglePlanDay(pid, day) { if(!requireAuth())return; const m=state.progress.enrolledPlans||{}, a=m[pid]||[], i=a.indexOf(day); if(i>=0)a.splice(i,1); else{a.push(day);showToast(t('completed'));} m[pid]=a; state.progress.enrolledPlans=m; await saveProgress(); render(); }
// FIN VIEWS.JS
