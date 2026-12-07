(() => {
'use strict';
const $ = id => document.getElementById(id);
const ids = ['homePrice','downPayment','interestRate','loanTerm','propertyTax','homeInsurance','pmi','hoa'];
let downMode='percent';
let mortgageAnalyticsTimer=null;
function queueMortgageAnalytics(){
 clearTimeout(mortgageAnalyticsTimer);
 mortgageAnalyticsTimer=setTimeout(()=>{
  if(typeof window.gtag!=='function')return;
  try{
   const v=readValues();
   const total=v.pi+v.monthlyTax+v.monthlyInsurance+v.pmi+v.hoa;
   window.gtag('event','mortgage_calculation',{currency:'USD',value:Number(total.toFixed(2)),loan_amount:Number(v.principal.toFixed(2)),interest_rate:v.rate,loan_term_years:v.years,down_payment_percent:Number((v.down/v.home*100).toFixed(2))});
  }catch(_){/* Invalid or incomplete inputs are not analytics events. */}
 },900);
}
const currency = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});
const money = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const precise = n => currency.format(n);
const num = id => Number($(id).value);
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function setError(message){$('formError').textContent=message||'';}
function readValues(){
 const values=Object.fromEntries(ids.map(id=>[id,num(id)]));
 if(ids.some(id=>$(id).value.trim()==='')) throw Error('Complete every field before reviewing your estimate.');
 const {homePrice:home,downPayment:downInput,interestRate:rate,loanTerm:years,propertyTax:tax,homeInsurance:insurance,pmi,hoa}=values;
 if(!Number.isFinite(home)||home<1||home>100000000) throw Error('Home price must be between $1 and $100 million.');
 if(!Number.isFinite(downInput)||downInput<0) throw Error('Down payment cannot be negative.');
 if(downMode==='percent'&&downInput>100) throw Error('Down payment percentage cannot exceed 100%.');
 if(downMode==='dollars'&&downInput>home) throw Error('Down payment cannot exceed the home price.');
 if(!Number.isFinite(rate)||rate<0||rate>30) throw Error('Enter an interest rate between 0% and 30%.');
 if(![10,15,20,30].includes(years)) throw Error('Choose a supported loan term.');
 if(!Number.isFinite(tax)||tax<0||tax>1000000||!Number.isFinite(insurance)||insurance<0||insurance>1000000||!Number.isFinite(pmi)||pmi<0||pmi>100000||!Number.isFinite(hoa)||hoa<0||hoa>100000) throw Error('Check the additional housing costs. Values must be zero or greater and within the field limits.');
 const down=downMode==='percent'?home*downInput/100:downInput;
 const principal=home-down,months=years*12,monthlyRate=rate/1200;
 const pi=monthlyRate===0?principal/months:principal*monthlyRate/(1-Math.pow(1+monthlyRate,-months));
 return {home,down,principal,rate,years,months,monthlyRate,pi,monthlyTax:tax/12,monthlyInsurance:insurance/12,pmi,hoa};
}
function buildSchedule(v){
 let balance=v.principal,totalInterest=0,totalPrincipal=0,rows=[];
 for(let year=1;year<=v.years;year++){
  const start=balance;let principalPaid=0,interestPaid=0;
  for(let m=0;m<12&&balance>0.000001;m++){
   const interest=balance*v.monthlyRate;
   const principal=Math.min(balance,Math.max(0,v.pi-interest));
   interestPaid+=interest;principalPaid+=principal;balance=Math.max(0,balance-principal);
  }
  totalInterest+=interestPaid;totalPrincipal+=principalPaid;
  rows.push({year,start,principalPaid,interestPaid,end:balance});
 }
 $('scheduleBody').innerHTML=rows.map(r=>'<tr><td>'+r.year+'</td><td>'+money(r.start)+'</td><td>'+money(r.principalPaid)+'</td><td>'+money(r.interestPaid)+'</td><td>'+money(r.end)+'</td></tr>').join('');
 return {totalInterest,totalPrincipal};
}
function render(){
 try{
  const v=readValues();setError();
  const amort=buildSchedule(v);
  const total=v.pi+v.monthlyTax+v.monthlyInsurance+v.pmi+v.hoa;
  $('monthlyTotal').innerHTML=precise(total)+'<span>/mo</span>';
  $('donutTotal').textContent=money(total);
  $('legendPI').textContent=money(v.pi);$('legendTax').textContent=money(v.monthlyTax);$('legendIns').textContent=money(v.monthlyInsurance);$('legendPMI').textContent=money(v.pmi);$('legendHOA').textContent=money(v.hoa);
  $('summaryLoan').textContent=money(v.principal);$('summaryInterest').textContent=money(amort.totalInterest);$('summaryTotal').textContent=money(v.principal+amort.totalInterest);$('summaryDown').textContent=money(v.down);
  $('loanAmountLabel').textContent='Loan amount: '+money(v.principal);
  $('downPercentLabel').textContent=(v.home?Math.round(v.down/v.home*1000)/10:0)+'% down';
  const parts=[v.pi,v.monthlyTax,v.monthlyInsurance,v.pmi,v.hoa],colors=['#b9d2f4','#79d4b6','#e4c991','#bba8e7','#8099b8'];
  let cursor=0;const stops=parts.map((p,i)=>{const start=cursor;cursor+=total?p/total*100:0;return colors[i]+' '+start+'% '+cursor+'%';});
  $('donut').style.background=total?'conic-gradient('+stops.join(',')+')':'#34465d';
  $('scheduleCaption')?.replaceChildren(document.createTextNode('Based on '+v.years+' years at '+v.rate.toFixed(2)+'% fixed interest.'));
 }catch(e){setError(e.message);}
}
function syncSlider(){
 const home=num('homePrice'),down=num('downPayment');
 $('downSlider').value=downMode==='percent'?clamp(down||0,0,100):(home?clamp((down||0)/home*100,0,100):0);
}
function updateDownFromSlider(){
 const pct=Number($('downSlider').value);
 $('downPayment').value=downMode==='percent'?pct:Math.round(num('homePrice')*pct/100);
 render();
}
ids.forEach(id=>$(id).addEventListener('input',event=>{if(id==='homePrice'&&downMode==='dollars')$('downPayment').max=num(id);if(id==='downPayment')syncSlider();if(id==='homePrice')syncSlider();render();if(event.isTrusted)queueMortgageAnalytics();}));
$('downSlider').addEventListener('input',event=>{updateDownFromSlider();if(event.isTrusted)queueMortgageAnalytics();});
document.querySelectorAll('.segment').forEach(btn=>btn.addEventListener('click',event=>{
 const home=num('homePrice'),current=downMode==='percent'?home*clamp(num('downPayment'),0,100)/100:clamp(num('downPayment'),0,home);
 downMode=btn.dataset.mode;document.querySelectorAll('.segment').forEach(b=>b.classList.toggle('active',b===btn));
 $('downPrefix').textContent=downMode==='percent'?'%':'$';$('downPayment').value=downMode==='percent'?(home?Math.round(current/home*1000)/10:0):Math.round(current);
 $('downPayment').max=downMode==='percent'?100:home;syncSlider();render();if(event.isTrusted)queueMortgageAnalytics();
}));
$('resetBtn').addEventListener('click',()=>{
 $('homePrice').value=400000;$('downPayment').value=20;downMode='percent';$('downPrefix').textContent='%';
 document.querySelectorAll('.segment').forEach(b=>b.classList.toggle('active',b.dataset.mode==='percent'));
 $('downPayment').max=100;$('interestRate').value=6.75;$('loanTerm').value=30;$('propertyTax').value=4800;$('homeInsurance').value=1800;$('pmi').value=0;$('hoa').value=0;syncSlider();render();queueMortgageAnalytics();
});
$('toggleSchedule').addEventListener('click',()=>{const card=$('scheduleCard');card.hidden=!card.hidden;$('toggleSchedule').textContent=card.hidden?'Show schedule ↓':'Hide schedule ↑';});
$('printBtn').addEventListener('click',()=>{if(typeof window.gtag==='function'){try{const v=readValues();window.gtag('event','print_estimate',{currency:'USD',loan_amount:Number(v.principal.toFixed(2)),loan_term_years:v.years});}catch(_){}}window.print();});
$('year').textContent=new Date().getFullYear();syncSlider();render();
})();