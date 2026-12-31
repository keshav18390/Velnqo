(function(){
  const toggle=document.getElementById('mobileNavToggle');
  const nav=document.getElementById('nav');
  if(!toggle||!nav)return;
  const close=()=>{toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');nav.classList.remove('is-open')};
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('is-open',open)});
  nav.addEventListener('click',event=>{if(event.target.closest('a'))close()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')close()});
  window.addEventListener('hashchange',close);
  document.addEventListener('click',event=>{if(!nav.contains(event.target)&&!toggle.contains(event.target))close()});
})();
