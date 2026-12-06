(() => {
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(Number.isFinite(n)?n:0),exact=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const payment=(p,rate,months)=>{const r=rate/1200;return r===0?p/months:p*r/(1-Math.pow(1+r,-months));};
const pv=(pmt,rate,months)=>{const r=rate/1200;return r===0?pmt*months:pmt*(1-Math.pow(1+r,-months))/r;};
if($('affCalc')){$('affCalc').addEventListener('click',()=>{
 try{
 const income=+$('income').value,debts=+$('debts').value,down=+$('affDown').value,rate=+$('affRate').value,months=+$('affTerm').value*12,tax=+$('affTax').value,ins=+$('affIns').value,hoa=+$('affHoa').value,front=+$('frontRatio').value,back=+$('backRatio').value;
 if(![income,debts,down,rate,tax,ins,hoa,front,back].every(Number.isFinite)||income<=0||debts<0||down<0||down>=100||rate<0||rate>30||[tax,ins,hoa].some(x=>x<0)||front<=0||front>50||back<=0||back>60)throw Error('Review the inputs. Enter valid non-negative amounts and supported percentages.');
 const gross=income/12,frontCap=gross*front/100,backCap=gross*back/100-debts,housing=Math.max(0,Math.min(frontCap,backCap)),nonPI=tax/12+ins/12+hoa,availablePI=Math.max(0,housing-nonPI),loan=pv(availablePI,rate,months),price=loan/(1-down/100);
 $('affPrice').textContent=fmt(price);$('affDetails').textContent='Estimated housing budget: '+exact(housing)+'/mo · Available principal & interest: '+exact(availablePI)+'/mo · Illustrative loan amount: '+fmt(loan)+'.';
 $('affError').textContent='';
 }catch(e){$('affError').textContent=e.message;$('affPrice').textContent='—';$('affDetails').textContent='Correct the inputs and calculate again.';}
});$('affCalc').click();}
if($('refCalc')){$('refCalc').addEventListener('click',()=>{
 try{
 const bal=+$('refBalance').value,oldRate=+$('refCurrentRate').value,newRate=+$('refNewRate').value,months=+$('refTerm').value*12,costs=+$('refCosts').value,roll=$('refRoll').value==='yes';
 if(![bal,oldRate,newRate,costs].every(Number.isFinite)||bal<=0||oldRate<0||oldRate>30||newRate<0||newRate>30||costs<0)throw Error('Enter a positive loan balance, rates from 0% to 30%, and non-negative closing costs.');
 const oldPay=payment(bal,oldRate,months),newBalance=bal+(roll?costs:0),newPay=payment(newBalance,newRate,months),saving=oldPay-newPay,breakEven=saving>0?costs/saving:Infinity;
 $('refSavings').textContent=exact(saving)+'/mo';$('refDetails').textContent='Current estimated P&I: '+exact(oldPay)+' · New estimated P&I: '+exact(newPay)+' · '+(saving<=0?'No monthly payment savings at these assumptions, so a simple break-even is not reached.':(roll?'Closing costs are added to the new loan balance ('+fmt(newBalance)+'); the payment comparison already includes that added balance.':'Simple cash closing-cost break-even: about '+Math.ceil(breakEven)+' months ('+(breakEven/12).toFixed(1)+' years).'));
 $('refError').textContent='';
 }catch(e){$('refError').textContent=e.message;$('refSavings').textContent='—';$('refDetails').textContent='Correct the inputs and compare again.';}
});$('refCalc').click();}
})();