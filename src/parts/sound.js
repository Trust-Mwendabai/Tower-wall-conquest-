let ac=null,muted=false;try{muted=localStorage.getItem('towerlink-mute')==='1'}catch(e){}
function au(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume()}
function tone(f,d,type='sine',v=.15,slide=0,delay=0){if(muted||!ac)return;const t=ac.currentTime+delay,o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+.01);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.05)}
function noise(d,v=.2,f=1200,delay=0){if(muted||!ac)return;const t=ac.currentTime+delay,n=ac.createBufferSource(),b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;n.buffer=b;const fl=ac.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;const gn=ac.createGain();gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(fl).connect(gn).connect(ac.destination);n.start(t)}
let lastHit=0,lastShot=0;
const SFX={
  select:()=>tone(660,.08,'triangle',.12),
  coin:()=>{tone(988,.08,'square',.06);tone(1319,.16,'square',.06,0,.07)},
  link:()=>{tone(520,.09,'triangle',.14);tone(780,.12,'triangle',.12,0,.07)},
  deny:()=>tone(180,.2,'square',.05,.8),
  cut:()=>noise(.2,.3,2600),
  hit:()=>{const n=performance.now();if(n-lastHit<80)return;lastHit=n;noise(.05,.08,900);tone(200+Math.random()*80,.05,'triangle',.05)},
  capMe:()=>[523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.14,0,i*.06)),
  capThem:()=>[392,311,262].forEach((f,i)=>tone(f,.25,'sawtooth',.05,0,i*.07)),
  shot:()=>{const n=performance.now();if(n-lastShot<150)return;lastShot=n;noise(.14,.25,350);tone(110,.14,'sine',.18,.5)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.4,'triangle',.15,0,i*.12)),
  lose:()=>[392,349,311,262].forEach((f,i)=>tone(f,.45,'sine',.13,0,i*.16)),
};
