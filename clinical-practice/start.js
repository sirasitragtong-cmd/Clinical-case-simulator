(() => {
'use strict';
const A=window.MCSApp;
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-cards]');
  if(a)A.cardCase=a.dataset.cards;
});
window.addEventListener('mcs-level-change', e=>{
  if(e.detail?.fromAccount && ['home','me'].includes(A.route?.screen)) A.show(true);
});
A.start();
})();
