function renderAccount() {
  if (!state.currentUser) {
    return `
      <div class="max-w-5xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-8 fade-in">
        <div class="bg-cream border border-beige rounded-3xl p-8 shadow-soft">
          <h1 class="font-serif text-3xl font-semibold">${t('signIn')}</h1>
          <form onsubmit="handleLogin(event)" class="space-y-4 mt-5">
            <input id="login-email" type="email" required placeholder="${t('emailPh')}" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <input id="login-pw" type="password" required placeholder="${t('pwPh')}" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <button type="submit" class="w-full py-3 rounded-full bg-espresso text-cream text-xs font-semibold">${t('signIn')}</button>
          </form>
          <div class="mt-5 p-4 rounded-2xl bg-parchment/70 text-xs text-taupe space-y-1">
            <div><strong>Demo Free:</strong> hannah@example.com / grace2026</div>
            <div><strong>Demo Admin:</strong> admin@selahgrace.org / admin2026</div>
          </div>
        </div>
        <div class="bg-cream border border-beige rounded-3xl p-8 shadow-soft">
          <h2 class="font-serif text-3xl font-semibold">${t('createFreeAcc')}</h2>
          <form onsubmit="handleRegister(event)" class="space-y-4 mt-5">
            <input id="reg-name" required placeholder="${t('fullName')}" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <input id="reg-email" type="email" required placeholder="${t('emailPh')}" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <input id="reg-pw" type="password" required minlength="6" placeholder="${t('min6')}" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <div class="grid grid-cols-2 gap-2">
              <select id="reg-time" class="rounded-xl bg-ivory border border-beige px-3 py-2 text-sm"><option value="5">5 min</option><option value="10" selected>10 min</option><option value="15">15 min</option><option value="20">20 min</option><option value="30">30 min</option><option value="60">60 min</option></select>
              <select id="reg-goal" class="rounded-xl bg-ivory border border-beige px-3 py-2 text-sm"><option value="Closer to God">Closer to God</option><option value="Women of Scripture">Women of the Bible</option><option value="Deep Book Study">Deep Study</option></select>
            </div>
            <button type="submit" class="w-full py-3 rounded-full bg-sage-700 text-cream text-xs font-semibold">${t('createAcc')}</button>
          </form>
        </div>
      </div>`;
  }
  const u=state.currentUser, rec=state.studies.find(s=>s.published&&s.duration<=(u.studyTimePref||15)&&isStudyUnlocked(s))||state.studies[0];
  const plan=state.plans.find(p=>state.progress.enrolledPlans?.[p.id])||state.plans[0], doneDays=(state.progress.enrolledPlans?.[plan.id]||[]).length;
  const compCnt = Object.keys(state.progress.completedMap||{}).length || state.progress.completedStudies?.length || 0;
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in space-y-6">
      <div class="bg-cream border border-beige rounded-3xl p-6 shadow-soft flex flex-wrap justify-between items-center gap-4">
        <div><h1 class="font-serif text-3xl sm:text-4xl font-semibold">${t('welcomeBack')}, ${esc(u.name.split(' ')[0])}! ${t('letsSpend')}</h1><p class="text-sm text-taupe mt-1">${t('membershipLbl')}: <strong class="uppercase">${esc(u.membership)}</strong> &bull; ${t('paceLbl')}: <strong>${u.studyTimePref||10}m</strong></p></div>
        <div class="flex flex-wrap gap-2"><button onclick="openMembershipModal()" class="px-4 py-2 rounded-full bg-gold-100 text-gold-600 border border-gold-300 text-xs font-semibold">${t('studyRoom')}</button>${u.role==='admin'?`<button onclick="navigate('admin')" class="px-4 py-2 rounded-full bg-espresso text-cream text-xs font-semibold">${t('admin')}</button>`:''}<button onclick="logout()" class="px-4 py-2 rounded-full bg-parchment text-xs">${t('signOut')}</button></div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">${t('compStudies')}</div><div class="font-serif text-3xl font-bold">${compCnt}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">${t('tabSaved')}</div><div class="font-serif text-3xl font-bold text-sage-700">${(state.progress.savedStudies||[]).length}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">${t('bibleNotesLbl')}</div><div class="font-serif text-3xl font-bold text-rose-600">${state.notes.length}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">${t('prayersLbl')}</div><div class="font-serif text-3xl font-bold text-gold-600">${state.prayers.length}</div></div>
      </div>
      <div class="grid md:grid-cols-2 gap-6">
        <div class="bg-cream border border-beige rounded-3xl p-6 space-y-3"><div class="text-xs uppercase text-rose-500 font-semibold">${t('todayRec')}</div><h2 class="font-serif text-2xl font-semibold">${esc(loc(rec,'title'))}</h2><p class="text-xs text-taupe">${rec.duration} ${t('minLabel')} &bull; ${esc(loc(rec,'reference'))}</p><button onclick="navigate('study-detail',{studyId:'${rec.id}'})" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('beginStudy')}</button></div>
        <div class="bg-cream border border-beige rounded-3xl p-6 space-y-3"><div class="text-xs uppercase text-sage-700 font-semibold">${t('currPlan')}</div><h2 class="font-serif text-2xl font-semibold">${esc(loc(plan,'title',window.ES_PLANS))}</h2><p class="text-xs text-taupe">${doneDays}/${plan.durationDays} ${t('days')}</p><button onclick="navigate('plan-detail',{planId:'${plan.id}',day:${Math.min(plan.durationDays,doneDays+1)}})" class="px-5 py-2.5 rounded-full bg-sage-700 text-cream text-xs font-semibold">${t('contPlan')}</button></div>
      </div>
    </div>`;
}
async function handleLogin(e) { e.preventDefault(); const em=document.getElementById('login-email').value.trim().toLowerCase(), h=await hashPassword(document.getElementById('login-pw').value), u=(await dbAll('users')).find(x=>x.email.toLowerCase()===em&&x.passwordHash===h); if(!u)return showToast(state.lang==='es'?'Correo o contraseña incorrectos.':'Invalid email or password.','rose'); localStorage.setItem('selah_session_user_id',u.id); state.currentUser=u; await loadUserScopedData(); showToast(`${t('welcomeBack')}, ${u.name}!`); render(); }
async function handleRegister(e) { e.preventDefault(); const em=document.getElementById('reg-email').value.trim().toLowerCase(); if((await dbAll('users')).some(x=>x.email.toLowerCase()===em))return showToast('Email exists.','rose'); const u={id:uid('usr'),name:document.getElementById('reg-name').value.trim(),email:em,passwordHash:await hashPassword(document.getElementById('reg-pw').value),role:'member',membership:'free',studyTimePref:Number(document.getElementById('reg-time').value),goalPref:document.getElementById('reg-goal').value,joinedAt:new Date().toISOString()}; await dbPut('users',u); localStorage.setItem('selah_session_user_id',u.id); state.currentUser=u; await loadUserScopedData(); showToast(t('welcomeBack')+'!'); render(); }
function logout() { localStorage.removeItem('selah_session_user_id'); state.currentUser=null; loadUserScopedData().then(()=>navigate('home')); }

function openPlannerModal() { openModal(`<div class="bg-cream border border-beige rounded-3xl max-w-lg w-full p-6 shadow-soft relative"><button onclick="closeModal()" class="absolute top-4 right-4 text-taupe"><i data-lucide="x" class="w-5 h-5"></i></button><h2 class="font-serif text-3xl font-semibold">${t('personalizeBtn')}</h2><form onsubmit="applyPersonalizedPlan(event)" class="space-y-4 mt-4"><select id="pl-time" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2.5 text-sm"><option value="5">5 min</option><option value="10" selected>10 min</option><option value="15">15 min</option><option value="20">20 min</option><option value="30">30 min</option><option value="60">60 min</option></select><select id="pl-goal" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2.5 text-sm"><option value="Closer to God">Closer to God</option><option value="Women of Scripture">Women of the Bible</option><option value="Biblical Wisdom">Biblical Wisdom</option><option value="Prayer Life">Prayer Life</option><option value="Deep Book Study">Deep Book Study</option></select><button type="submit" class="w-full py-3 rounded-full bg-espresso text-cream text-xs font-semibold">${t('openPlan')}</button></form></div>`); }
async function applyPersonalizedPlan(e) { e.preventDefault(); const tm=Number(document.getElementById('pl-time').value), g=document.getElementById('pl-goal').value; if(state.currentUser){state.currentUser.studyTimePref=tm;state.currentUser.goalPref=g;await dbPut('users',state.currentUser);} closeModal(); const mp=state.plans.find(p=>p.goal===g)||state.plans[0]; navigate('plan-detail',{planId:mp.id,day:1}); }

function openMembershipModal() {
  const ready=state.settings.stripeEnabled&&state.settings.stripePublishableKey;
  const fList=window.I18N[state.lang]?.freeList||window.I18N.en.freeList, pList=window.I18N[state.lang]?.premList||window.I18N.en.premList;
  openModal(`
    <div class="bg-cream border border-beige rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-soft relative my-8">
      <button onclick="closeModal()" class="absolute top-4 right-4 text-taupe"><i data-lucide="x" class="w-5 h-5"></i></button>
      <div class="text-center mb-6">
        <span class="px-3 py-1 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold">${t('studyRoom')}</span>
        <h2 class="font-serif text-3xl font-semibold mt-2">${t('memTitle')}</h2>
        <p class="text-sm font-medium text-rose-600 mt-1">💛 ${t('supportMinistry')}</p>
      </div>
      <div class="grid md:grid-cols-2 gap-5 text-xs">
        <div class="bg-ivory border border-beige rounded-2xl p-6 flex flex-col justify-between">
          <div><h3 class="font-serif text-2xl font-semibold">${t('freePlanName')}</h3><div class="font-serif text-3xl font-bold mt-1">${t('freePrice')}</div><ul class="space-y-2 text-taupe mt-4">${fList.map(i=>`<li>✓ ${esc(i)}</li>`).join('')}</ul></div>
          <button onclick="selectTier('free')" class="mt-5 py-2.5 rounded-full bg-parchment font-semibold">${t('contFree')}</button>
        </div>
        <div class="bg-parchment/70 border-2 border-gold-400 rounded-2xl p-6 flex flex-col justify-between">
          <div><h3 class="font-serif text-2xl font-semibold">${t('premPlanName')}</h3><div class="font-serif text-3xl font-bold mt-1">${t('premPrice')} <span class="text-xs font-sans font-normal text-taupe">${t('perMonth')}</span></div><p class="text-xs text-rose-600 font-medium mt-1">${t('supportMinistry')}</p><ul class="space-y-2 mt-4">${pList.map(i=>`<li>✓ ${esc(i)}</li>`).join('')}</ul></div>
          <button onclick="selectTier('monthly')" class="mt-5 py-3 rounded-full bg-espresso text-cream font-semibold hover:bg-gold-600">${t('premBtn')}</button>
        </div>
      </div>
      <div class="mt-4 text-center space-y-2"><p class="text-xs text-taupe">${ready?'Stripe Checkout active.':t('stripeOff')}</p><button onclick="openGiftModal()" class="text-xs underline text-rose-600 font-medium">${t('giftTitle')} — ${t('giftBtn')}</button></div>
    </div>`);
}
function openGiftModal() {
  openModal(`<div class="bg-cream border border-beige rounded-3xl max-w-md w-full p-6 shadow-soft text-center space-y-4 relative"><button onclick="closeModal()" class="absolute top-4 right-4 text-taupe"><i data-lucide="x" class="w-5 h-5"></i></button><i data-lucide="heart" class="w-8 h-8 text-rose-500 mx-auto"></i><h3 class="font-serif text-3xl font-semibold">${t('giftBtn')}</h3><p class="text-sm text-taupe">${t('supportMinistry')}</p><p class="text-xs text-taupe">${t('stripeOff')}</p><button onclick="closeModal()" class="px-6 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${t('back')}</button></div>`);
}
async function selectTier(tier) { if(!state.currentUser){closeModal();showToast(t('signIn'),'rose');navigate('account');return;} if(tier==='free'){state.currentUser.membership='free';await dbPut('users',state.currentUser);closeModal();render();return;} if(!state.settings.stripeEnabled||!state.settings.stripePublishableKey){showToast(t('stripeOff'),'gold');return;} showToast('Redirecting to Stripe...'); }
// FIN ACCOUNT.JS
