(() => {
  const listEl = document.getElementById('emergencyList');
  const searchEl = document.getElementById('emergencySearch');
  if (!listEl || !searchEl) return;
  let numbers = [];
  const normalize = value => String(value ?? '').toLocaleLowerCase('bn-BD').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[\s-]/g, '');
  function makeCard(item) {
    const card = document.createElement('article'); card.className = 'emergency-card';
    const icon = document.createElement('div'); icon.className = 'emergency-card-icon'; icon.textContent = item.icon || '☎️';
    const info = document.createElement('div'); info.className = 'emergency-card-info';
    const name = document.createElement('h3'); name.textContent = item.name || 'জরুরি যোগাযোগ';
    const phone = document.createElement('p'); phone.textContent = item.phone || 'নম্বর দেওয়া নেই';
    info.append(name, phone); card.append(icon, info);
    const actions = document.createElement('div'); actions.className = 'emergency-card-actions';
    if (item.phone) {
      const call = document.createElement('a'); call.className = 'emergency-action call'; call.href = 'tel:' + String(item.phone).replace(/[^0-9+]/g, ''); call.textContent = '📞 কল'; actions.append(call);
      const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'emergency-action copy'; copy.textContent = 'কপি';
      copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(String(item.phone)); copy.textContent = 'কপি হয়েছে'; } catch (_) { copy.textContent = 'কপি হয়নি'; } setTimeout(() => copy.textContent = 'কপি', 1400); }); actions.append(copy);
    }
    card.append(actions); return card;
  }
  function render() {
    const q = normalize(searchEl.value);
    const filtered = numbers.filter(item => normalize(item.name).includes(q) || normalize(item.phone).includes(q));
    listEl.replaceChildren();
    if (!filtered.length) { const empty = document.createElement('div'); empty.className = 'emergency-empty'; empty.textContent = 'কোনো মিল পাওয়া যায়নি। অন্য নামে খুঁজে দেখুন।'; listEl.append(empty); return; }
    filtered.forEach(item => listEl.append(makeCard(item)));
  }
  searchEl.addEventListener('input', render);
  fetch('data/emergency.json', { cache: 'no-store' }).then(response => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json(); }).then(data => {
    if (!Array.isArray(data)) throw new Error('Invalid emergency data');
    numbers = data.filter(item => item && item.name && item.phone); render();
  }).catch(error => { console.error('Emergency directory load failed:', error); listEl.replaceChildren(); const msg = document.createElement('div'); msg.className = 'emergency-error'; msg.textContent = 'জরুরি নম্বর লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'; listEl.append(msg); });
})();
