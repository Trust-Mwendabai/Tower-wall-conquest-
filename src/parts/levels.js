/* Hand-made levels. Each map is 11 rows x 7 columns.
   P you · R red · Q red fort · r red barracks · Y yellow · Z yellow fort · y yellow barracks
   1-9 neutral tower (troops) · f neutral fort · b neutral barracks · s sniper · k armory (knights) · h garage (trucks) · T turret
   m x2, M x3 sliding gate · + speed pad
   g x2 gate, G x3 gate (troops cross going up/down) · v x2, V x3 (troops cross going sideways)
   # wall · . empty */
const REGIONS=[
  {n:'Lusaka Plains',d:'Open grassland. Learn to link, multiply and break through.',from:1,to:10,col:'#4f8f3a',pal:{board:0xffffff,ground:0xbfb4a0,cry:0xb46cff,cryE:0x7c2cff,leaf:0x2f5a33}},
  {n:'Copperbelt Mines',d:'Copper rock, forts and barracks. Rivals get smarter.',from:11,to:20,col:'#c2410c',pal:{board:0xe0a684,ground:0x9c6a4a,cry:0xff8a3d,cryE:0xc2410c,leaf:0x4a5a2a}},
  {n:'Victoria Falls',d:'Cross the river through the gates. Rivals use Boost.',from:21,to:30,col:'#0891b2',pal:{board:0xc6d4c4,ground:0x7fa08a,cry:0x5fe0ff,cryE:0x0891b2,leaf:0x2e6b45}},
  {n:'Luangwa Valley',d:'Thick bush and walls everywhere. Rivals use Shield.',from:31,to:40,col:'#a16207',pal:{board:0xe6cf98,ground:0xa89a5a,cry:0xffe066,cryE:0xca8a04,leaf:0x3f7a2a}},
  {n:'Frontier',d:'Endless random battles that keep getting harder.',from:41,to:1e9,col:'#7c3aed',pal:null},
];
const regionOf=k=>REGIONS.find(g=>k>=g.from&&k<=g.to);
const LEVELS=[
// ---- Lusaka Plains ----
`...R...|.......|.2...2.|.......|...3...|.......|.2...2.|.......|...2...|.......|...P...`,
`...R...|.......|.3...3.|.......|...4...|.......|.2.6.2.|.......|...g...|.......|...P...`,
`...R...|.......|.4...4.|.......|...8...|.......|g......|.......|.2...2.|.......|...P...`,
`...R...|.......|.....4.|Y......|...5...|.......|.3...3.|.......|...g...|.......|...P...`,
`...Q...|.......|.5...5.|.......|...g...|.......|..###..|.......|.3...3.|.......|...P...`,
`...R...|.......|.4...5.|.......|Y..T...|.......|.4...4.|.......|...g...|.......|...P...`,
`...R...|.......|.5...b.|.......|Y..f...|.......|.b...4.|.......|.....g.|.......|...P...`,
`.R...Y.|.......|...f...|.......|.5...5.|.......|g..6..g|.......|.4...4.|.......|...P...`,
`...R...|.......|.6...6.|.......|##.G.##|.......|...k...|Y......|.....4.|.......|...P...`,
`.R.Q.R.|.......|.......|...T...|.......|.6...6.|.......|g..b..g|.......|.5...5.|...P...`,
// ---- Copperbelt Mines ----
`.R...Y.|.......|...f...|.......|.6.#.6.|.......|...b...|.......|.4.g.4.|.......|...P...`,
`...R...|.......|.s.....|.......|.....b.|.......|.5.v...|.......|.....4.|.......|.3.P...`,
`Y....R.|.......|...f...|.......|.....6.|.5.....|...G...|.......|.....4.|.......|P..b...`,
`...R...|.......|.6.#.6.|...#...|.g.#.G.|...#...|.h.#.b.|.......|.......|.4...4.|...P...`,
`.r.Q.r.|.......|...T...|.......|.f...f.|.......|..#.#..|...G...|.......|.6...6.|...P...`,
`...s...|.......|R.....Y|.......|..6.6..|.......|.b.v.b.|.......|...g...|.......|...P...`,
`.R.....|.......|.....Y.|...#...|.6.#.6.|...#...|.......|.k.G.f.|.......|.......|...P...`,
`...R...|.......|###.###|.......|.7.g.7.|.......|...f...|.......|.4...4.|.......|...P...`,
`Y..f..R|.......|.......|..b.b..|.......|.......|.v...v.|.......|...h...|.......|...P...`,
`.Q...Z.|.......|...T...|.......|.f.#.f.|...#...|.6.G.6.|.......|.b...b.|.......|...P...`,
// ---- Victoria Falls ----
`..R.Y..|.......|.6...6.|.......|###G###|.......|.5...5.|.......|...b...|.......|...P...`,
`...R...|.......|.7.....|.....7.|...f...|.......|##g.g##|.......|.4.+.4.|.......|...P...`,
`Y.....R|.......|...b...|.......|#.#G#.#|.......|.6.+.6.|.......|...f...|.......|...P...`,
`.R...R.|.......|...Q...|.......|.7...7.|.......|.#.G.#.|.......|.k...h.|.......|...P...`,
`.Q.R.Q.|.......|...T...|.......|###.###|...G...|.f...f.|.......|.b...b.|.......|...P...`,
`...R...|.......|Y.....8|.......|..#.#..|..#G#..|..#.#..|...+...|.6...6.|.......|...P...`,
`.....R.|.......|.h.....|...#...|.....f.|.G.#...|...#...|.....6.|Y......|.......|...P...`,
`R.....Y|.......|..f.f..|.......|g..#..g|...#...|.6...6.|.......|...b...|.......|...P...`,
`.R.Y.R.|.......|.......|..7.7..|.......|##G.G##|+.....+|.f...f.|...b...|.......|...P...`,
`.Z.Q.Z.|.......|...T...|.......|###G###|.......|.f.T.f.|.......|.k...k.|.......|...P...`,
// ---- Luangwa Valley ----
`.R...Y.|.......|...f...|.......|.#.G.#.|.#...#.|.......|.6...6.|.......|.b.P.b.|.......`,
`Q.....Y|.......|...b...|.......|g#####g|.......|.7...7.|.......|...f...|.......|...P...`,
`.R.R.R.|.......|.......|.f.6.f.|.......|.#.m.#.|.......|.5...5.|...b...|.......|...P...`,
`...Q...|.......|.y...y.|.......|...T...|.......|.h.#.6.|...#...|.M...M.|.......|...P...`,
`.Q.Q.Q.|.......|...T...|.......|#.###.#|.G...G.|.......|.f...f.|...s...|.b...b.|...P...`,
`R..Y..R|.......|.......|.7...7.|.......|...#...|.m.#.m.|.......|...h...|.f...f.|...P...`,
`.Z.....|.....Q.|.......|.f.#...|...#.f.|...#...|.M...M.|.......|.b...b.|.......|...P...`,
`Q.....Q|.......|..y.y..|.......|G#...#G|.......|...T...|.......|.k...k.|.......|...P...`,
`.R.Z.R.|.......|.y...y.|.......|###.###|...g...|.f...f.|.......|...T...|.......|.b.P.b.`,
`.Q.Z.Q.|.......|.r.T.y.|.......|#G###G#|.......|.f...f.|.......|...h...|.......|...P...`,
];
const CX=7,CY=11,cxN=c=>.07+c*(.86/(CX-1)),cyN=r=>.04+r*(.92/(CY-1));
function parseLevel(k){
  const src=LEVELS[k-1];if(!src)return null;
  const g=src.split('|');const t=[],gates=[],walls=[],pads=[];
  const base=Math.round(3+k*1.1)*(k%5===0?1.3:1),cell={x:(cxN(1)-cxN(0))*BW,z:(cyN(1)-cyN(0))*BD};
  const own={P:[1],R:[2],Q:[2,'fort'],r:[2,'barr'],Y:[3],Z:[3,'fort'],y:[3,'barr'],f:[0,'fort'],b:[0,'barr'],s:[0,'snip'],k:[0,'arm'],h:[0,'gar'],T:[0,'turret']};
  const cnt=(ch)=>ch==='P'?15+5*S.up.start:'RY'.includes(ch)?Math.round(base):'QZ'.includes(ch)?Math.round(base*1.5):'ry'.includes(ch)?Math.round(base*.8):ch==='f'?5+Math.floor(k/3):ch==='b'?3+Math.floor(k/4):ch==='s'?4+Math.floor(k/4):ch==='k'?4+Math.floor(k/4):ch==='h'?3+Math.floor(k/5):ch==='T'?8+Math.floor(k/2):+ch+Math.floor(k/5);
  const isW=(r,c)=>g[r]&&g[r][c]==='#';const used=new Set();
  for(let r=0;r<CY;r++)for(let c=0;c<CX;c++){const ch=g[r][c],x=cxN(c),y=cyN(r);
    if(own[ch]||/[1-9]/.test(ch)){const o=own[ch]||[0];t.push({x,y,o:o[0],c:cnt(ch),type:o[1]==='turret'?'turret':'tower',kind:['fort','barr','snip','arm','gar'].includes(o[1])?o[1]:undefined})}
    else if('gGvVmM'.includes(ch)){const w=W3({x,y}),h='gGmM'.includes(ch),gt={p1:h?{x:w.x-.85,z:w.z}:{x:w.x,z:w.z-.85},p2:h?{x:w.x+.85,z:w.z}:{x:w.x,z:w.z+.85},f:'GVM'.includes(ch)?3:2};if('mM'.includes(ch))gt.mv={a:1.1,s:.9};gates.push(gt)}
    else if(ch==='+')pads.push(W3({x,y}))}
  for(let r=0;r<CY;r++)for(let c=0;c<CX;c++){if(!isW(r,c)||used.has(r*9+c))continue;
    let e=c;while(isW(r,e+1))e++;
    if(e>c){for(let i=c;i<=e;i++)used.add(r*9+i);const a=W3({x:cxN(c),y:cyN(r)}),b=W3({x:cxN(e),y:cyN(r)});walls.push({p1:{x:a.x-cell.x*.45,z:a.z},p2:{x:b.x+cell.x*.45,z:b.z}});continue}
    let d=r;while(isW(d+1,c)&&!isW(d+1,c-1)&&!isW(d+1,c+1))d++;
    for(let i=r;i<=d;i++)used.add(i*9+c);const a=W3({x:cxN(c),y:cyN(r)}),b=W3({x:cxN(c),y:cyN(d)});
    if(d>r)walls.push({p1:{x:a.x,z:a.z-cell.z*.45},p2:{x:b.x,z:b.z+cell.z*.45}});else walls.push({p1:{x:a.x-cell.x*.45,z:a.z},p2:{x:a.x+cell.x*.45,z:a.z}})}
  t.sort((a,b)=>(b.o===1)-(a.o===1));
  return{t,gates,walls,pads};
}
