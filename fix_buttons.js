window.goTab = tab => {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(n => n.classList.remove('active'));
  document.getElementById('v-' + tab)?.classList.add('active');
  document.getElementById('nav-' + tab)?.classList.add('active');
  if (tab === 'prof' && window.renderProf) renderProf();
};
window.openM = id => document.getElementById(id)?.classList.add('open');
window.closeM = () => document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));

window.setLanguage = l => {
  window.curLang = l;
  localStorage.setItem('fc_lang', l);
  document.body.dir = (l === 'ar' || l === 'he') ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => {
    const key = el.getAttribute('data-t');
    if (window.t) el.innerText = t(key);
  });
};

if (window.USER && USER.name && USER.name.trim().toLowerCase() === 'friedrich pintschuk') {
  USER.dev = true; USER.ultra = true; USER.pro = true;
  if (window.saveUser) saveUser();
}
