function renderPlans() {
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div class="flex flex-wrap justify-between items-end gap-4 mb-6">
        <h1 class="font-serif text-4xl font-semibold">${t('plansTitle')}</h1>
        <button onclick="openPlannerModal()" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('recPlan')}</button>
      </div>
      ${adBannerHTML()}
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${state.plans.map(p => {
          const d = state.progress.enrolledPlans?.[p.id] || [], pct = Math.min(100, Math.round((d.length / p.durationDays) * 100));
          return `
            <article class="bg-cream border border-beige rounded-3xl p-6 shadow-card flex flex-col justify-between">
              <div>
                <div class="flex justify-between mb-3"><span class="px-2.5 py-1 rounded-full text-[11px] bg-parchment">${p.durationDays} ${t('days')}</span><span class="px-2.5 py-1 rounded-full text-[11px] bg-rose-50 text-rose-600">1–7 ${t('freeBadge')}</span></div>
                <h3 class="font-serif text-2xl font-semibold">${esc(loc(p,'title',window.ES_PLANS))}</h3>
                <p class="text-xs text-taupe mt-2">${esc(loc(p,'description',window.ES_PLANS))}</p>
                <div class="mt-4 text-[11px] text-taupe flex justify-between mb-1"><span>${t('progress')}</span><span>${d.length}/${p.durationDays} (${pct}%)</span></div>
                <div class="h-1.5 rounded-full bg-parchment overflow-hidden"><div class="h-full bg-sage-600" style="width:${pct}%"></div></div>
              </div>
              <button onclick="navigate('plan-detail',{planId:'${p.id}',day:1})" class="mt-5 w-full py-2.5 rounded-full text-xs font-semibold bg-espresso text-cream hover:bg-sage-700">${t('openPlan')}</button>
            </article>`;
        }).join('')}
      </div>
    </div>`;
}

function renderPlanDetail() {
  const p = state.plans.find(x => x.id === state.activePlanId) || state.plans[0]; if (!p) return renderPlans();
  const done = state.progress.enrolledPlans?.[p.id] || [], cur = state.activePlanDay || 1, dayOk = isPremiumUser() || cur <= 7;
  const daysSrc = (state.lang === 'es' && window.ES_PLANS?.[p.id]?.days) || p.days || [];
  const dayTitle = (p.dayTitles && p.dayTitles[cur - 1]) || (daysSrc.find(d => d.day === cur)?.title) || `${t('dayLbl')} ${cur}`;
  const l = daysSrc.find(d => d.day === cur) || { day: cur, title: dayTitle, passage: dayTitle, text: 'Open your Bible to today’s passage and read slowly before answering the reflection.', reflection: 'What does this passage explicitly teach about God’s character and faithfulness?', prayer: 'Lord, open my heart to understand and obey Your Word today. Amen.' };
  return `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in space-y-6">
      <button onclick="navigate('plans')" class="inline-flex items-center gap-1 text-xs text-taupe"><i data-lucide="arrow-left" class="w-4 h-4"></i><span>${t('back')}</span></button>
      <div class="bg-cream border border-beige rounded-3xl p-6 shadow-soft">
        <h1 class="font-serif text-3xl font-semibold">${esc(loc(p,'title',window.ES_PLANS))}</h1>
        <p class="text-xs text-taupe mt-1">${done.length}/${p.durationDays} ${t('days')} &bull; ${t('includedRoom')}</p>
        <div class="grid sm:grid-cols-2 md:grid-cols-3 gap-2 mt-4">
          ${Array.from({length: p.durationDays}, (_, i) => i + 1).map(d => {
            const okD = isPremiumUser() || d <= 7;
            const dTitle = (p.dayTitles && p.dayTitles[d - 1]) || (daysSrc.find(x => x.day === d)?.title) || `${t('dayLbl')} ${d}`;
            const isD = done.includes(d);
            return `<button onclick="state.activePlanDay=${d};render();" class="text-left px-3 py-2.5 rounded-xl text-xs border transition ${d===cur?'bg-espresso text-cream border-espresso':okD?(isD?'bg-sage-50 border-sage-300 text-sage-700':'bg-ivory border-beige text-espresso'):'bg-parchment/60 border-beige/70 text-espresso/65'}">
              <div class="flex justify-between font-semibold"><span>${t('dayLbl')} ${d}</span><span>${isD?'✓':okD?'':'🔒'}</span></div>
              <div class="truncate text-[11px] mt-0.5">${esc(dTitle)}</div>
            </button>`;
          }).join('')}
        </div>
      </div>
      ${!dayOk ? `
        <div class="bg-gold-50 border border-gold-300 rounded-3xl p-7 text-center space-y-3">
          <h3 class="font-serif text-2xl font-semibold">${esc(dayTitle)}</h3>
          <p class="text-xs text-taupe">${t('includedRoom')} &bull; ${t('supportMinistry')}</p>
          <button onclick="openMembershipModal()" class="px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('unlockPlans')}</button>
        </div>` : `
        <div class="bg-cream border border-beige rounded-3xl p-6 sm:p-8 shadow-card space-y-4">
          <div class="flex justify-between items-center border-b border-beige pb-4">
            <div><div class="text-xs uppercase text-rose-500 font-semibold">${t('dayLbl')} ${cur}</div><h2 class="font-serif text-3xl font-semibold">${esc(dayTitle)}</h2></div>
            <button onclick="togglePlanDay('${p.id}',${cur})" class="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${done.includes(cur)?'bg-sage-600 text-white':'bg-espresso text-cream'}"><span class="w-4 h-4 rounded-full border border-current inline-flex items-center justify-center"><i data-lucide="check" class="w-3 h-3"></i></span><span>${done.includes(cur)?t('completed'):t('completeDay')}</span></button>
          </div>
          <div class="bg-parchment/70 border-l-4 border-gold-400 rounded-r-2xl p-4"><div class="text-xs font-semibold text-gold-600">${esc(l.passage)} (${t('bibleTrans')})</div><p class="font-scripture italic mt-1">${esc(l.text)}</p></div>
          <p class="text-sm"><strong>${t('reflection')}:</strong> ${esc(l.reflection)}</p>
          <p class="font-scripture italic text-sm bg-ivory border border-beige rounded-2xl p-4">${esc(l.prayer)}</p>
        </div>`}
      ${adBannerHTML()}
    </div>`;
}
async function togglePlanDay(pid, day) { if(!requireAuth())return; const m=state.progress.enrolledPlans||{}, a=m[pid]||[], i=a.indexOf(day); if(i>=0)a.splice(i,1); else{a.push(day);showToast(t('completed')+' ✓');} m[pid]=a; state.progress.enrolledPlans=m; await saveProgress(); render(); }
// FIN PLANS.JS
