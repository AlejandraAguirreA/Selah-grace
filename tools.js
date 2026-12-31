function renderTools() {
  const tabs=[['prayers','Prayer Journal','heart-handshake'],['memorize','Flashcards','layers'],['tracker','Reading Tracker','check-square'],['highlights','Highlights','highlighter'],['workbooks','Printables','file-down']];
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <h1 class="font-serif text-4xl font-semibold mb-4">My Study Tools</h1>
      <div class="flex flex-wrap gap-2 mb-8">
        ${tabs.map(([id,lbl,ic])=>`<button onclick="state.toolsTab='${id}';render();" class="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${state.toolsTab===id?'bg-espresso text-cream':'bg-cream border border-beige text-taupe'}"><i data-lucide="${ic}" class="w-4 h-4"></i><span>${lbl}</span></button>`).join('')}
        <button onclick="navigate('notes')" class="px-4 py-2 rounded-full text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-600">My Bible Notes</button>
      </div>
      ${state.toolsTab==='prayers'?renderPrayerTool():state.toolsTab==='memorize'?renderFlashcardTool():state.toolsTab==='tracker'?renderTrackerTool():state.toolsTab==='highlights'?renderHighlightsTool():renderResourcesTool()}
    </div>`;
}

function renderPrayerTool() {
  const cats=['All','Family','Motherhood','Spiritual Growth','Thanksgiving','Church & Friends'], list=state.prayers.filter(p=>state.prayerFilter==='All'||p.category===state.prayerFilter);
  return `
    <div class="grid lg:grid-cols-12 gap-8">
      <form onsubmit="addPrayer(event)" class="lg:col-span-4 bg-cream border border-beige rounded-3xl p-6 space-y-3 h-fit">
        <h2 class="font-serif text-2xl font-semibold">New Prayer</h2>
        <input id="pr-title" required placeholder="Prayer title" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm">
        <select id="pr-cat" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm">${cats.slice(1).map(c=>`<option>${c}</option>`).join('')}</select>
        <textarea id="pr-req" required rows="4" placeholder="Write your prayer..." class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm"></textarea>
        <button type="submit" class="w-full py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">Save Prayer</button>
      </form>
      <div class="lg:col-span-8 space-y-3">
        <div class="flex flex-wrap gap-2">${cats.map(c=>`<button onclick="state.prayerFilter='${c}';render();" class="px-3 py-1 rounded-full text-xs ${state.prayerFilter===c?'bg-sage-600 text-white':'bg-cream border border-beige'}">${c}</button>`).join('')}</div>
        ${list.map(p=>`<div class="bg-cream border ${p.answered?'border-sage-300 bg-sage-50/40':'border-beige'} rounded-3xl p-5"><div class="flex justify-between"><div><span class="text-xs text-taupe">${esc(p.category)} &bull; ${fmtDate(p.createdAt)}</span><h3 class="font-serif text-2xl font-semibold">${esc(p.title)}</h3></div><div class="flex gap-2"><button onclick="togglePrayerAnswered('${p.id}')" class="px-3 py-1 rounded-full text-[11px] font-semibold ${p.answered?'bg-sage-600 text-white':'bg-sage-50 text-sage-700'}">${p.answered?'Answered ✓':'Mark Answered'}</button><button onclick="deletePrayer('${p.id}')" class="text-taupe hover:text-rose-600"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div></div><p class="text-sm mt-2">${esc(p.request)}</p>${p.answerNote?`<div class="mt-2 p-2 rounded-xl bg-sage-100 text-xs"><strong>Answered:</strong> ${esc(p.answerNote)}</div>`:''}</div>`).join('')||'<div class="bg-cream border border-beige rounded-3xl p-8 text-center text-sm text-taupe">Sign in or add a prayer request.</div>'}
      </div>
    </div>`;
}
async function addPrayer(e) { e.preventDefault(); if(!requireAuth())return; const p={id:uid('pray'),userId:state.currentUser.id,title:document.getElementById('pr-title').value.trim(),category:document.getElementById('pr-cat').value,request:document.getElementById('pr-req').value.trim(),answered:false,answerNote:'',createdAt:new Date().toISOString()}; await dbPut('prayers',p); state.prayers.unshift(p); showToast('Prayer saved.'); render(); }
async function togglePrayerAnswered(id) { const p=state.prayers.find(x=>x.id===id); if(!p)return; if(!p.answered){const n=prompt('How did God answer? (optional)',p.answerNote||''); if(n===null)return; p.answerNote=n;} p.answered=!p.answered; await dbPut('prayers',p); render(); }
async function deletePrayer(id) { await dbDel('prayers',id); state.prayers=state.prayers.filter(x=>x.id!==id); render(); }

function renderFlashcardTool() {
  const cards=state.flashcards.filter(c=>canAccessItem(c.tier)), idx=Math.min(state.flashcardIndex,Math.max(0,cards.length-1)), card=cards[idx], m=state.progress.masteredCards||[];
  return `
    <div class="max-w-2xl mx-auto space-y-6 text-center">
      <p class="text-sm text-taupe">${cards.length} memory cards available.</p>
      ${card?`<div class="flashcard-perspective cursor-pointer" onclick="state.flashcardFlipped=!state.flashcardFlipped;render();">
        <div class="flashcard-inner relative w-full min-h-[240px] ${state.flashcardFlipped?'is-flipped':''}">
          <div class="flashcard-face absolute inset-0 bg-cream border border-gold-300 rounded-3xl p-8 shadow-soft flex flex-col items-center justify-center"><span class="px-3 py-1 rounded-full bg-parchment text-xs mb-3">${esc(card.topic)}</span><h3 class="font-serif text-4xl font-semibold">${esc(card.reference)}</h3><p class="text-xs text-taupe mt-3">Tap to flip</p></div>
          <div class="flashcard-face flashcard-back absolute inset-0 bg-parchment border border-gold-300 rounded-3xl p-8 shadow-soft flex flex-col items-center justify-center"><div class="text-xs font-semibold text-gold-600 mb-2">${esc(card.reference)}</div><p class="font-scripture italic">“${esc(card.text)}”</p></div>
        </div>
      </div>
      <div class="flex justify-center gap-3">
        <button onclick="state.flashcardIndex=(${idx}-1+${cards.length})%${cards.length};state.flashcardFlipped=false;render();" class="px-4 py-2 rounded-full bg-cream border border-beige text-xs">Prev</button>
        <button onclick="toggleCardMastered('${card.id}')" class="px-5 py-2 rounded-full text-xs font-semibold ${m.includes(card.id)?'bg-sage-600 text-white':'bg-espresso text-cream'}">${m.includes(card.id)?'Memorized ✓':'Mark Memorized'}</button>
        <button onclick="state.flashcardIndex=(${idx}+1)%${cards.length};state.flashcardFlipped=false;render();" class="px-4 py-2 rounded-full bg-cream border border-beige text-xs">Next</button>
      </div>`:''}
    </div>`;
}
async function toggleCardMastered(id) { if(!requireAuth())return; const a=state.progress.masteredCards||[], i=a.indexOf(id); if(i>=0)a.splice(i,1); else a.push(id); state.progress.masteredCards=a; await saveProgress(); render(); }

function renderTrackerTool() {
  const b=window.BIBLE_BOOKS.find(x=>x.name===state.trackerBook)||window.BIBLE_BOOKS[2], map=state.progress.readChapters||{}, arr=map[b.name]||[], tot=Object.values(map).reduce((x,y)=>x+y.length,0);
  return `
    <div class="bg-cream border border-beige rounded-3xl p-6 shadow-card space-y-5">
      <div class="flex flex-wrap justify-between items-center gap-3 border-b border-beige pb-4">
        <div><h2 class="font-serif text-3xl font-semibold">Reading Tracker</h2><p class="text-xs text-taupe">Chapters read: <strong>${tot}</strong></p></div>
        <select onchange="state.trackerBook=this.value;render();" class="rounded-full bg-ivory border border-beige px-4 py-2 text-sm">${window.BIBLE_BOOKS.map(bk=>`<option value="${bk.name}" ${bk.name===b.name?'selected':''}>${bk.name} (${(map[bk.name]||[]).length}/${bk.chapters})</option>`).join('')}</select>
      </div>
      <div class="grid grid-cols-5 sm:grid-cols-10 gap-2">${Array.from({length:b.chapters},(_,i)=>i+1).map(c=>`<button onclick="toggleChapter('${b.name}',${c})" class="h-10 rounded-xl text-xs font-semibold ${arr.includes(c)?'bg-sage-600 text-white':'bg-ivory border border-beige text-taupe'}">${c}</button>`).join('')}</div>
    </div>`;
}
async function toggleChapter(b, c) { if(!requireAuth())return; const m=state.progress.readChapters||{}, a=m[b]||[], i=a.indexOf(c); if(i>=0)a.splice(i,1); else a.push(c); m[b]=a; state.progress.readChapters=m; await saveProgress(); render(); }

function renderHighlightsTool() {
  return `
    <div class="grid lg:grid-cols-12 gap-8">
      <form onsubmit="addHighlight(event)" class="lg:col-span-4 bg-cream border border-beige rounded-3xl p-6 space-y-3 h-fit">
        <h2 class="font-serif text-2xl font-semibold">Save Highlight</h2>
        <input id="hl-ref" required placeholder="Reference" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm">
        <textarea id="hl-txt" required rows="3" placeholder="Verse text..." class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm"></textarea>
        <input id="hl-ins" placeholder="Insight" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm">
        <select id="hl-col" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm"><option value="rose">Dusty Rose</option><option value="sage">Muted Sage</option><option value="gold">Warm Gold</option></select>
        <button type="submit" class="w-full py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">Save</button>
      </form>
      <div class="lg:col-span-8 space-y-3">${state.highlights.map(h=>`<div class="border rounded-3xl p-5 ${h.color==='sage'?'border-sage-300 bg-sage-50':h.color==='gold'?'border-gold-300 bg-gold-50':'border-rose-200 bg-rose-50'} flex justify-between gap-3"><div><div class="text-xs font-semibold uppercase text-taupe">${esc(h.reference)}</div><p class="font-scripture italic mt-1">“${esc(h.text)}”</p>${h.insight?`<p class="text-xs mt-1"><strong>Insight:</strong> ${esc(h.insight)}</p>`:''}</div><button onclick="deleteHighlight('${h.id}')" class="text-taupe hover:text-rose-600 self-start"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div>`).join('')||'<div class="bg-cream border border-beige rounded-3xl p-8 text-center text-sm text-taupe">No highlights yet.</div>'}</div>
    </div>`;
}
async function addHighlight(e) { e.preventDefault(); if(!requireAuth())return; const hl={id:uid('hl'),userId:state.currentUser.id,reference:document.getElementById('hl-ref').value.trim(),text:document.getElementById('hl-txt').value.trim(),insight:document.getElementById('hl-ins').value.trim(),color:document.getElementById('hl-col').value,createdAt:new Date().toISOString()}; await dbPut('highlights',hl); state.highlights.unshift(hl); showToast('Highlight saved!'); render(); }
async function deleteHighlight(id) { await dbDel('highlights',id); state.highlights=state.highlights.filter(x=>x.id!==id); render(); }

function renderResourcesTool() {
  return `<div class="grid md:grid-cols-2 gap-6">${state.resources.map(r=>{const ok=canAccessItem(r.tier); return `<div class="bg-cream border border-beige rounded-3xl p-6 shadow-card flex flex-col justify-between"><div><div class="flex justify-between text-xs mb-2"><span class="text-taupe">${esc(r.fileName)}</span><span class="px-2 py-0.5 rounded-full ${r.tier==='premium'?'bg-gold-100 text-gold-600':'bg-rose-50 text-rose-600'}">${r.tier==='premium'?'Study Room':'Free'}</span></div><h3 class="font-serif text-2xl font-semibold">${esc(r.title)}</h3><p class="text-xs text-taupe mt-1">${esc(r.description)}</p></div>${ok?`<a href="${r.dataUrl}" download="${esc(r.fileName)}" class="mt-5 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold text-center">Download</a>`:`<button onclick="openMembershipModal()" class="mt-5 py-2.5 rounded-full bg-gold-100 text-gold-600 border border-gold-300 text-xs font-semibold">Unlock in Study Room</button>`}</div>`;}).join('')}</div>`;
}

function renderNotes() {
  if (!state.currentUser) return `<div class="max-w-xl mx-auto px-4 py-16 text-center bg-cream border border-beige rounded-3xl mt-10"><h1 class="font-serif text-3xl font-semibold">My Bible Notes</h1><p class="text-sm text-taupe mt-2 mb-6">Sign in to save study notes and verses organized by book.</p><button onclick="navigate('account')" class="px-6 py-3 rounded-full bg-espresso text-cream text-xs font-semibold">Sign In</button></div>`;
  const q=state.noteSearch.toLowerCase(), list=state.notes.filter(n=>(state.noteBookFilter==='All'||n.book===state.noteBookFilter)&&(!q||[n.title,n.content,n.verseRef,...(n.tags||[])].some(v=>(v||'').toLowerCase().includes(q)))), ed=state.editingNoteId?state.notes.find(n=>n.id===state.editingNoteId):null;
  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
      <div class="flex flex-wrap justify-between items-end gap-4 mb-6">
        <div><h1 class="font-serif text-4xl font-semibold">My Bible Notes</h1><p class="text-sm text-taupe">${isPremiumUser()?'Unlimited notes (Study Room)':`${state.notes.length}/5 free notes used`}</p></div>
        <div class="flex gap-2"><input value="${esc(state.noteSearch)}" oninput="state.noteSearch=this.value;render();" placeholder="Search..." class="rounded-full bg-cream border border-beige px-4 py-2 text-sm"><select onchange="state.noteBookFilter=this.value;render();" class="rounded-full bg-cream border border-beige px-4 py-2 text-sm"><option value="All">All Books</option>${window.BIBLE_BOOKS.map(b=>`<option value="${b.name}" ${state.noteBookFilter===b.name?'selected':''}>${b.name}</option>`).join('')}</select></div>
      </div>
      <div class="grid lg:grid-cols-12 gap-8">
        <form onsubmit="saveNote(event)" class="lg:col-span-5 bg-cream border border-beige rounded-3xl p-6 space-y-3 h-fit">
          <h2 class="font-serif text-2xl font-semibold">${ed?'Edit Note':'New Note'}</h2>
          <input id="note-title" required value="${esc(ed?.title||'')}" placeholder="Title" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm">
          <div class="grid grid-cols-3 gap-2"><select id="note-book" class="rounded-xl bg-ivory border border-beige px-2 py-2 text-sm">${window.BIBLE_BOOKS.map(b=>`<option value="${b.name}" ${ed?.book===b.name?'selected':''}>${b.name}</option>`).join('')}</select><input id="note-ch" value="${esc(ed?.chapter||'1')}" placeholder="Ch." class="rounded-xl bg-ivory border border-beige px-2 py-2 text-sm"><input id="note-ref" value="${esc(ed?.verseRef||'')}" placeholder="Verse" class="rounded-xl bg-ivory border border-beige px-2 py-2 text-sm"></div>
          <input id="note-tags" value="${esc((ed?.tags||[]).join(', '))}" placeholder="Tags" class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm">
          <textarea id="note-content" required rows="5" placeholder="Write reflection..." class="w-full rounded-xl bg-ivory border border-beige px-3 py-2 text-sm">${esc(ed?.content||'')}</textarea>
          <div class="flex gap-2"><button type="submit" class="flex-1 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold">${ed?'Update':'Save Note'}</button>${ed?`<button type="button" onclick="state.editingNoteId=null;render();" class="px-4 py-2 rounded-full bg-parchment text-xs">Cancel</button>`:''}</div>
        </form>
        <div class="lg:col-span-7 space-y-4">${list.map(n=>`<article class="bg-cream border border-beige rounded-3xl p-6 shadow-card"><div class="flex justify-between"><div><div class="text-xs font-semibold text-sage-700">${esc(n.book)} ${esc(n.chapter)} ${n.verseRef?'&bull; '+esc(n.verseRef):''}</div><h3 class="font-serif text-2xl font-semibold">${esc(n.title)}</h3></div><div class="flex gap-2"><button onclick="state.editingNoteId='${n.id}';render();" class="text-taupe"><i data-lucide="pencil" class="w-4 h-4"></i></button><button onclick="deleteNote('${n.id}')" class="text-taupe hover:text-rose-600"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div></div><p class="text-sm mt-2 whitespace-pre-line">${esc(n.content)}</p></article>`).join('')||'<div class="bg-cream border border-beige rounded-3xl p-8 text-center text-sm text-taupe">No notes yet.</div>'}</div>
      </div>
    </div>`;
}
async function saveNote(e) { e.preventDefault(); if(!requireAuth())return; if(!state.editingNoteId&&!isPremiumUser()&&state.notes.length>=5){showToast('Free plan allows 5 notes. Upgrade!','gold');openMembershipModal();return;} const n={id:state.editingNoteId||uid('note'),userId:state.currentUser.id,title:document.getElementById('note-title').value.trim(),book:document.getElementById('note-book').value,chapter:document.getElementById('note-ch').value.trim()||'1',verseRef:document.getElementById('note-ref').value.trim(),tags:document.getElementById('note-tags').value.split(',').map(x=>x.trim()).filter(Boolean),content:document.getElementById('note-content').value.trim(),updatedAt:new Date().toISOString()}; await dbPut('notes',n); state.editingNoteId=null; await loadUserScopedData(); showToast('Note saved!'); render(); }
async function deleteNote(id) { await dbDel('notes',id); state.notes=state.notes.filter(x=>x.id!==id); render(); }
// FIN TOOLS.JS
