/* "Calculators" dropdown in the main menu. Desktop: opens on hover, focus,
   or the ▾ button. Phone menu: sub-links are always listed under it. */
(function(){
  document.querySelectorAll('nav.main .has-sub').forEach(function(item){
    var btn=item.querySelector('.sub-toggle');
    if(!btn) return;
    function set(open){ item.classList.toggle('open',open); btn.setAttribute('aria-expanded',open?'true':'false'); }
    btn.addEventListener('click',function(e){ e.stopPropagation(); set(!item.classList.contains('open')); });
    item.addEventListener('keydown',function(e){ if(e.key==='Escape'&&item.classList.contains('open')){ set(false); btn.focus(); } });
    item.addEventListener('focusout',function(e){ if(!item.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click',function(e){ if(!item.contains(e.target)) set(false); });
  });
})();
