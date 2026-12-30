"""Draw the decorative Mumbai waterfront as a small self-contained SVG."""
from pathlib import Path
from random import Random
rng=Random(152)
parts=[]
put=parts.append
def path(d, **opts):
    attrs=" ".join(f'{k}="{v}"' for k,v in opts.items())
    put(f'<path d="{d}" {attrs}/>')
def box(x,y,w,h,fill,extra=""):
    put(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" {extra}/>')
def use(name,x,y,s=1):
    put(f'<use href="#{name}" transform="translate({x} {y}) scale({s})"/>')
put('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 224" preserveAspectRatio="none" fill="none" stroke-linejoin="round" stroke-linecap="round">
<defs>
 <linearGradient id="glass" x2=".4" y2="1"><stop stop-color="#f5fbff"/><stop offset="1" stop-color="#a5c9f7"/></linearGradient>
 <linearGradient id="side" x2=".2" y2="1"><stop stop-color="#b6d6ff"/><stop offset="1" stop-color="#81b1f4"/></linearGradient>
 <linearGradient id="arch" x2=".15" y2="1"><stop stop-color="#f5fcff"/><stop offset="1" stop-color="#c6e0ff"/></linearGradient>
 <pattern id="balcony" width="6" height="5" patternUnits="userSpaceOnUse"><path stroke="#689eec" stroke-width=".85" d="M0 1h6M1 1v3"/></pattern>
 <pattern id="windows" width="5" height="7" patternUnits="userSpaceOnUse"><path stroke="#77a6e9" stroke-width="1.7" d="M2 2v3"/></pattern>
 <pattern id="stripes" width="4" height="4" patternUnits="userSpaceOnUse"><path stroke="#6897df" d="M1 0v4"/></pattern>
 <pattern id="shadow" width="3" height="3" patternUnits="userSpaceOnUse"><path stroke="#588de2" stroke-width=".65" d="M0 3L3 0"/></pattern>
 <g id="palm" fill="#5f96dc" stroke="#5f96dc" stroke-width=".8">
 <path d="M-2 0Q2-19 0-37Q5-23 1 0Z"/>
 <path d="M0-35Q-11-42-19-29L-15-31L-14-33L-14-31L-8-34L-7-36L-7-34Z M0-35Q-12-37-11-22L-8-27L-8-30L-7-28Z M0-35Q-6-49-18-42L-13-42L-11-41L-8-41L-9-40Z M0-35Q-3-47 5-49L2-44L0-43L2-42Z M0-35Q6-47 17-42L12-41L10-42L10-40Z M0-35Q11-41 18-31L14-32L13-35L12-33Z M0-35Q14-35 11-22L8-26L8-30L7-28Z"/>
 </g>
 <g id="tree" stroke="#7faeec" stroke-width="1"><path fill="#a5caf9" d="M-12 0Q-19-4-13-11Q-14-18-7-18Q0-27 6-18Q13-18 13-11Q20-7 13 0Z"/><path d="M0 0v-14m0 9l-8-6M0-7l6-6" stroke="#689be2"/></g>
 <g id="turret" stroke="#4d83d7" stroke-width="1">
 <path d="M-7 0V-76h14V0" fill="url(#arch)"/><path d="M2-76h5V0H2" fill="#93bdf5"/>
 <path d="M-5-66V-2M-2-66V-2M5-66V-2M-7-69h14M-7-32h14M-7-30h14M-7-7h14" stroke-width=".8"/>
 <path d="M-9-74h18l-2 5H-7zM-7-76v-10H7v10" fill="#eff9ff"/>
 <path d="M-8-86l-1-2H9l-1 2zM-7-88Q-7-95 0-98Q7-95 7-88Z" fill="#a8ccf9"/>
 <path d="M0-103v6M-2-99h4M-4-89q0-6 4-9q4 3 4 9M-7-91h14"/>
 <path d="M-5-76v-6q1-4 2 0v6m2 0v-6q1-4 2 0v6m2 0v-6q1-4 2 0v6" fill="#548bd9"/>
 </g>
 <g id="bird" stroke="#5186cf" stroke-width="1.55"><path d="M-7-3Q-2-3 0 1Q2-4 7-5"/></g>
</defs>
<circle cx="537" cy="115" r="78" fill="#fff" opacity=".63"/>
<g fill="#fff" opacity=".76">
<path d="M225 80h119q-7-5-19-5q-14-25-39-12q-21-4-30 11q-19-2-31 6Z"/>
<path d="M603 47h97q-10-6-23-6q-10-22-37-7q-10-1-17 8q-11 0-20 5Z"/>
<path d="M87 128h122q-10-6-30-6q-18-21-36-8q-18-2-21 8q-21 0-35 6Z"/>
<path d="M732 111h155q-40-8-50-5q-18-32-50-9q-10-1-22 7q-17 0-33 7Z"/></g>''')
for x,y,s in [(357,56,1),(375,62,.63),(388,43,.82),(579,69,.6),(563,61,.92),(202,98,.68),(216,92,.45)]:
    use('bird',x,y,s)
for layer in range(2):
    x=2
    while x<890:
        h=rng.randint(25,86 if layer==0 else 60)
        w=rng.randint(11,30)
        fill=['#ccdffb','#bcd7fa'][layer]
        y=208-h+int(max(0,190-x)*.25)
        if rng.random()<.55: box(x+4,y-5,w-8,6,fill)
        box(x,y,w,218-y,fill)
        if layer: box(x+2,y+3,w-4,208-y,'url(#windows)','opacity=".34"')
        x+=w+rng.randint(0,9)
def tower(x,y,w,side,style='balcony',step=False,alpha=1):
    put(f'<g transform="translate({x} {y})" stroke="#6496de" stroke-width=".95" opacity="{alpha}">')
    h=215-y
    if step: path(f'M3 1v-7h{w-6}v7M6-6v-6h{w-14}v6M{w//2}-13v-12',fill='#c7e0fe')
    path(f'M0 0L{w} -4V{h}H0Z',fill='url(#glass)')
    path(f'M{w}-4l{side} 5v{h-1}h-{side}Z',fill='url(#side)')
    box(3,3,w-6,h-3,f'url(#{style})','stroke="none" opacity=".88"')
    box(w+2,3,max(0,side-4),h-3,'url(#stripes)','stroke="none"')
    if style=='stripes':
        for j in range(8,h,12): path(f'M0 {j}h{w}l{side} 2',stroke='#74a6e9')
    elif step:
        for j in range(18,h,26): path(f'M-1 {j}h{w+2}l{side} 1m0 2l-{side}-1H-1',fill='#d7eaff')
    put('</g>')
for x,y,w,s,st,step,a in [(113,160,18,6,'stripes',False,.5),(160,136,20,8,'windows',False,.65),
 (184,147,15,6,'windows',False,.55),(268,127,25,7,'stripes',False,.6),(313,113,21,9,'windows',True,.65),
 (352,91,24,10,'stripes',False,.7),(390,73,31,13,'balcony',True,.95),(442,101,24,9,'windows',False,.8),
 (484,136,22,11,'stripes',True,.92),(549,123,29,12,'balcony',False,.65),(602,100,29,9,'windows',True,.8),
 (635,76,28,10,'stripes',False,.75),(691,51,34,14,'balcony',True,.95),(744,94,24,12,'windows',True,.75),
 (791,121,28,12,'stripes',False,.8),(833,108,23,11,'balcony',True,.7)]:
    tower(x,y,w,s,st,step,a)
put('''<g stroke="#588fe0" stroke-width="1.2">
<path fill="url(#glass)" d="M656 206V95l30-31v142Z"/><path fill="url(#side)" d="M686 64l13 12v130h-13Z"/>
<path fill="url(#stripes)" d="M660 206V97l22-23v132ZM689 206V74l7 7v125Z"/>
</g>''')
for x,y,w,side,st in [(329,151,32,11,'windows'),(369,139,20,9,'balcony'),(414,128,30,12,'stripes'),
 (585,153,33,11,'windows'),(630,138,31,14,'balcony'),(709,120,37,11,'stripes'),(758,158,25,9,'balcony')]:
    tower(x,y,w,side,st)
# Cable-stayed sea link
put('<g stroke="#6298e1" stroke-width="1">')
for x,top,span in [(114,142,66),(232,99,105)]:
    for j in range(10):
        b=span-7*j*span//100
        path(f'M{x-b} 193L{x} {top+3*j}L{x+b} 191',stroke='#78a6e3')
    path(f'M{x-9} 211L{x-1} {top-2}h3L{x+9} 211h-4L{x} {top+20}L{x-5} 211Z',fill='#c5e2ff')
for j in range(10,400,24):
    box(j,194,3,16,'#96bcf0')
path('M0 198Q240 183 422 194v4Q239 188 0 202Z',fill='#93b9ef')
put('</g>')
for x in [*range(281,473,15),*range(573,885,18)]:
    use('tree',x,213,rng.choice([.8,.9,1.2,1.45]))
# Gateway of India, front facade and shaded return
put('''<g transform="translate(525 211) scale(1.19)" stroke="#4d84d4" stroke-width="1">
<path d="M-66 0v-64l28-11L66-64V0Z" fill="#87b3f2"/>
<path d="M-66 0v-64l28-11V0Z" fill="url(#shadow)"/>
<path d="M-62-62V-74l24-8v12Z" fill="#8ebaf4"/>
<path d="M-64-61l23-8M-64-58l23-8M-64-28l23-5M-64-15l23-3"/>
<path d="M-60 0v-32q5-12 10-2V0Z" fill="#578cdf"/>
<path d="M-43 0v-74H65V0Z" fill="url(#arch)"/>
<path d="M-45-69H66v4H-45zM-45-62H65M-45-31H65M-45-29H65M-45-6H65" fill="#a7cafa"/>
<path d="M-17 0v-83h56V0" fill="url(#arch)"/>
<path d="M-19-82h60v4h-60zM-17-76h56M-17-71h56M-17-66h56M-17-60h56M-17-57h56" fill="#8fbaf3"/>
<path d="M-10 0v-29Q-10-47 11-54Q32-47 32-29V0ZM-35 0v-35Q-29-48-24-35V0ZM46 0v-35Q52-48 57-35V0Z" fill="#7da8e8"/>
<path d="M-8 0v-27Q-8-43 11-51Q30-43 30-27V0Z" fill="#5784cd"/>
<path d="M-1 0v-25Q-1-41 14-49Q30-41 30-27V0Z" fill="#cde5ff"/>
<path d="M-13 0v-33Q-13-47 11-57Q35-47 35-33V0M-17-29h9m-9 3h9m38-3h9m-9 3h9M-11-56v8l8-8M33-56v8l-8-8M-43-47h26m56 0h26"/>
<path d="M-38-48v-9q3-7 6 0v9m1 0v-9q3-7 6 0v9m70 0v-9q3-7 6 0v9m1 0v-9q3-7 6 0v9" fill="#8cb8f3"/>
''')
for x in range(-15,39,4):
    path(f'M{x}-71v-3q1-3 2 0v3',fill='#73a3e7')
for x in range(-16,39,4):
    path(f'M{x}-82v-3l1-2 1 2v3',fill='#c7dffd')
for x in range(-12,37,3): path(f'M{x}-62v-2')
for x,y,s in [(-62,0,.86),(-42,0,.93),(64,0,.93),(-18,0,1.07),(40,0,1.07)]:
    use('turret',x,y,s)
path("M-73-1H73v4H-73zM-81 3H81v4H-81z",fill='#a8cdfa')
put('</g>')
for x,y,s in [(324,213,.86),(355,213,1.05),(427,214,1.22),(408,212,.84),(631,214,1.32),(651,214,1.02),(760,214,1.3),(806,215,.95)]:
    use('palm',x,y,s)
path('M0 214h880v10H0Z',fill='#acd0fb')
path('M0 213h880M148 218h80m10 0h227m20 1h108m15-1h204',stroke='#6395dc')
put('</svg>')
(Path(__file__).resolve().parents[1]/'dist'/'mumbai.svg').write_text('\n'.join(parts),encoding='utf8')
