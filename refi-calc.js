/* Refinance payment comparison — used on refinance.html and mortgage-calculator.html.
   Expects the #refi-calc markup (ids prefixed r-). Principal & interest only. */
(function(){
  var $=function(id){ return document.getElementById(id); };
  if(!$('r-bal')) return;

  var usd=function(n){ if(!isFinite(n)||n<0)n=0; return '$'+Math.round(n).toLocaleString('en-US'); };
  var num=function(id){ var v=parseFloat($(id).value); return isFinite(v)&&v>0?v:0; };
  function pmt(principal, annualRate, years){
    var r=annualRate/100/12, n=Math.round(years*12);
    if(n<=0||principal<=0) return 0;
    if(r===0) return principal/n;
    return principal*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
  }

  var newTerm=30;

  function calc(){
    var bal=num('r-bal'), curRate=num('r-cur-rate'), left=num('r-left'),
        newRate=num('r-new-rate'), cost=num('r-cost');
    var cur=pmt(bal,curRate,left), neu=pmt(bal,newRate,newTerm), diff=cur-neu;

    $('r-new').textContent=usd(neu);
    $('r-cur').textContent=usd(cur);

    var change=$('r-diff');
    if(!cur||!neu){ change.textContent='—'; }
    else if(Math.abs(diff)<1){ change.textContent='About the same'; }
    else if(diff>0){ change.textContent='You’d save '+usd(diff)+'/mo'; }
    else { change.textContent=usd(-diff)+'/mo more'; }

    var be=$('r-breakeven');
    if(!cur||!neu||diff<1){ be.textContent='—'; }
    else if(!cost){ be.textContent='Right away'; }
    else {
      var m=Math.ceil(cost/diff);
      be.textContent=m+' month'+(m===1?'':'s')+(m>=12?' (~'+(Math.round(m/12*10)/10)+' yrs)':'');
    }

    var curInt=cur*Math.round(left*12)-bal, newInt=neu*Math.round(newTerm*12)-bal;
    $('r-int').textContent=(cur&&neu)?usd(curInt)+' → '+usd(newInt):'—';
  }

  document.querySelectorAll('#refi-calc input').forEach(function(i){ i.addEventListener('input', calc); });
  document.querySelectorAll('#r-term-btns button').forEach(function(btn){
    btn.addEventListener('click', function(){
      newTerm=parseFloat(btn.dataset.term);
      document.querySelectorAll('#r-term-btns button').forEach(function(b){
        var on=b===btn; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
      });
      calc();
    });
  });
  calc();

  // one-time engagement event, no financial values sent
  // (only where the page opts in — the calculators page already tracks its own tabs)
  var used=false;
  if($('refi-calc').getAttribute('data-track')==='1') $('refi-calc').addEventListener('input', function(){
    if(used||typeof gtag!=='function') return;
    used=true; gtag('event','calculator_use',{calculator:'refinance'});
  });
})();
