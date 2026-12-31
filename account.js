function renderAccount() {
  if (!state.currentUser) {
    return `
      <div class="max-w-5xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-8 fade-in">
        <div class="bg-cream border border-beige rounded-3xl p-8 shadow-soft">
          <h1 class="font-serif text-3xl font-semibold">Sign In</h1>
          <form onsubmit="handleLogin(event)" class="space-y-4 mt-5">
            <input id="login-email" type="email" required placeholder="Email" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <input id="login-pw" type="password" required placeholder="Password" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <button type="submit" class="w-full py-3 rounded-full bg-espresso text-cream text-xs font-semibold">Sign In</button>
          </form>
          <div class="mt-5 p-4 rounded-2xl bg-parchment/70 text-xs text-taupe space-y-1">
            <div><strong>Demo Free:</strong> hannah@example.com / grace2026</div>
            <div><strong>Demo Admin:</strong> admin@selahgrace.org / admin2026</div>
          </div>
        </div>
        <div class="bg-cream border border-beige rounded-3xl p-8 shadow-soft">
          <h2 class="font-serif text-3xl font-semibold">Create Free Account</h2>
          <form onsubmit="handleRegister(event)" class="space-y-4 mt-5">
            <input id="reg-name" required placeholder="Full Name" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <input id="reg-email" type="email" required placeholder="Email" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <input id="reg-pw" type="password" required minlength="6" placeholder="Password (min 6)" class="w-full rounded-xl bg-ivory border border-beige px-4 py-3 text-sm">
            <div class="grid grid-cols-2 gap-2">
              <select id="reg-time" class="rounded-xl bg-ivory border border-beige px-3 py-2 text-sm"><option value="5">5 min/day</option><option value="10" selected>10 min/day</option><option value="15">15 min/day</option><option value="30">30 min/day</option><option value="45">45 min/day</option><option value="60">60 min/day</option></select>
              <select id="reg-goal" class="rounded-xl bg-ivory border border-beige px-3 py-2 text-sm"><option>Closer to God</option><option>Women of Scripture</option><option>Deep Book Study</option></select>
            </div>
            <button type="submit" class="w-full py-3 rounded-full bg-sage-700 text-cream text-xs font-semibold">Create Account</button>
          </form>
        </div>
      </div>`;
  }
  const u=state.currentUser, rec=state.studies.find(s=>s.published&&s.duration<=(u.studyTimePref||15)&&canAccessItem(s.tier))||state.studies[0], plan=state.plans.find(p=>state.progress.enrolledPlans?.[p.id])||state.plans[0], doneDays=(state.progress.enrolledPlans?.[plan.id]||[]).length, chCount=Object.values(state.progress.readChapters||{}).reduce((a,b)=>a+b.length,0);
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in space-y-6">
      <div class="bg-cream border border-beige rounded-3xl p-6 shadow-soft flex flex-wrap justify-between items-center gap-4">
        <div><h1 class="font-serif text-3xl sm:text-4xl font-semibold">Welcome back, ${esc(u.name.split(' ')[0])}! Let's spend some time in God's Word today.</h1><p class="text-sm text-taupe mt-1">Membership: <strong class="uppercase">${esc(u.membership)}</strong> &bull; Pace: <strong>${u.studyTimePref||10}m/day</strong></p></div>
        <div class="flex flex-wrap gap-2"><button onclick="openMembershipModal()" class="px-4 py-2 rounded-full bg-gold-100 text-gold-600 border border-gold-300 text-xs font-semibold">Membership</button>${u.role==='admin'?`<button onclick="navigate('admin')" class="px-4 py-2 rounded-full bg-espresso text-cream text-xs font-semibold">Admin CMS</button>`:''}<button onclick="logout()" class="px-4 py-2 rounded-full bg-parchment text-xs">Sign Out</button></div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">Completed Studies</div><div class="font-serif text-3xl font-bold">${state.progress.completedStudies?.length||0}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">Chapters Read</div><div class="font-serif text-3xl font-bold text-sage-700">${chCount}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">Bible Notes</div><div class="font-serif text-3xl font-bold text-rose-600">${state.notes.length}</div></div>
        <div class="bg-cream border border-beige rounded-2xl p-5"><div class="text-xs text-taupe">Prayers</div><div class="font-serif text-3xl font-bold text-gold-600">${state.prayers.length}</div></div>
      </div>
      <div class="grid md:grid-cols-2 gap-6">
        <div class="bg-cream border border-beige rounded-3xl p-6 space-y-3"><div class="text-xs uppercase text-rose-500 font-semibold">Today's Recommendation</div><h2 class="font-serif text-2xl font-semibold">${esc(rec.title)}</h2><p class="text-xs text-taupe">${rec.duration} min &bull; ${esc(rec.reference)}</p><button onclick="navigate('study-detail',{studyId:'${rec.id}'})" class="px-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">Begin Study</button></div>
        <div class="bg-cream border border-beige rounded-3xl p-6 space-y-3"><div class="text-xs uppercase text-sage-700 font-semibold">Current Plan</div><h2 class="font-serif text-2xl font-semibold">${esc(plan.title)}</h2><p class="text-xs text-taupe">${doneDays} of ${plan.durationDays} days</p><button onclick="navigate('plan-detail',{planId:'${plan.id}',day:${Math.min(plan.durationDays,doneDays+1)}})" class="px-5 py-2.5 rounded-full bg-sage-700 text-cream text-xs font-semibold">Continue Plan</button></div>
      </div>
    </div>`;
}
async function handleLogin(e) { e.preventDefault(); const em=document.getElementById('login-email').value.trim().toLowerCase(), h=await hashPassword(document.getElementById('login-pw').value), u=(await dbAll('users')).find(x=>x.email.toLowerCase()===em&&x.passwordHash===h); if(!u)return showToast('Invalid email or password.','rose'); localStorage.setItem('selah_session_user_id',u.id); state.currentUser=u; await loadUserScopedData(); showToast(`Welcome back, ${u.name}!`); render(); }
async function handleRegister(e) { e.preventDefault(); const em=document.getElementById('reg-email').value.trim().toLowerCase(); if((await dbAll('users')).some(x=>x.email.toLowerCase()===em))return showToast('Email exists.','rose'); const u={id:uid('usr'),name:document.getElementById('reg-name').value.trim(),email:em,passwordHash:await hashPassword(document.getElementById('reg-pw').value),role:'member',membership:'free',studyTimePref:Number(document.getElementById('reg-time').value),goalPref:document.getElementById('reg-goal').value,joinedAt:new Date().toISOString()}; await dbPut('users',u); localStorage.setItem('selah_session_user_id',u.id); state.currentUser=u; await loadUserScopedData(); showToast('Welcome!'); render(); }
function logout() { localStorage.removeItem('selah_session_user_id'); state.currentUser=null; loadUserScopedData().then(()=>navigate('home')); }

function openPlannerModal() { openModal(`<div class="bg-cream border border-beige rounded-3xl max-w-lg w-full p-6 shadow-soft relative"><button onclick="closeModal()" class="absolute top-4 right-4 text-taupe"><i data-lucide="x" class="w-5 h-5"></i></button><h2 class="font-serif text-3xl font-semibold">Personalize Your Plan</h2><form onsubmit="applyPersonalizedPlan(event)" class="space-y-4 mt-4"><select id="pl-time" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2.5 text-sm"><option value="5">5 minutes</option><option value="10" selected>10 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select><select id="pl-goal" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2.5 text-sm"><option value="Closer to God">Grow Closer to God</option><option value="Women of Scripture">Women of the Bible</option><option value="Biblical Wisdom">Biblical Wisdom</option><option value="Prayer Life">Deepen Prayer Life</option><option value="Deep Book Study">Deep Book Study</option></select><button type="submit" class="w-full py-3 rounded-full bg-espresso text-cream text-xs font-semibold">Show My Plan</button></form></div>`); }
async function applyPersonalizedPlan(e) { e.preventDefault(); const t=Number(document.getElementById('pl-time').value), g=document.getElementById('pl-goal').value; if(state.currentUser){state.currentUser.studyTimePref=t;state.currentUser.goalPref=g;await dbPut('users',state.currentUser);} closeModal(); const mp=state.plans.find(p=>p.goal===g)||state.plans[0]; showToast(`Showing ${mp.title}`); navigate('plan-detail',{planId:mp.id,day:1}); }

function openMembershipModal() {
  const ready=state.settings.stripeEnabled&&state.settings.stripePublishableKey;
  openModal(`<div class="bg-cream border border-beige rounded-3xl max-w-4xl w-full p-6 shadow-soft relative my-8"><button onclick="closeModal()" class="absolute top-4 right-4 text-taupe"><i data-lucide="x" class="w-5 h-5"></i></button><div class="text-center mb-5"><span class="px-3 py-1 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold">The Study Room</span><h2 class="font-serif text-3xl font-semibold mt-2">Free Access &amp; Premium Membership</h2></div><div class="grid md:grid-cols-3 gap-4 text-xs"><div class="bg-ivory border border-beige rounded-2xl p-5 flex flex-col justify-between"><div><h3 class="font-serif text-2xl font-semibold">Free</h3><div class="font-serif text-3xl font-bold mt-1">$0</div><ul class="space-y-1 text-taupe mt-3"><li>✓ 5–15m studies</li><li>✓ Free 7-day plan</li><li>✓ Up to 5 notes &amp; starter cards</li></ul></div><button onclick="selectTier('free')" class="mt-4 py-2.5 rounded-full bg-parchment font-semibold">Continue Free</button></div><div class="bg-cream border-2 border-sage-500 rounded-2xl p-5 flex flex-col justify-between"><div><h3 class="font-serif text-2xl font-semibold">Monthly</h3><div class="font-serif text-3xl font-bold mt-1">$9/mo</div><ul class="space-y-1 mt-3"><li>✓ All deep studies</li><li>✓ All plans &amp; PDFs</li><li>✓ Unlimited notes</li></ul></div><button onclick="selectTier('monthly')" class="mt-4 py-2.5 rounded-full bg-sage-700 text-cream font-semibold">${ready?'Subscribe':'Monthly (Preview)'}</button></div><div class="bg-parchment/70 border-2 border-gold-400 rounded-2xl p-5 flex flex-col justify-between"><div><h3 class="font-serif text-2xl font-semibold">Annual</h3><div class="font-serif text-3xl font-bold mt-1">$79/yr</div><ul class="space-y-1 mt-3"><li>✓ Everything in Monthly</li><li>✓ Save over 25%</li><li>✓ Full library &amp; collections</li></ul></div><button onclick="selectTier('annual')" class="mt-4 py-2.5 rounded-full bg-espresso text-cream font-semibold">${ready?'Subscribe Annually':'Annual (Preview)'}</button></div></div><p class="mt-4 text-center text-xs text-taupe">${ready?'Stripe Checkout active.':'Payments inactive until owner configures Stripe in Admin.'}</p></div>`);
}
async function selectTier(t) { if(!state.currentUser){closeModal();showToast('Sign in first.','rose');navigate('account');return;} if(t==='free'){state.currentUser.membership='free';await dbPut('users',state.currentUser);closeModal();render();return;} if(!state.settings.stripeEnabled||!state.settings.stripePublishableKey){showToast('Stripe inactive until configured in Admin.','gold');return;} showToast('Redirecting to Stripe...'); }
// FIN ACCOUNT.JS
