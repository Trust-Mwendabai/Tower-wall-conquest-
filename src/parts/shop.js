const UPG=[
  {k:'start',n:'Bigger army',d:'+5 troops in your first tower',max:5,c:40},
  {k:'prod',n:'Rapid orders',d:'Your towers send troops 8% faster',max:5,c:70},
  {k:'speed',n:'Swift boots',d:'Your troops march 12% faster',max:4,c:55},
  {k:'recruit',n:'Warm welcome',d:'Captured towers start with +2 troops',max:4,c:60},
];
const cost=u=>u.c*(S.up[u.k]+1);
function shop(){
  const h=UPG.map((u,i)=>{const n=S.up[u.k],full=n>=u.max,c=cost(u);
    return `<div class="u"><div><b>${u.n}</b><small>${u.d}</small><span class="pips">${Array.from({length:u.max},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</span></div><button data-i="${i}" ${full||S.coins<c?'disabled':''}>${full?'Max':'<span class="coin"></span> '+c}</button></div>`}).join('');
  document.querySelectorAll('.shopbox').forEach(e=>e.innerHTML=h);
}
document.addEventListener('click',e=>{const b=e.target.closest('.shopbox button');if(!b)return;const u=UPG[+b.dataset.i],c=cost(u);if(S.coins<c||S.up[u.k]>=u.max)return;S.coins-=c;S.up[u.k]++;save();coinsEl();SFX.coin();shop()});
document.getElementById('up2').addEventListener('click',()=>{au();document.getElementById('shop').classList.toggle('open');shop()});
