function renderCalendarTool() {
  const map = state.progress.completedMap || {};
  const entries = Object.entries(map).sort((a, b) => b[1].localeCompare(a[1]));
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const ym = `${y}-${String(m + 1).padStart(2, '0')}`;
  const weekCutoff = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  const weekCnt = entries.filter(([, d]) => d >= weekCutoff).length;
  const monthCnt = entries.filter(([, d]) => d.startsWith(ym)).length;
  const activeDays = new Set(entries.filter(([, d]) => d.startsWith(ym)).map(([, d]) => Number(d.slice(8, 10))));
  const firstDay = new Date(y, m, 1).getDay(), daysInMonth = new Date(y, m + 1, 0).getDate();
  const monthName = now.toLocaleDateString(state.lang === 'es' ? 'es-MX' : 'en-US', { month: 'long', year: 'numeric' });
  const wd = state.lang === 'es' ? ['D','L','M','M','J','V','S'] : ['S','M','T','W','T','F','S'];

  return `
    <div class="space-y-6">
      <div class="grid grid-cols-3 gap-4">
        <div class="bg-cream border border-beige rounded-2xl p-5 text-center"><div class="text-xs text-taupe">${t('calWeekly')}</div><div class="font-serif text-3xl font-bold text-sage-700 mt-1">${weekCnt}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5 text-center"><div class="text-xs text-taupe">${t('calMonthly')}</div><div class="font-serif text-3xl font-bold text-rose-600 mt-1">${monthCnt}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5 text-center"><div class="text-xs text-taupe">${t('calTotal')}</div><div class="font-serif text-3xl font-bold text-espresso mt-1">${entries.length}</div></div>
      </div>
      <div class="grid lg:grid-cols-12 gap-8">
        <div class="lg:col-span-5 bg-cream border border-beige rounded-3xl p-6 shadow-card">
          <h2 class="font-serif text-2xl font-semibold capitalize mb-4">${esc(monthName)}</h2>
          <div class="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-taupe mb-2">${wd.map(w=>`<div>${w}</div>`).join('')}</div>
          <div class="grid grid-cols-7 gap-1.5 text-center text-xs">
            ${Array.from({length: firstDay}, () => '<div></div>').join('')}
            ${Array.from({length: daysInMonth}, (_, i) => i + 1).map(day => {
              const hit = activeDays.has(day), isToday = day === now.getDate();
              return `<div class="h-9 rounded-xl flex items-center justify-center font-medium ${hit ? 'bg-sage-600 text-white shadow-sm' : isToday ? 'border border-gold-400 bg-gold-50 text-espresso' : 'bg-ivory text-taupe'}">${day}</div>`;
            }).join('')}
          </div>
        </div>
        <div class="lg:col-span-7 bg-cream border border-beige rounded-3xl p-6 shadow-card space-y-3">
          <h2 class="font-serif text-2xl font-semibold">${t('calHistory')}</h2>
          ${entries.length === 0 ? `<p class="text-sm text-taupe py-6">${t('calEmpty')}</p>` : entries.map(([sid, date]) => {
            const st = state.studies.find(x => x.id === sid); if (!st) return '';
            return `<div class="flex flex-wrap items-center justify-between gap-3 border-b border-beige/70 py-3">
              <div><div class="font-serif text-xl font-semibold">${esc(loc(st,'title'))}</div><div class="text-xs text-taupe">${st.duration} ${t('minLabel')} &bull; ${esc(loc(st,'reference'))} &bull; <span class="text-sage-700 font-medium">${fmtDate(date)}</span></div></div>
              <button onclick="navigate('study-detail',{studyId:'${st.id}'})" class="px-4 py-1.5 rounded-full bg-parchment text-xs font-semibold hover:bg-espresso hover:text-cream transition">${t('openStudy')}</button>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
}

function renderSavedTool() {
  const saved = (state.progress.savedStudies || []).map(id => state.studies.find(s => s.id === id)).filter(Boolean);
  if (saved.length === 0) return `<div class="bg-cream border border-beige rounded-3xl p-10 text-center text-sm text-taupe">${t('saveLater')}: ${t('noMatch')}</div>`;
  return `<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">${saved.map(studyCardHTML).join('')}</div>`;
}
// FIN CALENDAR.JS
