import{l as ht,m as Lt,d as Wt,n as Ro,N as qo,E as Oo,o as Qo,p as gt,g as K,q as pt,r as ho,a as O,O as go,h as Re,I as pe,j as to,k as nt,P as Ne,f as $t,B as M,c as Ce,s as _o,t as oo,u as Jo,F as Ho,V as $e,Q as Vt,v as Ut,w as Do,x as en,y as Jt,z as tn,M as d,T as mt,J as Bo,K as on,L as nn,U as an,C as sn,X as rn,Y as To,Z as Io}from"./three-vendor-Cb6ii1-2.js";import{C as $o}from"./index-Qo4sfWbK.js";let eo=null;function Ke(s){let t=s>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function Ae(s,t){if(typeof document>"u")return null;const n=document.createElement("canvas");n.width=s,n.height=t;const e=n.getContext("2d");return e?[n,e]:null}function kt(s,t,n=4){const e=new ht(s);return e.wrapS=Ro,e.wrapT=Ro,e.anisotropy=n,e.colorSpace=t?Wt:qo,e.needsUpdate=!0,e}function vt(s,t=3){const n=s.width,e=s.height,r=s.getContext("2d").getImageData(0,0,n,e).data,i=document.createElement("canvas");i.width=n,i.height=e;const l=i.getContext("2d"),o=l.createImageData(n,e),c=o.data,f=t/255,g=n-1,v=e-1;for(let y=0;y<e;y++){const b=(y===0?v:y-1)*n,z=y*n,P=(y===v?0:y+1)*n;for(let N=0;N<n;N++){const C=N===0?g:N-1,E=N===g?0:N+1,I=r[b+C<<2],T=r[b+N<<2],m=r[b+E<<2],x=r[z+C<<2],u=r[z+E<<2],W=r[P+C<<2],w=r[P+N<<2],L=r[P+E<<2],H=(m+(u<<1)+L-(I+(x<<1)+W))*f,X=(W+(w<<1)+L-(I+(T<<1)+m))*f,ce=1/Math.sqrt(H*H+X*X+1),me=z+N<<2;c[me]=(-H*ce*.5+.5)*255+.5|0,c[me+1]=(-X*ce*.5+.5)*255+.5|0,c[me+2]=(ce*.5+.5)*255+.5|0,c[me+3]=255}}return l.putImageData(o,0,0),kt(i,!1)}function ln(){const t=Ke(195209),[n,e]=Ae(512,512),[a,r]=Ae(512,512);e.fillStyle="#5a524c",e.fillRect(0,0,512,512),r.fillStyle="#181818",r.fillRect(0,0,512,512);const i=16,l=8,o=512/i,c=2.8;for(let f=0;f<i;f++){const v=f%4===2?l*2:l,y=512/v,b=f%2*(y*.5);for(let z=-1;z<=v;z++){const P=z*y+b,N=f*o,C=t(),E=t()<.14?-18:t()>.88?14:0,I=Math.max(76,Math.min(182,Math.round(138+(C-.5)*34+E+(t()-.5)*10))),T=Math.max(38,Math.min(104,Math.round(62+(C-.5)*18+E*.45+(t()-.5)*7))),m=Math.max(32,Math.min(88,Math.round(50+(C-.5)*15+E*.35+(t()-.5)*6))),x=P+c*.5,u=N+c*.5,W=y-c,w=o-c;e.fillStyle=`rgb(${I},${T},${m})`,e.fillRect(x,u,W,w);const L=e.createLinearGradient(x,u,x,u+w);L.addColorStop(0,"rgba(255,232,208,0.14)"),L.addColorStop(.26,"rgba(0,0,0,0)"),L.addColorStop(.78,"rgba(0,0,0,0)"),L.addColorStop(1,"rgba(24,10,6,0.22)"),e.fillStyle=L,e.fillRect(x,u,W,w);const H=Math.round(186+(t()-.5)*46);r.fillStyle=`rgb(${H},${H},${H})`,r.fillRect(x+.5,u+.5,W-1,w-1),r.strokeStyle="rgba(110,110,110,0.65)",r.lineWidth=1.1,r.strokeRect(x+.6,u+.6,W-1.2,w-1.2)}}for(let f=0;f<4200;f++){const g=Math.floor(t()*512),v=Math.floor(t()*512),y=t()>.7?2:1.3,b=.05+t()*.09;e.fillStyle=t()>.5?`rgba(245,222,198,${b})`:`rgba(22,10,6,${b})`,e.fillRect(g,v,y,y),r.fillStyle=t()>.5?"rgba(246,246,246,0.15)":"rgba(55,55,55,0.16)",r.fillRect(g,v,y,y)}return{albedo:kt(n,!0,8),normal:vt(a,3.6)}}function cn(){const t=Ke(202628),[n,e]=Ae(512,512),[a,r]=Ae(512,512);e.fillStyle="#5e5850",e.fillRect(0,0,512,512),r.fillStyle="#202020",r.fillRect(0,0,512,512);const i=8,l=4,o=512/i,c=512/l,f=2.6;for(let g=0;g<i;g++){const v=g%2*(c*.5);for(let y=-1;y<=l;y++){const b=y*c+v,z=g*o,P=t(),N=Math.round(196+(P-.5)*26),C=Math.round(190+(P-.5)*24),E=Math.round(178+(P-.5)*22),I=b+f*.5,T=z+f*.5,m=c-f,x=o-f;e.fillStyle=`rgb(${N},${C},${E})`,e.fillRect(I,T,m,x);const u=e.createLinearGradient(I,T,I,T+x);u.addColorStop(0,"rgba(255,252,244,0.18)"),u.addColorStop(.14,"rgba(0,0,0,0)"),u.addColorStop(.84,"rgba(0,0,0,0)"),u.addColorStop(1,"rgba(38,32,26,0.18)"),e.fillStyle=u,e.fillRect(I,T,m,x);const W=Math.round(194+(t()-.5)*32);r.fillStyle=`rgb(${W},${W},${W})`,r.fillRect(I+.8,T+.8,m-1.6,x-1.6),r.strokeStyle="rgba(130,130,130,0.68)",r.lineWidth=1.2,r.strokeRect(I+.8,T+.8,m-1.6,x-1.6)}}for(let g=0;g<6200;g++){const v=Math.floor(t()*512),y=Math.floor(t()*512),b=t()>.48;e.fillStyle=b?"rgba(250,247,238,0.11)":"rgba(58,52,44,0.12)",e.fillRect(v,y,1.6,1.6),r.fillStyle=b?"rgba(242,242,242,0.14)":"rgba(105,105,105,0.15)",r.fillRect(v,y,1.6,1.6)}return{albedo:kt(n,!0,8),normal:vt(a,2.9)}}function fn(){const t=Ke(88329),[n,e]=Ae(256,256);e.fillStyle="#848484",e.fillRect(0,0,256,256);const a=24,r=8,i=256/a,l=256/r;for(let o=0;o<r;o++){const c=o*l,f=e.createLinearGradient(0,c,0,c+l);f.addColorStop(0,"#6a6a6a"),f.addColorStop(.08,"#969696"),f.addColorStop(.92,"#828282"),f.addColorStop(1,"#585858"),e.fillStyle=f,e.fillRect(0,c,256,l)}for(let o=0;o<a;o++){const c=o*i;e.fillStyle="rgba(46,46,46,0.58)",e.fillRect(c,0,1.2,256),e.fillStyle="rgba(232,232,232,0.72)",e.fillRect(c+1.2,0,1.6,256),e.fillStyle="rgba(72,72,72,0.45)",e.fillRect(c+2.8,0,1,256)}for(let o=0;o<1200;o++)e.fillStyle=t()>.5?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)",e.fillRect(Math.floor(t()*256),Math.floor(t()*256),1.5,1.5);return vt(n,2.2)}function un(){const t=Ke(61918),[n,e]=Ae(256,256);e.fillStyle="#808080",e.fillRect(0,0,256,256);const a=4,r=256/a;for(let i=0;i<a;i++)for(let l=0;l<a;l++){const o=122+Math.floor((t()-.5)*20);e.fillStyle=`rgb(${o},${o},${o})`,e.fillRect(l*r+2,i*r+2,r-4,r-4),e.fillStyle="#343434",e.fillRect(l*r,i*r,r,1.8),e.fillRect(l*r,i*r,1.8,r),e.fillStyle="#a8a8a8",e.fillRect(l*r+1.8,i*r+1.8,r-2,1)}for(let i=0;i<2800;i++){const l=Math.floor(80+t()*104);e.fillStyle=`rgba(${l},${l},${l},0.32)`,e.fillRect(Math.floor(t()*256),Math.floor(t()*256),1.5,1.5)}return vt(n,2.1)}function dn(){const n=Ke(202709),[e,a]=Ae(1024,1024);a.fillStyle="#0e0b08",a.fillRect(0,0,1024,1024);for(let r=0;r<4;r++)for(let i=0;i<4;i++){const l=i*256,o=r*256;a.save(),a.beginPath(),a.rect(l,o,256,256),a.clip();const c=r===2&&(i===1||i===3),f=(r===0?.58:r===1?.72:r===2?c?.96:.55:.28)+(n()-.5)*.1,g=c?236:255,v=Math.round(c?242:198+f*42),y=Math.round(c?255:124+f*74),b=Math.round(c?166:198-(1-f)*28),z=Math.round(c?182:134+f*28),P=Math.round(c?204:74+f*34),N=a.createLinearGradient(l,o,l,o+256);N.addColorStop(0,`rgb(${Math.round(g*.5)},${Math.round(v*.48)},${Math.round(y*.46)})`),N.addColorStop(.2,`rgb(${g},${v},${y})`),N.addColorStop(.65,`rgb(${b},${z},${P})`),N.addColorStop(1,`rgb(${Math.round(b*.32)},${Math.round(z*.28)},${Math.round(P*.26)})`),a.fillStyle=N,a.fillRect(l,o,256,256);const C=r===0?3:2;for(let m=0;m<C;m++){const x=l+(m+.5)/C*256,u=a.createRadialGradient(x,o+46,4,x,o+54,78);u.addColorStop(0,c?"rgba(244, 250, 255, 0.98)":"rgba(255, 253, 240, 0.98)"),u.addColorStop(.32,c?"rgba(206, 228, 252, 0.54)":"rgba(255, 224, 172, 0.54)"),u.addColorStop(1,"rgba(255, 196, 120, 0.0)"),a.fillStyle=u,a.fillRect(l,o,256,256*.8),a.fillStyle=c?"rgba(246, 252, 255, 0.96)":"rgba(255, 252, 242, 0.96)",a.fillRect(x-20,o+36,40,5)}const E=a.createLinearGradient(l,0,l+52,0);E.addColorStop(0,"rgba(14, 10, 6, 0.68)"),E.addColorStop(1,"rgba(14, 10, 6, 0)"),a.fillStyle=E,a.fillRect(l,o,52,256);const I=a.createLinearGradient(l+256-52,0,l+256,0);if(I.addColorStop(0,"rgba(14, 10, 6, 0)"),I.addColorStop(1,"rgba(14, 10, 6, 0.68)"),a.fillStyle=I,a.fillRect(l+256-52,o,52,256),r===0){a.fillStyle="rgba(38, 22, 12, 0.64)";for(let m=34;m<232;m+=54)a.fillRect(l+m,o+88,7,134);for(let m=110;m<=186;m+=30){a.fillStyle="rgba(50, 28, 14, 0.58)",a.fillRect(l+18,o+m,220,6);for(let x=22;x<230;x+=7.5)if(n()>.14){const u=12+Math.floor(n()*12);a.fillStyle=n()>.45?"rgba(66, 38, 22, 0.56)":"rgba(112, 66, 38, 0.44)",a.fillRect(l+x,o+m-u,5.5,u)}}a.fillStyle="rgba(255, 232, 186, 0.46)",a.fillRect(l+16,o+206,224,7);for(const m of[74,182]){const x=a.createRadialGradient(l+m,o+194,2,l+m,o+198,28);x.addColorStop(0,"rgba(255, 246, 214, 0.85)"),x.addColorStop(1,"rgba(255, 210, 140, 0)"),a.fillStyle=x,a.fillRect(l+m-28,o+168,56,48)}}else if(r===1||r===2){if(n()>.3){const m=34+Math.floor(n()*68);a.fillStyle="rgba(22, 16, 12, 0.42)",a.fillRect(l,o,256,m);for(let x=7;x<m;x+=7)a.fillStyle="rgba(255, 240, 212, 0.18)",a.fillRect(l,o+x,256,1.8)}a.fillStyle="rgba(28, 20, 14, 0.48)",a.fillRect(l+14,o+190,228,48);for(let m=28;m<220;m+=42)n()>.3&&(a.fillStyle="rgba(20, 16, 12, 0.56)",a.fillRect(l+m,o+164,22,26))}else{const m=l+64+n()*128,x=a.createRadialGradient(m,o+172,6,m,o+172,92);x.addColorStop(0,"rgba(255, 240, 196, 0.94)"),x.addColorStop(.42,"rgba(255, 196, 114, 0.44)"),x.addColorStop(1,"rgba(255, 160, 68, 0.0)"),a.fillStyle=x,a.fillRect(l,o,256,256);const u=24+Math.floor(n()*28);a.fillStyle="rgba(18, 13, 10, 0.62)",a.fillRect(l,o,u,256),a.fillRect(l+256-u,o,u,256),a.fillStyle="rgba(255, 210, 155, 0.10)",a.fillRect(l+u*.45,o,3,256),a.fillRect(l+256-u*.45,o,3,256)}const T=a.createLinearGradient(0,o,0,o+30);T.addColorStop(0,"rgba(6, 5, 5, 0.84)"),T.addColorStop(1,"rgba(6, 5, 5, 0)"),a.fillStyle=T,a.fillRect(l,o,256,30),a.fillStyle="rgba(16, 15, 16, 0.90)",a.fillRect(l,o,256,14),a.fillRect(l,o+256-16,256,16),a.fillRect(l,o,8,256),a.fillRect(l+256-8,o,8,256),a.fillStyle="rgba(24, 22, 22, 0.78)",a.fillRect(l+256*.5-3,o,6,256),a.fillRect(l,o+256*.34-2.5,256,5),r!==0&&(a.fillRect(l+256*.25-1.5,o,3,256),a.fillRect(l+256*.75-1.5,o,3,256),a.fillRect(l,o+256*.68-2,256,4)),a.restore()}return kt(e,!0,8)}function mn(){const t=Ke(314169),[n,e]=Ae(512,512);e.clearRect(0,0,512,512);const a=512*.5,r=512*.5;e.strokeStyle="rgba(46, 36, 26, 0.92)",e.lineCap="round";const i=9;for(let c=0;c<i;c++){const f=c/i*Math.PI*2+(t()-.5)*.36,g=112+t()*82,v=a+Math.cos(f)*g*.55+(t()-.5)*26,y=r+Math.sin(f)*g*.55+(t()-.5)*26,b=a+Math.cos(f)*g,z=r+Math.sin(f)*g;e.lineWidth=4.4,e.beginPath(),e.moveTo(a,r),e.quadraticCurveTo(v,y,b,z),e.stroke();for(const P of[-1,1]){const N=f+P*(.42+t()*.38),C=42+t()*44;e.lineWidth=2.2,e.beginPath(),e.moveTo(v,y),e.lineTo(v+Math.cos(N)*C,y+Math.sin(N)*C),e.stroke()}}const l=440;for(let c=0;c<l;c++){const f=c/l,g=c%i/i*Math.PI*2+Math.floor(c/i)%4*.14,v=24+Math.pow(f*.65+t()*.35,.82)*168,y=g+(t()-.5)*.94,b=a+Math.cos(y)*v+(t()-.5)*32,z=r+Math.sin(y)*v+(t()-.5)*32,P=Math.min(1,Math.hypot(b-a,z-r)/228);if(P>.96)continue;const N=(18+t()*20)*(1.12-P*.24),C=N*(.46+t()*.2),E=y+(t()-.5)*1.45,I=.54+.48*P+(t()-.5)*.18,T=Math.round(Math.min(255,(148+t()*34)*I)),m=Math.round(Math.min(255,(186+t()*36)*I)),x=Math.round(Math.min(255,(124+t()*28)*I));e.save(),e.translate(b,z),e.rotate(E),e.fillStyle=`rgb(${T},${m},${x})`,e.beginPath(),e.moveTo(-N*.52,0),e.quadraticCurveTo(-N*.05,-C,N*.56,0),e.quadraticCurveTo(-N*.05,C,-N*.52,0),e.closePath(),e.fill(),N>22&&(e.strokeStyle=`rgba(230, 248, 200, ${.18*I})`,e.lineWidth=1.1,e.beginPath(),e.moveTo(-N*.4,0),e.lineTo(N*.42,0),e.stroke()),e.restore()}const o=new ht(n);return o.wrapS=Lt,o.wrapT=Lt,o.anisotropy=4,o.colorSpace=Wt,o.needsUpdate=!0,o}function pn(){const t=Ke(51277),[n,e]=Ae(256,256);e.clearRect(0,0,256,256);const a=256*.5,r=256*.52,i=11;for(let o=0;o<i;o++){const c=o/i*Math.PI*2+(t()-.5)*.25,f=68+t()*44;e.strokeStyle="rgba(42, 34, 24, 0.92)",e.lineWidth=2.6,e.beginPath(),e.moveTo(a,r),e.lineTo(a+Math.cos(c)*f,r+Math.sin(c)*f),e.stroke();const g=16;for(let v=2;v<=g;v++){const y=v/g,b=a+Math.cos(c)*f*y,z=r+Math.sin(c)*f*y,P=.52+.48*y+(t()-.5)*.14;for(const N of[-1,1])for(let C=0;C<2;C++){const E=c+N*(.48+t()*.52),I=(14+t()*14)*(1.12-y*.3),T=Math.round(Math.min(255,(112+t()*24)*P)),m=Math.round(Math.min(255,(164+t()*32)*P)),x=Math.round(Math.min(255,(120+t()*24)*P));e.strokeStyle=`rgb(${T},${m},${x})`,e.lineWidth=2.1+t()*.9,e.lineCap="round",e.beginPath(),e.moveTo(b,z),e.lineTo(b+Math.cos(E)*I,z+Math.sin(E)*I),e.stroke()}}}const l=new ht(n);return l.wrapS=Lt,l.wrapT=Lt,l.anisotropy=4,l.colorSpace=Wt,l.needsUpdate=!0,l}function hn(){const t=Ke(80861),[n,e]=Ae(256,256);e.clearRect(0,0,256,256);const a=14;for(let i=0;i<a;i++){const l=(i+.5)/a,o=28+l*200+(t()-.5)*10,c=22+Math.pow((l-.5)*2,2)*32,f=244-Math.abs(l-.5)*48-t()*28,g=(t()-.5)*20;e.strokeStyle="rgba(72, 92, 46, 0.85)",e.lineWidth=1.6,e.beginPath(),e.moveTo(o,c),e.quadraticCurveTo(o+g*.6,(c+f)*.5,o+g,f),e.stroke();const v=18;for(let y=0;y<v;y++){const b=y/v,z=1-b,P=z*z*o+2*z*b*(o+g*.6)+b*b*(o+g),N=z*z*c+2*z*b*((c+f)*.5)+b*b*f,C=y%2===0?1:-1,E=Math.PI*.5+C*(.28+t()*.25),I=14+t()*10,T=2.6+t()*1.4,m=.66+.34*(1-b*.35)+(t()-.5)*.14,x=Math.round(Math.min(255,(148+t()*30)*m)),u=Math.round(Math.min(255,(196+t()*32)*m)),W=Math.round(Math.min(255,(112+t()*24)*m));e.save(),e.translate(P,N),e.rotate(E),e.fillStyle=`rgb(${x},${u},${W})`,e.beginPath(),e.moveTo(0,0),e.quadraticCurveTo(I*.45,-T,I,0),e.quadraticCurveTo(I*.45,T,0,0),e.closePath(),e.fill(),e.restore()}}const r=new ht(n);return r.wrapS=Lt,r.wrapT=Lt,r.anisotropy=4,r.colorSpace=Wt,r.needsUpdate=!0,r}function gn(){const t=Ke(400800),[n,e]=Ae(256,256);e.fillStyle="#808080",e.fillRect(0,0,256,256);for(let a=0;a<9500;a++){const r=Math.floor(t()*256),i=Math.floor(t()*256),l=Math.floor(72+t()*124),o=t()>.68?2:1.2;e.fillStyle=`rgb(${l},${l},${l})`,e.fillRect(r,i,o,o)}return vt(n,2)}function vn(){const t=Ke(90105),[n,e]=Ae(256,256);e.fillStyle="#808080",e.fillRect(0,0,256,256);for(let a=0;a<6500;a++){const r=Math.floor(t()*256),i=Math.floor(t()*256),l=Math.floor(66+t()*130);e.fillStyle=`rgb(${l},${l},${l})`,e.fillRect(r,i,1.2,2.6)}return vt(n,1.8)}function wn(){const t=Ke(77419),[n,e]=Ae(128,128),[a,r]=Ae(128,128);e.fillStyle="#0e1624",e.fillRect(0,0,128,128),r.fillStyle="#181818",r.fillRect(0,0,128,128);const i=8,l=128/i;for(let o=0;o<i;o++)for(let c=0;c<i;c++){const f=t(),g=Math.round(34+f*16),v=Math.round(42+f*18),y=Math.round(58+f*20);e.fillStyle=`rgb(${g},${v},${y})`,e.fillRect(c*l+1,o*l+1,l-2,l-2);const b=Math.round(176+f*42);r.fillStyle=`rgb(${b},${b},${b})`,r.fillRect(c*l+1.2,o*l+1.2,l-2.4,l-2.4)}for(let o=0;o<420;o++)r.fillStyle=t()>.5?"rgba(235,235,235,0.14)":"rgba(90,90,90,0.14)",r.fillRect(Math.floor(t()*128),Math.floor(t()*128),1.5,1.5);return{albedo:kt(n,!0),normal:vt(a,2.5)}}function xn(){const n=Ke(99042),[e,a]=Ae(256,128),r=a.createLinearGradient(0,0,0,128);r.addColorStop(0,"#cfc7b5"),r.addColorStop(.5,"#ddd5c4"),r.addColorStop(1,"#c6bcaa"),a.fillStyle=r,a.fillRect(0,0,256,128);for(const i of[8,37,69,99,121])a.fillStyle="#2a241f",a.fillRect(0,i,256,3),a.fillStyle="rgba(255, 226, 176, 0.30)",a.fillRect(0,i+3,256,1.5);a.strokeStyle="rgba(55, 48, 40, 0.44)",a.lineWidth=1;for(let i=0;i<256;i+=16)a.beginPath(),a.moveTo(i,0),a.lineTo(i,128),a.stroke();a.strokeStyle="rgba(72, 62, 50, 0.36)",a.lineWidth=1;for(let i=0;i<3;i++){const l=22+i*32;a.beginPath();for(let o=0;o<=256;o+=4){const c=l+Math.sin(o*.11+i*1.7)*4.5+Math.cos(o*.26)*2;o===0?a.moveTo(o,c):a.lineTo(o,c)}a.stroke();for(let o=9;o<256;o+=24)a.beginPath(),a.arc(o,l+(n()-.5)*5,3+n()*2.5,0,Math.PI*1.4),a.stroke()}return kt(e,!0)}function Je(){if(eo)return eo;if(typeof document>"u")return null;const s=ln(),t=cn(),n=wn();return eo={brickAlbedo:s.albedo,brickNormal:s.normal,stoneAlbedo:t.albedo,stoneNormal:t.normal,slateRoofNormal:fn(),flatRoofNormal:un(),interiorAtlas:dn(),wetPlazaAlbedo:n.albedo,wetPlazaNormal:n.normal,rotundaRelief:xn(),botanicalLeafCard:mn(),pineNeedleCard:pn(),willowFrondCard:hn(),epdmTrackNormal:gn(),turfNormal:vn()},eo}const Go=new WeakMap;function Zn(s,t){if(typeof document>"u")return null;const n=s.getContext(),e=t?"dark":"light",a=Go.get(n);if(a!=null&&a[e])return a[e];const r=256,i=128,l=Ae(r,i);if(!l)return null;const[o,c]=l,f=c.createLinearGradient(0,0,0,i);if(t?(f.addColorStop(0,"#0a1426"),f.addColorStop(.28,"#172b4b"),f.addColorStop(.46,"#2d4b76"),f.addColorStop(.5,"#54739a"),f.addColorStop(.55,"#86623d"),f.addColorStop(.75,"#2b241e"),f.addColorStop(1,"#121822")):(f.addColorStop(0,"#2c6ec4"),f.addColorStop(.24,"#6aa6e6"),f.addColorStop(.43,"#cfe4f8"),f.addColorStop(.49,"#f6f8fb"),f.addColorStop(.52,"#e2ddd2"),f.addColorStop(.72,"#8fa088"),f.addColorStop(1,"#5a6658")),c.fillStyle=f,c.fillRect(0,0,r,i),t){const z=c.createRadialGradient(r*.22,i*.22,1,r*.22,i*.22,26);z.addColorStop(0,"rgba(248, 252, 255, 0.98)"),z.addColorStop(.28,"rgba(198, 218, 245, 0.60)"),z.addColorStop(.62,"rgba(110, 145, 195, 0.18)"),z.addColorStop(1,"rgba(110, 145, 195, 0)"),c.fillStyle=z,c.fillRect(0,0,r,i);for(const[P,N,C]of[[.16,.54,24],[.44,.56,28],[.68,.54,26],[.88,.55,22]]){const E=c.createRadialGradient(r*P,i*N,2,r*P,i*N,C);E.addColorStop(0,"rgba(255, 218, 152, 0.76)"),E.addColorStop(.45,"rgba(238, 174, 96, 0.26)"),E.addColorStop(1,"rgba(238, 160, 74, 0)"),c.fillStyle=E,c.fillRect(0,0,r,i)}}else{for(const[P,N,C,E,I]of[[.18,.34,42,9,.52],[.52,.3,56,11,.46],[.78,.37,46,8,.48],[.36,.42,34,7,.4]]){c.save(),c.translate(r*P,i*N),c.scale(1,E/C);const T=c.createRadialGradient(0,0,2,0,0,C);T.addColorStop(0,`rgba(255, 255, 255, ${I})`),T.addColorStop(.6,`rgba(244, 249, 255, ${I*.4})`),T.addColorStop(1,"rgba(244, 249, 255, 0)"),c.fillStyle=T,c.fillRect(-C,-C,C*2,C*2),c.restore()}const z=c.createRadialGradient(r*.24,i*.22,1,r*.24,i*.22,24);z.addColorStop(0,"rgba(255, 253, 240, 1.0)"),z.addColorStop(.28,"rgba(255, 242, 205, 0.72)"),z.addColorStop(.68,"rgba(255, 234, 190, 0.16)"),z.addColorStop(1,"rgba(255, 234, 190, 0)"),c.fillStyle=z,c.fillRect(0,0,r,i)}const g=new ht(o);g.mapping=Oo,g.colorSpace=Wt,g.needsUpdate=!0;const v=new Qo(s);v.compileEquirectangularShader();const y=v.fromEquirectangular(g);g.dispose(),v.dispose();const b=a??{};return b[e]=y.texture,Go.set(n,b),y.texture}function vo(s=[[0,"rgba(255, 214, 138, 0.72)"],[.24,"rgba(255, 186, 94, 0.30)"],[.58,"rgba(255, 158, 66, 0.08)"],[1,"rgba(255, 148, 52, 0.0)"]]){if(typeof document>"u")return null;const t=128,n=document.createElement("canvas");n.width=t,n.height=t;const e=n.getContext("2d");if(!e)return null;const a=e.createRadialGradient(t/2,t/2,2,t/2,t/2,t/2);for(const[i,l]of s)a.addColorStop(i,l);e.fillStyle=a,e.fillRect(0,0,t,t);const r=new ht(n);return r.needsUpdate=!0,r}function Yn(s,t,n={}){const e=n.floorHeight??(n.isLibrary?4.2:n.isDorm?3.2:3.65),a=n.bayWidth??(n.isLibrary?3.2:n.isDorm?3.3:3.5),r=n.cacheTag||`arch-glass-pbr-v8-${n.isLibrary?"lib":n.isEntry?"ent":n.isDorm?"drm":"std"}-${Math.round(e*10)}-${Math.round(a*10)}`;if(s.userData.__archNightPatched===r)return;s.userData.__archNightPatched=r;const i=Je();s.side=gt,s.roughness=.04,s.metalness=.14,"envMapIntensity"in s&&(s.envMapIntensity=2.35);const l=n.isEntry?1:0,o=n.isLibrary?1:0,c=n.isDorm?1:0;s.onBeforeCompile=f=>{f.uniforms.uNightMix=t,f.uniforms.uRoomVariation={value:n.roomVariation??0},f.uniforms.uIsEntry={value:l},f.uniforms.uIsLibrary={value:o},f.uniforms.uIsDorm={value:c},f.uniforms.uFloorH={value:e},f.uniforms.uBayW={value:a},f.uniforms.uInteriorAtlas={value:(i==null?void 0:i.interiorAtlas)??null},f.uniforms.uHasAtlas={value:i!=null&&i.interiorAtlas?1:0},f.vertexShader=f.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vArchWorldPos;
varying vec3 vArchWorldNormal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vArchWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vArchWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`),f.fragmentShader=f.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
uniform float uRoomVariation;
uniform float uIsEntry;
uniform float uIsLibrary;
uniform float uIsDorm;
uniform float uFloorH;
uniform float uBayW;
uniform sampler2D uInteriorAtlas;
uniform float uHasAtlas;
varying vec3 vArchWorldPos;
varying vec3 vArchWorldNormal;
float archHash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.23));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}`).replace("#include <color_fragment>",`#include <color_fragment>
if (uNightMix > 0.01) {
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.008, 0.016, 0.032), uNightMix * 0.94);
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
{
  vec3 horizNg = vec3(vArchWorldNormal.x, 0.0, vArchWorldNormal.z);
  float hLg = length(horizNg);
  vec3 nXZg = hLg > 0.001 ? (horizNg / hLg) : vec3(0.0, 0.0, 1.0);
  vec3 tanG = normalize(cross(vec3(0.0, 1.0, 0.0), nXZg));
  float fxG = fract((dot(vArchWorldPos, tanG) + 1200.0) / uBayW);
  float fyG = fract(max(0.0, vArchWorldPos.y) / uFloorH);
  float isPane = smoothstep(0.04, 0.09, fxG) * (1.0 - smoothstep(0.91, 0.96, fxG))
               * smoothstep(0.08, 0.14, fyG) * (1.0 - smoothstep(0.88, 0.94, fyG));
  // 真实玻璃镜面极低粗糙度(0.05) + 金属/木窗棂哑光(0.58)（水平采光顶走 2D 网架格栅）
  float isVertR = 1.0 - smoothstep(0.45, 0.82, abs(vArchWorldNormal.y));
  vec2 skG = abs(fract(vArchWorldPos.xz / 2.6) - 0.5);
  float skPane = 1.0 - smoothstep(0.42, 0.48, max(skG.x, skG.y));
  roughnessFactor = mix(mix(0.48, 0.06, skPane), mix(0.58, 0.05, isPane), isVertR);
}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{
  vec3 horizNgN = vec3(vArchWorldNormal.x, 0.0, vArchWorldNormal.z);
  float hLgN = length(horizNgN);
  vec3 nXZgN = hLgN > 0.001 ? (horizNgN / hLgN) : vec3(0.0, 0.0, 1.0);
  vec3 tanGN = normalize(cross(vec3(0.0, 1.0, 0.0), nXZgN));
  vec3 bitanGN = normalize(cross(normalize(vArchWorldNormal), tanGN));
  float gU = (dot(vArchWorldPos, tanGN) + 1200.0) / uBayW;
  float gV = max(0.0, vArchWorldPos.y) / uFloorH;
  vec2 gCell = floor(vec2(gU, gV));
  vec2 gFrac = fract(vec2(gU, gV));
  float isVertGN = 1.0 - smoothstep(0.45, 0.82, abs(vArchWorldNormal.y));
  // 建筑幕墙逐窗板微法线翘曲（Glass Pillowing / Oil-canning），彻底消除 CG 平面死板反光！
  vec2 pillow = (vec2(
    archHash3(vec3(gCell, 1.7)),
    archHash3(vec3(gCell, 8.3))
  ) - 0.5) * 0.044;
  vec2 dome = (gFrac - 0.5) * 0.024;
  vec3 pertGlassW = normalize(
    normalize(vArchWorldNormal)
    + tanGN * ((pillow.x + dome.x) * isVertGN)
    + bitanGN * ((pillow.y + dome.y) * isVertGN)
  );
  normal = normalize(mat3(viewMatrix) * pertGlassW);
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
{
  vec3 horizN = vec3(vArchWorldNormal.x, 0.0, vArchWorldNormal.z);
  float hLen = length(horizN);
  vec3 nXZ = hLen > 0.001 ? (horizN / hLen) : vec3(0.0, 0.0, 1.0);
  vec3 tangent = normalize(cross(vec3(0.0, 1.0, 0.0), nXZ));
  vec3 bitangent = normalize(cross(normalize(vArchWorldNormal), tangent));
  float wallU = dot(vArchWorldPos, tangent);
  float wallV = max(0.0, vArchWorldPos.y);
  float isVertical = 1.0 - smoothstep(0.45, 0.82, abs(vArchWorldNormal.y));

  float fx = fract((wallU + 1200.0) / uBayW);
  float fy = fract(wallV / uFloorH);
  vec2 paneCell = floor(vec2((wallU + 1200.0) / uBayW, wallV / uFloorH));
  float hPane = archHash3(vec3(paneCell, floor((dot(vArchWorldPos, nXZ) + 1200.0) / 8.0)));
  vec2 pillowE = (vec2(archHash3(vec3(paneCell, 1.7)), archHash3(vec3(paneCell, 8.3))) - 0.5) * 0.048;
  vec3 glassWorldN = normalize(normalize(vArchWorldNormal) + tangent * (pillowE.x * isVertical) + bitangent * (pillowE.y * isVertical));

  // 真实世界空间视线方向（依赖真实 camera.matrixWorld 位置，实现真 3D 室内视差与真实菲涅尔玻璃反光！）
  vec3 viewDirW = normalize(cameraPosition - vArchWorldPos);
  float NdotV = clamp(abs(dot(glassWorldN, viewDirW)), 0.0, 1.0);
  float fresnel = 0.06 + 0.94 * pow(1.0 - NdotV, 4.0);
  vec3 reflDirW = reflect(-viewDirW, glassWorldN);

  if (uNightMix > 0.01) {
    float facingBucket = floor(atan(nXZ.z, nXZ.x) * 2.55 + 8.0);
    float roomSpan = mix(uBayW * 2.0, uBayW * 3.0, uIsLibrary);
    vec3 roomKey = vec3(
      floor((wallU + 1200.0) / roomSpan),
      floor(wallV / uFloorH),
      facingBucket + floor((dot(vArchWorldPos, nXZ) + 1200.0) / 14.0) * 13.0
    );
    float hRoom = archHash3(roomKey);
    float hTone = archHash3(roomKey + vec3(17.3, 9.7, 29.1));
    float hCluster = archHash3(vec3(floor(roomKey.x * 0.5), roomKey.y, floor(roomKey.z * 0.25)));

    float isGround = 1.0 - step(5.2, wallV);

    // 更真实的夜间楼宇明暗节奏（暗窗与亮窗形成高级摄影反差，而非全楼死亮）
    float baseProb = mix(0.62, 0.46, uIsDorm);
    float litProb = mix(baseProb, 0.88, max(max(isGround * 0.80, uIsEntry), uIsLibrary));
    litProb = mix(litProb, mix(.58, .72, uIsLibrary) + .15 * isGround, uRoomVariation);
    float roomSignal = mix(hRoom, hCluster, mix(.38, .20, uRoomVariation));
    float isLit = smoothstep(1.0 - litProb - 0.04, 1.0 - litProb + 0.04, roomSignal);

    // 视差室内深度偏移（当转动/倾斜地图时，室内墙与书架随视角真实透视错动！）
    float paraU = clamp(dot(viewDirW, tangent) * 0.14, -0.10, 0.10);
    float paraV = clamp(viewDirW.y * 0.14, -0.10, 0.10);

    vec3 roomColor = vec3(1.0, 0.76, 0.40);
    if (uHasAtlas > 0.5) {
      float rowIdx = uIsLibrary > 0.5
        ? 0.0
        : (uIsDorm > 0.5 ? (hTone > 0.35 ? 3.0 : 2.0) : (hTone > 0.48 ? 1.0 : 2.0));
      float colIdx = floor(mod(hRoom * 13.7 + hTone * 7.3, 4.0));
      vec2 cellUV = vec2(clamp(fx - paraU, 0.03, 0.97), clamp(1.0 - fy + paraV, 0.03, 0.97));
      vec2 atlasUV = (vec2(colIdx, rowIdx) + cellUV) * 0.25;
      vec3 sampled = texture2D(uInteriorAtlas, atlasUV).rgb;
      vec3 tintShift = mix(vec3(1.04, 0.88, 0.70), vec3(1.00, 0.99, 0.94), hTone);
      roomColor = sampled * tintShift;
    }

    float intensity = mix(1.16, 1.54, max(max(isGround * 0.72, uIsEntry), uIsLibrary)) * (0.82 + 0.32 * hRoom);
    intensity *= mix(1., .48 + .58 * hTone, uRoomVariation);
    roomColor *= mix(vec3(1.), vec3(1., .91, .80), uRoomVariation);
    vec3 litPane = roomColor * intensity * (1.0 - fresnel * 0.34);

    // 高级蓝调通透玻璃镜面反射（逐窗板微翘曲 + 暮蓝天际倒影 vs 温润纵深室内）
    float skyH = clamp(reflDirW.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 envGlass = mix(vec3(0.095, 0.082, 0.068), mix(vec3(0.115, 0.210, 0.355), vec3(0.044, 0.090, 0.180), smoothstep(0.45, 0.92, skyH)), smoothstep(0.30, 0.54, skyH));
    vec3 darkGlass = envGlass * (0.40 + 1.55 * fresnel);
    vec3 verticalGlass = mix(darkGlass, litPane, isLit) + envGlass * fresnel * 0.52;

    // 水平玻璃采光顶：2D 金属网架格栅 + 暮蓝天光倒影 + 中庭暖内透
    vec2 skyCell = floor(vArchWorldPos.xz / 2.6);
    vec2 skyEdge = abs(fract(vArchWorldPos.xz / 2.6) - 0.5);
    float skyMullion = 1.0 - smoothstep(0.42, 0.485, max(skyEdge.x, skyEdge.y));
    float skyVar = archHash3(vec3(skyCell.x, 3.0, skyCell.y));
    vec3 skyAtrium = mix(vec3(0.024, 0.046, 0.084), vec3(0.160, 0.102, 0.046), smoothstep(0.34, 0.92, skyVar));
    vec3 skylightGlass = skyMullion * (skyAtrium + envGlass * (0.28 + 0.62 * fresnel)) * step(3.0, wallV);

    totalEmissiveRadiance += mix(skylightGlass, verticalGlass, isVertical) * uNightMix;
  } else {
    // 白天物理 Low-E 镀膜建筑玻璃：彻底消除塑料纯蓝块！
    // 正视可见深邃室内楼板与局部百叶剪影，掠射映出晴空渐变、柔云高光带与阳光微闪 + 清晰断桥铝窗框
    float isPaneD = smoothstep(0.035, 0.085, fx) * (1.0 - smoothstep(0.915, 0.965, fx))
                  * smoothstep(0.085, 0.145, fy) * (1.0 - smoothstep(0.875, 0.935, fy));
    float mullionD = smoothstep(0.022, 0.052, abs(fx - 0.5));
    float glassArea = isPaneD * mix(0.42, 1.0, mullionD);

    float skyY = clamp(reflDirW.y, -0.35, 1.0);
    vec3 dayHorizon = vec3(0.76, 0.87, 0.96);
    vec3 dayZenith = vec3(0.16, 0.44, 0.82);
    vec3 dayGround = vec3(0.30, 0.36, 0.38);
    vec3 daySky = mix(dayGround, mix(dayHorizon, dayZenith, smoothstep(0.02, 0.70, skyY)), smoothstep(-0.18, 0.08, skyY));
    // 柔云带反射（随逐窗板微翘曲轻微错动，极强真实幕墙感！）
    vec2 cloudP = reflDirW.xz / max(0.24, abs(reflDirW.y) + 0.18);
    float cloudBand = smoothstep(0.20, 0.85, sin(cloudP.x * 2.1 + hPane * 1.4) * cos(cloudP.y * 1.7 - 0.6) * 0.5 + 0.5);
    daySky = mix(daySky, vec3(0.96, 0.98, 1.0), cloudBand * smoothstep(0.04, 0.42, skyY) * 0.36);

    float blindShade = step(0.44, hPane) * smoothstep(0.42, 0.82, fy);
    vec3 interiorDark = mix(vec3(0.038, 0.058, 0.084), vec3(0.135, 0.155, 0.180), blindShade * 0.58);
    vec3 frameColor = vec3(0.08, 0.10, 0.125);
    vec3 glassDayBase = mix(frameColor, mix(interiorDark, daySky * 0.72, 0.32 + 0.56 * fresnel), glassArea);

    vec2 skEdgeD = abs(fract(vArchWorldPos.xz / 2.6) - 0.5);
    float skPaneD = 1.0 - smoothstep(0.42, 0.485, max(skEdgeD.x, skEdgeD.y));
    vec3 skylightDay = mix(vec3(0.10, 0.12, 0.15), mix(vec3(0.06, 0.10, 0.15), daySky * 0.78, 0.45 + 0.45 * fresnel), skPaneD);

    diffuseColor.rgb = mix(skylightDay, glassDayBase, isVertical);
    float sunSpec = pow(max(0.0, dot(reflDirW, normalize(vec3(-0.55, 0.74, 0.34)))), 88.0);
    totalEmissiveRadiance += (daySky * (0.14 + 0.36 * fresnel) + vec3(1.0, 0.97, 0.90) * sunSpec * 0.48) * mix(skPaneD, glassArea, isVertical);
  }
}`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
if (uNightMix > 0.01) {
  float gDist = length(cameraPosition - vArchWorldPos);
  float gFog = (1.0 - exp(-max(0.0, gDist - 175.0) * 0.00105)) * 0.44 * uNightMix;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.064, 0.102, 0.165), gFog);
}`)},s.customProgramCacheKey=()=>"arch-glass-pbr-v10",s.needsUpdate=!0}function yn(s,t,n={}){const e=n.style??"stone",a=n.warmStrength??(n.isLandmark?.62:.38),r=n.eaveHeight??(n.isLandmark?29.5:18),i=e==="brick"?1:e==="bridge"?2:e==="concrete"?3:0,l=n.cacheTag||`arch-facade-pbr-v8-${e}-${Math.round(a*100)}-${Math.round(r)}`;if(s.userData.__archNightPatched===l)return;s.userData.__archNightPatched=l;const o=Je(),c=e==="brick"?(o==null?void 0:o.brickAlbedo)??null:(o==null?void 0:o.stoneAlbedo)??null,f=e==="brick"?(o==null?void 0:o.brickNormal)??null:(o==null?void 0:o.stoneNormal)??null;s.side=gt,s.roughness=e==="brick"?.93:e==="bridge"?.68:.86,s.metalness=0,"envMapIntensity"in s&&(s.envMapIntensity=e==="brick"?.2:e==="bridge"?.42:.28),s.onBeforeCompile=g=>{g.uniforms.uNightMix=t,g.uniforms.uWarmStrength={value:a},g.uniforms.uStyleId={value:i},g.uniforms.uEaveH={value:r},g.uniforms.uIsLandmark={value:n.isLandmark?1:0},g.uniforms.uSurfaceAlbedo={value:c},g.uniforms.uSurfaceNormal={value:f},g.uniforms.uHasSurfaceTex={value:c&&f?1:0},g.vertexShader=g.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vFacadeWorldPos;
varying vec3 vFacadeNormal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vFacadeWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vFacadeNormal = normalize(mat3(modelMatrix) * objectNormal);`),g.fragmentShader=g.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
uniform float uWarmStrength;
uniform float uStyleId;
uniform float uEaveH;
uniform float uIsLandmark;
uniform sampler2D uSurfaceAlbedo;
uniform sampler2D uSurfaceNormal;
uniform float uHasSurfaceTex;
varying vec3 vFacadeWorldPos;
varying vec3 vFacadeNormal;
float facHash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float facNoise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(facHash2(i), facHash2(i + vec2(1.0, 0.0)), f.x),
    mix(facHash2(i + vec2(0.0, 1.0)), facHash2(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float facMacroNoise(vec2 p) {
  // 多频 FBM 真实墙体风化与雨水冲刷痕（彻底取代光滑塑料感正弦波团块！）
  float n1 = facNoise2(p * 0.18);
  float n2 = facNoise2(p * 0.52 + vec2(11.3, 7.1));
  float streak = facNoise2(vec2(p.x * 0.75, p.y * 0.12));
  return clamp(n1 * 0.50 + n2 * 0.30 + streak * 0.20, 0.0, 1.0);
}`).replace("#include <color_fragment>",`#include <color_fragment>
vec3 fHorizN = vec3(vFacadeNormal.x, 0.0, vFacadeNormal.z);
float fHLen = length(fHorizN);
vec3 fNXZ = fHLen > 0.001 ? (fHorizN / fHLen) : vec3(0.0, 0.0, 1.0);
vec3 fTangentW = normalize(cross(vec3(0.0, 1.0, 0.0), fNXZ));
vec3 fBitangentW = normalize(cross(normalize(vFacadeNormal), fTangentW));
float fWallU = dot(vFacadeWorldPos, fTangentW);
float fWallV = max(0.0, vFacadeWorldPos.y);
float fVertFace = 1.0 - smoothstep(0.55, 0.88, abs(vFacadeNormal.y));
float fTileScale = abs(uStyleId - 1.0) < 0.25 ? 0.22 : 0.15;
vec2 fTexUv = fVertFace > 0.4 ? vec2(fWallU * fTileScale, fWallV * fTileScale) : vFacadeWorldPos.xz * fTileScale;
vec3 fNormalTS = vec3(0.0, 0.0, 1.0);
float fWeather = facMacroNoise(vec2(fWallU, fWallV));
{
  if (uHasSurfaceTex > 0.5) {
    vec3 texRgb = texture2D(uSurfaceAlbedo, fTexUv).rgb;
    fNormalTS = texture2D(uSurfaceNormal, fTexUv).rgb * 2.0 - 1.0;
    // 锐利多频风化斑驳与雨水微痕（告别光滑纯色塑料面，并按视角平滑抑噪）
    float patina = 0.80 + 0.30 * fWeather;
    if (abs(uStyleId - 1.0) < 0.25) {
      // 克制历史红砖窑变（降低白天鲜橘饱和，呈现出厚重赤陶砖墙质感）
      float brickL = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
      vec3 calmBase = mix(vec3(brickL), diffuseColor.rgb, 0.72);
      diffuseColor.rgb = mix(calmBase, texRgb * vec3(0.96, 0.84, 0.78), 0.82) * patina;
    } else if (abs(uStyleId - 2.0) < 0.25) {
      diffuseColor.rgb = diffuseColor.rgb * (0.38 + 0.62 * dot(texRgb, vec3(0.33, 0.34, 0.33))) * patina;
    } else {
      float lum = dot(texRgb, vec3(0.299, 0.587, 0.114));
      diffuseColor.rgb = diffuseColor.rgb * (0.56 + 0.60 * lum) * patina;
    }
  }

  // 适度建筑贴地接触暗角 + 挑檐微阴影（稳重不死黑，保留通透层次）
  float groundAO = mix(0.56, 1.0, smoothstep(0.0, 2.4, fWallV));
  float eaveAO = mix(0.80, 1.0, smoothstep(0.0, 1.6, abs(uEaveH - fWallV)));
  diffuseColor.rgb *= groundAO * eaveAO;

  if (uNightMix > 0.01) {
    if (abs(uStyleId - 2.0) < 0.25) {
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.16, 0.21, 0.28), uNightMix);
    } else if (abs(uStyleId - 1.0) < 0.25) {
      float brickLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
      vec3 mutedBrick = mix(vec3(brickLum), diffuseColor.rgb, 0.64);
      diffuseColor.rgb = mix(diffuseColor.rgb, mutedBrick * vec3(0.76, 0.54, 0.46), uNightMix);
    } else {
      float upFace = smoothstep(0.55, 0.90, vFacadeNormal.y);
      float courseGroove = 0.88 + 0.12 * smoothstep(0.05, 0.16, abs(fract(fWallV / 3.8) - 0.5));
      float pilasterGroove = 0.92 + 0.08 * smoothstep(0.04, 0.14, abs(fract((fWallU + 600.0) / 4.2) - 0.5));
      vec3 nightTint = mix(vec3(0.58, 0.57, 0.56), vec3(0.30, 0.36, 0.46), upFace);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * nightTint * courseGroove * pilasterGroove, uNightMix);
    }
  }
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
{
  // 真实矿物质哑光粗糙度：多孔红砖 0.86..0.98，凿面石灰岩 0.78..0.96，彻底根除非金属塑料高光！
  float seamMask = clamp(length(fNormalTS.xy) * 2.2, 0.0, 1.0);
  float baseRough = abs(uStyleId - 1.0) < 0.25
    ? mix(0.86, 0.97, fWeather)
    : abs(uStyleId - 2.0) < 0.25
      ? mix(0.54, 0.84, fWeather)
      : mix(0.78, 0.94, fWeather);
  roughnessFactor = clamp(mix(baseRough, 0.98, seamMask * 0.75), 0.52, 0.99);
}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
vec3 fPerturbedWorldN = normalize(vFacadeNormal);
if (uHasSurfaceTex > 0.5) {
  float fFootprint = length(fwidth(fTexUv));
  float fAaFade = 1.0 - smoothstep(0.08, 0.55, fFootprint);
  float nStr = (abs(uStyleId - 1.0) < 0.25 ? 1.32 : 1.02) * (0.25 + 0.75 * fAaFade);
  fPerturbedWorldN = normalize(
    normalize(vFacadeNormal)
    + fTangentW * (fNormalTS.x * nStr)
    + fBitangentW * (fNormalTS.y * nStr)
  );
  normal = normalize(mat3(viewMatrix) * fPerturbedWorldN);
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  float h = fWallV;
  float verticalFace = 1.0 - smoothstep(0.50, 0.85, abs(vFacadeNormal.y));
  float downFace = smoothstep(0.35, 0.85, -fPerturbedWorldN.y);

  if (abs(uStyleId - 2.0) < 0.25) {
    float railEdge = smoothstep(1.2, 2.2, h) * (1.0 - smoothstep(2.9, 3.6, h));
    float postLamp = pow(max(0.0, cos(fWallU * 0.9)), 8.0);
    totalEmissiveRadiance += vec3(1.0, 0.74, 0.36) * (railEdge * 0.10 + postLamp * railEdge * 0.18) * uNightMix;
  } else {
    // 纯漫反射哑光建筑洗墙投光 + 清冽暮蓝顶檐天光提亮（高级通透且零塑料高光！）
    vec3 uplightDir = normalize(fNXZ * 0.58 + vec3(0.0, -0.82, 0.0));
    float upNdotL = clamp(dot(fPerturbedWorldN, uplightDir) * 0.88 + 0.38, 0.0, 1.0);

    float baseCone = exp(-h * 0.135) * smoothstep(0.0, 0.70, h + 0.15);
    float pilasterBeam = 0.48 + 0.52 * pow(0.5 + 0.5 * cos(fWallU * 1.44), 2.2);
    float eaveGlow = smoothstep(uEaveH - 5.5, uEaveH - 1.0, h) * exp(-abs(h - uEaveH) * 0.24) * mix(0.24, 0.74, uIsLandmark);
    float soffitGlow = downFace * step(3.0, h) * 0.68;
    vec3 skyFill = smoothstep(0.52, 0.96, fPerturbedWorldN.y) * vec3(0.028, 0.046, 0.076);

    vec3 warmTone = abs(uStyleId - 1.0) < 0.25 ? vec3(1.00, 0.74, 0.44) : vec3(1.00, 0.82, 0.52);
    vec3 diffuseBounce = diffuseColor.rgb * warmTone * 2.52;
    vec3 archLight = diffuseBounce * ((baseCone * pilasterBeam * upNdotL + eaveGlow * upNdotL) * verticalFace + soffitGlow) * uWarmStrength;

    totalEmissiveRadiance += (archLight + skyFill) * uNightMix;
  }
}`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
if (uNightMix > 0.01) {
  float fDist = length(cameraPosition - vFacadeWorldPos);
  float fFog = (1.0 - exp(-max(0.0, fDist - 175.0) * 0.00105)) * 0.46 * uNightMix;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.068, 0.108, 0.175), fFog);
}`)},s.customProgramCacheKey=()=>"arch-facade-pbr-v9",s.needsUpdate=!0}function wo(s,t,n={}){const e=!!n.isPitched,a=n.cacheTag||`arch-roof-pbr-v8-${e?"pitched":"flat"}-${n.isLandmark?"lm":"std"}`;if(s.userData.__archNightPatched===a)return;s.userData.__archNightPatched=a;const r=Je(),i=e?(r==null?void 0:r.slateRoofNormal)??null:(r==null?void 0:r.flatRoofNormal)??null;s.side=gt,s.roughness=e?.64:.84,s.metalness=e?.08:.04,"envMapIntensity"in s&&(s.envMapIntensity=e?.68:.46),s.onBeforeCompile=l=>{l.uniforms.uNightMix=t,l.uniforms.uIsPitched={value:e?1:0},l.uniforms.uIsLandmark={value:n.isLandmark?1:0},l.uniforms.uRoofStrength={value:n.normalStrength??1},l.uniforms.uRoofNormal={value:i},l.uniforms.uHasRoofNorm={value:i?1:0},l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vRoofWorldPos;
varying vec3 vRoofNormal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vRoofWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vRoofNormal = normalize(mat3(modelMatrix) * objectNormal);`),l.fragmentShader=l.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
uniform float uIsPitched;
uniform float uIsLandmark;
uniform float uRoofStrength;
uniform sampler2D uRoofNormal;
uniform float uHasRoofNorm;
varying vec3 vRoofWorldPos;
varying vec3 vRoofNormal;
float roofHash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float roofNoise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(roofHash2(i), roofHash2(i + vec2(1.0, 0.0)), f.x),
    mix(roofHash2(i + vec2(0.0, 1.0)), roofHash2(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float roofWeatherFbm(vec2 p) {
  // 多频高细节矿物质风化肌理（彻底根除低频正弦波油膜塑料斑块！）
  float a = roofNoise2(p * 0.16);
  float b = roofNoise2(p * 0.48 + vec2(17.2, 5.4));
  float c = roofNoise2(p * 1.45 - vec2(4.1, 13.7));
  return clamp(a * 0.46 + b * 0.34 + c * 0.20, 0.0, 1.0);
}`).replace("#include <color_fragment>",`#include <color_fragment>
vec3 rWorldN = normalize(vRoofNormal);
float rSlopeFace = 1.0 - smoothstep(0.90, 0.995, abs(rWorldN.y));
vec3 rHorizN = vec3(rWorldN.x, 0.0, rWorldN.z);
float rHLen = length(rHorizN);
vec3 rNXZ = rHLen > 0.001 ? (rHorizN / rHLen) : vec3(0.0, 0.0, 1.0);
vec3 rTangW = normalize(cross(vec3(0.0, 1.0, 0.0), rNXZ));
vec3 rBitanW = normalize(cross(rWorldN, rTangW));
vec2 rUv = (uIsPitched > 0.5 || rSlopeFace > 0.22)
  ? vec2(dot(vRoofWorldPos, rTangW) * 0.28, vRoofWorldPos.y * 0.38)
  : vRoofWorldPos.xz * 0.11;
vec3 rNormTS = uHasRoofNorm > 0.5 ? (texture2D(uRoofNormal, rUv).rgb * 2.0 - 1.0) : vec3(0.0, 0.0, 1.0);
float rWeather = roofWeatherFbm(vRoofWorldPos.xz);
{
  // 去钴蓝塑料感：高级石墨青灰直立锁边坡顶 / 分格伸缩缝哑光砾石平顶
  float weatherMod = mix(0.82, 1.14, rWeather);
  if (uNightMix > 0.01) {
    vec3 slateBase = uIsPitched > 0.5
      ? vec3(0.064, 0.076, 0.096)
      : vec3(0.058, 0.068, 0.086);
    vec3 weathered = slateBase * mix(0.82, 1.16, rWeather);
    diffuseColor.rgb = mix(diffuseColor.rgb * weatherMod, weathered, uNightMix);
  } else {
    vec3 dayNeutral = uIsPitched > 0.5
      ? mix(diffuseColor.rgb, vec3(0.24, 0.28, 0.33), 0.42)
      : mix(diffuseColor.rgb, vec3(0.56, 0.57, 0.58), 0.26);
    diffuseColor.rgb = dayNeutral * weatherMod;
  }
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
{
  // 严格矿物质哑光~微缎面粗糙度：石板瓦/锁边 0.58..0.82，砾石平顶 0.74..0.95（彻底消除塑料油光）
  float seamRough = clamp(length(rNormTS.xy) * 1.8, 0.0, 1.0);
  if (uIsPitched > 0.5 || rSlopeFace > 0.22) {
    roughnessFactor = clamp(mix(0.82, 0.58, rWeather) + seamRough * 0.12, 0.54, 0.94);
  } else {
    roughnessFactor = clamp(mix(0.94, 0.72, rWeather) + seamRough * 0.12, 0.68, 0.96);
  }
}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (uHasRoofNorm > 0.5) {
  float rAa = 1.0 - smoothstep(0.08, 0.55, length(fwidth(rUv)));
  float rnStr = ((uIsPitched > 0.5 || rSlopeFace > 0.22) ? 0.92 : 0.78) * (0.28 + 0.72 * rAa);
  vec3 rPertW = normalize(rWorldN + (rTangW * rNormTS.x + rBitanW * rNormTS.y) * (rnStr * uRoofStrength));
  normal = normalize(mat3(viewMatrix) * rPertW);
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  float elevatedRoof = step(3.0, vRoofWorldPos.y);
  float downFace = smoothstep(0.40, 0.85, -rWorldN.y) * elevatedRoof;
  float verticalRim = (1.0 - smoothstep(0.45, 0.85, abs(rWorldN.y))) * elevatedRoof;
  vec3 soffitWarm = vec3(1.0, 0.76, 0.42) * downFace * mix(0.24, 0.58, uIsLandmark);
  vec3 corniceEdge = vec3(1.0, 0.79, 0.48) * verticalRim * mix(0.06, 0.12, uIsLandmark) * (1.0 - uIsPitched * 0.85);
  vec3 skyAirRim = smoothstep(0.60, 0.98, rWorldN.y) * elevatedRoof * vec3(0.016, 0.026, 0.044);
  totalEmissiveRadiance += (soffitWarm + corniceEdge + skyAirRim) * uNightMix;
}`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
if (uNightMix > 0.01) {
  float rDist = length(cameraPosition - vRoofWorldPos);
  float rFog = (1.0 - exp(-max(0.0, rDist - 175.0) * 0.00105)) * 0.46 * uNightMix;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.068, 0.108, 0.175), rFog);
}`)},s.customProgramCacheKey=()=>"arch-roof-pbr-v9",s.needsUpdate=!0}function _t(s,t){const n=Je(),e=new K({color:791328,normalMap:(n==null?void 0:n.wetPlazaNormal)??null,normalScale:new pt(.45,.45),roughness:.22,metalness:.24,envMapIntensity:1.55,transparent:!0,depthWrite:!1});n!=null&&n.wetPlazaNormal&&n.wetPlazaNormal.repeat.set(t.tileScale??12,t.tileScale??8);const a=t.warmSources.slice(0,6);for(;a.length<6;)a.push([0,0,1,0]);const r=a.map(i=>new ho(i[0],i[1],i[2],i[3]));return e.onBeforeCompile=i=>{i.uniforms.uNightMix=s,i.uniforms.uWarmSources={value:r},i.uniforms.uPlazaNormal={value:(n==null?void 0:n.wetPlazaNormal)??null},i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vPlazaWorldPos;
varying vec2 vPlazaLocalUv;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vPlazaWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vPlazaLocalUv = uv;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
uniform vec4 uWarmSources[6];
uniform sampler2D uPlazaNormal;
varying vec3 vPlazaWorldPos;
varying vec2 vPlazaLocalUv;`).replace("#include <color_fragment>",`#include <color_fragment>
vec2 pWp = vPlazaWorldPos.xz;
vec2 pTf = fract(pWp * 0.45);
float pGrout = smoothstep(0.0, 0.05, pTf.x) * (1.0 - smoothstep(0.95, 1.0, pTf.x))
             * smoothstep(0.0, 0.05, pTf.y) * (1.0 - smoothstep(0.95, 1.0, pTf.y));
float pPuddle = smoothstep(-0.35, 0.72, sin(pWp.x * 0.17) * cos(pWp.y * 0.21) + 0.48 * sin(pWp.x * 0.41 - pWp.y * 0.29));
{
  // 边缘超柔和羽化，与深夜地面无缝一体
  float ex = smoothstep(0.0, 0.20, vPlazaLocalUv.x) * (1.0 - smoothstep(0.80, 1.0, vPlazaLocalUv.x));
  float ey = smoothstep(0.0, 0.22, vPlazaLocalUv.y) * (1.0 - smoothstep(0.78, 1.0, vPlazaLocalUv.y));
  float edgeFade = ex * ey;
  // 深邃湿润黑花岗岩本色（比建筑墙体更沉稳，才能映出璀璨金色镜面倒影，绝不发白！）
  vec3 darkBasalt = mix(vec3(0.018, 0.028, 0.048), vec3(0.042, 0.058, 0.088), pGrout * (1.0 - pPuddle * 0.38));
  diffuseColor.rgb = mix(vec3(0.56, 0.54, 0.50), darkBasalt, uNightMix);
  diffuseColor.a *= edgeFade * mix(0.38, 0.94, uNightMix);
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
{
  // 水膜区镜面级低粗糙度(0.08)，干燥石板区半哑光(0.54)，砖缝全哑光(0.90)
  float stoneR = mix(0.54, 0.08, pPuddle);
  roughnessFactor = mix(0.90, stoneR, pGrout);
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  vec3 viewDirW = normalize(cameraPosition - vPlazaWorldPos);
  float NdotV = clamp(viewDirW.y, 0.0, 1.0);
  float fresnel = 0.08 + 0.92 * pow(1.0 - NdotV, 3.6);
  vec2 nOff = (texture2D(uPlazaNormal, pWp * 0.22).rg * 2.0 - 1.0) * 0.18;
  vec3 wetN = normalize(vec3(nOff.x, 1.0, nOff.y));

  float warmDiff = 0.0;
  float warmSpec = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 s = uWarmSources[i];
    if (s.w > 0.001) {
      vec3 lightPos = vec3(s.x, 6.2, s.y);
      vec3 toLight = lightPos - vPlazaWorldPos;
      float dist2 = dot(toLight.xz, toLight.xz);
      float atten = exp(-dist2 / (s.z * s.z)) * s.w;
      warmDiff += atten;
      // 真实镜面高光反射条纹（朝向相机拉出真实雨后灯影光柱，复刻图 1/2 湿石板精髓！）
      vec3 L = normalize(toLight);
      vec3 H = normalize(L + viewDirW);
      float spec = pow(max(dot(wetN, H), 0.0), mix(16.0, 72.0, pPuddle));
      warmSpec += spec * atten * (0.45 + 1.45 * pPuddle);
    }
  }
  vec3 wetMirror = vec3(1.00, 0.68, 0.30) * (warmDiff * 0.13 + warmSpec * 0.68) * pGrout;
  vec3 skySheen = vec3(0.032, 0.068, 0.135) * fresnel * (0.25 + 0.75 * pPuddle) * pGrout;
  totalEmissiveRadiance += (wetMirror + skySheen) * uNightMix;
}`)},e.customProgramCacheKey=()=>"wet-granite-plaza-v8",e}function jn(s,t){const n="arch-foliage-night-v8";s.userData.__archNightPatched!==n&&(s.userData.__archNightPatched=n,s.roughness=.95,s.metalness=0,"envMapIntensity"in s&&(s.envMapIntensity=.22),s.onBeforeCompile=e=>{e.uniforms.uNightMix=t,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vFolPos;
varying vec3 vFolN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vFolPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vFolN = normalize(mat3(modelMatrix) * objectNormal);`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
varying vec3 vFolPos;
varying vec3 vFolN;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  float lowWarm = smoothstep(0.10, -0.80, vFolN.y) * exp(-max(0.0, vFolPos.y - 1.8) * 0.30);
  totalEmissiveRadiance += vec3(0.085, 0.052, 0.020) * lowWarm * uNightMix;
}`)},s.customProgramCacheKey=()=>n,s.needsUpdate=!0)}function Kn(s,t){const n="arch-pool-night-v9";s.userData.__archNightPatched!==n&&(s.userData.__archNightPatched=n,s.roughness=.04,s.metalness=.22,"envMapIntensity"in s&&(s.envMapIntensity=2.4),s.onBeforeCompile=e=>{e.uniforms.uNightMix=t,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vPoolPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vPoolPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
varying vec3 vPoolPos;`).replace("#include <color_fragment>",`#include <color_fragment>
if (uNightMix > 0.01) {
  // 深邃宝石蓝通透泳池夜水（清澈晶莹不发白、零荧光塑料感）
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.009, 0.036, 0.072), uNightMix);
}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (uNightMix > 0.01) {
  vec2 wp = vPoolPos.xz;
  float px = cos(wp.x * 1.15 + wp.y * 0.72) * 0.036 + sin(wp.x * 2.4 - wp.y * 1.6) * 0.016;
  float pz = sin(wp.x * 0.88 - wp.y * 1.25) * 0.036 + cos(wp.x * 1.9 + wp.y * 2.2) * 0.016;
  normal = normalize(mat3(viewMatrix) * normalize(vec3(px, 1.0, pz)));
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  vec2 wp = vPoolPos.xz;
  vec3 viewDirW = normalize(cameraPosition - vPoolPos);
  float grazing = 1.0 - clamp(viewDirW.y, 0.0, 1.0);
  float fresnel = 0.07 + 0.93 * pow(grazing, 3.2);
  float c1 = sin(wp.x * 0.95 + wp.y * 0.62);
  float c2 = cos(wp.x * 0.68 - wp.y * 1.12);
  float caustic = smoothstep(0.18, 0.92, 0.5 + 0.25 * c1 + 0.25 * c2);
  vec3 underwater = vec3(0.008, 0.034, 0.068) + vec3(0.008, 0.030, 0.056) * caustic;
  vec3 skyMirror = vec3(0.036, 0.078, 0.152) * fresnel;
  float edgeWarm = exp(-pow((wp.x + 68.0) / 18.0, 2.0) - pow((wp.y + 42.0) / 22.0, 2.0));
  vec3 warmShimmer = vec3(0.95, 0.68, 0.34) * edgeWarm * (0.05 + 0.07 * caustic) * (0.3 + 0.7 * fresnel);
  totalEmissiveRadiance += (underwater * (1.0 - fresnel * 0.38) + skyMirror + warmShimmer) * uNightMix;
}`)},s.customProgramCacheKey=()=>n,s.needsUpdate=!0)}function qn(s,t,n=9.2){const e=new O;e.name="campus-magnolia-lamps";const a=s.length;if(a===0)return e;const r=new go,i=new Re(.46,.64,1.45,10),l=new K({color:9399094,roughness:.3,metalness:.78,envMapIntensity:1.4}),o=new pe(i,l,a);o.frustumCulled=!1;const c=new Re(.15,.24,n,10),f=new K({color:14870510,roughness:.26,metalness:.36,envMapIntensity:1.3}),g=new pe(c,f,a);g.frustumCulled=!1;const v=new Re(.06,.06,2.2,6);v.rotateZ(Math.PI/2);const y=new K({color:13935690,roughness:.24,metalness:.85,envMapIntensity:1.5}),b=new pe(v,y,a*2);b.frustumCulled=!1;const z=new to(.48,10,8),P=new nt({color:16773836}),N=new pe(z,P,a*9);N.frustumCulled=!1;const C=new Ne(24,24);C.rotateX(-Math.PI/2);const E=new nt({map:t??void 0,color:16762480,transparent:!0,opacity:.42,blending:$t,depthWrite:!1}),I=new pe(C,E,a);I.frustumCulled=!1;const T=[[0,1,0,1.22],[.82,.36,0,.9],[-.82,.36,0,.9],[0,.36,.82,.9],[0,.36,-.82,.9],[.92,-.32,.92,.84],[-.92,-.32,.92,.84],[.92,-.32,-.92,.84],[-.92,-.32,-.92,.84]];for(let m=0;m<a;m++){const[x,u]=s[m];r.rotation.set(0,0,0),r.scale.set(1,1,1),r.position.set(x,.72,u),r.updateMatrix(),o.setMatrixAt(m,r.matrix),r.position.set(x,n*.5,u),r.updateMatrix(),g.setMatrixAt(m,r.matrix),r.position.set(x,n+.1,u),r.rotation.set(0,0,0),r.updateMatrix(),b.setMatrixAt(m*2,r.matrix),r.rotation.set(0,Math.PI/2,0),r.updateMatrix(),b.setMatrixAt(m*2+1,r.matrix),r.rotation.set(0,0,0);for(let W=0;W<9;W++){const[w,L,H,X]=T[W];r.position.set(x+w,n+L,u+H),r.scale.setScalar(X),r.updateMatrix(),N.setMatrixAt(m*9+W,r.matrix)}r.scale.set(1,1,1),r.position.set(x,.3,u),r.updateMatrix(),I.setMatrixAt(m,r.matrix)}return o.instanceMatrix.needsUpdate=!0,g.instanceMatrix.needsUpdate=!0,b.instanceMatrix.needsUpdate=!0,N.instanceMatrix.needsUpdate=!0,I.instanceMatrix.needsUpdate=!0,e.add(o,g,b,N,I),e}function On(s){const t=new O;if(t.name="campus-stadium-floodlights",!s.length)return t;const n=vo([[0,"rgba(218, 240, 255, 0.34)"],[.42,"rgba(176, 222, 255, 0.12)"],[1,"rgba(140, 200, 255, 0.0)"]]),e=s.length*4,a=new go,r=new Re(.24,.38,19.5,6),i=new K({color:3491420,roughness:.42,metalness:.62,envMapIntensity:1.2}),l=new pe(r,i,e);l.frustumCulled=!1;const o=new M(2.6,1,.9),c=new nt({color:15398655}),f=new pe(o,c,e);f.frustumCulled=!1;const g=new Ne(1,1);g.rotateX(-Math.PI/2);const v=new nt({map:n??void 0,color:14217215,transparent:!0,opacity:.32,blending:$t,depthWrite:!1}),y=new pe(g,v,s.length);y.frustumCulled=!1;let b=0;for(let z=0;z<s.length;z++){const P=s[z],N=[[P.cx-P.halfW,P.cz-P.halfD],[P.cx+P.halfW,P.cz-P.halfD],[P.cx-P.halfW,P.cz+P.halfD],[P.cx+P.halfW,P.cz+P.halfD]];for(const[C,E]of N)a.rotation.set(0,0,0),a.scale.set(1,1,1),a.position.set(C,9.75,E),a.updateMatrix(),l.setMatrixAt(b,a.matrix),a.position.set(C,19.8,E),a.rotation.set(0,Math.atan2(P.cx-C,P.cz-E),0),a.updateMatrix(),f.setMatrixAt(b,a.matrix),b+=1;a.rotation.set(0,0,0),a.position.set(P.cx,.36,P.cz),a.scale.set(P.halfW*2.35,1,P.halfD*2.35),a.updateMatrix(),y.setMatrixAt(z,a.matrix)}return l.instanceMatrix.needsUpdate=!0,f.instanceMatrix.needsUpdate=!0,y.instanceMatrix.needsUpdate=!0,t.add(l,f,y),t}function Qn(s){const t=[];for(let n=0;n+19<s.count;n+=20){const e=(s.getX(n)+s.getX(n+2))*.5,a=s.getY(n),r=(s.getZ(n)+s.getZ(n+2))*.5;t.push([e,a,r])}return t}function Mn(s,t,n=1){if(!t.length)return;const e=new Ce;for(const a of[!1,!0]){const r=new _o({name:a?"kaiyuan-lamp-halo":"kaiyuan-light-pool",transparent:!0,depthWrite:!1,blending:$t,uniforms:{uSize:{value:n}},defines:a?{HALO:1}:{},vertexShader:`
        varying vec2 vPoint;
        uniform float uSize;
        void main() {
          vPoint = position.xy * 2.0;
          vec4 center = modelViewMatrix * instanceMatrix[3];
          #ifdef HALO
            // 近处灯晕按米缩放，远处维持可见的小光点。
            center.xy += vPoint * (2.8 * uSize + max(-center.z, 0.) * .0035);
            center.z += .32;
            gl_Position = projectionMatrix * center;
          #else
            gl_Position = projectionMatrix * modelViewMatrix *
              (instanceMatrix[3] + vec4(vPoint.x*12.0*uSize,0.,vPoint.y*12.0*uSize,0.));
          #endif
        }`,fragmentShader:`
        varying vec2 vPoint;
        void main() {
          float r = dot(vPoint, vPoint);
          #ifdef HALO
            vec3 energy = vec3(1.,.74,.39) * (.34 * exp(-5.5*r) + .93 * exp(-88.*r));
          #else
            vec3 energy = vec3(1.,.68,.34) * (.22 * exp(-4.6*r) + .125 * exp(-13.*r));
          #endif
          gl_FragColor = vec4(energy, 1. - smoothstep(.68,1.,r));
        }`}),i=new pe(new Ne,r,t.length);t.forEach(([l,o,c],f)=>i.setMatrixAt(f,e.makeTranslation(l,a?o:.24,c))),i.layers.set(1),i.frustumCulled=!1,i.renderOrder=a?5:2,s.add(i)}}function no(s,t,n){const e=[],a=[],r=[],i=[],l=[[-.5,-.5,0,0],[.5,-.5,1,0],[.5,.5,1,1],[-.5,-.5,0,0],[.5,.5,1,1],[-.5,.5,0,1]],o=new Ut,c=new Vt,f=new $e,g=new $e;for(let y=0;y<s.length;y++){const b=s[y],z=b.height??b.size,P=b.roll??y*37%10*.12-.5;o.set(b.tilt,b.yaw,P,"YXZ"),c.setFromEuler(o);for(let N=0;N<6;N++){const[C,E,I,T]=l[N];f.set(C*b.size,E*z,0).applyQuaternion(c),f.x+=b.x,f.y+=b.y,f.z+=b.z,e.push(f.x,f.y,f.z),r.push(I,T),g.set(f.x,(f.y-t)*1.15,f.z).normalize(),a.push(g.x,g.y,g.z);const m=Math.min(1,Math.hypot(f.x,(f.y-t)*.9,f.z)/n),x=Do.clamp((f.y-(t-n))/(n*2),0,1),u=.36+.42*m+.28*x,W=.92+.16*Math.sin(y*2.7+N*.4);i.push(u*W,u*W,u*W*.92)}}const v=new en;return v.setAttribute("position",new Jt(e,3)),v.setAttribute("normal",new Jt(a,3)),v.setAttribute("uv",new Jt(r,2)),v.setAttribute("color",new Jt(i,3)),v}function Jn(){const s=[];for(let t=0;t<3;t++)s.push({x:0,y:5.35,z:0,size:5.1,yaw:t*Math.PI/3,tilt:.14});for(let t=0;t<7;t++){const n=t*2.39996,e=1.15+t%2*.52;s.push({x:Math.cos(n)*e,y:4.8+Math.sin(t*3.1)*.6,z:Math.sin(n)*e,size:4.35+t%3*.38,yaw:n+.6,tilt:t%2===0?.48:-.42})}for(let t=0;t<4;t++){const n=t*Math.PI*2/4+.4,e=t===0?.18:.88;s.push({x:Math.cos(n)*e,y:6.38+(t===0?.46:.12),z:Math.sin(n)*e,size:4.2,yaw:n,tilt:1.1+t%2*.14})}return no(s,5.4,3.4)}function ea(s=2.35,t=1){const n=[],e=[{y:s,r:.92,count:4,size:3.45},{y:s+1.45*t,r:.68,count:3,size:2.95},{y:s+2.9*t,r:.44,count:3,size:2.4},{y:s+4.35*t,r:.14,count:2,size:1.8}];let a=0;for(const r of e)for(let i=0;i<r.count;i++){const l=i/r.count*Math.PI*2+a*.72;n.push({x:Math.cos(l)*r.r,y:r.y,z:Math.sin(l)*r.r,size:r.size,yaw:l+.4,tilt:.56+a%2*.34}),a++}return no(n,s+2.2*t,2.8)}function ta(){const s=[];for(let t=0;t<3;t++){const n=t*Math.PI*2/3;s.push({x:Math.cos(n)*.45,y:6.35,z:Math.sin(n)*.45,size:5.2,height:4.4,yaw:n,tilt:.96,roll:0})}for(let t=0;t<8;t++){const n=t/8*Math.PI*2+.22,e=1.65+t%2*.55;s.push({x:Math.cos(n)*e,y:4.45+t%2*.42,z:Math.sin(n)*e,size:3.45,height:5.2,yaw:n+Math.PI*.5,tilt:.14,roll:0})}return no(s,4.9,3.8)}function oa(){const s=[];for(let t=0;t<4;t++){const n=t*Math.PI/2+.35;s.push({x:Math.cos(n)*.42,y:.72,z:Math.sin(n)*.42,size:1.75,yaw:n,tilt:.36})}for(let t=0;t<2;t++){const n=t*1.4+.2;s.push({x:0,y:1.05,z:0,size:1.85,yaw:n,tilt:1.18})}return no(s,.75,1.35)}function na(s=3.2,t=.34){const n=[],e=(c,f,g,v,y,b,z=0,P=0)=>{const N=new Re(c,f,g,6,1),C=N.index?N.toNonIndexed():N;C!==N&&N.dispose();const E=new Ce().compose(new $e(v,y,b),new Vt().setFromEuler(new Ut(z,0,P,"YXZ")),new $e(1,1,1));C.applyMatrix4(E),n.push(C)},a=s*.72;e(t*.62,t*1.18,a,0,a*.5,0);const r=a*.88,i=s*.52,l=[[.44,.16],[-.36,.38],[-.24,-.44]];for(const[c,f]of l){const g=-Math.sin(f)*i*.42,v=Math.sin(c)*i*.42;e(t*.28,t*.5,i,g,r+i*.4,v,c,f)}const o=oo(n,!1);return n.forEach(c=>c.dispose()),o}function aa(s,t="broad"){const n=Je();if(!n)return;const e=t==="pine"?n.pineNeedleCard:t==="willow"?n.willowFrondCard:n.botanicalLeafCard;e&&(s.map=e,s.alphaTest=t==="willow"?.28:.34,s.side=gt,s.needsUpdate=!0)}function mo(s,t){s.roughness=.96,s.metalness=0,"envMapIntensity"in s&&(s.envMapIntensity=.14),s.customProgramCacheKey=()=>"kaiyuan-canopy-v4-sss",s.onBeforeCompile=n=>{n.uniforms.uNight=t,n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vFoliage;
varying vec3 vTreeCell;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vec4 treePoint = vec4(transformed, 1.);
        vec4 treeAnchor = vec4(0., 0., 0., 1.);
        #ifdef USE_INSTANCING
          treePoint = instanceMatrix * treePoint;
          treeAnchor = instanceMatrix * treeAnchor;
        #endif
        vFoliage = (modelMatrix * treePoint).xyz;
        vTreeCell = (modelMatrix * treeAnchor).xyz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uNight;
        varying vec3 vFoliage;
        varying vec3 vTreeCell;
        float leafHash(vec3 p) {
          p = fract(floor(p) * vec3(.1031,.1030,.0973));
          p += dot(p,p.yzx+33.33);
          return fract((p.x+p.y)*p.z);
        }`).replace("#include <color_fragment>",`#include <color_fragment>
        float fine = 1.0 - smoothstep(.15,.85,length(fwidth(vFoliage)));
        float leaf = mix(.5, leafHash(vFoliage * 2.8), fine);
        float shade = .70 + .44*leaf + .16*(leafHash(vFoliage * 1.1)-.5)*fine;
        // 确定性每棵树自然个体色相分化（春嫩绿 / 盛夏深翠 / 梧桐微暖绿；夜晚统一清透墨松绿）
        float treeTone = leafHash(vec3(floor(vTreeCell.x * 0.25), 3.0, floor(vTreeCell.z * 0.25)));
        vec3 daySpeciesTint = mix(vec3(.86, .98, .82), vec3(1.06, 1.02, .76), treeTone);
        vec3 nightSpeciesTint = mix(vec3(.58, .82, .64), vec3(.68, .88, .66), treeTone);
        vec3 leafTint = mix(daySpeciesTint, nightSpeciesTint, uNight);
        diffuseColor.rgb *= shade * leafTint;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        vec3 n = transformDirectionByInverseViewMatrix(normal, viewMatrix);
        float upward = .5 + .5 * n.y;
        float rim = 1. - abs(dot(normal, normalize(vViewPosition)));
        // 白天阳光穿透树叶的次表面散射（迎光顶缘清透暖绿，树心保留深荫层次）
        vec3 sunDir = normalize(vec3(-0.55, 0.74, 0.34));
        float backlit = pow(clamp(dot(n, sunDir) * 0.5 + 0.5, 0.0, 1.0), 1.6);
        vec3 daySSS = vec3(0.065, 0.102, 0.024) * (backlit * 0.72 + rim * 0.35) * (1.0 - uNight) * shade;
        // 夜间清冷月光顶冠青辉 + 克制路灯底部微暖边（绝不染成枯黄秋叶！）
        vec3 moon = vec3(.018,.040,.052) * (upward*upward + rim*.55);
        vec3 warm = vec3(.022,.015,.006) * (1.-upward) * smoothstep(1., 3.2, vFoliage.y) * (1. - smoothstep(3.5, 5.2, vFoliage.y));
        totalEmissiveRadiance += daySSS + (moon + warm) * uNight * shade;`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
        if (uNight > 0.01) {
          float tDist = length(cameraPosition - vFoliage);
          float tFog = (1.0 - exp(-max(0.0, tDist - 175.0) * 0.00105)) * 0.44 * uNight;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.064, 0.102, 0.165), tFog);
        }`)}}function sa(s){s.updateWorldMatrix(!0,!0);const t=new Ho,n=new tn,e=new Ce,a=[];s.traverse(l=>{if(!(l instanceof pe)||l.instanceColor||l.count<32)return;const o=l.instanceMatrix.array.slice();l.geometry.computeBoundingSphere();const c=[];for(let f=0;f<l.count;f++)l.getMatrixAt(f,e),e.premultiply(l.matrixWorld),c.push(l.geometry.boundingSphere.clone().applyMatrix4(e));l.frustumCulled=!1,l.instanceMatrix.setUsage(Jo),a.push(f=>{const g=l.instanceMatrix.array;let v=0;for(let y=0;y<c.length;y++)if(!(!f&&!t.intersectsSphere(c[y])&&(n.copy(c[y]),n.center.y=.3-n.center.y,!t.intersectsSphere(n)))){for(let b=0;b<16;b++)g[v*16+b]=o[y*16+b];v++}l.count=v,l.instanceMatrix.clearUpdateRanges(),v&&(l.instanceMatrix.addUpdateRange(0,v*16),l.instanceMatrix.needsUpdate=!0)})});const r=new Ce;let i=!0;return(l,o)=>{(o?i:!i&&r.equals(l))||(i=o,r.copy(l),t.setFromProjectionMatrix(l),a.forEach(c=>c(o)))}}const bn={kaiyuan:111320,xiyuan:110540},Sn=s=>111320*Math.cos(s*Math.PI/180);function Eo(s,t,n){const e=Sn(t[1]),a=s.length>1&&s[0][0]===s[s.length-1][0]&&s[0][1]===s[s.length-1][1]?s.length-1:s.length,r=[];for(let i=0;i<a;i++)r.push([(s[i][0]-t[0])*e,-(s[i][1]-t[1])*n]);return r}function Ao(s){let t=0;for(let n=0,e=s.length-1;n<s.length;e=n++)t+=s[e][0]*s[n][1]-s[n][0]*s[e][1];return t*.5}function po(s,t,n){let e=!1;for(let a=0,r=n.length-1;a<n.length;r=a++){const i=n[a][0],l=n[a][1],o=n[r][0],c=n[r][1];l>t!=c>t&&s<(o-i)*(t-l)/(c-l)+i&&(e=!e)}return e}function Cn(s,t,n,e){if(!po(s,t,n))return!1;for(const a of e)if(po(s,t,a))return!1;return!0}function zt(s,t,n,e,a,r,i,l,o,c=[]){const f=[[0,0],[-n,-e],[n,-e],[n,e],[-n,e],[-n,0],[n,0],[0,-e],[0,e]];for(const[g,v]of f){const y=s+g*a+v*i,b=t+g*r+v*l;if(!Cn(y,b,o,c))return!1}return!0}function Pn(s){if(s.length<3)return null;let t=null;for(let n=0;n<s.length;n++){const e=s[n],a=s[(n+1)%s.length],r=a[0]-e[0],i=a[1]-e[1],l=Math.hypot(r,i);if(l<2)continue;const o=r/l,c=i/l,f=-c,g=o;let v=1/0,y=-1/0,b=1/0,z=-1/0;for(const[E,I]of s){const T=E*o+I*c,m=E*f+I*g;T<v&&(v=T),T>y&&(y=T),m<b&&(b=m),m>z&&(z=m)}const P=y-v,N=z-b,C=P*N;if(!t||C<t.area){const E=(v+y)*.5,I=(b+z)*.5;t={cx:E*o+I*f,cz:E*c+I*g,w:P,d:N,ux:o,uz:c,vx:f,vz:g,yaw:Math.atan2(-c,o),area:C}}}if(!t)return null;if(t.d>t.w){const n=t.w;t.w=t.d,t.d=n;const e=t.ux,a=t.uz;t.ux=t.vx,t.uz=t.vz,t.vx=-e,t.vz=-a,t.yaw=Math.atan2(-t.uz,t.ux)}return t}function Nn(s,t,n,e,a,r,i=0,l=0){const o=new M(s,t,n),c=o.index?o.toNonIndexed():o;c!==o&&o.dispose();const f=new Ce,g=new Vt().setFromEuler(new Ut(l,i,0,"YXZ"));return f.compose(new $e(e,a,r),g,new $e(1,1,1)),c.applyMatrix4(f),c}function zn(s,t,n,e,a,r,i,l=0,o=0){const c=new Re(s,t,n,e),f=c.index?c.toNonIndexed():c;f!==c&&c.dispose();const g=new Ce,v=new Vt().setFromEuler(new Ut(0,l,o,"YXZ"));return g.compose(new $e(a,r,i),v,new $e(1,1,1)),f.applyMatrix4(g),f}function Ln(s,t,n,e){return s==="xiyuan"?new Set(["w-367116323","w-367116407","w-370032572","w-370032573","w-370032574","w-370032576","w-370032580","w-370032632","w-370032528","w-370032616"]).has(t)?null:t==="w-370032624"?5.23:t==="w-370032642"||t==="w-370032648"?9.45:t==="w-367116353"?18.65:e+.65:new Set(["r-14261355","b-953701612","b-953701618","w-1071038446","b-713711594","gongjiao-1","gongjiao-2","gongjiao-3","gongjiao-4","gongjiao-5","gongjiao-corridor"]).has(t)?null:t==="r-14295483"?23:e}function Vo(s,t,n,e){const a=new O;a.name=`${s}-arch-super-details`;const r={stone:[],darkMetal:[],steel:[],bronze:[],glass:[],warmGlow:[]},i=(m,x,u,W,w,L,H,X=0,ce=0)=>{r[m].push(Nn(x,u,W,w,L,H,X,ce))},l=(m,x,u,W,w,L,H,X,ce=0,me=0)=>{r[m].push(zn(x,u,W,w,L,H,X,ce,me))},o=bn[s],f=$o[s].buildings.features.filter(m=>{var x;return!((x=m.properties)!=null&&x.context)});for(const m of f){const x=m.properties;if(!x)continue;const u=Ln(s,x.id,x.category,x.height);if(u===null)continue;const W=m.geometry.type==="Polygon"?m.geometry.coordinates:m.geometry.coordinates[0],w=W==null?void 0:W[0];if(!w||w.length<4)continue;const L=Eo(w,t,o),H=((W==null?void 0:W.slice(1))??[]).filter(R=>R&&R.length>=4).map(R=>Eo(R,t,o)),X=Math.abs(Ao(L));if(X<65)continue;const ce=Pn(L);if(!ce)continue;const me=Ao(L)>=0?1:-1,Te=x.category==="dorm",ge=x.category==="teaching"||x.category==="lab"||x.category==="admin",se=x.category==="dining"||x.category==="bath",Ie=/^gongjiao-[1-5]$/.test(x.id);let He=0,Me=null;for(let R=0;R<L.length;R++){const G=L[R],Q=L[(R+1)%L.length],Z=Q[0]-G[0],D=Q[1]-G[1],A=Math.hypot(Z,D);if(A<1.8)continue;const Y=Z/A,B=D/A,te=B*me,Ve=-Y*me,oe=(G[0]+Q[0])*.5,ue=(G[1]+Q[1])*.5,ze=po(oe+te*.6,ue+Ve*.6,L),de=ze?-te:te,Le=ze?-Ve:Ve,We=Math.atan2(-B,Y);i("stone",A+.55,.38,.72,oe+de*.22,u-.14,ue+Le*.22,We);const qe=ge?.78:.62;if(i("darkMetal",A+.12,qe,.44,oe-de*.22,u+qe*.5,ue-Le*.22,We),i("stone",A+.28,.18,.58,oe-de*.22,u+qe+.08,ue-Le*.22,We),ge&&u>=16&&A>=14&&(i("stone",A+.32,.34,.42,oe+de*.16,4.25,ue+Le*.16,We),A>=22&&!Ie)){const Ue=Math.min(8,Math.floor(A/12.5)),De=A-5;for(let Ge=0;Ge<=Ue;Ge++){const je=Ue>0?Ge/Ue-.5:0,ve=oe+Y*(je*De)+de*.18,Oe=ue+B*(je*De)+Le*.18;i("stone",.56,u-4.8,.44,ve,4.4+(u-4.8)*.5,Oe,We)}}if(Te&&A>=22&&u>=14){const Ue=Math.min(18,Math.floor((A-4)/4.8)),De=A-4.8;for(let Ge=0;Ge<=Ue;Ge++){const je=Ue>0?Ge/Ue-.5:0,ve=oe+Y*(je*De)+de*.26,Oe=ue+B*(je*De)+Le*.26;i("stone",.28,u-4.2,.62,ve,3.8+(u-4.2)*.5,Oe,We)}i("stone",A-1.5,.22,.78,oe+de*.34,u-1.15,ue+Le*.34,We)}const at=A*(Le>.2?1.45:1);A>=16&&at>He&&(He=at,Me={mx:oe,mz:ue,nx:de,nz:Le,yaw:We,len:A})}if(Me&&(ge||se||Te&&ce.w>=48)&&x.name){const{mx:R,mz:G,nx:Q,nz:Z,yaw:D,len:A}=Me,Y=Math.min(A*.28,ge?11.8:se?12.6:7.8),B=ge?3.8:3.2,te=Te?3.85:4.45;i("bronze",Y,.38,B,R+Q*(B*.5),te,G+Z*(B*.5),D),i("glass",Y-.6,.14,B-.5,R+Q*(B*.5),te+.16,G+Z*(B*.5),D),i("warmGlow",Y-1,.14,.24,R+Q*(B-.2),te-.22,G+Z*(B-.2),D);const Ve=Math.cos(D),oe=-Math.sin(D);for(const ue of[-1,1]){const ze=ue*(Y*.44);i("stone",.55,te,.55,R+Ve*ze+Q*(B-.45),te*.5,G+oe*ze+Z*(B-.45),D)}i("stone",Y+1.4,.34,B+1.2,R+Q*((B+1.2)*.5),.17,G+Z*((B+1.2)*.5),D)}if(s==="kaiyuan")continue;const{cx:J,cz:re,w:ie,d:fe,ux:le,uz:ee,vx:be,vz:Pe,yaw:j}=ce;if(!(X<210||fe<8.2))if(Te){const R=Math.min(7.2,ie*.13),G=Math.min(5.2,fe*.44);for(const Z of ie>=42?[-.28,.28]:[0]){const D=J+le*(ie*Z),A=re+ee*(ie*Z);zt(D,A,R*.5+.9,G*.5+.9,le,ee,be,Pe,L,H)&&(i("stone",R,2.35,G,D,u+1.18,A,j),i("darkMetal",R+.65,.32,G+.65,D,u+2.48,A,j),i("warmGlow",R*.68,.24,G+.08,D,u+1.85,A,j))}const Q=ie>=65?[-.36,-.12,.12,.36]:ie>=38?[-.14,.14]:[0];for(const Z of Q){if(ie>=42&&Math.abs(Math.abs(Z)-.28)<.07)continue;const D=J+le*(ie*Z),A=re+ee*(ie*Z),Y=Math.min(9.5,ie*.16),B=Math.min(3.4,fe*.34);zt(D,A,Y*.5+1.2,B*.5+1.2,le,ee,be,Pe,L,H)&&(i("darkMetal",Y,.18,B,D,u+.86,A,j,.44),l("steel",.36,.36,Y*.92,8,D-be*(B*.36),u+1.48,A-Pe*(B*.36),j,Math.PI/2))}}else if(ge||se){const R=Math.min(ie*.44,Ie?38:se?28:32),G=Math.min(fe*.34,se?9.2:6.4);if(R>=10&&G>=3.2&&zt(J,re,R*.5+1.4,G*.5+1.4,le,ee,be,Pe,L,H)){i("darkMetal",R,.95,G,J,u+.48,re,j),i("warmGlow",R-.6,.36,G+.08,J,u+.62,re,j);const D=G*.54,A=.32;for(const B of[-1,1]){const te=B*(G*.25);i("glass",R-.3,.14,D,J+be*te,u+1.28,re+Pe*te,j,B*A)}i("bronze",R+.2,.26,.28,J,u+1.72,re,j);const Y=Math.max(4,Math.min(9,Math.round(R/4.2)));for(let B=0;B<=Y;B++){const te=(B/Y-.5)*R;i("bronze",.22,.88,G+.16,J+le*te,u+1.24,re+ee*te,j)}}const Q=Math.min(8.2,ie*.14),Z=Math.min(6,fe*.36);for(const D of[-1,1]){const A=J+le*(D*ie*.33),Y=re+ee*(D*ie*.33);if(zt(A,Y,Q*.5+1.2,Z*.5+1.2,le,ee,be,Pe,L,H)){i("stone",Q,2.55,Z,A,u+1.28,Y,j),i("darkMetal",Q+.72,.34,Z+.72,A,u+2.68,Y,j);const B=A-le*(D*(Q*.68)),te=Y-ee*(D*(Q*.68));zt(B,te,2.2,1.8,le,ee,be,Pe,L,H)&&(i("steel",2.8,1.35,2.2,B,u+.68,te,j),i("bronze",2.9,.22,2.3,B,u+1.38,te,j))}}}else{const R=Math.min(7,ie*.24),G=Math.min(5.2,fe*.38);zt(J,re,R*.5+1.2,G*.5+1.2,le,ee,be,Pe,L,H)&&(i("stone",R,1.95,G,J,u+.98,re,j),i("darkMetal",R+.55,.28,G+.55,J,u+2.06,re,j))}}const g=new K({color:10787982,roughness:.85,metalness:0,envMapIntensity:.28});yn(g,e,{style:"stone",warmStrength:.24,isLandmark:!1,eaveHeight:22});const v=new K({color:2897994,roughness:.68,metalness:.12,envMapIntensity:.56});wo(v,e,{isPitched:!1,isLandmark:!1});const y=new K({color:8295597,roughness:.26,metalness:.82,envMapIntensity:2.1}),b=new K({color:4732456,roughness:.36,metalness:.68,envMapIntensity:1.35}),z=new K({color:1781834,emissive:9396786,emissiveIntensity:n?.34:0,roughness:.08,metalness:.24,envMapIntensity:2.2}),P=new nt({color:16765058,transparent:!0,opacity:.68,toneMapped:!1}),N={stone:g,darkMetal:v,steel:y,bronze:b,glass:z,warmGlow:P},C=[],E=Object.values(N);let I=null;for(const m of Object.keys(r)){const x=r[m];if(!x.length)continue;const u=oo(x,!1);for(const w of x)w.dispose();if(!u)continue;C.push(u);const W=new d(u,N[m]);W.name=`${s}-detail-${m}`,W.castShadow=m==="stone"||m==="darkMetal",W.receiveShadow=m!=="warmGlow",W.layers.set(2),W.frustumCulled=!0,m==="warmGlow"&&(W.visible=n,I=W),a.add(W)}const T=m=>{I&&(I.visible=m),z.emissiveIntensity=m?.34:0,z.color.setHex(m?1781834:8300488),y.color.setHex(m?8295597:12634836)};return T(n),{group:a,applyDark:T,dispose(){C.forEach(m=>m.dispose()),E.forEach(m=>m.dispose())}}}function ot(s,t=.92){return new nt({color:s,transparent:t<1,opacity:t,toneMapped:!1})}function ra(s,t,n){const e=new O;e.name="kaiyuan-hero-architecture";const a=[],r=[],i=[],l=[],o=p=>(a.push(p),p),c=p=>(r.push(p),p),f=Je(),g=vo(),v=c(new K({color:10656396,map:(f==null?void 0:f.stoneAlbedo)??null,normalMap:(f==null?void 0:f.stoneNormal)??null,normalScale:new pt(1.1,1.1),emissive:3023896,emissiveIntensity:.12,roughness:.86,metalness:0,envMapIntensity:.28}));l.push({mat:v,day:13157044,night:10656396,nightEmissive:.12});const y=c(new K({color:2700098,emissive:0,emissiveIntensity:0,roughness:.7,metalness:.08,envMapIntensity:.56}));wo(y,t,{isPitched:!1,isLandmark:!0}),l.push({mat:y,day:4937059,night:2700098,nightEmissive:0});const b=c(new K({color:4863784,emissive:2234125,emissiveIntensity:.08,roughness:.34,metalness:.72,envMapIntensity:1.45}));l.push({mat:b,day:6441011,night:4863784,nightEmissive:.08});const z=c(new K({color:7765900,map:(f==null?void 0:f.stoneAlbedo)??null,normalMap:(f==null?void 0:f.stoneNormal)??null,normalScale:new pt(.92,.92),emissive:2104086,emissiveIntensity:.09,roughness:.8,metalness:0,envMapIntensity:.32}));l.push({mat:z,day:13157303,night:7765900,nightEmissive:.09});const P=c(new K({color:5006914,roughness:.96,metalness:0,envMapIntensity:.14}));mo(P,t),l.push({mat:P,day:4554050,night:5006914,nightEmissive:0});const N=c(new K({color:11840154,map:(f==null?void 0:f.rotundaRelief)??null,normalMap:(f==null?void 0:f.stoneNormal)??null,normalScale:new pt(1.02,1.02),emissive:6705726,emissiveIntensity:.28,roughness:.86,metalness:0,envMapIntensity:.3}));l.push({mat:N,day:13946040,night:11840154,nightEmissive:.28}),N.emissiveMap=(f==null?void 0:f.rotundaRelief)??null;const C=c(ot(16766088,.88)),E=c(ot(16759900,.72)),I=c(ot(16763256,.34)),T=c(new K({color:1451064,emissive:10382898,emissiveIntensity:.24,roughness:.2,metalness:.32,transparent:!0,opacity:.82,envMapIntensity:1.2})),m=new O;m.name="kaiyuan-library-hero-crown",m.position.set(-67.37,0,-602.02),m.rotation.y=Math.atan2(26.19,143.67);const x=150.2,u=115.6,W=(p,k,V,F,U,_)=>{const he=V*.5-28.07,ye=V*.5-28.07,Se=new d(o(new M(k,F,he)),_);Se.position.set(0,p,-V*.5+he*.5);const _e=new d(o(new M(k,F,ye)),_);_e.position.set(0,p,V*.5-ye*.5);const Et=new d(o(new M(U,F,56.14)),_);Et.position.set(-k*.5+U*.5,p,0);const At=new d(o(new M(U,F,56.14)),_);At.position.set(k*.5-U*.5,p,0);for(const Nt of[Se,_e,Et,At])Nt.frustumCulled=!1,m.add(Nt)};W(31.55,x+2,u+2,.95,22.8,v),W(33.05,x+5.2,u+5.2,1.05,24.8,v),W(34.55,x+8,u+8,.92,26,y);const w=new go,L=1.45,H=x+8.3,X=u+8.3,ce=new d(o(new M(H,.48,L)),v);ce.position.set(0,35.22,-X*.5+L*.5);const me=new d(o(new M(H,.48,L)),v);me.position.set(0,35.22,X*.5-L*.5);const Te=new d(o(new M(L,.48,X-L*2)),v);Te.position.set(-H*.5+L*.5,35.22,0);const ge=new d(o(new M(L,.48,X-L*2)),v);ge.position.set(H*.5-L*.5,35.22,0),m.add(ce,me,Te,ge);const se=107.6,Ie=57.2,He=new d(o(new M(se,.56,1.35)),v);He.position.set(0,35.18,-Ie*.5);const Me=new d(o(new M(se,.56,1.35)),v);Me.position.set(0,35.18,Ie*.5);const J=new d(o(new M(1.35,.56,Ie)),v);J.position.set(-se*.5,35.18,0);const re=new d(o(new M(1.35,.56,Ie)),v);re.position.set(se*.5,35.18,0),m.add(He,Me,J,re);const ie=o(new M(.68,28.4,.96)),fe=new pe(ie,v,24);fe.frustumCulled=!1;for(let p=0;p<24;p++){const k=-25.25+68*p/23;w.rotation.set(0,0,0),w.scale.set(1,1,1),w.position.set(k,16.4,u*.5),w.updateMatrix(),fe.setMatrixAt(p,w.matrix)}fe.instanceMatrix.needsUpdate=!0,m.add(fe);const le=new d(o(new M(2.1,25.5,2.4)),v);le.position.set(-55.96,15.8,u*.5-.15);const ee=new d(o(new M(2.1,25.5,2.4)),v);ee.position.set(-26.56,15.8,u*.5-.15);const be=new d(o(new M(31.5,2.2,2.4)),v);be.position.set(-41.26,28.2,u*.5-.15),m.add(le,ee,be);const Pe=o(new M(.85,1.38,3.8)),j=22,R=14,G=new pe(Pe,v,(j+R)*2);G.frustumCulled=!1;const Q=o(new M(3.8,.18,1.2)),Z=new pe(Q,C,j-1);Z.frustumCulled=!1;let D=0;for(let p=0;p<j;p++){const k=-x*.47+x*.94*p/(j-1);if(w.scale.set(1,1,1),w.rotation.set(0,0,0),w.position.set(k,32.1,u*.5+1.25),w.updateMatrix(),G.setMatrixAt(D++,w.matrix),w.position.set(k,32.1,-u*.5-1.25),w.updateMatrix(),G.setMatrixAt(D++,w.matrix),p<j-1){const V=-x*.47+x*.94*(p+1)/(j-1);w.position.set((k+V)*.5,31.12,u*.5+1.1),w.updateMatrix(),Z.setMatrixAt(p,w.matrix)}}for(let p=0;p<R;p++){const k=-u*.44+u*.88*p/(R-1);w.scale.set(1,1,1),w.rotation.set(0,Math.PI/2,0),w.position.set(-x*.5-1.25,32.1,k),w.updateMatrix(),G.setMatrixAt(D++,w.matrix),w.position.set(x*.5+1.25,32.1,k),w.updateMatrix(),G.setMatrixAt(D++,w.matrix)}G.instanceMatrix.needsUpdate=!0,Z.instanceMatrix.needsUpdate=!0,m.add(G);const A=106,Y=28.25;T.transparent=!1,T.opacity=1,T.roughness=.13,T.metalness=.48,T.envMapIntensity=.85,T.customProgramCacheKey=()=>"ky-lib-atrium-glass-v2",T.onBeforeCompile=p=>{p.uniforms.uNight=t,p.vertexShader=p.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vPane;
varying vec3 vSkyWPos;
varying vec3 vSkyWNorm;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vPane = uv * vec2(20.,8.);
vSkyWPos = (modelMatrix * vec4(transformed, 1.)).xyz;
vSkyWNorm = normalize(mat3(modelMatrix) * objectNormal);`),p.fragmentShader=p.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNight;
varying vec2 vPane;
varying vec3 vSkyWPos;
varying vec3 vSkyWNorm;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        vec2 cell = floor(vPane);
        float pane = fract(52.982 * fract(dot(cell,vec2(.06711,.00584))));
        vec2 edge = abs(fract(vPane) - .5);
        float frame = 1. - smoothstep(.444,.498,max(edge.x,edge.y));
        vec3 vw = normalize(cameraPosition - vSkyWPos);
        float fresnel = 0.08 + 0.92 * pow(1. - abs(dot(normalize(vSkyWNorm), vw)), 3.2);
        float wash = .3 + .23*smoothstep(.52,1.,pane) + .32*sin(cell.x*.7+cell.y*.15);
        vec3 light = mix(vec3(.012,.036,.065),vec3(.157,.066,.02),wash);
        vec3 daySkyTint = mix(vec3(.18,.34,.52), vec3(.62,.80,.96), clamp(fresnel * 1.15, 0., 1.));
        totalEmissiveRadiance = frame * (light * uNight + mix(daySkyTint * (0.28 + 0.42 * fresnel), vec3(.035,.076,.12)*fresnel, uNight));
        diffuseColor.rgb = mix(vec3(.14,.16,.19), mix(vec3(.10,.18,.28), vec3(.06,.11,.18), uNight) * (.76 + .28*pane), frame);
      `)};const B=o(new Ne(A,Y)),te=o(new M(.33,Y,.55)),Ve=o(new M(A,.29,.38));for(const p of[-1,1]){const k=new O,V=Math.atan2(3.2,28.07);k.rotation.x=-Math.PI/2+p*V,k.position.set(0,31.86,p*14.035),k.add(new d(B,T));const F=new pe(te,b,11);for(let _=0;_<=10;_++)F.setMatrixAt(_,new Ce().makeTranslation(A*(_/10-.5),0,.18));const U=new pe(Ve,b,5);for(let _=0;_<=4;_++)U.setMatrixAt(_,new Ce().makeTranslation(0,Y*(_/4-.5),.15));k.add(F,U),k.traverse(_=>{_ instanceof d&&_.layers.set(2)}),m.add(k)}const oe=new O;oe.add(Z);const ue=[[0,32.48,u*.5+2.4,x+4.8,.42],[0,31.02,-u*.5-.9,x+2,.5],[-x*.5-.9,31.02,0,.5,u+2],[x*.5+.9,31.02,0,.5,u+2]];for(const[p,k,V,F,U]of ue){const _=new d(o(new M(F,.3,U)),C);_.position.set(p,k,V),_.frustumCulled=!1,oe.add(_)}const ze=new d(o(new M(116,2.05,12.6)),z);ze.position.set(-8.76,1.05,56.3),m.add(ze);const de=-39.96,Le=c(new K({color:2378339,emissive:16759138,roughness:.14,metalness:.36,envMapIntensity:1.25})),We=new d(o(new M(23,6.1,.45)),Le);We.position.set(de,5.13,57.89),m.add(We);const qe=new d(o(new M(30,.74,8.5)),b);qe.position.set(de,8.65,60.35),m.add(qe);const at=new d(o(new M(29.5,.18,.22)),C);at.position.set(de,8.44,64.68),oe.add(at);const Ue=new pe(o(new M(.78,6.35,.78)),v,4);for(const[p,k]of[-13.8,-6.9,6.9,13.8].entries())Ue.setMatrixAt(p,new Ce().makeTranslation(de+k,5.18,62.15));m.add(Ue);const De=new pe(o(new M(.22,6.1,.32)),b,13);for(let p=0;p<=12;p++)De.setMatrixAt(p,new Ce().makeTranslation(de-11.5+p*23/12,5.13,58.25));m.add(De);const Ge=new d(o(new M(10.9,17.6,.64)),b);Ge.position.set(de,17.55,54.25),m.add(Ge);const je=new pe(o(new M(.22,17.5,.4)),b,14);for(let p=0;p<14;p++){const k=p<7?-1:1;je.setMatrixAt(p,new Ce().makeTranslation(de+k*(2.85+p%7*.42),17.55,54.63))}m.add(je);let ve;if(typeof document<"u"){const p=document.createElement("canvas");p.width=160,p.height=512;const k=p.getContext("2d");if(k){k.fillStyle="#fff0be",k.font="bold 128px KaiTi, STKaiti, serif",k.textAlign="center",k.textBaseline="middle",Array.from("图书馆").forEach((U,_)=>k.fillText(U,80,92+_*164)),ve=new ht(p),ve.colorSpace=Wt;const V=c(new nt({map:ve,toneMapped:!1,transparent:!0,depthWrite:!1})),F=new d(o(new Ne(4.3,14.7)),V);F.position.set(de,17.55,54.61),m.add(F)}}for(let p=0;p<5;p++){const k=116+p*2.2,V=u*.5+5.45+p*1.45,F=1.9-p*.37,U=new d(o(new M(k,.4,1.55)),z);if(U.position.set(-8.76,F,V),U.frustumCulled=!1,m.add(U),p%2===0){const _=new d(o(new M(k-2,.095,.16)),E);_.position.set(-8.76,F+.07,V+.8),_.frustumCulled=!1,oe.add(_)}}const Oe=c(n.surface("granite",t,{feather:!0,sheenBoost:1.15})),st=new d(o(new Ne(174,46)),Oe);st.rotation.x=-Math.PI/2,st.position.set(-6.76,.16,u*.5+28.65),m.add(st),n.register(st);const Xt=o(new Bo(1,1));for(const p of[-1,1]){const k=p<0?-74.76:57.24,V=new d(o(new M(22.6,.36,4.1)),z);V.position.set(k,.22,u*.5+14.15),V.frustumCulled=!1;const F=new d(o(new M(21.6,.92,3.3)),P);F.position.set(k,.78,u*.5+14.15),F.castShadow=!0,F.receiveShadow=!0,F.frustumCulled=!1,m.add(V,F);for(const U of[-6.5,0,6.5]){const _=new d(Xt,P);_.scale.set(1.65,.92,1.45),_.position.set(k+U,1.05,u*.5+17.45),_.rotation.y=U*.6+p,_.castShadow=!0,_.frustumCulled=!1,m.add(_)}}const lt=61.55,ct=42,wt=new d(o(new Re(15.45,13.72,21.2,64,1,!0)),N);wt.position.set(lt,16.9,ct),wt.frustumCulled=!1,m.add(wt);const Rt=[[7.2,13.95],[13.6,14.48],[20,15.02],[26.4,15.56]];for(const[p,k]of Rt){const V=new d(o(new mt(k,.25,8,64)),b);V.rotation.x=Math.PI/2,V.position.set(lt,p,ct),V.frustumCulled=!1,m.add(V);const F=new d(o(new mt(k+.08,.13,6,64)),C);F.rotation.x=Math.PI/2,F.position.set(lt,p-.36,ct),F.frustumCulled=!1,oe.add(F)}const Fe=new d(o(new Re(16.1,15.65,1.45,48)),y);Fe.position.set(lt,28,ct),Fe.frustumCulled=!1,m.add(Fe),i.push(oe),m.add(oe),e.add(m);const ft=new O;ft.name="kaiyuan-qinhu-bridges-lamps";const Zt=[{cx:95.7,cz:-477.89,len:46.08,halfW:4.15,yaw:.169,rise:2.03},{cx:71.83,cz:-474.44,len:44.79,halfW:4.15,yaw:.177,rise:1.96}],ut=o(new M(.65,2.2,.65)),Tt=o(new to(.42,8,6)),Yt=c(ot(16767628,1)),jt=o(new Ne(7.6,8.4));jt.rotateX(-Math.PI/2);const Kt=c(new nt({map:g??void 0,color:16760420,transparent:!0,opacity:.22,blending:$t,depthWrite:!1})),xt=6,yt=Zt.length*xt*2,Xe=new pe(ut,v,yt),Mt=new pe(Tt,Yt,yt),Ze=new pe(jt,Kt,yt);Xe.frustumCulled=!1,Mt.frustumCulled=!1,Ze.layers.set(1);let et=0;for(const p of Zt){const k=Math.cos(p.yaw),V=Math.sin(p.yaw);for(const F of[-1,1])for(let U=0;U<xt;U++){const _=-p.len*.44+p.len*.88*U/(xt-1),he=F*p.halfW,ye=p.cx+he*k+_*V,Se=p.cz-he*V+_*k;w.rotation.set(0,p.yaw,0),w.scale.set(1,1,1);const _e=.18+p.rise*(1-(2*_/p.len)**2);w.position.set(ye,_e+1.08,Se),w.updateMatrix(),Xe.setMatrixAt(et,w.matrix),w.position.set(ye,_e+2.44,Se),w.updateMatrix(),Mt.setMatrixAt(et,w.matrix),w.rotation.set(Math.atan(8*p.rise*_/(p.len*p.len)),p.yaw,0,"YXZ"),w.position.set(ye-F*1.1*k,_e+.06,Se+F*1.1*V),w.updateMatrix(),Ze.setMatrixAt(et,w.matrix),et+=1}}Xe.instanceMatrix.needsUpdate=!0,Mt.instanceMatrix.needsUpdate=!0,Ze.instanceMatrix.needsUpdate=!0,ft.add(Xe);const rt=new O;rt.add(Mt,Ze),i.push(rt),ft.add(rt),e.add(ft);const it=new O,tt=new O,ke=c(new K({color:8164012,roughness:.26,metalness:.82,envMapIntensity:2.15}));l.push({mat:ke,day:12766422,night:8164012,nightEmissive:0});const bt=new O;bt.position.set(-211.2,26.6,-551.81);const St=new O;St.position.set(-211.2,26.6,-551.81);const Ct=new d(o(new mt(27.8,.72,10,48)),v);Ct.rotation.x=Math.PI/2,Ct.position.y=.2;const h=new d(o(new mt(21.6,.55,8,48)),b);h.rotation.x=Math.PI/2,h.position.y=.65;const S=new d(o(new Re(16.8,21.5,2.4,36)),y);S.position.y=1.6;const $=new d(o(new Re(10.2,16.5,1.9,36)),T);$.position.y=3.55;const q=new d(o(new Re(7.2,10.2,.95,32)),ke);q.position.y=4.9,bt.add(Ct,h,S,$,q);const ae=o(new M(.36,.42,18.5)),we=new pe(ae,ke,24);for(let p=0;p<24;p++){const k=p/24*Math.PI*2;w.position.set(Math.sin(k)*14.2,2.65,Math.cos(k)*14.2),w.rotation.set(-.22,k,0,"YXZ"),w.scale.set(1,1,1),w.updateMatrix(),we.setMatrixAt(p,w.matrix)}we.instanceMatrix.needsUpdate=!0,bt.add(we);const ne=new d(o(new mt(28,.22,6,48)),C);ne.rotation.x=Math.PI/2,ne.position.y=-.35;const Ye=new d(o(new mt(16.9,.2,6,36)),I);Ye.rotation.x=Math.PI/2,Ye.position.y=2.75,St.add(ne,Ye),it.add(bt),tt.add(St),((p,k,V,F,U,_,he,ye)=>{const Se=new O;Se.position.set(p,V,k),Se.rotation.y=_;const _e=new O;_e.position.copy(Se.position),_e.rotation.copy(Se.rotation);const Et=new d(o(new M(.95,.85,U+.8)),v);Et.position.set(-F*.5,.3,0);const At=new d(o(new M(.95,.85,U+.8)),v);At.position.set(F*.5,.3,0),Se.add(Et,At);const Nt=6;for(let Ft=0;Ft<ye;Ft++){const Ot=(Ft/(ye-1)-.5)*(U*.86);for(let Qt=0;Qt<Nt;Qt++){const so=-1+2*Qt/Nt,ro=-1+2*(Qt+1)/Nt,io=so*(F*.49),lo=ro*(F*.49),co=he*(1-so*so)+.35,fo=he*(1-ro*ro)+.35,jo=Math.hypot(lo-io,fo-co),Ko=Math.atan2(fo-co,lo-io),uo=new d(o(new M(jo+.25,.72,.68)),ke);uo.position.set((io+lo)*.5,(co+fo)*.5,Ot),uo.rotation.z=Ko,Se.add(uo)}}const ko=new d(o(new M(2.4,.48,U*.88)),y);ko.position.y=he+.58,Se.add(ko);for(const Ft of[-F*.22,F*.22]){const Ot=new d(o(new M(.42,.16,U*.84)),I);Ot.position.set(Ft,he*.78+.35,0),_e.add(Ot)}it.add(Se),tt.add(_e)})(-700.02,148.71,20.2,50.6,88,33.11*Math.PI/180,4.4,7);const xe=new O;xe.position.set(151.05,17.42,496.54),xe.rotation.y=Math.atan2(9.92,64.24);const It=new O;It.position.copy(xe.position),It.rotation.copy(xe.rotation);const xo=new d(o(new M(.55,.72,65.4)),ke);xo.position.set(10.55,-.32,0);const yo=new d(o(new M(.55,.72,65.4)),ke);yo.position.set(-10.55,-.32,0);const Mo=new d(o(new M(21.4,.72,.55)),ke);Mo.position.set(0,-.32,-32.55);const bo=new d(o(new M(21.4,.72,.55)),ke);bo.position.set(0,-.32,32.55);const So=new d(o(new M(19.6,.24,63.4)),v);So.position.set(0,.14,0),xe.add(xo,yo,Mo,bo,So);const ao=6;for(let p=0;p<7;p++){const k=(p/6-.5)*61.6;for(let V=0;V<ao;V++){const F=-1+2*V/ao,U=-1+2*(V+1)/ao,_=F*10.2,he=U*10.2,ye=2.15*(1-F*F)+.18,Se=2.15*(1-U*U)+.18,_e=new d(o(new M(Math.hypot(he-_,Se-ye)+.16,.42,.44)),ke);_e.position.set((_+he)*.5,(ye+Se)*.5,k),_e.rotation.z=Math.atan2(Se-ye,he-_),xe.add(_e)}}const Co=new d(o(new M(1.15,.34,62.6)),ke);Co.position.set(0,2.38,0),xe.add(Co);const Po=new d(o(new M(.42,.16,61.2)),I);Po.position.set(0,2.52,0);const No=new d(o(new M(.24,.18,63.8)),C);No.position.set(10.35,-1.28,0),It.add(Po,No),xe.traverse(p=>{p instanceof d&&p.layers.set(2)}),It.traverse(p=>{p instanceof d&&p.layers.set(2)}),it.add(xe),tt.add(It);let Qe=null,zo=s;const Xo=()=>(Qe||(Qe=Vo("kaiyuan",[112.4152,34.6032],zo,t),e.add(Qe.group)),Qe.group),Zo=c(n.surface("granite",t,{feather:!0,sheenBoost:1.25})),Gt=new d(o(new Ne(106,72)),Zo);Gt.rotation.x=-Math.PI/2,Gt.rotation.z=-.14,Gt.position.set(-6.5,.16,48),e.add(Gt),n.register(Gt);const Yo=[[-208,-508,72,34,.18],[-202,-358,70,26,.18],[464,-152,88,28,.18],[502,-38,78,26,.18],[-536,-138,70,26,.16],[-485,152,70,26,.16],[266,78,62,24,.16],[122,434,44,24,.16]];for(const[p,k,V,F,U]of Yo){const _=c(n.surface("granite",t,{feather:!0,sheenBoost:1.32})),he=new d(o(new Ne(V,F)),_);he.rotation.x=-Math.PI/2,he.rotation.z=-U,he.position.set(p,.16,k),e.add(he),n.register(he)}const qt=p=>{p.updateWorldMatrix(!0,!0);const k=p.matrixWorld.clone().invert(),V=new Map;p.traverse(F=>{if(!(F instanceof d)||F instanceof pe||!(F.geometry instanceof M)||Array.isArray(F.material))return;const U=V.get(F.material)??[];U.push(F),V.set(F.material,U)});for(const[F,U]of V){if(U.length<2)continue;const _=U.map(ye=>ye.geometry.clone().applyMatrix4(new Ce().multiplyMatrices(k,ye.matrixWorld))),he=oo(_);_.forEach(ye=>ye.dispose()),U.forEach(ye=>ye.removeFromParent()),p.add(new d(o(he),F))}};qt(it),qt(tt),qt(oe),qt(m),it.traverse(p=>{p instanceof d&&p.layers.set(2)}),tt.traverse(p=>{p instanceof d&&p.layers.set(2)}),Xe.layers.set(2);const Lo=[];m.traverse(p=>{p instanceof d&&(p.material===P||p.material===T?p.layers.set(2):p.layers.isEnabled(0)&&Lo.push(p))}),i.push(tt),e.add(it,tt);const Wo=p=>{zo=p;for(const k of i)k.visible=p;for(const k of l)k.mat.color.setHex(p?k.night:k.day),k.mat.emissiveIntensity=p?k.nightEmissive:0;Qe==null||Qe.applyDark(p),Le.emissiveIntensity=p?.59:0,T.color.setHex(p?1451064:8563912)};return Wo(s),{group:e,mirrorTargets:Lo,mountCampusDetails:Xo,applyDark:Wo,dispose(){Qe==null||Qe.dispose(),a.forEach(p=>p.dispose()),r.forEach(p=>p.dispose()),ve==null||ve.dispose(),g==null||g.dispose()}}}function ia(s,t,n){const e=new O;e.name="xiyuan-hero-architecture";const a=[],r=[],i=[],l=[],o=h=>(a.push(h),h),c=h=>(r.push(h),h),f=vo(),g=Je(),v=c(ot(16765574,.8)),y=c(ot(16760674,.78)),b=c(ot(16763512,.42)),z=c(new nt({map:f??void 0,color:16763252,transparent:!0,opacity:.22,blending:$t,depthWrite:!1,side:gt})),P=c(ot(16773578,1)),N=c(new K({color:2502459,roughness:.34,metalness:.82,envMapIntensity:1.4})),C=c(new K({color:11972256,map:(g==null?void 0:g.stoneAlbedo)??null,normalMap:(g==null?void 0:g.stoneNormal)??null,normalScale:new pt(1,1),emissive:2760983,emissiveIntensity:.08,roughness:.85,metalness:0,envMapIntensity:.28}));l.push({mat:C,day:14209476,night:11972256});const E=c(new K({color:2766150,roughness:.68,metalness:.1,envMapIntensity:.56}));wo(E,t,{isPitched:!0,isLandmark:!0}),l.push({mat:E,day:4543334,night:2766150});const I=c(new K({color:4863784,roughness:.34,metalness:.72,envMapIntensity:1.45}));l.push({mat:I,day:6441011,night:4863784});const T=c(new K({color:1716298,emissive:10185524,emissiveIntensity:s?.34:0,roughness:.08,metalness:.28,envMapIntensity:2.25})),m=new O;m.name="xiyuan-b1-hero-night",m.position.set(-87.26,0,-216.09),m.rotation.y=-18.37*Math.PI/180;const x=new O,u=new d(o(new M(18,.54,1.45)),C);u.position.set(0,21.75,7.22);const W=new d(o(new M(18,.54,1.45)),C);W.position.set(0,21.75,-11.02);const w=new d(o(new M(1.45,.54,18.8)),C);w.position.set(-8.45,21.75,-1.9);const L=new d(o(new M(1.45,.54,18.8)),C);L.position.set(8.45,21.75,-1.9);const H=new d(o(new M(17.4,.24,.52)),C);H.position.set(0,22.92,7.38);const X=new d(o(new M(5.6,1.45,.72)),C);X.position.set(0,22.76,7.42);for(const h of[-7.6,-5.8,-4,4,5.8,7.6]){const S=new d(o(new M(.42,.88,.42)),C);S.position.set(h,22.42,7.38),x.add(S)}x.add(u,W,w,L,H,X);const ce=o(new Re(.4,.46,11.1,12));for(const h of[-5.4,-1.8,1.8,5.4]){const S=new d(ce,C);S.position.set(h,10.15,7.52),S.castShadow=!0;const $=new d(o(new M(1.16,.46,1.16)),C);$.position.set(h,15.85,7.52);const q=new d(o(new M(1.12,.55,1.12)),C);q.position.set(h,4.72,7.52),x.add(S,$,q)}const me=new d(o(new M(14.8,.48,2.75)),C);me.position.set(0,4.46,8.28);const Te=new d(o(new M(14.6,.22,.36)),C);Te.position.set(0,5.42,9.48),x.add(me,Te);for(let h=-6;h<=6;h++){const S=new d(o(new M(.24,.72,.24)),C);S.position.set(h*1.12,5.02,9.48),x.add(S)}const ge=o(new Re(.34,.38,3.65,10));for(const h of[-5.4,-1.85,1.85,5.4]){const S=new d(ge,C);S.position.set(h,2.52,9.28),S.castShadow=!0,x.add(S)}for(let h=0;h<6;h++){const S=new d(o(new M(12.2+h*.35,.22,.62)),C);S.position.set(0,.92-h*.16,9.45+h*.56),x.add(S)}for(const h of[-6,6]){const S=new d(o(new M(.76,1.55,3.6)),C);S.position.set(h,.85,10.65);const $=new d(o(new M(.95,2.05,.95)),C);$.position.set(h,1.05,11.45),x.add(S,$)}for(const h of[-3.6,0,3.6]){const S=new d(o(new mt(1.08,.16,6,16,Math.PI)),C);S.position.set(h,19.35,7.26),x.add(S)}for(const h of[-1,1]){const S=new d(o(new M(34.6,.52,1.15)),C);S.position.set(h*25.6,16.36,6.62);const $=new d(o(new M(34.6,.52,1.15)),C);$.position.set(h*25.6,16.36,-10.52);const q=new d(o(new M(1.1,16.4,17.6)),C);q.position.set(h*42.35,8.2,-2);const ae=new d(o(new M(30.5,.44,.62)),E);ae.position.set(h*25.5,20.15,-2),x.add(S,$,q,ae)}x.traverse(h=>{h.frustumCulled=!1}),m.add(x);const se=new O,Ie=new d(o(new M(33.2,.26,.34)),v);Ie.position.set(-25.6,16.02,6.52);const He=new d(o(new M(33.2,.26,.34)),v);He.position.set(25.6,16.02,6.52);const Me=new d(o(new M(17.4,.3,.4)),v);Me.position.set(0,21.25,7.55);const J=new d(o(new M(13.6,.24,.46)),y);J.position.set(0,4.35,8.85);for(const h of[-4.6,-1.55,1.55,4.6]){const S=new d(o(new Ne(3.2,10.5)),z);S.position.set(h,9.8,7.38),se.add(S)}for(const h of[-2.9,0,2.9]){const S=new d(o(new M(1.85,2.9,.22)),y);S.position.set(h,2.25,7.46),se.add(S)}for(const h of[-3.6,0,3.6]){const S=new d(o(new M(1.95,2.25,.22)),v);S.position.set(h,18.45,7.38),se.add(S)}for(const h of[-5.8,5.8]){const S=new d(o(new to(.36,8,6)),P);S.position.set(h,2.35,11.4),se.add(S)}for(const h of[Ie,He,Me,J])se.add(h);se.traverse(h=>{h.frustumCulled=!1}),i.push(se),m.add(se);const re=c(new K({color:5006914,roughness:.96,metalness:0,envMapIntensity:.14}));mo(re,t),l.push({mat:re,day:4554050,night:5006914});const ie=c(n?n.surface("granite",t,{feather:!0,sheenBoost:1.38}):_t(t,{tileScale:12,warmSources:[[-87.2,-203,22,1.25],[-100,-198,16,.95],[-74,-206,16,.95],[-83,-192,22,.9],[-94,-194,15,.82],[-72,-196,15,.82]]})),fe=new d(o(new Ne(94,34)),ie);fe.rotation.x=-Math.PI/2,fe.position.set(0,.15,21.5),fe.frustumCulled=!1,m.add(fe),n&&n.register(fe);const le=c(new K({color:3625012,roughness:.96,metalness:0,envMapIntensity:.12}));mo(le,t),l.push({mat:le,day:5409867,night:3625012});const ee=o(new M(1,1,1)),be=o(new Bo(1,1));for(const h of[-1,1]){const S=new d(ee,le);S.scale.set(23.2,.12,11.2),S.position.set(h*25,.18,19.5),S.receiveShadow=!0,S.frustumCulled=!1,m.add(S);const $=new d(ee,re);$.scale.set(24,.82,1.45),$.position.set(h*25.2,.44,13.6),$.castShadow=!0,$.receiveShadow=!0,$.frustumCulled=!1;const q=new d(ee,re);q.scale.set(24,.74,1.35),q.position.set(h*25.2,.4,25.4),q.castShadow=!0,q.receiveShadow=!0,q.frustumCulled=!1;const ae=new d(ee,re);ae.scale.set(1.35,.74,11.4),ae.position.set(h*12.6,.4,19.5),ae.castShadow=!0,ae.receiveShadow=!0,ae.frustumCulled=!1,m.add($,q,ae);for(const we of[17.8,26.2,33.8]){const ne=new d(be,re);ne.scale.set(1.75,1.05,1.55),ne.position.set(h*we,.85,16.8),ne.rotation.y=we*.7,ne.castShadow=!0,ne.frustumCulled=!1,m.add(ne)}}const Pe=[[-19.5,14.5],[-10.5,16.5],[10.5,16.5],[19.5,14.5],[-11.5,24.5],[11.5,24.5]],j=[],R=new O;for(const[h,S]of Pe){const $=new d(o(new Re(.09,.14,4.7,6)),N);$.position.set(h,2.35,S),$.castShadow=!0,$.frustumCulled=!1,m.add($);for(const q of[-.42,.42]){const ae=new d(o(new to(.28,8,6)),P);ae.position.set(h+q,4.82,S),ae.frustumCulled=!1,R.add(ae)}j.push([h,4.85,S])}Mn(R,j,.88),i.push(R),m.add(R),e.add(m);const G=new O;G.name="xiyuan-library-hero-night",G.position.set(-95.01,0,15.93),G.rotation.y=-19.06*Math.PI/180;const Q=new O,Z=new d(o(new M(16.8,.56,4.2)),I);Z.position.set(0,5.15,11.2);const D=new d(o(new M(16,.16,3.6)),T);D.position.set(0,5.45,11.2),Q.add(Z,D);for(const h of[-6.8,-2.6,2.6,6.8]){const S=new d(o(new Re(.38,.42,4.8,10)),C);S.position.set(h,2.65,12.85),S.castShadow=!0,Q.add(S)}Q.traverse(h=>{h.frustumCulled=!1}),G.add(Q);const A=new O;for(const h of[-7.4,7.4]){const S=new d(o(new M(.28,16.2,.28)),v);S.position.set(h,12,9.52),S.frustumCulled=!1,A.add(S)}const Y=new d(o(new M(15.2,.3,.34)),v);Y.position.set(0,20.6,9.55),Y.frustumCulled=!1;const B=new d(o(new M(25.6,.22,8.8)),b);B.position.set(0,25.45,-5.3),B.frustumCulled=!1;const te=new d(o(new M(16.2,.24,.38)),y);te.position.set(0,4.85,13.15),te.frustumCulled=!1,A.add(Y,B,te),i.push(A),G.add(A);const Ve=c(n?n.surface("granite",t,{feather:!0,sheenBoost:1.38}):_t(t,{tileScale:8,warmSources:[[-93,34,24,1.05],[-108,36,18,.85],[-80,28,18,.85],[0,0,1,0],[0,0,1,0],[0,0,1,0]]})),oe=new d(o(new Ne(60,26)),Ve);oe.rotation.x=-Math.PI/2,oe.position.set(0,.15,22),oe.frustumCulled=!1,G.add(oe),n&&n.register(oe),e.add(G);const ue=new O;ue.name="xiyuan-b3-hero-night",ue.position.set(17.99,0,125.13),ue.rotation.y=160.62*Math.PI/180;const ze=new O,de=new d(o(new M(20.6,.68,4.4)),C);de.position.set(0,15.85,10.65);const Le=new d(o(new M(18.2,.45,3.6)),I);Le.position.set(0,4.85,11.4),ze.add(de,Le);for(const h of[-8.8,-5.4,-2,2,5.4,8.8]){const S=new d(o(new Re(.42,.48,15.2,10)),C);S.position.set(h,8,11.45),S.castShadow=!0,ze.add(S)}ze.traverse(h=>{h.frustumCulled=!1}),ue.add(ze);const We=new O,qe=new d(o(new M(34,.3,.34)),v);qe.position.set(0,23,9.12);const at=new d(o(new M(17.6,.26,.45)),y);at.position.set(0,4.65,13);for(const h of[qe,at])h.frustumCulled=!1,We.add(h);i.push(We),ue.add(We);const Ue=c(n?n.surface("granite",t,{feather:!0,sheenBoost:1.38}):_t(t,{tileScale:10,warmSources:[[26,94,28,1.1],[12,92,18,.88],[40,98,18,.88],[18,112,26,.78],[0,0,1,0],[0,0,1,0]]})),De=new d(o(new Ne(78,38)),Ue);De.rotation.x=-Math.PI/2,De.position.set(0,.15,28),De.frustumCulled=!1,ue.add(De),n&&n.register(De);const Ge=new d(o(new Ne(98,22)),Ue);Ge.rotation.x=-Math.PI/2,Ge.position.set(0,.15,-20.5),Ge.frustumCulled=!1,ue.add(Ge),n&&n.register(Ge),e.add(ue);const je=c(new K({color:8164012,roughness:.25,metalness:.84,envMapIntensity:2.25}));l.push({mat:je,day:12766422,night:8164012});const ve=new O;ve.name="xiyuan-gym-arches",ve.position.set(-167.69,0,258.48),ve.rotation.y=70.47*Math.PI/180,ve.scale.setScalar(.9);const Oe=new O,st=6,Xt=72,lt=3.8;for(let h=0;h<7;h++){const S=-28+h*46/6;for(let $=0;$<st;$++){const q=-1+2*$/st,ae=-1+2*($+1)/st,we=q*(Xt*.49),ne=ae*(Xt*.49),Ye=19.2+lt*(1-q*q),Pt=19.2+lt*(1-ae*ae),xe=new d(o(new M(Math.hypot(ne-we,Pt-Ye)+.3,.78,.72)),je);xe.position.set((we+ne)*.5,(Ye+Pt)*.5,S),xe.rotation.z=Math.atan2(Pt-Ye,ne-we),ve.add(xe)}}for(const h of[-16,0,16]){const S=new d(o(new M(.52,.22,46)),b);S.position.set(h,h===0?23.1:22.2,-5),Oe.add(S)}const ct=new d(o(new M(26,.55,6.2)),je);ct.position.set(0,6.1,27.2);const wt=new d(o(new M(24.5,.2,.36)),v);wt.position.set(0,5.75,29.8),ve.add(ct),Oe.add(wt),ve.traverse(h=>{h.frustumCulled=!1}),Oe.traverse(h=>{h.frustumCulled=!1}),i.push(Oe),ve.add(Oe),e.add(ve);const Rt=(h,S,$,q,ae,we)=>{const ne=new O;ne.position.set(h,0,S),ne.rotation.y=$*Math.PI/180;const Ye=new d(o(new M(q,.18,.28)),y);Ye.position.set(0,ae,we),Ye.frustumCulled=!1,ne.add(Ye),i.push(ne),e.add(ne)};Rt(-124.84,113.03,-18.73,10.8,3.9,4.2),Rt(-128.76,171.01,-17.69,14.8,4.55,11.4),Rt(22.58,-243.5,-19.43,14,4.4,14.8);let Fe=null,ft=s;const Zt=()=>(Fe||(Fe=Vo("xiyuan",[112.3674,34.6634],ft,t),e.add(Fe.group)),Fe.group),ut=new O;ut.name="xiyuan-pbr-overpass";const Tt=c(new K({color:7769254,roughness:.24,metalness:.84,envMapIntensity:2.25})),Yt=c(new K({color:5399674,roughness:.72,metalness:.05,envMapIntensity:.65})),jt=c(new K({color:7250128,roughness:.05,metalness:.28,transparent:!0,opacity:.54,envMapIntensity:2.35})),Kt=c(ot(16767636,.96)),xt=-108.23- -87.81,yt=-98.93- -157.41,Xe=Math.hypot(xt,yt),Mt=Math.atan2(xt,yt),Ze=new O;Ze.position.set((-87.81+-108.23)*.5,0,(-157.41+-98.93)*.5),Ze.rotation.y=Mt;const et=new d(o(new M(4.2,.78,Xe+.6)),Tt);et.position.set(0,5.1,0),et.castShadow=!0,et.receiveShadow=!0,Ze.add(et);const rt=new O;for(const h of[-1,1]){const S=h*1.96,$=new d(o(new M(.1,1.15,Xe)),jt);$.position.set(S,6.08,0);const q=new d(o(new M(.22,.12,Xe+.4)),Tt);q.position.set(S,6.68,0),Ze.add($,q);const ae=new d(o(new M(.24,.22,Xe-.8)),Kt);ae.position.set(S+h*.12,4.92,0);const we=new d(o(new M(.14,.14,Xe-.8)),Kt);we.position.set(S,6.6,0),rt.add(ae,we)}for(const h of[-Xe*.42,0,Xe*.42]){for(const $ of[-1.25,1.25]){const q=new d(o(new Re(.42,.48,4.75,10)),Yt);q.position.set($,2.38,h),q.castShadow=!0,Ze.add(q)}const S=new d(o(new M(3.8,.48,1.2)),Yt);S.position.set(0,4.58,h),Ze.add(S)}rt.traverse(h=>{h.frustumCulled=!1}),i.push(rt),Ze.add(rt),ut.add(Ze);const it=[[[-87.81,-157.41],[-72.06,-152.21]],[[-91.29,-147.57],[-75.45,-142.26]],[[-108.23,-98.93],[-93.12,-93.63]],[[-104.65,-109.21],[-89.18,-103.8]]];for(const[[h,S],[$,q]]of it){const ae=$-h,we=q-S,ne=Math.hypot(ae,we),Ye=Math.atan2(ae,we),Pt=Math.atan2(4.75,ne),xe=new d(o(new M(2.3,.55,Math.hypot(ne,4.75))),Tt);xe.position.set((h+$)*.5,2.45,(S+q)*.5),xe.rotation.order="YXZ",xe.rotation.y=Ye,xe.rotation.x=Pt,xe.castShadow=!0,ut.add(xe)}ut.traverse(h=>{h.frustumCulled=!1,h instanceof d&&h.layers.set(2)}),e.add(ut);const tt=c(n?n.surface("granite",t,{feather:!0,sheenBoost:1.32}):_t(t,{tileScale:16,warmSources:[[-101,-138.8,28,.92],[-69.3,-127.9,28,.92],[-37.6,-117,28,.88],[-6,-106.1,28,.88],[27.6,-94.6,28,.85],[63.1,-82.5,30,.92]]})),ke=new d(o(new Ne(280,22)),tt);ke.rotation.x=-Math.PI/2,ke.rotation.z=-19*Math.PI/180,ke.position.set(-28,.15,-113),ke.frustumCulled=!1,e.add(ke),n&&n.register(ke);const bt=[[-132,266,52,32,-.32],[22.6,-222,46,22,-.34],[-125,132,64,22,-.32],[-128,192,62,22,-.31],[-22,-172,64,22,-.33]];for(const[h,S,$,q,ae]of bt){const we=c(n?n.surface("granite",t,{feather:!0,sheenBoost:1.38}):_t(t,{tileScale:7,warmSources:[[h,S,Math.max($,q)*.48,.92],[h-12,S,16,.75],[h+12,S,16,.75],[0,0,1,0],[0,0,1,0],[0,0,1,0]]})),ne=new d(o(new Ne($,q)),we);ne.rotation.x=-Math.PI/2,ne.rotation.z=-ae,ne.position.set(h,.15,S),ne.frustumCulled=!1,e.add(ne),n&&n.register(ne)}const St=[];e.traverse(h=>{h instanceof d&&(h.layers.isEnabled(1)||(h.material===re||h.material===T?h.layers.set(2):h.layers.isEnabled(0)&&St.push(h)))});const Ct=h=>{ft=h;for(const S of i)S.visible=h;for(const S of l)S.mat.color.setHex(h?S.night:S.day);Fe==null||Fe.applyDark(h),T.emissiveIntensity=h?.34:0,T.color.setHex(h?1716298:8300488)};return Ct(s),{group:e,mirrorTargets:St,mountCampusDetails:Zt,applyDark:Ct,dispose(){Fe==null||Fe.dispose(),a.forEach(h=>h.dispose()),r.forEach(h=>h.dispose()),f==null||f.dispose()}}}const Wn={kaiyuan:111320,xiyuan:110540},Uo=s=>111320*Math.cos(s*Math.PI/180);function kn(s,t,n){if(s.length<4)return null;const e=s[0][0]===s[s.length-1][0]&&s[0][1]===s[s.length-1][1]?s.length-1:s.length;if(e<3)return null;const a=Uo(t[1]),r=[];for(let u=0;u<e;u++)r.push([(s[u][0]-t[0])*a,-(s[u][1]-t[1])*n]);let i=-1,l=0,o=1;for(let u=0;u<e;u++){const W=r[u],w=r[(u+1)%e],L=w[0]-W[0],H=w[1]-W[1],X=Math.hypot(L,H);X>i&&(i=X,l=L/X,o=H/X)}if(i<5)return null;const c=o,f=-l;let g=1/0,v=-1/0,y=1/0,b=-1/0;for(const[u,W]of r){const w=u*c+W*f,L=u*l+W*o;w<g&&(g=w),w>v&&(v=w),L<y&&(y=L),L>b&&(b=L)}let z=v-g,P=b-y;const N=(g+v)*.5,C=(y+b)*.5,E=N*c+C*l,I=N*f+C*o;let T=l,m=o;if(z>P){const u=z;z=P,P=u,T=c,m=f}const x=Math.atan2(T,m);return{cx:E,cz:I,widthM:z,lengthM:P,yaw:x}}function Ee(s,t,n,e,a,r,i=0,l=0){const o=new M(s,t,n),c=o.index?o.toNonIndexed():o;c!==o&&o.dispose();const f=new Ce().compose(new $e(e,a,r),new Vt().setFromEuler(new Ut(l,i,0,"YXZ")),new $e(1,1,1));return c.applyMatrix4(f),c}function Be(s,t,n,e){const a=Math.sin(s.yaw),r=Math.cos(s.yaw);return[s.cx+t*r+e*a,n,s.cz-t*a+e*r]}function Rn(s,t,n){const e=s+n,a=28,r=new on;for(let c=0;c<=a;c++){const f=Math.PI*c/a,g=Math.cos(f)*e,v=t+Math.sin(f)*e;c===0?r.moveTo(g,v):r.lineTo(g,v)}for(let c=0;c<=a;c++){const f=Math.PI+Math.PI*c/a,g=Math.cos(f)*e,v=-t+Math.sin(f)*e;r.lineTo(g,v)}r.closePath();const i=new nn(r,1),l=i.getAttribute("position"),o=new Float32Array(l.count*2);for(let c=0;c<l.count;c++){const f=l.getX(c),g=l.getY(c);o[c*2]=f,o[c*2+1]=-g}return i.setAttribute("uv",new an(o,2)),i.rotateX(-Math.PI/2),i}function Tn(s,t,n,e){const a=Je(),r=new K({color:16777215,roughness:.8,metalness:0,envMapIntensity:.24});return r.customProgramCacheKey=()=>"campus-epdm-track-pbr-v1",r.onBeforeCompile=i=>{i.uniforms.uNightMix=s,i.uniforms.uInnerR={value:t},i.uniforms.uHalfStraight={value:n},i.uniforms.uTrackW={value:e},i.uniforms.uEpdmNorm={value:(a==null?void 0:a.epdmTrackNormal)??null},i.uniforms.uHasEpdmNorm={value:a!=null&&a.epdmTrackNormal?1:0},i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vTrackLocal;
varying vec3 vTrackWorld;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vTrackLocal = uv;
vTrackWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
uniform float uInnerR;
uniform float uHalfStraight;
uniform float uTrackW;
uniform sampler2D uEpdmNorm;
uniform float uHasEpdmNorm;
varying vec2 vTrackLocal;
varying vec3 vTrackWorld;
float trkHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float trkNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(trkHash(i), trkHash(i + vec2(1.,0.)), f.x),
             mix(trkHash(i + vec2(0.,1.)), trkHash(i + vec2(1.,1.)), f.x), f.y);
}`).replace("#include <color_fragment>",`#include <color_fragment>
{
  vec2 p = vTrackLocal;
  // 距体育场内椭圆形跑道内沿的精确有向距离 (m)
  float dz = max(0.0, abs(p.y) - uHalfStraight);
  float distFromCenterLine = length(vec2(p.x, dz));
  float dTrack = distFromCenterLine - uInnerR;
  float fw = max(length(fwidth(p)), 0.04);

  // EPDM 橡胶颗粒细密肌理（告别死板单色块）
  float gran = 0.88 + 0.24 * trkNoise(p * 6.5) + 0.08 * (trkNoise(p * 1.4) - 0.5);
  // 浓郁真实铁锈赤陶红 EPDM 塑胶跑道色（白天厚重透亮、夜晚泛光下沉稳真实不泛粉白！）
  vec3 epdmDay = vec3(0.60, 0.185, 0.145) * gran;
  vec3 epdmNight = vec3(0.21, 0.072, 0.060) * gran;
  vec3 epdmCol = mix(epdmDay, epdmNight, uNightMix);

  // 弯道内侧半月缓冲区（沉稳深青灰防滑塑胶，不抢足球草坪与跑道主色）
  vec3 apronDay = vec3(0.24, 0.42, 0.44) * gran;
  vec3 apronNight = vec3(0.068, 0.130, 0.145) * gran;
  vec3 apronCol = mix(apronDay, apronNight, uNightMix);

  float onTrack = smoothstep(-fw, fw, dTrack);
  vec3 baseCol = mix(apronCol, epdmCol, onTrack);

  // 物理面积守恒抗锯齿细白线（5cm 真线宽在远景保持 1px 宽但按比例柔和衰减透明度，彻底根除跑道泛粉白！）
  float lanes = 8.0;
  float laneW = uTrackW / lanes;
  float laneIdx = dTrack / laneW;
  float distToLaneLine = abs(fract(laneIdx + 0.5) - 0.5) * laneW;
  float aaLineAlpha = clamp(0.095 / max(fw, 0.05), 0.18, 0.82);
  float lineMask = (1.0 - smoothstep(0.04, 0.04 + fw * 0.72, distToLaneLine))
                 * step(0.10, dTrack) * step(dTrack, uTrackW - 0.10) * aaLineAlpha;

  // 内外混凝土白色路缘道牙
  float curbAlpha = clamp(0.18 / max(fw, 0.05), 0.45, 0.94);
  float innerCurb = (1.0 - smoothstep(0.11, 0.11 + fw * 0.75, abs(dTrack))) * curbAlpha;
  float outerCurb = (1.0 - smoothstep(0.14, 0.14 + fw * 0.75, abs(dTrack - uTrackW))) * curbAlpha;

  // 西侧直道 100m 终点线与起点横线
  float onStraight = step(abs(p.y), uHalfStraight + 0.5) * step(0.0, dTrack) * step(dTrack, uTrackW);
  float finishLine = onStraight * step(p.x, 0.0)
                   * (1.0 - smoothstep(0.08, 0.08 + fw * 0.75, abs(abs(p.y) - uHalfStraight * 0.84))) * curbAlpha;

  float whiteLine = clamp(max(max(lineMask, max(innerCurb, outerCurb)), finishLine), 0.0, 1.0);
  vec3 lineColor = mix(vec3(0.95, 0.95, 0.93), vec3(0.46, 0.52, 0.58), uNightMix);

  // 夜间体育场四角高杆泛光灯柔和照明聚焦
  float stadDist = length(p / vec2(uInnerR + uTrackW, uHalfStraight + uInnerR + uTrackW));
  float floodFactor = mix(1.0, 1.12 - 0.28 * clamp(stadDist, 0.0, 1.0), uNightMix);

  diffuseColor.rgb = mix(baseCol, lineColor, whiteLine) * floodFactor;
}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (uHasEpdmNorm > 0.5) {
  float nFade = 1.0 - smoothstep(0.10, 0.65, length(fwidth(vTrackLocal)));
  vec3 en = texture2D(uEpdmNorm, vTrackLocal * 0.85).rgb * 2.0 - 1.0;
  vec3 pertW = normalize(vec3(en.x * 0.28 * nFade, 1.0, en.y * 0.28 * nFade));
  normal = normalize(mat3(viewMatrix) * pertW);
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  // 夜间体育场泛光灯克制柔白漫反射（沉稳立体不刺眼）
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.14, 0.16, 0.20) * uNightMix;
}`)},r}function In(s,t,n){const e=Je(),a=new K({color:16777215,roughness:.92,metalness:0,envMapIntensity:.16});return a.customProgramCacheKey=()=>"campus-soccer-pitch-pbr-v1",a.onBeforeCompile=r=>{r.uniforms.uNightMix=s,r.uniforms.uPitchSize={value:new pt(t,n)},r.uniforms.uTurfNorm={value:(e==null?void 0:e.turfNormal)??null},r.uniforms.uHasTurfNorm={value:e!=null&&e.turfNormal?1:0},r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vPitchLocal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vPitchLocal = (uv - 0.5) * vec2(${t.toFixed(2)}, ${n.toFixed(2)});`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
uniform vec2 uPitchSize;
uniform sampler2D uTurfNorm;
uniform float uHasTurfNorm;
varying vec2 vPitchLocal;
float pitchHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float pitchNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(pitchHash(i), pitchHash(i + vec2(1.,0.)), f.x),
             mix(pitchHash(i + vec2(0.,1.)), pitchHash(i + vec2(1.,1.)), f.x), f.y);
}
float segLine(float d, float halfW, float fw) {
  return 1.0 - smoothstep(halfW, halfW + fw, abs(d));
}`).replace("#include <color_fragment>",`#include <color_fragment>
{
  vec2 p = vPitchLocal;
  float hw = uPitchSize.x * 0.5;
  float hl = uPitchSize.y * 0.5;
  float fw = max(length(fwidth(p)), 0.05);
  float lw = 0.11;

  // 1. 6.5m 宽英超级双色交替剪草条纹 + 细密草叶微绒噪点
  float stripe = smoothstep(-0.12, 0.12, sin(p.y * (3.14159265 / 6.5)));
  float microGrass = 0.88 + 0.24 * pitchNoise(p * 3.8) + 0.06 * (pitchNoise(p * 0.45) - 0.5);
  vec3 gLightDay = vec3(0.26, 0.52, 0.19);
  vec3 gDarkDay  = vec3(0.19, 0.43, 0.145);
  vec3 gLightNight = vec3(0.064, 0.155, 0.090);
  vec3 gDarkNight  = vec3(0.046, 0.118, 0.068);
  vec3 turfCol = mix(mix(gDarkDay, gLightDay, stripe), mix(gDarkNight, gLightNight, stripe), uNightMix) * microGrass;

  // 2. FIFA 标准白线：外框、中线、中圈、大禁区、小禁区、罚球弧、角球弧
  float inside = step(abs(p.x), hw + lw) * step(abs(p.y), hl + lw);
  float outerX = segLine(abs(p.x) - hw, lw, fw) * step(abs(p.y), hl + lw);
  float outerY = segLine(abs(p.y) - hl, lw, fw) * step(abs(p.x), hw + lw);
  float midLine = segLine(p.y, lw, fw) * step(abs(p.x), hw);
  float centerR = min(9.15, uPitchSize.x * 0.14);
  float centerCircle = segLine(length(p) - centerR, lw, fw);
  float centerSpot = 1.0 - smoothstep(0.32, 0.32 + fw, length(p));

  // 对称南北半场大/小禁区与罚球弧
  float ay = abs(p.y);
  float penHW = min(20.15, uPitchSize.x * 0.30);
  float penD = min(16.5, uPitchSize.y * 0.165);
  float goalHW = min(9.15, uPitchSize.x * 0.14);
  float goalD = min(5.5, uPitchSize.y * 0.058);

  float penFront = segLine(ay - (hl - penD), lw, fw) * step(abs(p.x), penHW + lw);
  float penSides = segLine(abs(p.x) - penHW, lw, fw) * step(hl - penD - lw, ay) * step(ay, hl + lw);
  float goalFront = segLine(ay - (hl - goalD), lw, fw) * step(abs(p.x), goalHW + lw);
  float goalSides = segLine(abs(p.x) - goalHW, lw, fw) * step(hl - goalD - lw, ay) * step(ay, hl + lw);
  float penSpotDist = length(vec2(p.x, ay - (hl - penD * 0.67)));
  float penSpot = 1.0 - smoothstep(0.28, 0.28 + fw, penSpotDist);
  float penArc = segLine(penSpotDist - centerR, lw, fw) * step(ay, hl - penD);

  float lines = clamp(
    outerX + outerY + midLine + centerCircle + centerSpot +
    penFront + penSides + goalFront + goalSides + penSpot + penArc,
    0.0, 1.0
  ) * inside;

  vec3 lineCol = mix(vec3(0.96, 0.97, 0.95), vec3(0.46, 0.55, 0.52), uNightMix);
  diffuseColor.rgb = mix(turfCol, lineCol, lines * clamp(0.16 / max(fw, 0.06), 0.35, 0.92));
}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (uHasTurfNorm > 0.5) {
  float tFade = 1.0 - smoothstep(0.10, 0.65, length(fwidth(vPitchLocal)));
  vec3 tn = texture2D(uTurfNorm, vPitchLocal * 0.75).rgb * 2.0 - 1.0;
  vec3 pertW = normalize(vec3(tn.x * 0.22 * tFade, 1.0, tn.y * 0.22 * tFade));
  normal = normalize(mat3(viewMatrix) * pertW);
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.14, 0.18, 0.16) * uNightMix;
}`)},a}function Gn(s,t,n,e){const a=Je(),r=new K({color:16777215,roughness:.74,metalness:0,envMapIntensity:.28});return r.customProgramCacheKey=()=>e==="basketball"?"campus-bball-court-v1":"campus-tennis-court-v1",r.onBeforeCompile=i=>{i.uniforms.uNightMix=s,i.uniforms.uCourtSize={value:new pt(t,n)},i.uniforms.uIsTennis={value:e==="tennis"?1:0},i.uniforms.uEpdmNorm={value:(a==null?void 0:a.epdmTrackNormal)??null},i.uniforms.uHasEpdmNorm={value:a!=null&&a.epdmTrackNormal?1:0},i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vCourtLocal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCourtLocal = (uv - 0.5) * vec2(${(t+2.4).toFixed(2)}, ${(n+2.4).toFixed(2)});`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNightMix;
uniform vec2 uCourtSize;
uniform float uIsTennis;
uniform sampler2D uEpdmNorm;
uniform float uHasEpdmNorm;
varying vec2 vCourtLocal;
float cSeg(float d, float halfW, float fw) {
  return 1.0 - smoothstep(halfW, halfW + fw, abs(d));
}`).replace("#include <color_fragment>",`#include <color_fragment>
{
  vec2 p = vCourtLocal;
  float hw = uCourtSize.x * 0.5;
  float hl = uCourtSize.y * 0.5;
  float fw = max(length(fwidth(p)), 0.04);
  float lw = 0.065;

  float inCourt = step(abs(p.x), hw) * step(abs(p.y), hl);
  // 沉稳美网蓝内场 + 高级灰绿/暖赭缓冲区
  vec3 innerDay = uIsTennis > 0.5 ? vec3(0.16, 0.39, 0.34) : vec3(0.17, 0.35, 0.50);
  vec3 innerNight = uIsTennis > 0.5 ? vec3(0.048, 0.118, 0.115) : vec3(0.056, 0.118, 0.182);
  vec3 apronDay = uIsTennis > 0.5 ? vec3(0.25, 0.42, 0.32) : vec3(0.52, 0.26, 0.21);
  vec3 apronNight = uIsTennis > 0.5 ? vec3(0.062, 0.105, 0.095) : vec3(0.155, 0.078, 0.072);
  vec3 baseCol = mix(mix(apronDay, apronNight, uNightMix), mix(innerDay, innerNight, uNightMix), inCourt);

  float ay = abs(p.y);
  float outerX = cSeg(abs(p.x) - hw, lw, fw) * step(ay, hl + lw);
  float outerY = cSeg(ay - hl, lw, fw) * step(abs(p.x), hw + lw);
  float midLine = cSeg(p.y, lw, fw) * step(abs(p.x), hw);
  float lines = outerX + outerY + midLine;

  if (uIsTennis < 0.5) {
    // 篮球场：中圈、三秒区微暖色涂装、罚球圆、三分弧
    float midCircle = cSeg(length(p) - 1.8, lw, fw);
    float keyHW = uCourtSize.x * 0.17;
    float keyD = uCourtSize.y * 0.21;
    float inKey = step(abs(p.x), keyHW) * step(hl - keyD, ay) * step(ay, hl);
    vec3 keyPaint = mix(vec3(0.62, 0.31, 0.24), vec3(0.25, 0.12, 0.10), uNightMix);
    baseCol = mix(baseCol, keyPaint, inKey * 0.85);
    float keyFront = cSeg(ay - (hl - keyD), lw, fw) * step(abs(p.x), keyHW + lw);
    float keySides = cSeg(abs(p.x) - keyHW, lw, fw) * step(hl - keyD - lw, ay) * step(ay, hl + lw);
    float ftCircle = cSeg(length(vec2(p.x, ay - (hl - keyD))) - 1.8, lw, fw);
    float threeR = min(uCourtSize.x * 0.44, uCourtSize.y * 0.24);
    float hoopY = hl - uCourtSize.y * 0.055;
    float threeArc = cSeg(length(vec2(p.x, ay - hoopY)) - threeR, lw, fw) * step(ay, hoopY);
    lines += midCircle + keyFront + keySides + ftCircle + threeArc;
  } else {
    // 网球场：发球线与双打线
    float srvLine = cSeg(ay - hl * 0.48, lw, fw) * step(abs(p.x), hw * 0.78);
    float midSrv = cSeg(p.x, lw, fw) * step(ay, hl * 0.48);
    float singles = cSeg(abs(p.x) - hw * 0.78, lw, fw) * step(ay, hl);
    lines += srvLine + midSrv + singles;
  }

  vec3 lineCol = mix(vec3(0.95, 0.96, 0.97), vec3(0.46, 0.54, 0.60), uNightMix);
  diffuseColor.rgb = mix(baseCol, lineCol, clamp(lines, 0.0, 1.0) * clamp(0.14 / max(fw, 0.05), 0.35, 0.92));
}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (uHasEpdmNorm > 0.5) {
  float cFade = 1.0 - smoothstep(0.08, 0.55, length(fwidth(vCourtLocal)));
  vec3 cn = texture2D(uEpdmNorm, vCourtLocal * 0.9).rgb * 2.0 - 1.0;
  normal = normalize(mat3(viewMatrix) * normalize(vec3(cn.x * 0.18 * cFade, 1.0, cn.y * 0.18 * cFade)));
}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
if (uNightMix > 0.01) {
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.12, 0.15, 0.19) * uNightMix;
}`)},r}function la(s,t,n){var m,x;const e=new O;e.name=`${s}-sports-3d-detail`;const a=[],r=[],i=u=>(a.push(u),u),l=u=>(r.push(u),u),o=[],c=[],f=[],g=[],v=[],y=Wn[s],b=$o[s],z=(u,W)=>{const w=W==="basketball"?14.5:10.2,L=W==="basketball"?27:21,H=3.2,X=Math.max(w,u.widthM-4),ce=Math.max(L,u.lengthM-4),me=Math.max(1,Math.min(4,Math.floor((X+H)/(w+H)))),Te=Math.max(1,Math.min(3,Math.floor((ce+H)/(L+H)))),ge=Math.max(1,Math.min(4,Math.floor((ce+H)/(w+H)))),se=Math.max(1,Math.min(3,Math.floor((X+H)/(L+H)))),Ie=ge*se>me*Te,He=Ie?ge:me,Me=Ie?se:Te,J=Ie?u.yaw+Math.PI/2:u.yaw,re=He*w+(He-1)*H,ie=Me*L+(Me-1)*H,fe=l(Gn(n,w,L,W)),le=i(new Ne(w+2.4,L+2.4));le.rotateX(-Math.PI/2);const ee={cx:u.cx,cz:u.cz,yaw:J};for(let be=0;be<Me;be++)for(let Pe=0;Pe<He;Pe++){const j=-re/2+w/2+Pe*(w+H),R=-ie/2+L/2+be*(L+H),[G,,Q]=Be(ee,j,0,R),Z=new d(le,fe);if(Z.position.set(G,.135,Q),Z.rotation.y=J,Z.receiveShadow=!0,Z.layers.set(2),e.add(Z),W==="basketball")for(const D of[-1,1]){const A=R+D*(L*.5+.55),[Y,,B]=Be(ee,j,0,A);c.push(Ee(.24,3.25,.24,Y,1.62,B,J));const te=R+D*(L*.5-.15),[Ve,,oe]=Be(ee,j,0,te);c.push(Ee(.18,.18,1.45,Ve,3.12,oe,J));const ue=R+D*(L*.5-.85),[ze,,de]=Be(ee,j,0,ue);f.push(Ee(1.8,1.05,.08,ze,3.35,de,J)),o.push(Ee(1.84,.07,.1,ze,3.88,de,J)),o.push(Ee(1.84,.07,.1,ze,2.82,de,J));const Le=R+D*(L*.5-1.25),[We,,qe]=Be(ee,j,0,Le);g.push(Ee(.48,.07,.48,We,3.05,qe,J))}else{for(const Y of[-1,1]){const[B,,te]=Be(ee,j+Y*(w*.5+.4),0,R);c.push(Ee(.12,1.07,.12,B,.54,te,J))}const[D,,A]=Be(ee,j,0,R);f.push(Ee(w+.6,.96,.05,D,.52,A,J)),o.push(Ee(w+.7,.09,.07,D,1.02,A,J))}}};for(const u of b.green.features){if(u.geometry.type!=="Polygon")continue;const W=String(((m=u.properties)==null?void 0:m.kind)||"");if(W!=="pitch"&&W!=="stadium")continue;const w=kn(u.geometry.coordinates[0],t,y);if(!w)continue;const L=String(((x=u.properties)==null?void 0:x.id)||"");if(W==="pitch"&&!(s==="xiyuan"&&L==="w-370032526")&&w.lengthM>=80&&w.widthM>=50){const X=Math.min(w.widthM*.88,68),ce=Math.min(w.lengthM*.88,105),me=X*.5,Te=ce*.5,ge=Te*.84,se=s==="kaiyuan"?12.2:11.2,Ie=i(Rn(me+1.8,ge,se)),He=l(Tn(n,me+1.8,ge,se)),Me=new d(Ie,He);Me.position.set(w.cx,.12,w.cz),Me.rotation.y=w.yaw,Me.receiveShadow=!0,Me.layers.set(2),e.add(Me);const J=i(new Ne(X+2.4,ce+2.4));J.rotateX(-Math.PI/2);const re=l(In(n,X,ce)),ie=new d(J,re);ie.position.set(w.cx,.15,w.cz),ie.rotation.y=w.yaw,ie.receiveShadow=!0,ie.layers.set(2),e.add(ie);const fe=7.32,le=2.44,ee=2.1;for(const R of[-1,1]){const G=R*Te;for(const Y of[-1,1]){const[B,,te]=Be(w,Y*fe*.5,0,G);o.push(Ee(.14,le,.14,B,le*.5+.15,te,w.yaw));const[Ve,,oe]=Be(w,Y*fe*.5,0,G+R*ee*.5);o.push(Ee(.1,.1,ee,Ve,.22,oe,w.yaw))}const[Q,,Z]=Be(w,0,0,G);o.push(Ee(fe+.16,.14,.14,Q,le+.15,Z,w.yaw));const[D,,A]=Be(w,0,0,G+R*ee*.58);f.push(Ee(fe,le*1.08,.08,D,le*.5+.15,A,w.yaw,R*.52))}const[be,,Pe]=Be(w,me+se+4,0,ge*.35);v.push(Ee(3.2,.08,9.2,be,.14,Pe,w.yaw));const j=me+1.8+se+1.2;for(let R=-4;R<=4;R++){const G=R/4*ge;for(const Q of[-1,1]){const[Z,,D]=Be(w,Q*j,0,G);c.push(Ee(.14,1.35,.14,Z,.78,D,w.yaw))}}for(const R of[-1,1])for(let G=1;G<=7;G++){const Q=Math.PI*G/8,Z=Math.cos(Q)*j,D=R*(ge+Math.sin(Q)*j),[A,,Y]=Be(w,Z,0,D);c.push(Ee(.14,1.35,.14,A,.78,Y,w.yaw))}}else w.lengthM>=22&&w.widthM>=14&&z(w,L==="w-1572173721"||L==="w-367038570"?"tennis":"basketball")}if(s==="xiyuan"){const u=Uo(t[1]),W=(112.36736-t[0])*u,w=-(34.66163-t[1])*y;z({cx:W,cz:w,widthM:50,lengthM:58,yaw:-18.5*Math.PI/180},"basketball")}const P=(u,W,w,L=!0)=>{if(!u.length)return;const H=oo(u,!1);if(u.forEach(ce=>ce.dispose()),!H)return;a.push(H);const X=new d(H,W);X.name=w,X.castShadow=L,X.receiveShadow=!0,X.layers.set(2),e.add(X)},N=l(new K({color:15922423,roughness:.32,metalness:.42,envMapIntensity:1.1})),C=l(new K({color:2505034,roughness:.42,metalness:.65,envMapIntensity:1.2})),E=l(new K({color:15397626,roughness:.18,metalness:.12,transparent:!0,opacity:.46,side:gt})),I=l(new K({color:15094562,roughness:.38,metalness:.35})),T=l(new K({color:13218954,roughness:.96,metalness:0}));return P(o,N,`${s}-sports-white-metal`),P(c,C,`${s}-sports-dark-metal`),P(f,E,`${s}-sports-nets`,!1),P(g,I,`${s}-sports-rims`),P(v,T,`${s}-sports-sand`,!1),{group:e,dispose(){a.forEach(u=>u.dispose()),r.forEach(u=>u.dispose())}}}const En=.15,An=new Ce().makeScale(1,-1,1).setPosition(0,2*En,0),Fn=new Ce().makeScale(-1,1,1),dt=new ho,Ht=new $e,Dt=new $e,Fo=new $e,_n=new Ce;function Hn(s,t){const n=s.projectionMatrixInverse.copy(t).invert();if(dt.set(0,0,1,0).applyMatrix4(n),!Number.isFinite(dt.w)||Math.abs(dt.w)<1e-12)return!1;s.position.set(dt.x,dt.y,dt.z).divideScalar(dt.w);const e=t.elements;return Ht.set(-e[3],-e[7],-e[11]).normalize(),Dt.set(e[0],e[4],e[8]),Dt.addScaledVector(Ht,-Dt.dot(Ht)).normalize(),Fo.crossVectors(Ht,Dt),s.quaternion.setFromRotationMatrix(_n.makeBasis(Dt,Fo,Ht)),s.updateMatrixWorld(!0),s.projectionMatrix.multiplyMatrices(t,s.matrixWorld),s.projectionMatrixInverse.copy(s.projectionMatrix).invert(),!0}const Bt=new ho,Dn=new Ce;function Bn(s,t){t.multiplyMatrices(Fn,s).multiply(An),Bt.set(0,1,0,-.2).applyMatrix4(Dn.copy(t).invert().transpose());const n=Math.abs(Bt.x)+Math.abs(Bt.y)+Bt.z+Bt.w;if(n>1e-9){const e=t.elements,a=2/n;e[2]=-e[3],e[6]=a-e[7],e[10]=-e[11],e[14]=-.2*a-e[15]}return t}const $n=`
varying vec3 vPositionM;
varying vec2 vTile;
varying vec2 vUv;
varying vec4 vClip;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPositionM = world.xyz;
  vTile = position.xy;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * world;
  vClip = gl_Position;
}`,Vn=`
uniform sampler2D uReflected;
uniform float uStrength;
uniform float uNight;
uniform float uEdgeFeather;
uniform float uSheenBoost;
varying vec3 vPositionM;
varying vec2 vTile;
varying vec2 vUv;
varying vec4 vClip;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + 1.0), f.x), f.y);
}

// 反射贴图使用线性颜色，空白处按覆盖率透出天空，最后统一进行色调映射。
vec3 reflection(vec2 uv, vec2 offset, float lod, vec3 sky) {
  if (uStrength <= 0.0) return sky;
  vec2 q = uv + offset;
  vec2 edge = smoothstep(vec2(0.0), vec2(0.024), min(q, 1.0-q));
  vec4 r = textureLod(uReflected, q, lod);
  return max(vec3(0.0), sky + (r.rgb - sky * r.a) * (edge.x * edge.y * uStrength));
}
void main() {
  vec3 V = normalize(cameraPosition - vPositionM);
  float grazing = 1.0 - clamp(V.y, 0.0, 1.0);
  vec2 uv = 0.5 + vec2(-0.5, 0.5) * vClip.xy / vClip.w;
  vec2 p = vPositionM.xz;
  float footprint = length(fwidth(p));
  float fine = 1.0 - smoothstep(0.18, 1.6, footprint);
  vec3 sky = mix(vec3(.32,.49,.69), vec3(.028,.055,.108), uNight) * (0.76 + grazing);
  vec3 color;
  #ifdef LAKE
    // 米制风纹随地表固定，缩小时逐渐滤除细波，避免镜头移动时出现闪烁。
    float swell = noise(p * vec2(.21,.63));
    float ripple = noise(p * vec2(.73,2.9) + swell) - .5;
    float chop = noise(p * vec2(1.7,6.2)) - .5;
    float wave = .53 * (swell - .5) + (ripple + .42 * chop) * fine;
    vec2 slope = vec2(ripple * .42 + (swell - .5) * .37, wave);
    vec3 R = reflection(uv, slope * vec2(.011,.026), 1.0 + .8 * abs(wave), sky);
    vec3 deep = mix(vec3(.008,.105,.125), vec3(.008,.024,.050), uNight);
    vec3 body = deep * (.78 + .38 * noise(.058*p) + .22 * wave);
    float fresnel = .24 + .68 * pow(grazing, 1.9);
    color = body + R * fresnel * (1.0 + wave * .36);
    vec3 normal = normalize(vec3(slope.x*.25,1.0,slope.y*.22));
    float glitter = pow(max(0.0,dot(reflect(-V,normal),normalize(vec3(-.48,.68,.54)))), 150.0);
    color += vec3(1.0,.93,.78) * glitter * mix(.65,.22,uNight);
  #else
    vec2 tile = vTile / vec2(2.4, 1.2);
    vec2 fw = max(fwidth(tile), vec2(.001));
    vec2 edge = .5 - abs(fract(tile) - .5);
    vec2 joints = 1.0 - smoothstep(vec2(0.0), fw * .82 + .012, edge);
    float seam = max(joints.x,joints.y) * (1.0-smoothstep(.1,.7,max(fw.x,fw.y)));
    float slab = (hash(floor(tile)) - .5) * fine;
    float grain = (noise(vTile * 4.6) - .5) * fine;
    float moisture = smoothstep(.24,.82,noise(.19*vTile) * .64 + noise(.47*vTile) * .36);
    vec2 distort = vec2(slab*.3+grain,grain+slab*.4+noise(.8*vTile)-.5);
    vec3 R = reflection(uv, distort*vec2(.0018,.004), 2.25 - 1.30 * moisture + .26 * grain, sky);
    // 通透雨后湿青花岗岩底色（既保持镜面反差又不发黑发闷，清晰映出建筑液金倒影与暮蓝天光）
    vec3 stone = mix(vec3(.33,.32,.30), vec3(.024,.032,.048), uNight);
    stone *= 1.08 + .24*slab + .32*grain - .32*moisture;
    float sheen = (.105 + .295*moisture + .40*grazing*grazing) * mix(.55,1.0,uNight) * uSheenBoost;
    color = (stone + R * sheen) * (1.0 - .28 * seam);
  #endif
  if (uNight > 0.01) {
    float rDist = length(cameraPosition - vPositionM);
    float rFog = (1.0 - exp(-max(0.0, rDist - 175.0) * 0.00105)) * 0.44 * uNight;
    color = mix(color, vec3(0.012, 0.024, 0.048), rFog);
  }
  float alpha = 1.0;
  if (uEdgeFeather > 0.5) {
    vec2 ef = min(vUv, 1.0 - vUv);
    alpha = smoothstep(0.0, 0.16, ef.x) * smoothstep(0.0, 0.16, ef.y);
  }
  gl_FragColor = vec4(color, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;class ca{mirror=new sn;mirrorClip=new Ce;previous=new Ce;frustum=new Ho;bounds=[];strength={value:0};sampler={value:null};target=null;dirty=!0;enabled=!1;lastRenderMs=0;surface(t,n,e){const a=!!(e!=null&&e.feather),r=(e==null?void 0:e.sheenBoost)??1;return new _o({name:"kaiyuan-"+t+(a?"-feather":""),defines:t==="lake"?{LAKE:1}:{},uniforms:{uReflected:this.sampler,uStrength:this.strength,uNight:n,uEdgeFeather:{value:a?1:0},uSheenBoost:{value:r}},side:gt,transparent:a,depthWrite:!a,vertexShader:$n,fragmentShader:Vn})}register(t){t.layers.set(1),t.updateWorldMatrix(!0,!1);const n=t.geometry,e=n.getAttribute("position"),a=n.getIndex(),r=new $e,i=(a==null?void 0:a.count)??e.count;for(let l=0;l<i;l+=3){const o=new rn;for(let c=l;c<l+3;c++)r.fromBufferAttribute(e,a?a.getX(c):c),o.expandByPoint(r.applyMatrix4(t.matrixWorld));this.bounds.push(o)}}invalidate(){this.dirty=!0}enable(){this.enabled=!0,this.dirty=!0}async warmCompileAsync(t,n,e){if(!n.length||typeof t.compileAsync!="function"){this.enable();return}if(!this.target){const i=t.getContext(),l=Math.max(i.drawingBufferWidth||800,i.drawingBufferHeight||600),o=l<=1100?360:580,c=Math.min(.58,o/l),f=Math.max(64,Math.round((i.drawingBufferWidth||800)*c)),g=Math.max(64,Math.round((i.drawingBufferHeight||600)*c));this.target=new To(f,g,{generateMipmaps:!0,minFilter:Io}),this.sampler.value=this.target.texture}const a=[],r=t.getRenderTarget();try{t.setRenderTarget(this.target);for(const i of n)a.push(t.compileAsync(i,this.mirror,e))}finally{t.setRenderTarget(r)}try{await Promise.all(a)}catch{}this.enable()}render(t,n,e,a,r=16.25){if(!this.enabled||a<=r){this.strength.value=0;return}if(this.frustum.setFromProjectionMatrix(e),!this.bounds.some(N=>this.frustum.intersectsBox(N))){this.strength.value=0;return}const i=t.getContext(),l=Math.max(i.drawingBufferWidth,i.drawingBufferHeight),o=l<=1100,f=Math.min(o?.52:.58,(o?360:580)/l),g=Math.max(1,Math.round(i.drawingBufferWidth*f)),v=Math.max(1,Math.round(i.drawingBufferHeight*f));this.target||(this.target=new To(g,v,{generateMipmaps:!0,minFilter:Io}),this.sampler.value=this.target.texture),this.strength.value=Do.smoothstep(a,r,r+.75);const y=this.target.width===g&&this.target.height===v;if(!this.dirty&&this.previous.equals(e)&&y)return;const b=typeof performance<"u"?performance.now():Date.now(),z=o?95:48;if(!this.dirty&&y&&this.lastRenderMs>0&&b-this.lastRenderMs<z)return;if(this.target.setSize(g,v),!Hn(this.mirror,Bn(e,this.mirrorClip))){this.strength.value=0;return}const P=t.getRenderTarget();t.resetState();try{t.setRenderTarget(this.target),t.setClearColor(0,0),t.clear(!0,!0,!1),t.render(n,this.mirror),this.previous.copy(e),this.lastRenderMs=b,this.dirty=!1}finally{t.setRenderTarget(P)}}dispose(){var t;(t=this.target)==null||t.dispose(),this.target=null,this.sampler.value=null,this.bounds.length=0}}export{ca as K,la as a,ia as b,na as c,Jn as d,aa as e,mo as f,ea as g,Mn as h,qn as i,vo as j,On as k,Yn as l,Kn as m,wo as n,Zn as o,yn as p,ra as q,Qn as r,Hn as s,ta as t,oa as u,jn as v,sa as w};
