function renderStudies() {
  const cats = ['All','Women of the Bible','Books of the Bible','Biblical Topics'], times = ['all',5,10,15,30,45,60], q = state.librarySearch.trim().toLowerCase();
  const list = state.studies.filter(s => (s.published||state.currentUser?.role==='admin') && (state.libraryCategory==='All'||s.category===state.libraryCategory) && (state.selectedTime==='all'||Number(s.duration)===Number(state.selectedTime)) && (state.libraryTier==='all'||s.tier===state.libraryTier) && (!q||[s.title,s.subtitle,s.topic,s.book,s.reference].some(f=>(f||'').toLowerCase().includes(q))));
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div class="flex flex-col md:flex-row justify-between gap-4 mb-6">
        <h1 class="font-serif text-4xl font-semibold">Bible Study Library</h1>
        <input type="text" value="${esc(state.librarySearch)}" oninput="state.librarySearch=this.value;render();" placeholder="Search Ruth, James, Prayer..." class="w-full md:w-80 px-4 py-2.5 rounded-full bg-cream border border-beige text-sm">
      </div>
      <div class="bg-cream border border-beige rounded-3xl p-4 mb-8 space-y-3">
        <div class="flex flex-wrap gap-2">${cats.map(c=>`<button onclick="state.libraryCategory='${c}';render();" class="px-3 py-1.5 rounded-full text-xs font-medium ${state.libraryCategory===c?'bg-espresso text-cream':'bg-parchment text-taupe'}">${c}</button>`).join('')}</div>
        <div class="flex flex-wrap items-center gap-2">
          ${times.map(t=>`<button onclick="state.selectedTime=${t==='all'?"'all'":t};render();" class="px-3 py-1 rounded-full text-xs ${state.selectedTime==t?'bg-sage-600 text-white':'bg-ivory border border-beige text-taupe'}">${t==='all'?'All':t+'m'}</button>`).join('')}
          <span class="ml-auto flex gap-1.5">${['all','free','premium'].map(tr=>`<button onclick="state.libraryTier='${tr}';render();" class="px-3 py-1 rounded-full text-xs ${state.libraryTier===tr?'bg-gold-500 text-white':'bg-ivory border border-beige text-taupe'}">${tr==='all'?'All':tr==='free'?'Free':'Study Room'}</button>`).join('')}</span>
        </div>
      </div>
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">${list.map(studyCardHTML).join('')||'<div class="col-span-3 text-center py-12 bg-cream rounded-3xl border border-beige">No matching studies.</div>'}</div>
    </div>`;
}

function renderStudyDetail() {
  const s = state.studies.find(x => x.id === state.activeStudyId) || state.studies[0]; if (!s) return renderStudies();
  const ok = canAccessItem(s.tier), isLong = s.duration >= 30 || !!s.historicalBackground, done = state.progress.completedStudies?.includes(s.id);
  return `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <button onclick="navigate('studies')" class="inline-flex items-center gap-1 text-xs text-taupe mb-5 no-print"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>Back</span></button>
      <article class="bg-cream border border-beige rounded-3xl p-6 sm:p-10 shadow-soft space-y-6">
        <div class="border-b border-beige pb-5">
          <div class="flex flex-wrap gap-2 mb-2"><span class="px-3 py-1 rounded-full text-xs bg-parchment">${esc(s.category)}</span><span class="px-3 py-1 rounded-full text-xs bg-sage-50 text-sage-700">${s.duration}m Study</span></div>
          <h1 class="font-serif text-3xl sm:text-5xl font-semibold">${esc(s.title)}</h1>
          <p class="text-taupe mt-1">${esc(s.subtitle)}</p>
          <div class="flex flex-wrap gap-2 mt-4 no-print">
            <button onclick="toggleStudyComplete('${s.id}')" class="px-4 py-2 rounded-full text-xs font-semibold ${done?'bg-sage-600 text-white':'bg-espresso text-cream'}">${done?'Completed ✓':'Mark Complete'}</button>
            <button onclick="quickHighlight('${s.id}')" class="px-4 py-2 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs">Save Highlight</button>
            <button onclick="window.print()" class="px-4 py-2 rounded-full bg-parchment text-xs">Print</button>
          </div>
        </div>
        <section class="bg-parchment/70 border-l-4 border-gold-400 rounded-r-2xl p-5">
          <div class="text-[11px] uppercase tracking-widest text-gold-600 font-semibold mb-1">Scripture Text &bull; ${esc(s.reference)} (WEB)</div>
          <blockquote class="font-scripture text-lg italic leading-relaxed">${esc(s.passageText)}</blockquote>
        </section>
        ${!ok?`<div class="bg-gold-50 border border-gold-300 rounded-3xl p-7 text-center space-y-3"><h3 class="font-serif text-3xl font-semibold">Unlock in The Study Room</h3><p class="text-sm text-taupe">Includes historical background, word studies, theological notes &amp; applications.</p><button onclick="openMembershipModal()" class="px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">Explore Membership</button></div>`:`
          ${isLong?`
            <section><h2 class="font-serif text-2xl font-semibold mb-1">Historical Background</h2><p class="text-sm sm:text-base">${esc(s.historicalBackground||s.shortExplanation)}</p></section>
            <section><h2 class="font-serif text-2xl font-semibold mb-1">Context &amp; Passage Analysis</h2><p class="text-sm sm:text-base">${esc(s.biblicalContext||'')} ${esc(s.detailedAnalysis||'')}</p></section>
            ${s.crossReferences?.length?`<div class="flex flex-wrap gap-2">${s.crossReferences.map(r=>`<span class="px-3 py-1 rounded-full bg-ivory border border-beige text-xs">${esc(r)}</span>`).join('')}</div>`:''}
            ${s.wordStudies?.length?`<section class="bg-sage-50 border border-sage-200 rounded-2xl p-4 space-y-1">${s.wordStudies.map(w=>`<div class="text-sm"><strong>${esc(w.term)}:</strong> ${esc(w.detail)}</div>`).join('')}</section>`:''}
            <section><h2 class="font-serif text-2xl font-semibold mb-1">Theological Observations</h2><p class="text-sm sm:text-base">${esc(s.theologicalObservations||s.importantTruth)}</p></section>
            ${s.practicalApplications?.length?`<section class="bg-rose-50/60 border border-rose-200 rounded-2xl p-4"><h2 class="font-serif text-xl font-semibold mb-1">Applications</h2><ul class="list-disc pl-5 text-sm">${s.practicalApplications.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></section>`:''}
          `:`
            <section><h2 class="font-serif text-2xl font-semibold mb-1">Explanation</h2><p class="text-sm sm:text-base">${esc(s.shortExplanation)}</p></section>
            <section class="bg-sage-50 border border-sage-200 rounded-2xl p-4"><div class="text-xs uppercase text-sage-700 font-semibold">Key Biblical Truth</div><p class="font-serif text-xl">${esc(s.importantTruth)}</p></section>
          `}
          <section class="bg-ivory border border-beige rounded-2xl p-4"><div class="text-xs uppercase text-taupe font-semibold mb-1">Reflection</div><ul class="list-disc pl-5 text-sm">${(s.reflectionQuestions||[]).map(q=>`<li>${esc(q)}</li>`).join('')}</ul></section>
          <section class="bg-parchment/50 border border-gold-300/60 rounded-2xl p-4"><div class="text-xs uppercase text-gold-600 font-semibold mb-1">Prayer</div><p class="font-scripture italic text-sm">${esc(s.prayer)}</p></section>
          <section class="border-t border-beige pt-5 no-print"><h3 class="font-serif text-xl font-semibold mb-2">Personal Note</h3><textarea id="inline-note-text" rows="3" placeholder="Write your reflection..." class="w-full rounded-2xl bg-ivory border border-beige p-3 text-sm"></textarea><button onclick="saveInlineStudyNote('${s.id}')" class="mt-2 px-5 py-2 rounded-full bg-espresso text-cream text-xs font-semibold">Save Note</button></section>
        `}
      </article>
    </div>`;
}

async function toggleStudyComplete(id) { if(!requireAuth())return; const a=state.progress.completedStudies||[],i=a.indexOf(id); if(i>=0)a.splice(i,1); else{a.push(id);showToast('Completed!');} state.progress.completedStudies=a; await saveProgress(); render(); }
async function quickHighlight(id) { if(!requireAuth())return; const s=state.studies.find(x=>x.id===id); if(!s)return; const h={id:uid('hl'),userId:state.currentUser.id,reference:s.reference,text:s.passageText.slice(0,220),insight:s.importantTruth||s.subtitle,color:'rose',createdAt:new Date().toISOString()}; await dbPut('highlights',h); state.highlights.unshift(h); showToast('Highlight saved!'); }
async function saveInlineStudyNote(id) { if(!requireAuth())return; if(!isPremiumUser()&&state.notes.length>=5){showToast('Free plan allows 5 notes. Upgrade for unlimited!','gold');openMembershipModal();return;} const t=document.getElementById('inline-note-text')?.value.trim(); if(!t)return showToast('Write a reflection first.','rose'); const s=state.studies.find(x=>x.id===id); const n={id:uid('note'),userId:state.currentUser.id,title:`Reflection on ${s.title}`,book:s.book||'General',chapter:'1',verseRef:s.reference,tags:[s.topic||'Study'],content:t,updatedAt:new Date().toISOString()}; await dbPut('notes',n); state.notes.unshift(n); document.getElementById('inline-note-text').value=''; showToast('Note saved!'); }

function renderPlans() {
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div class="flex flex-wrap justify-between items-end gap-4 mb-8"><h1 class="font-serif text-4xl font-semibold">Bible Study Plans</h1><button onclick="openPlannerModal()" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">Recommend My Plan</button></div>
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${state.plans.map(p=>{const d=state.progress.enrolledPlans?.[p.id]||[],pct=Math.min(100,Math.round((d.length/p.durationDays)*100)),ok=canAccessItem(p.tier);return `<article class="bg-cream border border-beige rounded-3xl p-6 shadow-card flex flex-col justify-between"><div><div class="flex justify-between mb-3"><span class="px-2.5 py-1 rounded-full text-[11px] bg-parchment">${p.durationDays}d &bull; ${esc(p.dailyMinutes)}</span><span class="px-2.5 py-1 rounded-full text-[11px] ${p.tier==='premium'?'bg-gold-100 text-gold-600 font-semibold':'bg-rose-50 text-rose-600'}">${p.tier==='premium'?'Study Room':'Free'}</span></div><h3 class="font-serif text-2xl font-semibold">${esc(p.title)}</h3><p class="text-xs text-taupe mt-2">${esc(p.description)}</p><div class="mt-4 text-[11px] text-taupe flex justify-between mb-1"><span>Progress</span><span>${d.length}/${p.durationDays} (${pct}%)</span></div><div class="h-1.5 rounded-full bg-parchment overflow-hidden"><div class="h-full bg-sage-600" style="width:${pct}%"></div></div></div><button onclick="navigate('plan-detail',{planId:'${p.id}',day:1})" class="mt-5 w-full py-2.5 rounded-full text-xs font-semibold ${ok?'bg-espresso text-cream':'bg-gold-100 text-gold-600 border border-gold-300'}">${ok?'Open Plan':'Preview &amp; Unlock'}</button></article>`;}).join('')}
      </div>
    </div>`;
}

function renderPlanDetail() {
  const p=state.plans.find(x=>x.id===state.activePlanId)||state.plans[0]; if(!p)return renderPlans();
  const ok=canAccessItem(p.tier), done=state.progress.enrolledPlans?.[p.id]||[], cur=state.activePlanDay||1;
  const l=p.days.find(d=>d.day===cur)||p.days[0]||{day:cur,title:`Day ${cur}`,passage:'Psalm 119:105',text:'Your word is a lamp to my feet.',reflection:'How does Scripture guide your day?',prayer:'Lord, guide my steps. Amen.'};
  return `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in space-y-6">
      <button onclick="navigate('plans')" class="inline-flex items-center gap-1 text-xs text-taupe"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>Back to Plans</span></button>
      <div class="bg-cream border border-beige rounded-3xl p-6 shadow-soft">
        <h1 class="font-serif text-3xl font-semibold">${esc(p.title)}</h1><p class="text-xs text-taupe">${done.length}/${p.durationDays} days completed</p>
        <div class="flex flex-wrap gap-1.5 mt-4">${Array.from({length:p.durationDays},(_,i)=>i+1).map(d=>`<button onclick="state.activePlanDay=${d};render();" class="w-8 h-8 rounded-full text-xs font-semibold ${d===cur?'bg-espresso text-cream':done.includes(d)?'bg-sage-100 text-sage-700 border border-sage-300':'bg-ivory border border-beige text-taupe'}">${d}</button>`).join('')}</div>
      </div>
      ${!ok?`<div class="bg-gold-50 border border-gold-300 rounded-3xl p-6 text-center"><h3 class="font-serif text-2xl font-semibold">Included in The Study Room</h3><button onclick="openMembershipModal()" class="mt-3 px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">Unlock Plans</button></div>`:''}
      <div class="bg-cream border border-beige rounded-3xl p-6 sm:p-8 shadow-card space-y-4">
        <div class="flex justify-between items-center border-b border-beige pb-4"><div><div class="text-xs uppercase text-rose-500 font-semibold">Day ${cur}</div><h2 class="font-serif text-3xl font-semibold">${esc(l.title)}</h2></div>${ok?`<button onclick="togglePlanDay('${p.id}',${cur})" class="px-4 py-2 rounded-full text-xs font-semibold ${done.includes(cur)?'bg-sage-600 text-white':'bg-espresso text-cream'}">${done.includes(cur)?'Completed ✓':'Complete Day'}</button>`:''}</div>
        <div class="bg-parchment/70 border-l-4 border-gold-400 rounded-r-2xl p-4"><div class="text-xs font-semibold text-gold-600">${esc(l.passage)} (WEB)</div><p class="font-scripture italic mt-1">${esc(l.text)}</p></div>
        <p class="text-sm"><strong>Reflection:</strong> ${esc(l.reflection)}</p>
        <p class="font-scripture italic text-sm bg-ivory border border-beige rounded-2xl p-4">${esc(l.prayer)}</p>
      </div>
    </div>`;
}
async function togglePlanDay(pid, day) { if(!requireAuth())return; const m=state.progress.enrolledPlans||{}, a=m[pid]||[], i=a.indexOf(day); if(i>=0)a.splice(i,1); else{a.push(day);showToast(`Day ${day} done!`);} m[pid]=a; state.progress.enrolledPlans=m; await saveProgress(); render(); }
// FIN VIEWS.JS
