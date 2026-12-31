/* Draws the photo frames of this folder: node draw.mjs <folder> */
import fs from "node:fs";
const out = process.argv[2];
const C = { main:"#0f6f7b", second:"#bc293f", accent:"#f0b94d", surface:"#fdfcf7", ink:"#0a2b30", deep:"#0b525c" };
const r = (n) => +n.toFixed(2);
const P = (d, f, x="") => `<path d="${d}" fill="${f}" ${x}/>`;
const L = (d, s, w, x="") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${x}/>`;
const R = (x,y,w,h,f) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${f}"/>`;
const O = (x,y,a,f) => `<circle cx="${r(x)}" cy="${r(y)}" r="${a}" fill="${f}"/>`;
const at = (x,y,s,g,rot=0) => `<g transform="translate(${r(x)} ${r(y)}) rotate(${r(rot)}) scale(${s})">${g}</g>`;
const pts = (a) => `M${a.map(([x,y])=>`${r(x)} ${r(y)}`).join("L")}Z`;

/** A square picture: one band turned to all four sides, and one corner. `c` is the depth, `len` the edge. */
function frame({ c, len, band, corner, defs="" }) {
  const T = 2*c+len, m = T/2;
  const side = [0,90,180,270].map((a)=>`<g transform="rotate(${a} ${m} ${m})"><g clip-path="url(#b)">${band(c,len)}</g></g>`).join("");
  const cor = [0,90,180,270].map((a)=>`<g transform="rotate(${a} ${m} ${m})">${corner(c)}</g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(T)} ${r(T)}" width="${r(T)}" height="${r(T)}"><defs><clipPath id="b"><rect x="${c}" y="0" width="${r(len)}" height="${c}"/></clipPath>${defs}</defs>${cor}${side}</svg>`;
}

/* ---------- خاتم ---------- */
const H=22/ (22*Math.sqrt(3)) * 38; // so that one repeat is a whole number of pixels
function hexagon(k, colours) {
  const s=H/(k*Math.sqrt(3)); const by={};
  const add=(f,a)=>{(by[f]??=[]).push(pts(a))};
  for (let sec=0; sec<6; sec++) {
    const a=sec*Math.PI/3,b=a+Math.PI/3,u=[Math.cos(a)*s,Math.sin(a)*s],v=[Math.cos(b)*s,Math.sin(b)*s];
    const q=(i,j)=>[u[0]*i+v[0]*j,u[1]*i+v[1]*j];
    for (let n=1;n<=k;n++) {
      for (let j=0;j<n;j++) add(colours[n-1][0][j]??colours[n-1][0][0],[q(n-1-j,j),q(n-j,j),q(n-1-j,j+1)]);
      for (let j=0;j<n-1;j++) add(colours[n-1][1],[q(n-1-j,j),q(n-2-j,j+1),q(n-1-j,j+1)]);
    }
  }
  return `<g id="h" stroke="${C.accent}" stroke-width=".3">${Object.entries(by).map(([f,d])=>P(d.join(""),f)).join("")}</g>`;
}
const field=(x0,x1,y0)=>{let g="";const cy=y0+H/2;for(let i=Math.floor(x0/38)-1;i*38<x1+38;i++) for(const [x,y] of [[i*38,cy],[i*38+19,cy-H/2],[i*38+19,cy+H/2]]) if(x>x0-14&&x<x1+14) g+=`<use href="#h" x="${r(x)}" y="${r(y)}"/>`;return g;};
const chain = (x0,x1,y,h,w) => { let g=R(x0,y,x1-x0,h,C.ink); for(let x=Math.floor(x0/w/2)*2*w;x<x1;x+=2*w) g+=R(x+w/2,y,w,h,C.surface); return g; };
function khatamFrame(k, colours) {
  const len0=38*4,c=40,y0=9.2,w=38/10,yb=y0+H;
  const lines=(x0,x1)=>R(x0,0,x1-x0,c,C.ink)+R(x0,1.4,x1-x0,1.6,C.accent)+chain(x0,x1,3.7,3.4,w/2)+R(x0,7.7,x1-x0,1.5,C.accent)
    +R(x0,yb,x1-x0,1.5,C.accent)+chain(x0,x1,yb+2.1,2.6,w/2)+R(x0,yb+5.3,x1-x0,1.9,C.accent)+R(x0,yb+7.2,x1-x0,c-yb-7.2,C.second);
  const strip=(x0,x1)=>lines(x0,x1)+`<g clip-path="url(#f)">${field(x0,x1,y0)}</g>`;
  const defs=`${hexagon(k,colours)}<clipPath id="f"><rect x="-60" y="${y0}" width="${60+len0+60}" height="${r(H)}"/></clipPath><clipPath id="t1"><path d="M0 0L43 43V0Z"/></clipPath>`;
  const len=38*4; // long pieces: fewer joins
  return frame({c,len,defs,
    band:(c)=>`<g transform="translate(${c} 0)">${strip(-2,len+2)}</g>`,
    corner:(c)=>{const tri=`<g clip-path="url(#t1)"><g transform="translate(${c} 0)">${strip(-41,3)}</g></g>`;
      return tri+`<g transform="matrix(0 1 1 0 0 0)">${tri}</g>`+L("M1 1L39.4 39.4",C.accent,.8);}});
}

/* ---------- تذهیب ---------- */
const petal="M0 0C-4 -3 -4.6 -8 -1.6 -9.6C-.8 -10 -.3 -9.4 0 -8.8C.3 -9.4 .8 -10 1.6 -9.6C4.6 -8 4 -3 0 0Z";
const rose=(a,b,h,n=6)=>Array.from({length:n},(_,i)=>`<path d="${petal}" fill="${a}" stroke="${C.ink}" stroke-width=".5" transform="rotate(${i*360/n})"/>`).join("")
  +Array.from({length:n},(_,i)=>`<path d="M0 -1C-1.6 -2.6 -1.4 -5 0 -6.2C1.4 -5 1.6 -2.6 0 -1Z" fill="${b}" transform="rotate(${i*360/n})"/>`).join("")+O(0,0,1.9,h)+O(0,0,.8,C.ink);
const eslimi="M0 0C-3 -2.5 -3.4 -7.5 .6 -10.5C.2 -7.6 1.6 -6.6 3.2 -5.4C4 -3 2.4 -.8 0 0Z";
const leaf=(x,y,s,rot,f=C.accent)=>at(x,y,s,P(eslimi,f),rot);
const bud=(x,y,s,rot,f)=>at(x,y,s,P("M0 0C-3.4 -1.6 -3.6 -5.6 0 -9C3.6 -5.6 3.4 -1.6 0 0Z",f,`stroke="${C.ink}" stroke-width=".4"`)+P("M0 -.5C-1.2 -2 -1.2 -4.4 0 -6C1.2 -4.4 1.2 -2 0 -.5Z",C.accent)+P("M0 1.5C-3 1 -4.2 -1.4 -4.4 -3.2C-2.4 -2.6 -.8 -1 0 .4C.8 -1 2.4 -2.6 4.4 -3.2C4.2 -1.4 3 1 0 1.5Z",C.accent),rot);
function tazhibFrame() {
  const c=48, len=76, top=13, y0=17.6, h=22.4, m=y0+h/2;
  const lines=(x0,x1)=>R(x0,top,x1-x0,c-top,C.ink)+R(x0,top+.9,x1-x0,2.6,C.accent)+R(x0,y0,x1-x0,h,C.deep)
    +R(x0,y0+h+.9,x1-x0,2.8,C.accent)+R(x0,y0+h+4.4,x1-x0,1.3,C.second)+R(x0,y0+h+5.7,x1-x0,2,C.surface)+R(x0,y0+h+7.1,x1-x0,.6,C.ink);
  const ray=(x,h1,big)=>L(`M${r(x)} ${top}V${r(top-h1)}`,C.main,.75)+(big
    ? P(`M${r(x)} ${top-h1-3.6}L${r(x+1.7)} ${top-h1-.8}L${r(x)} ${top-h1+2}L${r(x-1.7)} ${top-h1-.8}Z`,C.second)+P(`M${r(x-3)} ${top}C${r(x-2.6)} ${top-3} ${r(x-1)} ${top-3.4} ${r(x)} ${top-6}C${r(x+1)} ${top-3.4} ${r(x+2.6)} ${top-3} ${r(x+3)} ${top}Z`,C.main)
    : O(x,top-h1,.95,C.accent));
  const band=(c)=>{
    return lines(c-1,c+len+1)+'<use href="#v"/>';
  };
  const living=(c)=>{
    let g="";
    const W=(x)=>c+x; // the vine: up over the first half, down over the second
    g+=L(`M${W(-19)} ${m+7}C${W(-9)} ${m+7} ${W(-9)} ${m-7} ${W(0)} ${m-7}`,C.accent,1.1);
    const half=(x,s)=>{ // s: 1 = the curl hangs, -1 = it rises
      const Y=(v)=>r(m+v*s), X=(v)=>r(W(x+v));
      return L(`M${X(-19)} ${Y(8)}C${X(-7)} ${Y(9)} ${X(-12)} ${Y(-8.6)} ${X(0)} ${Y(-8.6)}C${X(12)} ${Y(-8.6)} ${X(7)} ${Y(9)} ${X(19)} ${Y(8)}`,C.accent,1.15)
       +L(`M${X(-10.6)} ${Y(-1)}C${X(-15)} ${Y(-9)} ${X(-22)} ${Y(-7)} ${X(-20)} ${Y(-2.4)}`,C.accent,.9)
       +L(`M${X(10.6)} ${Y(-1)}C${X(15)} ${Y(-9)} ${X(22)} ${Y(-7)} ${X(20)} ${Y(-2.4)}`,C.accent,.9);
    };
    for(const i of [-1,0,1,2]) g+=half(19+i*38,i%2?-1:1);
    for(const i of [-1,0,1,2]) { const s=i%2?-1:1,x=W(19+i*38),e=W(38+i*38);
      g+=leaf(x-8.5,m-4*s,.62,s>0?-150:-30)+leaf(x+8.5,m-4*s,.62,s>0?120:60)
       +O(e-19-9.2,m+4*s,1,C.surface)+O(e-19+9.2,m+4*s,1,C.surface);
      g+=at(x,m+1.4*s,.82,rose(i%2?C.surface:C.second,i%2?C.second:C.accent,i%2?C.accent:C.surface));
      g+=bud(e,m+(4.2)*s,.72,s>0?0:180,i%2?C.second:C.surface);
    }
    for(let i=0;i<=8;i++) g+=ray(c+i*len/8, i%2?4.4:7.4, i%2===0);
    return g;
  };
  const corner=(c)=>{
    const o=top, d=c-top; // a square of its own, with a sun in it
    let g=R(o,o,d,d,C.ink)+R(o+.9,o+.9,d-.9,d-.9,C.accent)+R(o+3.5,o+3.5,d-3.5,d-3.5,C.ink)+R(o+4.6,o+4.6,h,h,C.second);
    g+=P(`M${y0+h} ${y0}H${y0+h+.9}V${y0+h+.9}H${y0}V${y0+h}H${y0+h}Z`,C.ink);
    // the ruled lines turn around the photo
    const e=y0+h; g+=R(e+.9,e+.9,c-e-.9,c-e-.9,C.accent)+R(e+4.4,e+4.4,c-e-4.4,c-e-4.4,C.second)+R(e+5.7,e+5.7,c-e-5.7,c-e-5.7,C.surface)+R(e+7.1,e+7.1,c-e-7.1,c-e-7.1,C.ink);
    // sides of this square that the bands reach
    for (const f of [(x,y,w,hh,k)=>R(x,y,w,hh,k),(x,y,w,hh,k)=>R(y,x,hh,w,k)]) {
      g+=f(e,o,c-e,.9,C.ink)+f(e,o+.9,c-e,2.6,C.accent)+f(e,o+3.5,c-e,1.1,C.ink)+f(e+.9,y0,2,h,C.accent)+f(e+2.9,y0,c-e-2.9,h,C.deep);
      g+=f(e+.9,e,c-e,.9,C.ink);
    }
    g+=R(e+.9,e+.9,c-e-.9,2.8,C.accent)+R(e+.9,e+.9,2.8,c-e-.9,C.accent)+R(e+3.7,e+3.7,c-e-3.7,.7,C.ink)+R(e+3.7,e+3.7,.7,c-e-3.7,C.ink)+R(e+4.4,e+4.4,c-e-4.4,c-e-4.4,C.second)+R(e+5.7,e+5.7,c-e-5.7,c-e-5.7,C.surface)+R(e+7.1,e+7.1,c-e-7.1,c-e-7.1,C.ink);
    const q=y0+h/2;
    const st=(a,b,n,t=0)=>pts(Array.from({length:n*2},(_,i)=>{const an=i*Math.PI/n+t,z=i%2?b:a;return[q+z*Math.sin(an),q-z*Math.cos(an)]}));
    g+=P(st(11,8.2,8,Math.PI/8),C.accent)+P(st(9.7,7.2,8,Math.PI/8),C.deep)+at(q,q,.78,rose(C.surface,C.second,C.accent,8));
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]) g+=O(y0+2.4+a*(h-4.8),y0+2.4+b*(h-4.8),1.1,C.accent);
    // the vine and the rays run on until they meet the square
    const T=2*c+len;
    g+=`<g clip-path="url(#n1)"><g transform="translate(${-len} 0)"><use href="#v"/></g></g><g transform="rotate(-90 ${T/2} ${T/2})"><g clip-path="url(#n2)"><g transform="translate(${len} 0)"><use href="#v"/></g></g></g>`;
    // rays, and a longer one from the very corner
    for(const x of [o+4,o+13.5,o+23,o+28.5].slice(0,3)) { g+=ray(x,x===o+13.5?7.4:4.4,x===o+13.5); g+=`<g transform="matrix(0 1 1 0 0 0)">${ray(x,x===o+13.5?7.4:4.4,x===o+13.5)}</g>`; }
    g+=`<g transform="rotate(-45 ${o} ${o}) translate(${o} ${o})"><g transform="translate(0 ${-top})">${ray(0,8.4,true)}</g></g>`;
    return g;
  };
  const gap=[y0+h+3.2,c-y0-h-1.2], T=2*c+len;
  return frame({c,len,band,corner,defs:`<g id="v">${living(c)}</g><clipPath id="n1"><rect x="${r(gap[0])}" y="0" width="${r(gap[1])}" height="${c}"/></clipPath><clipPath id="n2"><rect x="${r(T-gap[0]-gap[1])}" y="0" width="${r(gap[1])}" height="${c}"/></clipPath>`});
}

/* ---------- کتیبه ---------- */
function katibeFrame() {
  const c=46,len=92,y0=5.2,h=22,m=y0+h/2;
  const lines=(x0,x1)=>R(x0,0,x1-x0,c,C.surface)+R(x0,0,x1-x0,1.2,C.ink)+R(x0,1.2,x1-x0,2.8,C.accent)+R(x0,4,x1-x0,h+2.4,C.ink)+R(x0,y0,x1-x0,h,C.second)+R(x0,y0+h+1.2,x1-x0,2.8,C.accent)+R(x0,y0+h+4,x1-x0,1,C.ink)
     +R(x0,c-3.4,x1-x0,1.8,C.accent)+R(x0,c-1,x1-x0,1,C.main);
  // a long plaque with lobed ends
  const plaque=(cx,w,k)=>{const a=w/2,b=9.2*k,e=a-13*k;const X=(v)=>r(cx+v),Y=(v)=>r(m+v);
    return `M${X(-e)} ${Y(-b)}H${X(e)}C${X(e+1)} ${Y(-b+3.4*k)} ${X(e+4*k)} ${Y(-b+3.6*k)} ${X(e+5*k)} ${Y(-b+3.6*k)}C${X(e+5.4*k)} ${Y(-2.6*k)} ${X(a-2.6*k)} ${Y(-2.4*k)} ${X(a)} ${Y(0)}C${X(a-2.6*k)} ${Y(2.4*k)} ${X(e+5.4*k)} ${Y(2.6*k)} ${X(e+5*k)} ${Y(b-3.6*k)}C${X(e+4*k)} ${Y(b-3.6*k)} ${X(e+1)} ${Y(b-3.4*k)} ${X(e)} ${Y(b)}H${X(-e)}C${X(-e-1)} ${Y(b-3.4*k)} ${X(-e-4*k)} ${Y(b-3.6*k)} ${X(-e-5*k)} ${Y(b-3.6*k)}C${X(-e-5.4*k)} ${Y(2.6*k)} ${X(-a+2.6*k)} ${Y(2.4*k)} ${X(-a)} ${Y(0)}C${X(-a+2.6*k)} ${Y(-2.4*k)} ${X(-e-5.4*k)} ${Y(-2.6*k)} ${X(-e-5*k)} ${Y(-b+3.6*k)}C${X(-e-4*k)} ${Y(-b+3.6*k)} ${X(-e-1)} ${Y(-b+3.4*k)} ${X(-e)} ${Y(-b)}Z`;};
  const quatre=(x)=>P(Array.from({length:4},(_,i)=>{const a=i*Math.PI/2;return`M${r(x)} ${r(m)}m${r(5*Math.cos(a)-3.6)} ${r(5*Math.sin(a))}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0`}).join(""),C.accent)+at(x,m,.5,rose(C.surface,C.main,C.accent,8));
  const band=(c)=>{let g=lines(c-1,c+len+1);
    const cx=c+len/2; g+=P(plaque(cx,70,1),C.accent)+P(plaque(cx,66.4,.86),C.deep);
    const vine=(s)=>L(`M${cx} ${m}C${cx+s*5} ${m-7} ${cx+s*11} ${m-6} ${cx+s*13} ${m}C${cx+s*15} ${m+6} ${cx+s*21} ${m+5} ${cx+s*24} ${m}`,C.accent,1)
      +leaf(cx+s*8,m-4.6,.5,s>0?150:-150)+leaf(cx+s*16.5,m+3.6,.5,s>0?20:-20)+O(cx+s*8.4,m+2.4,.9,C.surface)+O(cx+s*18.6,m-2.6,.9,C.surface)+at(cx+s*25.4,m,.55,P("M0 0C-3.4 -1.6 -3.6 -5.6 0 -9C3.6 -5.6 3.4 -1.6 0 0Z",C.second)+P("M0 -1C-1.4 -2.4 -1.4 -4.6 0 -6.4C1.4 -4.6 1.4 -2.4 0 -1Z",C.surface),s*90);
    g+=vine(1)+vine(-1)+at(cx,m,.72,rose(C.surface,C.second,C.accent,8));
    for(const x of [c,c+len]) g+=quatre(x);
    for(const x of [c+13,c+len-13]) for(const y of [y0+3.4,y0+h-3.4]) g+=P(`M${x} ${y-1.8}L${x+1.8} ${y}L${x} ${y+1.8}L${x-1.8} ${y}Z`,C.surface);
    return g;};
  const corner=(c)=>{ const e=y0+h; let g=R(0,0,c,c,C.surface)+R(0,0,c,c,C.ink)+R(1.2,1.2,c,c,C.accent)+R(4,4,c,c,C.ink)+R(y0,y0,c,c,C.second)+R(e,e,c,c,C.ink)+R(e+1.2,e+1.2,c,c,C.accent)+R(e+4,e+4,c,c,C.ink)+R(e+5,e+5,c,c,C.surface)+R(c-3.4,c-3.4,8,8,C.accent)+R(c-1.6,c-1.6,8,8,C.surface)+R(c-1,c-1,8,8,C.main)+R(c,c,9,9,C.surface);
    g=`<g clip-path="url(#k)">${g}</g>`;
    const q=m; const st=(a,b,n,t=0)=>pts(Array.from({length:n*2},(_,i)=>{const an=i*Math.PI/n+t,z=i%2?b:a;return[q+z*Math.sin(an),q-z*Math.cos(an)]}));
    g+=P(st(10.6,8.1,8,Math.PI/8),C.accent)+P(st(9.3,7.1,8,Math.PI/8),C.main)+at(q,q,.72,rose(C.surface,C.second,C.accent,8));
    const x=c; g+=`<g clip-path="url(#k)">${quatre(x)}<g transform="matrix(0 1 1 0 0 0)">${quatre(x)}</g></g>`;
    return g;};
  return frame({c,len,band,corner,defs:`<clipPath id="k"><path d="M0 0H${c+3}V${c}H${c}V${c+3}H0Z"/></clipPath>`});
}
/* ---------- کوچک: for pictures of about 60 to 130 pixels, where only a few large shapes can be read ---------- */
function smallFrame(ground, corner8, mat) {
  const c=20,len=48,y0=mat?3.6:4.4,h=mat?9:11,m=y0+h/2;
  const lines=(x0,x1)=>R(x0,0,x1-x0,c,mat?C.surface:C.ink)+R(x0,0,x1-x0,1,C.ink)+R(x0,1,x1-x0,y0-1.6,C.accent)+R(x0,y0-.6,x1-x0,h+1.2,C.ink)+R(x0,y0,x1-x0,h,ground)
    +R(x0,y0+h+.6,x1-x0,2,C.accent)+(mat?R(x0,c-1.2,x1-x0,1.2,C.accent):R(x0,c-1.6,x1-x0,1.6,C.second));
  const four=(x,k,f,heart)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>O(x+a*2*k,m+b*2*k,1.75*k,f)).join("")+O(x,m,1.2*k,heart);
  const band=(c)=>{let g=lines(c-2,c+len+2);
    for(let i=0;i<=4;i++) g+= i%2 ? four(c+i*12,1.05,C.surface,C.second) : four(c+i*12,1.05,mat?C.accent:C.second,mat?C.main:C.accent);
    for(let i=0;i<4;i++) g+=P(`M${c+6+i*12} ${m-2.6}L${c+7.7+i*12} ${m}L${c+6+i*12} ${m+2.6}L${c+4.3+i*12} ${m}Z`,C.accent);
    return g;};
  const corner=(c)=>{const tri=`<g clip-path="url(#t)">${lines(0,c+2)}</g>`;const z=y0-.6,w=h+1.2;
    const st=(a,b)=>pts(Array.from({length:16},(_,i)=>{const an=i*Math.PI/8+Math.PI/8,k=i%2?b:a;return[m+k*Math.sin(an),m-k*Math.cos(an)]}));
    return tri+`<g transform="matrix(0 1 1 0 0 0)">${tri}</g>`+R(z,z,w,w,C.ink)+R(y0,y0,h,h,corner8)+P(st(h*.48,h*.36),C.accent)+P(st(h*.3,h*.2),C.surface)+O(m,m,1,C.second);};
  return frame({c,len,band,corner,defs:`<clipPath id="t"><path d="M0 0L22 22V0Z"/></clipPath>`});
}
const all={ khatam:[khatamFrame(3,[[[C.second]],[[C.main],C.accent],[[C.ink,C.main,C.ink],C.surface]]),40], "khatam-s":[khatamFrame(2,[[[C.second]],[[C.main],C.surface]]),40], tazhib:[tazhibFrame(),48], katibe:[katibeFrame(),46], "tazhib-s":[smallFrame(C.deep,C.second,false),20], "katibe-s":[smallFrame(C.second,C.main,true),20] };
for (const [n,[svg,c]] of Object.entries(all)) { fs.writeFileSync(`${out}/${n}.svg`,svg); console.log(n,c,svg.length); }
