// Conference countdown
const countdown=$('[data-countdown-target]');
if(countdown){
 const target=Date.parse(countdown.dataset.countdownTarget);
 if(!Number.isFinite(target))throw new Error('Invalid conference countdown target.');
 const countdownUnits={
  days:$('[data-countdown-days]',countdown),
  hours:$('[data-countdown-hours]',countdown),
  minutes:$('[data-countdown-minutes]',countdown),
  seconds:$('[data-countdown-seconds]',countdown)};
 if(Object.values(countdownUnits).some(unit=>!unit))throw new Error('Countdown is missing a display unit.');
 const heading=$('.countdown-heading',countdown);
 const updateCountdown=()=>{
  const totalSeconds=Math.max(0,Math.ceil((target-Date.now())/1000));
  const values={
   days:Math.floor(totalSeconds/86400),
   hours:Math.floor(totalSeconds%86400/3600),
   minutes:Math.floor(totalSeconds%3600/60),
   seconds:totalSeconds%60};
  Object.entries(values).forEach(([unit,value])=>{
   countdownUnits[unit].textContent=String(value).padStart(2,'0');
  });
  if(totalSeconds===0){
   heading.textContent='CONFERENCE IS OPEN';
   clearInterval(interval);
  }
 };
 const interval=setInterval(updateCountdown,1000);
 updateCountdown();
}

