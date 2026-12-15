// ===== SETS: Surgical Suite 4, CBI Major Crimes Office + Glass Case Board, and Open-Leg Interrogation Room =====

function drawSurgicalSuite(x,t){
 // Cool sterile walls + dark lower tile
 let g=x.createLinearGradient(0,0,0,760);
 g.addColorStop(0,'#0E1A26');g.addColorStop(1,'#172C3D');
 x.fillStyle=g;x.fillRect(-500,-400,W+1000,1500);
 x.fillStyle='#132331';x.fillRect(-500,520,W+1000,240);
 x.fillStyle='#1F3B4D';x.fillRect(-500,514,W+1000,8);

 // Frosted OR double doors on left
 x.fillStyle='#1C3040';x.fillRect(180,220,340,540);
 x.strokeStyle='#0C151F';x.lineWidth=10;x.strokeRect(180,220,340,540);
 x.beginPath();x.moveTo(350,220);x.lineTo(350,760);x.stroke();
 x.fillStyle='rgba(155,215,235,0.16)';x.fillRect(212,268,110,180);x.fillRect(378,268,110,180);
 // Green glowing badge lock
 x.fillStyle='#0B1018';x.fillRect(542,465,30,52);
 x.fillStyle='#2CE68A';x.beginPath();x.arc(557,484,5,0,7);x.fill();

 // Telemetry flatline monitor on right wall
 x.fillStyle='#0C1119';x.beginPath();x.roundRect(1360,250,280,190,12);x.fill();
 x.strokeStyle='#2B4659';x.lineWidth=6;x.strokeRect(1360,250,280,190);
 x.strokeStyle='#E4493F';x.lineWidth=4;x.beginPath();
 const mx=1385+((t*120)%220);
 x.moveTo(1385,345);x.lineTo(1615,345);x.stroke();
 x.fillStyle='#FF5B50';x.beginPath();x.arc(mx,345,5,0,7);x.fill();
 x.fillStyle='rgba(255,90,80,0.85)';x.font='700 22px "DejaVu Sans Mono", monospace';
 x.fillText('00 BPM   01:50',1388,290);

 // Overhead surgical lamp dome + cold beam
 x.fillStyle='#0C131C';x.fillRect(952,-260,16,360);
 x.fillStyle='#24384A';x.beginPath();x.ellipse(960,122,190,46,0,0,7);x.fill();
 g=x.createLinearGradient(0,145,0,820);
 g.addColorStop(0,'rgba(170,232,255,0.22)');g.addColorStop(1,'rgba(120,190,220,0)');
 x.fillStyle=g;x.beginPath();x.moveTo(790,145);x.lineTo(1130,145);x.lineTo(1380,820);x.lineTo(540,820);x.closePath();x.fill();

 // Operating table silhouette center-back (clean, bloodless)
 x.fillStyle='#1C2836';x.fillRect(910,610,100,150);
 x.fillStyle='#121B26';x.fillRect(830,746,260,18);
 x.fillStyle='#293B4D';x.beginPath();x.roundRect(720,572,480,44,10);x.fill();
 x.fillStyle='#235E73';x.beginPath();x.roundRect(740,564,440,14,6);x.fill();

 // Gleaming waxed OR floor
 g=x.createLinearGradient(0,760,0,1120);
 g.addColorStop(0,'#213242');g.addColorStop(1,'#0D151E');
 x.fillStyle=g;x.fillRect(-500,760,W+1000,450);
 x.strokeStyle='rgba(140,190,220,0.12)';x.lineWidth=2;
 for(let i=-8;i<18;i++){x.beginPath();x.moveTo(960+i*140,760);x.lineTo(960+i*250,1100);x.stroke();}
 x.fillStyle='rgba(255,215,120,0.45)';x.fillRect(520,760,40,6); // threshold seal glint
}

function drawCbiOffice(x,t){
 // Slate-indigo CBI office walls
 let g=x.createLinearGradient(0,0,0,760);
 g.addColorStop(0,'#1D2236');g.addColorStop(1,'#292F4A');
 x.fillStyle=g;x.fillRect(-500,-400,W+1000,1500);

 // Sacramento twilight/dawn skyline bay window (left side)
 const wx=110,wy=120,ww=460,wh=430;
 x.save();x.beginPath();x.rect(wx,wy,ww,wh);x.clip();
 g=x.createLinearGradient(0,wy,0,wy+wh);
 g.addColorStop(0,'#131A38');g.addColorStop(.6,'#2D2856');g.addColorStop(1,'#73446A');
 x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
 const r=rng(7);let px=wx-10;x.fillStyle='#101329';
 while(px<wx+ww){const bw=38+r()*56,bh=70+r()*180;x.fillRect(px,wy+wh-bh,bw,bh);px+=bw;}
 x.fillStyle='rgba(255,212,140,0.75)';
 for(let i=0;i<36;i++)x.fillRect(wx+r()*ww,wy+wh-22-r()*155,4,6);
 x.restore();
 x.strokeStyle='#151828';x.lineWidth=14;x.strokeRect(wx,wy,ww,wh);
 x.lineWidth=7;x.beginPath();x.moveTo(wx+ww/2,wy);x.lineTo(wx+ww/2,wy+wh);x.stroke();

 // CBI Major Crimes header plaque + glass evidence wall (center)
 x.fillStyle='#131726';x.beginPath();x.roundRect(660,74,600,56,10);x.fill();
 x.strokeStyle='#C59545';x.lineWidth=3;x.stroke();
 x.fillStyle='#F6C86E';x.font='800 26px "DejaVu Sans", Arial, sans-serif';
 x.textAlign='center';x.textBaseline='middle';
 x.fillText('CBI  //  MAJOR CRIMES DIVISION',960,103);

 // Evidence Board
 x.fillStyle='rgba(220,235,250,0.10)';x.beginPath();x.roundRect(640,155,640,390,12);x.fill();
 x.strokeStyle='rgba(170,200,235,0.45)';x.lineWidth=5;x.stroke();
 // Mini clue cards pinned on board
 const cards=[[690,190,120,88],[900,185,120,88],[1110,195,120,88],[780,350,120,88],[1020,348,120,88]];
 x.strokeStyle='rgba(228,73,63,0.72)';x.lineWidth=3;x.beginPath();
 x.moveTo(750,234);x.lineTo(960,229);x.lineTo(1170,239);x.moveTo(960,229);x.lineTo(840,394);x.lineTo(1080,392);x.stroke();
 for(const c of cards){
  x.fillStyle='#EAE4D8';x.fillRect(c[0],c[1],c[2],c[3]);
  x.fillStyle='#2B3345';x.fillRect(c[0]+8,c[1]+8,c[2]-16,c[3]-24);
  x.fillStyle='#E4493F';x.beginPath();x.arc(c[0]+c[2]/2,c[1]+10,5,0,7);x.fill();
 }
 x.fillStyle='rgba(255,235,200,0.85)';x.font='700 18px "DejaVu Sans", Arial, sans-serif';
 x.fillText('CASE 01: DR. EVAN MERCER',960,518);

 // Clock on right wall
 drawClock(x,1560,230,78,(t/60)*6.283+1.4,0.85);

 // Open-legged side work desks near far left & far right (legs visible!)
 for(const dx of [150,1470]){
  x.fillStyle='#2B2335';x.fillRect(dx+12,625,14,135);x.fillRect(dx+254,625,14,135);
  x.fillStyle='#4C353C';x.beginPath();x.roundRect(dx,605,280,24,6);x.fill();
 }

 // Baseboard + dark office floor
 x.fillStyle='#191D2E';x.fillRect(-500,746,W+1000,16);
 g=x.createLinearGradient(0,760,0,1120);
 g.addColorStop(0,'#2B263B');g.addColorStop(1,'#161322');
 x.fillStyle=g;x.fillRect(-500,760,W+1000,440);
 x.strokeStyle='rgba(15,12,26,0.35)';x.lineWidth=2;
 for(let i=-10;i<20;i++){x.beginPath();x.moveTo(960+i*150,760);x.lineTo(960+i*270,1100);x.stroke();}
 // Warm overhead cone
 g=x.createRadialGradient(960,260,30,960,340,760);
 g.addColorStop(0,'rgba(255,214,148,0.16)');g.addColorStop(1,'rgba(255,214,148,0)');
 x.fillStyle=g;x.fillRect(-500,-200,W+1000,1200);
}

function drawInterrogationOpen(x,t){
 // Moody dark CBI interrogation room with one-way mirror + concrete floor
 let g=x.createLinearGradient(0,0,0,760);
 g.addColorStop(0,'#1D1A2E');g.addColorStop(1,'#2B2542');
 x.fillStyle=g;x.fillRect(-500,-400,W+1000,1500);
 x.fillStyle='#1F4852';x.fillRect(-500,535,W+1000,225);
 x.fillStyle='#2D6975';x.fillRect(-500,528,W+1000,10);

 // One-way dark glass observation window
 x.fillStyle='#0F1422';x.fillRect(620,145,680,295);
 x.strokeStyle='#151226';x.lineWidth=14;x.strokeRect(620,145,680,295);
 x.strokeStyle='rgba(180,220,255,0.12)';x.lineWidth=18;
 x.beginPath();x.moveTo(680,410);x.lineTo(820,175);x.moveTo(740,410);x.lineTo(860,175);x.stroke();

 drawClock(x,1560,235,76,(t/60)*6.283+2.2,1.1);

 // Overhead pendant interrogation spotlight
 x.fillStyle='#141122';x.fillRect(956,-250,8,350);
 x.fillStyle='#5F3B36';x.beginPath();x.moveTo(865,175);x.lineTo(925,100);x.lineTo(995,100);x.lineTo(1055,175);x.closePath();x.fill();
 g=x.createLinearGradient(0,175,0,820);
 g.addColorStop(0,'rgba(255,214,152,0.22)');g.addColorStop(1,'rgba(255,214,152,0)');
 x.fillStyle=g;x.beginPath();x.moveTo(875,175);x.lineTo(1045,175);x.lineTo(1360,820);x.lineTo(560,820);x.closePath();x.fill();

 // Concrete floor starting cleanly at y=760 so shoes and legs stay unobstructed
 g=x.createLinearGradient(0,760,0,1120);
 g.addColorStop(0,'#2D293E');g.addColorStop(1,'#151320');
 x.fillStyle=g;x.fillRect(-500,760,W+1000,440);
}

function drawOpenInterrogationTable(x){
 // Thin glass-and-steel interrogation table with clear underside so character legs & wingtips remain visible!
 x.fillStyle='#1B1F2E';
 x.fillRect(725,748,14,195);
 x.fillRect(1181,748,14,195);
 x.fillStyle='rgba(200,228,245,0.24)';
 x.beginPath();x.roundRect(700,726,520,24,6);x.fill();
 x.strokeStyle='#7D90A8';x.lineWidth=3;x.stroke();
 // Two slim case folders on tabletop
 x.fillStyle='#DFCAA8';x.fillRect(790,719,120,7);
 x.fillStyle='#354052';x.fillRect(1010,718,90,8);
}
