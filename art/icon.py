from PIL import Image, ImageDraw, ImageFilter
import math
S=1024
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(len(a)))
def hexc(h,a=255): h=h.lstrip('#'); return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)

# ---------- background ----------
bg=Image.new('RGBA',(S,S))
px=bg.load()
for y in range(S):
    for x in range(S):
        d=math.hypot(x-S*.5,y-S*.36)/(S*.75)
        px[x,y]=lerp(hexc('#4b3a8f'),hexc('#120c22'),min(1,d))
rays=Image.new('RGBA',(S,S),(0,0,0,0));rd=ImageDraw.Draw(rays)
for k in range(14):
    a=k/14*math.pi*2; a2=a+.12
    rd.polygon([(S*.5,S*.36),(S*.5+math.cos(a)*S,S*.36+math.sin(a)*S),(S*.5+math.cos(a2)*S,S*.36+math.sin(a2)*S)],fill=(255,220,150,18))
bg=Image.alpha_composite(bg,rays)
gd=ImageDraw.Draw(bg)
# ground
gl=Image.new('RGBA',(S,S),(0,0,0,0));g2=ImageDraw.Draw(gl)
g2.ellipse([-S*.2,S*.70,S*1.2,S*1.35],fill=hexc('#6e5643'))
g2.ellipse([-S*.2,S*.72,S*1.2,S*1.37],fill=hexc('#5a4535'))
bg=Image.alpha_composite(bg,gl)

# ---------- foreground ----------
fg=Image.new('RGBA',(S,S),(0,0,0,0))
def cyl(img,cx,top,bot,r,c_dark,c_mid,c_light,er=None,cap=True):
    d=ImageDraw.Draw(img);er=er or r*.28
    for x in range(int(cx-r),int(cx+r)+1):
        t=(x-(cx-r))/(2*r)
        # shading: dark-left, light highlight at .62, dark right
        if t<.62: c=lerp(c_dark,c_mid,min(1,t/.45)) if t<.45 else lerp(c_mid,c_light,(t-.45)/.17)
        else: c=lerp(c_light,c_dark,(t-.62)/.38)
        dy=er*math.sqrt(max(0,1-((x-cx)/r)**2))
        d.line([(x,top+dy),(x,bot+dy)],fill=c)
    if cap:d.ellipse([cx-r,top-er,cx+r,top+er],fill=c_light)
def glow(img,cx,cy,r,col,blur):
    g=Image.new('RGBA',(S,S),(0,0,0,0));ImageDraw.Draw(g).ellipse([cx-r,cy-r,cx+r,cy+r],fill=col)
    return Image.alpha_composite(img,g.filter(ImageFilter.GaussianBlur(blur)))

BLUE=(hexc('#0b2f8a'),hexc('#1f62ff'),hexc('#8db8ff'))
RED=(hexc('#6e0d0d'),hexc('#e52222'),hexc('#ff9a9a'))
GOLD=(hexc('#8a5a10'),hexc('#f0b232'),hexc('#fff0b0'))
MARB=(hexc('#8d867c'),hexc('#e7e1d8'),hexc('#ffffff'))

def tower(img,cx,base,sc,team):
    d=ImageDraw.Draw(img)
    # shadow
    sh=Image.new('RGBA',(S,S),(0,0,0,0));ImageDraw.Draw(sh).ellipse([cx-190*sc,base-30*sc,cx+230*sc,base+60*sc],fill=(0,0,0,150))
    img=Image.alpha_composite(img,sh.filter(ImageFilter.GaussianBlur(18*sc)))
    # base plinth
    cyl(img,cx,base-40*sc,base,175*sc,*MARB,er=50*sc)
    cyl(img,cx,base-58*sc,base-40*sc,150*sc,*GOLD,er=42*sc)
    # glow ring
    img=glow(img,cx,base-40*sc,0,(0,0,0,0),1)
    # body
    bt,bb=base-330*sc,base-58*sc
    cyl(img,cx,bt,bb,112*sc,*team,er=32*sc)
    # gold bands
    for y in (bb-55*sc,bt+60*sc):
        cyl(img,cx,y-9*sc,y,116*sc,*GOLD,er=33*sc,cap=False)
    # window band
    d=ImageDraw.Draw(img);wy=bt+135*sc
    cyl(img,cx,wy-24*sc,wy+18*sc,113*sc,hexc('#1a2a55'),hexc('#2a3f7a'),hexc('#3a5594'),er=32*sc,cap=False)
    for k in range(-3,4):
        x=cx+k*30*sc;yy=wy+32*sc*math.sqrt(max(0,1-(k*30/112)**2))
        d.rounded_rectangle([x-8*sc,yy-22*sc,x+8*sc,yy+12*sc],radius=4*sc,fill=hexc('#bfe0ff'))
    img=glow(img,cx,wy+5*sc,95*sc,(130,190,255,90),22*sc)
    # door
    d=ImageDraw.Draw(img)
    d.rounded_rectangle([cx-30*sc,bb-50*sc,cx+30*sc,bb+30*sc],radius=30*sc,fill=GOLD[1])
    d.rounded_rectangle([cx-21*sc,bb-41*sc,cx+21*sc,bb+30*sc],radius=21*sc,fill=hexc('#1a120c'))
    # roof cap ring
    cyl(img,cx,bt-14*sc,bt+4*sc,128*sc,*GOLD,er=36*sc,cap=False)
    # roof cone
    d=ImageDraw.Draw(img)
    apex=(cx,bt-230*sc)
    for x in range(int(cx-126*sc),int(cx+126*sc)+1):
        t=(x-(cx-126*sc))/(252*sc)
        c=lerp(team[0],team[1],t/.5) if t<.5 else (lerp(team[1],team[2],(t-.5)/.15) if t<.65 else lerp(team[2],team[0],(t-.65)/.35))
        dy=36*sc*math.sqrt(max(0,1-((x-cx)/(126*sc))**2))
        d.line([apex,(x,bt-14*sc+dy)],fill=c,width=2)
    # finial + gem
    d.ellipse([cx-18*sc,apex[1]-30*sc,cx+18*sc,apex[1]+6*sc],fill=GOLD[1])
    d.ellipse([cx-8*sc,apex[1]-24*sc,cx+2*sc,apex[1]-14*sc],fill=GOLD[2])
    gy=apex[1]-110*sc
    img=glow(img,cx,gy,70*sc,(team[2][0],team[2][1],team[2][2],170),30*sc)
    d=ImageDraw.Draw(img)
    d.polygon([(cx,gy-62*sc),(cx+36*sc,gy),(cx,gy+62*sc),(cx-36*sc,gy)],fill=team[1])
    d.polygon([(cx,gy-62*sc),(cx+36*sc,gy),(cx,gy+62*sc)],fill=team[2])
    d.polygon([(cx,gy-62*sc),(cx-36*sc,gy),(cx-8*sc,gy-8*sc)],fill=(255,255,255,200))
    return img

# glowing path from blue to red tower
path=Image.new('RGBA',(S,S),(0,0,0,0));pd=ImageDraw.Draw(path)
pts=[(470,800),(560,760),(650,690),(730,640)]
pd.line(pts,fill=(80,150,255,255),width=34,joint='curve')
fg=Image.alpha_composite(fg,path.filter(ImageFilter.GaussianBlur(10)))
pd=ImageDraw.Draw(fg);pd.line(pts,fill=hexc('#5b93ff'),width=20,joint='curve')
for i,(x,y) in enumerate([(540,770),(620,712),(695,662)]):
    pd.ellipse([x-12,y-12,x+12,y+12],fill=hexc('#ffffff'))
fg=tower(fg,745,650,.5,RED)
fg=tower(fg,450,830,.92,BLUE)
fg.save('fg.png');bg.save('bg.png')
# legacy: composite, scale foreground to fill more, rounded square
full=Image.alpha_composite(bg,fg)
mask=Image.new('L',(S,S),0);ImageDraw.Draw(mask).rounded_rectangle([0,0,S-1,S-1],radius=220,fill=255)
leg=Image.new('RGBA',(S,S),(0,0,0,0));leg.paste(full,(0,0),mask);leg.save('legacy.png')

# adaptive foreground: shrink into the safe zone
small=fg.resize((int(S*.8),int(S*.8)),Image.LANCZOS);afg=Image.new('RGBA',(S,S),(0,0,0,0));afg.paste(small,(int(S*.1),int(S*.08)),small);afg.save('afg.png')
