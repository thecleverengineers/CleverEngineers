from pathlib import Path
out=Path(__file__).resolve().parents[1]/'assets'
def text(x,y,s,size=14,color='#fff',weight=400,extra=''):
 return f'<text x="{x}" y="{y}" fill="{color}" font-family="Arial, sans-serif" font-size="{size}" font-weight="{weight}" {extra}>{s}</text>'
def rect(x,y,w,h,c,r=0,extra=''):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" {extra}/>'
def line(x,y,x2,y2,c,width=1):
 return f'<path d="M{x} {y}L{x2} {y2}" fill="none" stroke="{c}" stroke-width="{width}"/>'
def begin(a,b):
 return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 410"><defs>
 <linearGradient id="bg" x2="1" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>
 <linearGradient id="shine" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <filter id="shadow" x="-30%" y="-40%" width="170%" height="200%"><feGaussianBlur stdDeviation="13"/></filter>
 <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#fff" stroke-opacity=".13"/></pattern>
 </defs><rect width="680" height="410" fill="url(#bg)"/><rect width="680" height="410" fill="url(#grid)"/>'''
def frame(dark=False):
 return '<g transform="translate(52 54) rotate(-2 290 165)">'+rect(4,12,572,345,'#162544',16,'opacity=".28" filter="url(#shadow)"')+rect(0,0,572,345,'#141820' if dark else '#ffffff',13)+rect(0,0,572,29,'#252a34' if dark else '#eef1f6',13)+rect(0,16,572,13,'#252a34' if dark else '#eef1f6')+''.join(f'<circle cx="{15+i*12}" cy="14" r="3" fill="{c}"/>' for i,c in enumerate(['#ef806e','#e8b45e','#84b994']))+rect(69,8,280,12,'#343c49' if dark else '#e0e5ee',6)
def save(name,s):
 (out/(name+'.svg')).write_text(s+'</svg>')
# Ahibi
s=begin('#db9a67','#8c4437')+frame(True)
s+=text(20,57,'ahibi',23,'#fff',700)+text(150,55,'Events     Artists     Venues',10,'#bfc5d2',600)+rect(475,39,78,23,'#f5b55e',11)+text(486,54,'Sign in',10,'#211c18',700)
s+=rect(18,76,536,171,'#2a2027',9)
s+='''<defs><radialGradient id="orb"><stop stop-color="#ffe4a4"/><stop offset=".42" stop-color="#e88942"/><stop offset=".8" stop-color="#a63e39"/><stop offset="1" stop-color="#432438"/></radialGradient><clipPath id="orbclip"><circle cx="438" cy="161" r="71"/></clipPath></defs>
 <circle cx="438" cy="161" r="71" fill="url(#orb)"/>
 <g clip-path="url(#orbclip)" fill="none" stroke="#ffe4a4" stroke-opacity=".45">'''
for i in range(15):s+=f'<ellipse cx="438" cy="161" rx="{12+i*5}" ry="76" transform="rotate(-25 438 161)"/>'
s+='</g>'+text(35,108,'DISCOVER EVENTS',9,'#f5b55e',700,'letter-spacing="2"')+text(35,145,'Find your next',26,'#fff',700)+text(35,174,'live experience.',26,'#fff',700)+rect(35,193,95,24,'#f5b55e',12)+text(46,209,'Explore events',9,'#251d19',700)
s+=text(20,271,'Explore the calendar',16,'#fff',700)
for i,c in enumerate(['#6c3e4d','#4b426c','#31515b']):
 s+=rect(20+i*179,284,169,43,c,6)+rect(27+i*179,291,25,28,'#ffffff',4,'opacity=".15"')+rect(59+i*179,293,93,5,'#ffffff',2,'opacity=".7"')+rect(59+i*179,304,63,4,'#ffffff',2,'opacity=".3"')
save('ahibi',s+'</g>')
# SecureAsset
s=begin('#9cbbdc','#426a9e')+frame()
s+=rect(0,29,120,316,'#f2f5fa',0)+text(13,54,'SecureAsset',13,'#24456b',700)
for i,t in enumerate(['Overview','Properties','Tenancies','Documents','Payments']):
 if i==1:s+=rect(9,77+i*30,102,24,'#dce9fa',5)
 s+=rect(17,84+i*30,9,9,'#6285b3',2)+text(33,92+i*30,t,9,'#344e6e',600)
s+=text(138,58,'Property overview',19,'#172e49',700)+text(139,76,'Portfolio workspace',10,'#70829a')
s+=rect(138,91,416,141,'#dce9f2',8)
s+='''<defs><clipPath id="mapclip"><rect x="138" y="91" width="416" height="141" rx="8"/></clipPath></defs><g clip-path="url(#mapclip)">'''
for i in range(11):
 x=120+i*49;s+=line(x,85,x+75,240,'#f7fbfd',7)
for i in range(5):
 y=80+i*43;s+=line(130,y,560,y+42,'#f7fbfd',6)
s+='</g>'
for x,y in [(225,131),(356,178),(479,126)]:
 s+=f'<path d="M{x} {y+13}c-3-6-10-10-10-17a10 10 0 0 1 20 0c0 7-7 11-10 17" fill="#356baf"/><circle cx="{x}" cy="{y-4}" r="3" fill="#fff"/>'
for i,t in enumerate(['Properties','Active leases','Documents']):
 s+=rect(138+i*141,247,133,68,'#f2f5fa',7)+text(148+i*141,265,t,9,'#627895',600)+rect(148+i*141,276,49,12,'#a9c6e8',3)+rect(148+i*141,296,88,4,'#d0dce9',2)
save('secureasset',s+'</g>')
# Tax Saathi
s=begin('#bfaee8','#6252a3')+frame()
s+=rect(0,29,572,44,'#f5f2fc')+text(18,57,'Tax Saathi',18,'#49357d',700)+text(355,55,'Client workspace',10,'#6f6293',600)
s+=text(22,103,'Your tax workspace',21,'#292345',700)+text(22,121,'Track services and documents',10,'#726c89')
s+=rect(22,139,319,166,'#f4f1fb',9)+text(35,160,'Service activity',12,'#473775',700)
for i in range(4):
 s+=line(39,180+i*26,323,180+i*26,'#ded8ef')
s+='<path d="M40 261C75 256 76 220 105 226S147 245 174 215 205 217 235 196 279 205 321 177L321 278H40Z" fill="#c9b9ef" opacity=".5"/><path d="M40 261C75 256 76 220 105 226S147 245 174 215 205 217 235 196 279 205 321 177" fill="none" stroke="#7253bc" stroke-width="3"/>'
s+=rect(354,139,197,166,'#f7f5fc',9)+text(367,160,'Documents',12,'#473775',700)
for i in range(3):
 s+=rect(367,173+i*37,24,25,'#e5ddf6',5)+rect(398,177+i*37,112-i*12,5,'#8e80af',2)+rect(398,187+i*37,78,4,'#c4b8d9',2)
save('taxsaathi',s+'</g>')
# Fleg
s=begin('#437c67','#193b36')+frame(True)
s+=text(20,57,'FLEG',22,'#c7f968',700,'letter-spacing="2"')+text(151,54,'Home     Arena     Track     Feed',10,'#d9e7dd',600)+rect(494,39,58,21,'#c7f968',10)+text(508,53,'Play',10,'#183025',700)
s+=rect(19,76,534,177,'#254d40',9)
s+='''<defs><linearGradient id="field" x2="0" y2="1"><stop stop-color="#497e59"/><stop offset="1" stop-color="#214535"/></linearGradient></defs><path d="M284 98L473 98 542 233 263 233Z" fill="url(#field)" stroke="#a7cfac" stroke-width="1.5"/>
 <g fill="none" stroke="#b8d9b8" stroke-width="1.5" opacity=".8"><path d="M379 98L402 233M274 168L510 168M305 98L312 115 349 115 347 98M464 208L481 233M285 208H334L340 233"/><ellipse cx="391" cy="167" rx="28" ry="15"/></g>'''
s+=text(34,109,'SPORTS PLATFORM',9,'#b7ed79',700,'letter-spacing="1.4"')+text(34,143,'Find your',26,'#fff',700)+text(34,172,'next game.',26,'#fff',700)+rect(34,190,101,23,'#c7f968',11)+text(46,205,'Explore arenas',9,'#183025',700)
s+=text(20,277,'Your activity',15,'#fff',700)
for i,t in enumerate(['Arena booking','Match discovery','Fitness tracking']):
 s+=rect(20+i*179,287,169,38,'#253c34',6)+text(31+i*179,310,t,10,'#d5ead6',600)
save('fleg',s+'</g>')

# VoltGrow: account and plan interface illustration
s=begin('#8f88e3','#39376f')+frame(True)
s+=text(20,56,'VoltGrow',20,'#c9c1ff',700)+text(384,55,'Account workspace',10,'#bfc5d2',600)
s+=text(22,103,'Explore plans',24,'#fff',700)+text(23,123,'Manage your account and wallet',10,'#b7b7cd')
for i,c in enumerate(['#29273e','#34304f','#29273e']):
 x=22+i*178
 s+=rect(x,145,166,151,c,9)+rect(x+12,158,28,27,'#8177db',6)+rect(x+12,197,105,7,'#e2ddff',3)+rect(x+12,211,133,4,'#8985aa',2)+rect(x+12,220,99,4,'#8985aa',2)+rect(x+12,253,139,27,'#897df5',7)+text(x+52,271,'View plan',10,'#fff',700)
save('voltgrow',s+'</g>')
# CRM Nexus: pipeline board
s=begin('#9dace7','#4d568f')+frame()
s+=rect(0,29,105,316,'#202746')+text(11,54,'CRM Nexus',13,'#fff',700)
for i,t in enumerate(['Overview','Pipeline','Contacts','Activity']):
 s+=rect(10,74+i*31,85,23,'#465b9d' if i==1 else '#293251',5)+text(18,89+i*31,t,9,'#e5e9ff',600)
s+=text(122,57,'Sales pipeline',19,'#253152',700)+text(122,75,'Customer relationships',10,'#64708c')
for i,t in enumerate(['New','In progress','Closed']):
 x=120+i*148
 s+=rect(x,92,139,228,'#edf0f9',8)+text(x+10,111,t,11,'#35436b',700)
 for j in range(3 if i!=2 else 2):
  y=124+j*62
  s+=rect(x+7,y,125,54,'#fff',6)+rect(x+15,y+10,72,5,'#62729e',2)+rect(x+15,y+21,98,4,'#c4ccdd',2)+rect(x+15,y+34,37,12,['#dce4ff','#ded8f5','#d4ebdf'][i],5)
save('crmnexus',s+'</g>')
# KAKI CRM: conversation workspace
s=begin('#77c0b7','#2c686d')+frame()
s+=rect(0,29,135,316,'#e5f2ef')+text(13,54,'KAKI CRM',16,'#205b56',700)
for i,t in enumerate(['Inbox','Customers','Tasks','Reports']):
 s+=rect(9,76+i*30,117,24,'#c5e4dc' if i==0 else '#e5f2ef',5)+text(19,92+i*30,t,10,'#28625c',600)
s+=text(149,55,'Conversations',18,'#24443e',700)+line(149,66,553,66,'#d9e7e2')
s+=rect(149,78,154,247,'#f0f6f3',7)+rect(310,78,243,247,'#f7faf8',7)
for i in range(4):
 y=91+i*51
 s+=f'<circle cx="166" cy="{y+10}" r="10" fill="{["#81b9a8","#9ab8cf","#b9a9c9","#d4ba98"][i]}"/>'
 s+=rect(182,y+2,93,5,'#66847a',2)+rect(182,y+13,71,4,'#b2c7be',2)+line(157,y+34,293,y+34,'#d5e4dc')
for i,(x,y,w,c) in enumerate([(323,96,140,'#e0ebe6'),(365,139,174,'#bfe4d4'),(323,189,153,'#e0ebe6')]):
 s+=rect(x,y,w,32,c,8)+rect(x+8,y+9,w-24,4,'#77968a',2)+rect(x+8,y+18,w-45,4,'#9eb8aa',2)
s+=rect(322,288,217,24,'#fff',9)
save('kakicrm',s+'</g>')
# YouthNet: operational reporting
s=begin('#c8b3df','#68547f')+frame()
s+=rect(0,29,110,316,'#332a47')+text(12,52,'YouthNet',15,'#fff',700)+text(12,65,'MIS',9,'#c6b2e0',700)
for i,t in enumerate(['Dashboard','Programs','Attendance','Payroll']):
 s+=rect(8,79+i*29,94,23,'#65547e' if i==0 else '#332a47',5)+text(15,94+i*29,t,9,'#ece5f7',600)
s+=text(126,56,'Operations overview',19,'#392c4e',700)+text(126,73,'Management information system',10,'#786b87')
for i,t in enumerate(['Programs','Staff','Attendance']):
 x=126+i*143
 s+=rect(x,87,133,50,'#f0eaf7',6)+text(x+9,104,t,10,'#67517d',600)+rect(x+9,115,62,8,'#ac94c9',3)
s+=rect(126,150,419,159,'#f6f2f9',7)+text(138,168,'Program activity',11,'#594470',700)
for i in range(5):
 s+=line(139,185+i*23,529,185+i*23,'#e1d8ea')
for i,h in enumerate([38,61,49,80,66,95,76,105,91,112,85,102]):
 s+=rect(146+i*31,293-h,17,h,'#9476bd' if i%2 else '#b49bce',3)
save('youthnet',s+'</g>')
# Flowbee: abstract brand study
s=begin('#f4b56e','#bc647a')
s+='''<defs><linearGradient id="ribbon" x2="1" y2="1"><stop stop-color="#fff1bd"/><stop offset=".4" stop-color="#f99b73"/><stop offset="1" stop-color="#9e476e"/></linearGradient></defs>
 <g fill="none" stroke="url(#ribbon)" stroke-width="27" stroke-linecap="round">
 <path d="M98 284C199 75 287 79 371 202S512 307 590 115"/>
 <path d="M98 318C199 109 287 113 371 236S512 341 590 149"/>
 <path d="M98 250C199 41 287 45 371 168S512 273 590 81"/>
 </g>'''
s+=rect(30,25,145,39,'#3a263c',19)+text(48,51,'Flowbee',19,'#fff4dc',700)+text(36,380,'WEB PLATFORM',10,'#4c3341',700,'letter-spacing="2"')
save('flowbee',s)
# Melita: skincare storefront
s=begin('#f4dcd4','#cc9e91')+frame()
s+=rect(0,29,572,43,'#fffaf6')+text(20,57,'Melita',21,'#5b3c36',700)+text(329,54,'Shop     Collections     Bag',10,'#765951',600)
s+=rect(18,80,536,235,'#f3dfd5',8)+text(35,116,'SKINCARE',9,'#9a6857',700,'letter-spacing="2"')+text(35,151,'Daily essentials',22,'#68443b',700)+text(35,177,'for your skin.',22,'#68443b',700)+rect(35,196,91,23,'#8d5d4f',11)+text(48,212,'Explore shop',9,'#fff',700)
s+='''<defs><linearGradient id="bottle" x2="1" y2="0"><stop stop-color="#a46e5b"/><stop offset=".24" stop-color="#f1c2a9"/><stop offset=".68" stop-color="#d39c84"/><stop offset="1" stop-color="#9b6c5a"/></linearGradient></defs>
 <ellipse cx="423" cy="279" rx="106" ry="13" fill="#b18578" opacity=".45"/>
 <rect x="352" y="142" width="61" height="132" rx="12" fill="url(#bottle)"/><rect x="359" y="122" width="47" height="27" rx="5" fill="#62473c"/>
 <rect x="427" y="119" width="68" height="155" rx="13" fill="url(#bottle)"/><rect x="435" y="98" width="52" height="26" rx="5" fill="#654a40"/>'''
s+=rect(358,184,49,43,'#f9e7d6',2)+text(365,202,'Melita',10,'#714d42',700)+rect(433,174,56,49,'#f9e7d6',2)+text(441,195,'Melita',11,'#714d42',700)
save('melita',s+'</g>')
# OHAN KI: food storefront
s=begin('#9baf72','#4b6341')+frame()
s+=rect(0,29,572,44,'#f7f1df')+text(18,57,'OHAN KI',19,'#354d32',700,'letter-spacing="1"')+text(355,55,'Shop     Our story     Cart',10,'#53634a',600)
s+=rect(18,81,536,230,'#e4e3c7',8)+text(33,115,'NAGA FOOD',9,'#6d754b',700,'letter-spacing="2"')+text(33,150,'From Nagaland',22,'#364c32',700)+text(33,177,'to your table.',22,'#364c32',700)+rect(33,195,85,23,'#536d42',11)+text(46,211,'Shop now',9,'#fff',700)
s+='''<defs><linearGradient id="jar" x2="1" y2="0"><stop stop-color="#703b25"/><stop offset=".3" stop-color="#bc6740"/><stop offset=".7" stop-color="#a75230"/><stop offset="1" stop-color="#61331e"/></linearGradient></defs>
 <ellipse cx="426" cy="276" rx="93" ry="12" fill="#73805b" opacity=".5"/>
 <rect x="345" y="151" width="76" height="116" rx="12" fill="url(#jar)"/><rect x="342" y="139" width="82" height="20" rx="5" fill="#4a4a36"/>
 <rect x="426" y="130" width="80" height="137" rx="12" fill="url(#jar)"/><rect x="423" y="118" width="86" height="21" rx="5" fill="#4a4a36"/>'''
s+=rect(350,180,66,53,'#e9dfb9',2)+text(357,202,'OHAN KI',10,'#3d4f32',700)+rect(431,169,70,59,'#e9dfb9',2)+text(439,193,'OHAN KI',11,'#3d4f32',700)
save('ohanki',s+'</g>')
