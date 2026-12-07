(() => {
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(Number.isFinite(n)?n:0),exact=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const track=(name,params)=>{if(typeof window!=='undefined'&&typeof window.gtag==='function')window.gtag('event',name,params);};
const payment=(p,rate,months)=>{const r=rate/1200;return r===0?p/months:p*r/(1-Math.pow(1+r,-months));};
const pv=(pmt,rate,months)=>{const r=rate/1200;return r===0?pmt*months:pmt*(1-Math.pow(1+r,-months))/r;};
if($('affCalc')){$('affCalc').addEventListener('click',(event)=>{
 try{
 const income=+$('income').value,debts=+$('debts').value,down=+$('affDown').value,rate=+$('affRate').value,months=+$('affTerm').value*12,tax=+$('affTax').value,ins=+$('affIns').value,hoa=+$('affHoa').value,front=+$('frontRatio').value,back=+$('backRatio').value;
 if(![income,debts,down,rate,tax,ins,hoa,front,back].every(Number.isFinite)||income<=0||debts<0||down<0||down>=100||rate<0||rate>30||[tax,ins,hoa].some(x=>x<0)||front<=0||front>50||back<=0||back>60)throw Error('Review the inputs. Enter valid non-negative amounts and supported percentages.');
 const gross=income/12,frontCap=gross*front/100,backCap=gross*back/100-debts,housing=Math.max(0,Math.min(frontCap,backCap)),nonPI=tax/12+ins/12+hoa,availablePI=Math.max(0,housing-nonPI),loan=pv(availablePI,rate,months),price=loan/(1-down/100);
 $('affPrice').textContent=fmt(price);$('affDetails').textContent='Estimated housing budget: '+exact(housing)+'/mo · Available principal & interest: '+exact(availablePI)+'/mo · Illustrative loan amount: '+fmt(loan)+'.';
 $('affError').textContent='';
 if(event.isTrusted)track('affordability_calculation',{currency:'USD',estimated_home_price:Number(price.toFixed(2)),monthly_housing_budget:Number(housing.toFixed(2)),down_payment_percent:down,interest_rate:rate,loan_term_months:months});
 }catch(e){$('affError').textContent=e.message;$('affPrice').textContent='—';$('affDetails').textContent='Correct the inputs and calculate again.';}
});$('affCalc').click();}
if($('refCalc')){$('refCalc').addEventListener('click',(event)=>{
 try{
 const bal=+$('refBalance').value,oldRate=+$('refCurrentRate').value,newRate=+$('refNewRate').value,months=+$('refTerm').value*12,costs=+$('refCosts').value,roll=$('refRoll').value==='yes';
 if(![bal,oldRate,newRate,costs].every(Number.isFinite)||bal<=0||oldRate<0||oldRate>30||newRate<0||newRate>30||costs<0)throw Error('Enter a positive loan balance, rates from 0% to 30%, and non-negative closing costs.');
 const oldPay=payment(bal,oldRate,months),newBalance=bal+(roll?costs:0),newPay=payment(newBalance,newRate,months),saving=oldPay-newPay,breakEven=saving>0?costs/saving:Infinity;
 $('refSavings').textContent=exact(saving)+'/mo';$('refDetails').textContent='Current estimated P&I: '+exact(oldPay)+' · New estimated P&I: '+exact(newPay)+' · '+(saving<=0?'No monthly payment savings at these assumptions, so a simple break-even is not reached.':(roll?'Closing costs are added to the new loan balance ('+fmt(newBalance)+'); the payment comparison already includes that added balance.':'Simple cash closing-cost break-even: about '+Math.ceil(breakEven)+' months ('+(breakEven/12).toFixed(1)+' years).'));
 $('refError').textContent='';
 if(event.isTrusted)track('refinance_calculation',{currency:'USD',loan_balance:Number(bal.toFixed(2)),current_rate:oldRate,new_rate:newRate,estimated_monthly_savings:Number(saving.toFixed(2)),closing_costs:Number(costs.toFixed(2)),closing_costs_rolled_into_loan:roll});
 }catch(e){$('refError').textContent=e.message;$('refSavings').textContent='—';$('refDetails').textContent='Correct the inputs and compare again.';}
});$('refCalc').click();}

if($('payoffCalc')){$('payoffCalc').addEventListener('click',(event)=>{
 try{
 const balance=+$('payBalance').value,rate=+$('payRate').value,years=+$('payTerm').value,extra=+$('payExtra').value,annual=+$('payAnnual').value,oneTime=+$('payOneTime').value;
 if(![balance,rate,years,extra,annual,oneTime].every(Number.isFinite)||balance<=0||balance>100000000||rate<0||rate>30||![10,15,20,25,30].includes(years)||[extra,annual,oneTime].some(x=>x<0)||[extra,annual,oneTime].some(x=>x>1000000))throw Error('Check your inputs. Enter a balance above $0, a rate from 0% to 30%, a supported term, and non-negative extra payments.');
 const months=years*12,r=rate/1200,base=r===0?balance/months:balance*r/(1-Math.pow(1+r,-months));
 function simulate(withExtra){
  let remaining=balance,interestTotal=0,elapsed=0;
  while(remaining>0.005&&elapsed<months+1200){
   const interest=remaining*r,scheduled=Math.min(remaining,Math.max(0,base-interest));
   remaining=Math.max(0,remaining-scheduled);interestTotal+=interest;
   if(withExtra&&elapsed===0&&oneTime>0)remaining=Math.max(0,remaining-oneTime);
   if(withExtra&&extra>0&&remaining>0)remaining=Math.max(0,remaining-extra);
   if(withExtra&&annual>0&&(elapsed+1)%12===0&&remaining>0)remaining=Math.max(0,remaining-annual);
   elapsed++;
  }
  return {interest:interestTotal,months:elapsed};
 }
 const standard=simulate(false),accelerated=simulate(true),saved=Math.max(0,standard.interest-accelerated.interest),monthsSaved=Math.max(0,standard.months-accelerated.months);
 const yearsText=n=>Math.floor(n/12)+' yr'+(Math.floor(n/12)===1?'':'s')+' '+(n%12)+' mo';
 $('payMonthly').textContent=exact(base)+'/mo';
 $('payInterestSaved').textContent=fmt(saved);
 $('payTimeSaved').textContent=yearsText(monthsSaved);
 $('payNewTime').textContent=yearsText(accelerated.months);
 $('payDetails').textContent='Without extra payments: '+yearsText(standard.months)+' and '+fmt(standard.interest)+' in estimated interest. With your extra-payment plan: '+yearsText(accelerated.months)+' and '+fmt(accelerated.interest)+' in estimated interest. Extra amounts are applied directly to principal after the scheduled payment.';
 $('payError').textContent='';
 if(event.isTrusted)track('payoff_calculation',{currency:'USD',loan_balance:Number(balance.toFixed(2)),interest_rate:rate,loan_term_years:years,monthly_extra_payment:Number(extra.toFixed(2)),annual_extra_payment:Number(annual.toFixed(2)),one_time_extra_payment:Number(oneTime.toFixed(2)),estimated_interest_saved:Number(saved.toFixed(2)),months_saved:monthsSaved});
 }catch(e){$('payError').textContent=e.message;$('payMonthly').textContent='—';$('payInterestSaved').textContent='—';$('payTimeSaved').textContent='—';$('payNewTime').textContent='—';$('payDetails').textContent='Correct the inputs and calculate again.';}
});$('payoffCalc').click();}
})();