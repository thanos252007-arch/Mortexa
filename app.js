(() => {
const $ = id => document.getElementById(id);
const ids = ['homePrice','downPayment','interestRate','loanTerm','propertyTax','homeInsurance','pmi','hoa'];
let downMode = 'percent';
const money = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(Number.isFinite(n)?n:0);
const precise = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
const num = id => Number($(id).value);
const clamp = (v,min,max) => Math.min(max,Math.max(min,v));
function setError(message){$('formError').textContent=message||'';}
function readValues(){
 const home=num('homePrice'), downInput=num('downPayment'), rate=num('interestRate'), years=num('loanTerm');
 const tax=num('propertyTax'), insurance=num('homeInsurance'), pmi=num('pmi'), hoa=num('hoa');
 if(ids.some(id=>$(id).value.trim()==='')) throw Error('Please complete all fields before calculating.');
 if(!Number.isFinite(home)||home<=0||home>100000000) throw Error('Enter a home price between $1 and $100 million.');
 if(!Number.isFinite(downInput)||downInput<0) throw Error('Down payment cannot be negative.');
 if(downMode==='percent'&&downInput>100) throw Error('Down payment percentage cannot exceed 100%.');
 if(downMode==='dollars'&&downInput>home) throw Error('Down payment cannot exceed the home price.');
 if(!Number.isFinite(rate)||rate<0||rate>30) throw Error('Enter an interest rate between 0% and 30%.');
 if([tax,insurance,pmi,hoa].some(v=>!Number.isFinite(v)||v<0)) throw Error('Additional housing costs cannot be negative.');
 const down = downMode==='percent' ? home*downInput/100 : downInput;
 const principal=home-down, months=years*12, monthlyRate=rate/100/12;
 const pi=monthlyRate===0 ? principal/months : principal*monthlyRate/(1-Math.pow(1+monthlyRate,-months));
 const monthlyTax=tax/12, monthlyInsurance=insurance/12;
 const total=pi+monthlyTax+monthlyInsurance+pmi+hoa;
 return {home,down,principal,rate,years,months,monthlyRate,pi,monthlyTax,monthlyInsurance,pmi,hoa,total};
}
function buildSchedule(v){
 let balance=v.principal, rows=[];
 for(let year=1;year<=v.years;year++){
  const start=balance;let principalPaid=0,interestPaid=0;
  for(let m=0;m<12 && balance>0.005;m++){
   const interest=balance*v.monthlyRate;
   const principal=Math.min(balance,Math.max(0,v.pi-interest));
   interestPaid+=interest;principalPaid+=principal;balance=Math.max(0,balance-principal);
  }
  rows.push({year,start,principalPaid,interestPaid,end:balance});
 }
 $('scheduleBody').innerHTML=rows.map(r=>'<tr><td>'+r.year+'</td><td>'+money(r.start)+'</td><td>'+money(r.principalPaid)+'</td><td>'+money(r.interestPaid)+'</td><td>'+money(r.end)+'</td></tr>').join('');
}
function render(){
 try{
  const v=readValues();setError();
  const totalInterest=Math.max(0,v.pi*v.months-v.principal);
  $('monthlyTotal').innerHTML=precise(v.total)+'<span>/mo</span>';
  $('donutTotal').textContent=money(v.total);
  $('legendPI').textContent=money(v.pi);$('legendTax').textContent=money(v.monthlyTax);$('legendIns').textContent=money(v.monthlyInsurance);$('legendPMI').textContent=money(v.pmi);$('legendHOA').textContent=money(v.hoa);
  $('summaryLoan').textContent=money(v.principal);$('summaryInterest').textContent=money(totalInterest);$('summaryTotal').textContent=money(v.principal+totalInterest);$('summaryDown').textContent=money(v.down);
  $('loanAmountLabel').textContent='Loan amount: '+money(v.principal);
  $('downPercentLabel').textContent=(v.home?Math.round(v.down/v.home*1000)/10:0)+'% down';
  const parts=[v.pi,v.monthlyTax,v.monthlyInsurance,v.pmi,v.hoa], colors=['#5d91f0','#76c9b0','#f0c16c','#b18be6','#93a5ba'];
  let cursor=0;const stops=parts.map((p,i)=>{const start=cursor;cursor+=v.total?p/v.total*100:0;return colors[i]+' '+start+'% '+cursor+'%';});
  $('donut').style.background='conic-gradient('+stops.join(',')+')';
  buildSchedule(v);
 }catch(e){setError(e.message);}
}
function updateDownFromSlider(){
 const pct=Number($('downSlider').value);
 if(downMode==='percent') $('downPayment').value=pct;
 else $('downPayment').value=Math.round(num('homePrice')*pct/100);
 render();
}
ids.forEach(id=>$(id).addEventListener('input',()=>{
 if(id==='homePrice' && downMode==='dollars') $('downSlider').value=num('homePrice')?clamp(num('downPayment')/num('homePrice')*100,0,100):0;
 if(id==='downPayment') $('downSlider').value=downMode==='percent'?clamp(num(id),0,100):(num('homePrice')?clamp(num(id)/num('homePrice')*100,0,100):0);
 render();
}));
$('downSlider').addEventListener('input',updateDownFromSlider);
document.querySelectorAll('.segment').forEach(btn=>btn.addEventListener('click',()=>{
 const home=num('homePrice');
 const currentDown=downMode==='percent'?home*clamp(num('downPayment'),0,100)/100:clamp(num('downPayment'),0,home);
 downMode=btn.dataset.mode;
 document.querySelectorAll('.segment').forEach(b=>b.classList.toggle('active',b===btn));
 $('downPrefix').textContent=downMode==='percent'?'%':'$';
 $('downPayment').value=downMode==='percent'?(home?Math.round(currentDown/home*1000)/10:0):Math.round(currentDown);
 $('downPayment').max=downMode==='percent'?100:home;
 $('downSlider').value=downMode==='percent'?clamp(num('downPayment'),0,100):(home?clamp(num('downPayment')/home*100,0,100):0);
 render();
}));
$('resetBtn').addEventListener('click',()=>{
 $('homePrice').value=400000;$('downPayment').value=20;downMode='percent';$('downPrefix').textContent='%';
 document.querySelectorAll('.segment').forEach(b=>b.classList.toggle('active',b.dataset.mode==='percent'));
 $('downPayment').max=100;$('downSlider').value=20;$('interestRate').value=6.75;$('loanTerm').value=30;$('propertyTax').value=4800;$('homeInsurance').value=1800;$('pmi').value=0;$('hoa').value=0;render();
});
$('toggleSchedule').addEventListener('click',()=>{
 const card=$('scheduleCard');card.hidden=!card.hidden;$('toggleSchedule').textContent=card.hidden?'Show schedule ↓':'Hide schedule ↑';
});
$('printBtn').addEventListener('click',()=>window.print());
$('year').textContent=new Date().getFullYear();
render();
})();