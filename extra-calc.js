/* Extra-payment payoff calculator — used on index.html and mortgage-calculator.html.
   Expects the #calc-extra markup (ids prefixed e-). Monthly or yearly extra, applied to principal. */
(function(){
  if(!document.getElementById('e-loan')) return;
  var usd=function(n){ if(!isFinite(n)||n<0)n=0; return '$'+Math.round(n).toLocaleString('en-US'); };
  var num=function(id){ var v=parseFloat(document.getElementById(id).value); return isFinite(v)?v:0; };
  function pmt(principal, annualRate, years){
    var r=annualRate/100/12, n=Math.round(years*12);
    if(n<=0||principal<=0) return 0;
    if(r===0) return principal/n;
    return principal*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
  }

  var eTerm=30, eFreq='month';
  function fmtSpan(m){
    var y=Math.floor(m/12), mo=m%12;
    return (y?y+(y===1?' year':' years'):'')+(y&&mo?' ':'')+(mo?mo+(mo===1?' month':' months'):'');
  }
  function calcExtra(){
    var loan=num('e-loan'), rate=num('e-rate'), extra=Math.max(0,num('e-extra'));
    var r=rate/100/12, n=Math.round(eTerm*12);
    var base=pmt(loan,rate,eTerm);
    document.getElementById('e-base').textContent=usd(base);
    document.getElementById('e-new-lbl').textContent = eFreq==='month' ? 'Monthly payment with extra' : 'Extra paid once a year';
    document.getElementById('e-new').textContent = eFreq==='month' ? usd(base+extra) : usd(extra);
    // month-by-month payoff with extra applied to principal
    var bal=loan, months=0, interestPaid=0;
    while(bal>0.005 && months<n){
      var interest=bal*r;
      months++;
      var add = eFreq==='month' ? extra : (months%12===0 ? extra : 0);
      var principal=Math.min(bal, base-interest+add);
      interestPaid+=interest; bal-=principal;
    }
    var saved=(base*n-loan)-interestPaid, cut=n-months;
    var t=document.getElementById('e-time');
    if(loan>0 && base>0 && cut>0){
      t.textContent=fmtSpan(cut);
      document.getElementById('e-payoff').textContent=fmtSpan(months)+' (instead of '+fmtSpan(n)+')';
    } else {
      t.textContent = (loan>0&&base>0&&extra>0) ? 'Less than a month' : '—';
      document.getElementById('e-payoff').textContent = (loan>0&&base>0) ? fmtSpan(n) : '—';
    }
    document.getElementById('e-saved').textContent=usd(saved>0?saved:0);
  }
  document.querySelectorAll('#e-term-btns button').forEach(function(btn){
    btn.addEventListener('click',function(){
      eTerm=parseFloat(btn.dataset.term);
      document.querySelectorAll('#e-term-btns button').forEach(function(b){ var on=b===btn; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); });
      calcExtra();
    });
  });
  document.querySelectorAll('#e-freq-seg button').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.preventDefault();
      eFreq=btn.dataset.freq;
      document.querySelectorAll('#e-freq-seg button').forEach(function(b){ var on=b===btn; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); });
      var x=document.getElementById('e-extra');
      x.value = eFreq==='year' ? Math.round(num('e-extra')*12) : Math.round(num('e-extra')/12);
      calcExtra();
    });
  });

  document.querySelectorAll('#calc-afford input').forEach(function(i){ i.addEventListener('input', calcAfford); });
  document.querySelectorAll('#calc-extra input').forEach(function(i){ i.addEventListener('input', calcExtra); });
  calcExtra();

  // one-time engagement event where the page opts in (no financial values sent)
  var box=document.getElementById('calc-extra'), used=false;
  if(box.getAttribute('data-track')==='1') box.addEventListener('input', function(){
    if(used||typeof gtag!=='function') return;
    used=true; gtag('event','calculator_use',{calculator:'extra_payment'});
  });
})();
