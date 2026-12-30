/* Enjin WebGL2 ringkas untuk SKTBT Virtual Campus. Tiada pustaka luar, jadi aplikasi berfungsi tanpa internet. */
(function () {
  'use strict';
  /* ---------- matriks ---------- */
  const M = {
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    persp(fy, as, n, f) { const t = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = t / as; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
    ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
    look(e, c, u) {
      let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = 1 / Math.hypot(zx, zy, zz); zx *= l; zy *= l; zz *= l;
      let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = 1 / Math.hypot(xx, xy, xz); xx *= l; xy *= l; xz *= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
    },
    inv(m) {
      const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m;
      const A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g, G = i * o - j * n, H = i * p - k * n, I = i * q - l * n, J = j * p - k * o, K = j * q - l * o, L = k * q - l * p;
      let t = A * L - B * K + C * J + D * I - E * H + F * G; t = 1 / t;
      return new Float32Array([(f * L - g * K + h * J) * t, (c * K - b * L - d * J) * t, (o * F - p * E + q * D) * t, (k * E - j * F - l * D) * t, (g * I - e * L - h * H) * t, (a * L - c * I + d * H) * t, (p * C - n * F - q * B) * t, (i * F - k * C + l * B) * t, (e * K - f * I + h * G) * t, (b * I - a * K - d * G) * t, (n * E - o * C + q * A) * t, (j * C - i * E - l * A) * t, (f * H - e * J - g * G) * t, (a * J - b * H + c * G) * t, (o * B - n * D - p * A) * t, (i * D - j * B + k * A) * t]);
    }
  };

  /* ---------- shader bersama ---------- */
  const UB = `
  uniform mat4 uVP, uSunVP, uSunD;
  uniform vec3 uCam, uSun, uSunCol, uSky, uGnd, uFog, uZen;
  uniform float uBuild, uTime, uExplode, uNight, uRoom, uFogD, uEnd, uPxm;
  uniform float uVis[6], uCut[6];`;
  const HEAD = `#version 300 es
  precision highp float; precision highp int;` + UB;

  const VS_STATIC = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aCol;
  layout(location=3) in vec2 aUV; layout(location=4) in vec4 aAnim; layout(location=5) in vec4 aMeta;` + UB + `
  out vec3 vW; out vec3 vN; out vec3 vCol; out vec2 vUV; out vec3 vL; out vec4 vS; out vec4 vD; out float vA;
  flat out int vMat; flat out float vCut; flat out float vRoom; out float vRel; flat out float vVis;
  const float FH=3.4, FB=.35;
  void main(){
    int li=int(aMeta.x+.5); vec3 p=aPos; vec3 n=aNor; vL=aPos;
    float t=clamp((uBuild-aAnim.x)/max(aAnim.y,.001),0.,1.); float e=1.-pow(1.-t,3.);
    float alive=step(.0001,t); int md=int(aAnim.w+.5);
    if(md==0) p.y=aAnim.z+(p.y-aAnim.z)*e;
    else if(md==1){ p.y+=(1.-e)*24.; }
    else if(md==2||md==4){
      if(md==2){ float a=sin(uTime*.45+aAnim.z)*1.5+aAnim.z; vec2 q=p.xz-aUV; float c=cos(a),s=sin(a); p.xz=aUV+vec2(q.x*c+q.y*s,-q.x*s+q.y*c); n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c); }
      p.y*=e; float g=smoothstep(uEnd-2.6,uEnd-1.4,uBuild); p.y-=g*42.; alive*=step(g,.995);
    }
    else if(md==3){ float w=aAnim.z; p.y+=sin(uTime*5.-w*3.2)*.07*w; vec2 o=vec2(sin(uTime*4.2-w*2.6),cos(uTime*3.6-w*2.2)); p.xz+=o*.12*w; alive*=t; }
    vA=1.; float mpp=distance(uCam,p)*uPxm;
    /* garisan nipis dikekalkan sekurang-kurangnya 1.3 piksel; kelegapan dikurangkan supaya tidak berkelip dari jauh */
    if(md==6||md==7){ float h=max(length(aUV),1e-4),w=max(h,.65*mpp); vA=h/w; if(md==6) p.xz+=aUV/h*(w-h); else { p.y=p.y*e+aUV.x/h*(w-h); } alive*=step(.0001,t); }
    float v=uVis[li]; p.y+=uExplode*aMeta.y+(1.-v)*(1.-v)*9.;
    vW=p; vN=n; vCol=aCol.rgb; vMat=int(aCol.a*255.+.5); vUV=aUV; vCut=uCut[li]; if(vMat==14) vA*=clamp(1.7-mpp*11.,0.,1.); vRel=aPos.y-(FB+(aMeta.x-1.)*FH); vRoom=aMeta.z; vVis=v;
    vS=uSunVP*vec4(p+n*.12,1.); vD=uSunD*vec4(p+n*.05,1.);
    gl_Position=(alive<.5||v<.02||vA<.03)?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);
  }`;

  const LIGHT = `
  uniform highp sampler2DShadow uShadow, uShadowD; uniform float uShTex, uShTexD;
  float tapis(highp sampler2DShadow m,vec3 q,float tx){ float r=0.; for(int i=0;i<4;i++){ vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)*1.4*tx; r+=texture(m,vec3(q.xy+o,q.z)); } return r*.25; }
  /* dua peta bayang: kampus (tetap, tidak ikut kamera) dan orang (ikut kamera, dikunci pada grid teksel) */
  float shadow(vec4 s,vec4 d,float nl){
    vec3 q=s.xyz*.5+.5; float a=1.; if(q.z<1.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ q.z-=.0005+.0011*(1.-nl); vec2 e=smoothstep(vec2(.5),vec2(.46),abs(q.xy-.5)); a=mix(1.,tapis(uShadow,q,uShTex),e.x*e.y); }
    q=d.xyz*.5+.5; if(a>.01&&q.z<1.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ q.z-=.0004; vec2 e=smoothstep(vec2(.5),vec2(.38),abs(q.xy-.5)); a*=mix(1.,texture(uShadowD,q),e.x*e.y); }
    return a; }
  vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012522; }
  vec3 outc(vec3 c){ c=max(c,0.); c=c*1.22/(1.+c*.92); float l=dot(c,vec3(.3,.59,.11)); c=max(mix(vec3(l),c,1.12),0.); return pow(c,vec3(1./2.2)); }
  float hash(vec2 p){ uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334673u,3812015801u); uint n=(q.x^q.y)*1597334673u; return float(n>>8)/16777215.; }
  float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
  /* hingar yang pudar apabila butirannya lebih kecil daripada satu piksel */
  float nz(vec2 p,float f,float fw){ float k=smoothstep(.62,.22,fw*f); return k<=0.?.5:mix(.5,noise(p*f),k); }
  vec3 skyc(vec3 d){ float h=clamp(d.y,0.,1.); vec3 c=mix(uFog,uZen,pow(h,.55)); float s=max(dot(d,uSun),0.); return c+uSunCol*(pow(s,350.)*1.6+pow(s,14.)*.14)*(1.-.75*uNight); }
  vec3 fog(vec3 c,vec3 w){ float d=distance(w,uCam); float f=1.-exp(-pow(d*uFogD,2.2)); vec3 dir=normalize(w-uCam); return mix(c,skyc(vec3(dir.x,max(dir.y,.0),dir.z)),clamp(f,0.,1.)); }
  float bayer(vec2 p){ ivec2 q=ivec2(p)&3; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[q.y*4+q.x])+.5)/16.; }`;

  const FS_STATIC = HEAD + LIGHT + `
  in vec3 vW; in vec3 vN; in vec3 vCol; in vec2 vUV; in vec3 vL; in vec4 vS; in vec4 vD; in float vA;
  flat in int vMat; flat in float vCut; flat in float vRoom; in float vRel; flat in float vVis;
  uniform sampler2D uAtlas; uniform vec2 uReveal; uniform vec4 uField; uniform vec2 uLampu[20];
  out vec4 o;
  void main(){
    float al=vA*vVis; if(al<.985) al+=(bayer(gl_FragCoord.xy)-.5)*.24; if(al<.04) discard;
    bool cut=vCut<3.3; if(cut&&vRel>vCut&&!(vMat==1&&vRel<2.)) discard;
    vec3 N=normalize(vN); bool back=!gl_FrontFacing; if(back) N=-N;
    vec3 V=normalize(uCam-vW); vec3 col=lin(vCol); float spec=0.,gl=24.; vec3 emi=vec3(0.); float dist=distance(vW,uCam);
    vec3 dx=dFdx(vL),dy=dFdy(vL); float fw=max(max(length(dx),length(dy)),1e-4);
    int m=vMat;
    if(cut&&back&&m==5){ o=vec4(outc(vec3(.95,.62,.16)*(uNight>.5?.8:1.05)),al); return; }
    if(m==1){ float st=fract(vL.y*4.2); float k=smoothstep(.0,.16,st)*smoothstep(1.,.8,st); float fd=smoothstep(.26,.07,fwidth(vL.y*4.2)); col*=mix(.965,.62+.45*k,fd); col*=.86+.28*nz(vL.xz,1.3,fw)+.1*nz(vL.xz,7.,fw); }
    else if(m==2){ vec3 R=reflect(-V,N); vec3 sk=skyc(normalize(vec3(R.x,abs(R.y)+.05,R.z))); float fr=.22+.6*pow(1.-max(dot(N,V),0.),3.); col=mix(col,sk,fr); spec=.9; gl=90.;
      float rn=hash(floor(vL.xz*.31)+floor(vL.y*.3)*3.7); emi+=vec3(1.,.64,.26)*uNight*step(.24,rn)*(.7+.6*rn)*2.3; }
    else if(m==3){ vec2 q=vL.xz*2.2; q.x+=.5*step(1.,mod(q.y,2.)); vec2 f=abs(fract(q)-.5); float g=smoothstep(.5,.43,max(f.x,f.y)); float fd=smoothstep(.3,.08,fw*2.2); vec2 bq=floor(vL.xz/.62); float h=hash(floor(q)),h2=hash(bq); vec3 a=mix(lin(vec3(.74,.50,.43)),lin(vec3(.66,.63,.55)),step(.62,h2)); a=mix(mix(lin(vec3(.74,.50,.43)),lin(vec3(.66,.63,.55)),.38),a,smoothstep(.34,.12,fw)); col=a*(.86+.24*nz(vL.xz,.7,fw)); col*=mix(1.,(.86+.28*h)*(.62+.38*g),fd); }
    else if(m==4){ emi+=col*(1.1+.5*sin(uTime*2.)); }
    else if(m==5){ col*=.97+.06*mix(.5,noise(vL.xz*3.+vL.y*2.),smoothstep(.2,.07,fw)); }
    else if(m==6){ spec=1.4; gl=60.; }
    else if(m==7){ vec4 tx=texture(uAtlas,vUV); if(tx.a<.35) discard; col=lin(tx.rgb); }
    else if(m==8){ float n1=nz(vL.xz,.16,fw),n2=nz(vL.xz,1.7,fw),n3=nz(vL.xz,9.,fw); float ms=0.; vec2 fc=(vL.xz-uField.xy)/uField.zw; if(length(max(abs(fc)-1.,0.))<.01){ float tq=abs(fract(vL.x/9.)-.5)-.25; ms=smoothstep(-fw/9.,fw/9.,tq)*.13; } col=col*(.78+.26*n1+.18*n2)+.03*(n3-.5)*smoothstep(90.,10.,dist); col*=1.+ms; }
    else if(m==9){ col*=.86+.2*nz(vL.xz,.7,fw)+.16*(nz(vL.xz,12.,fw)-.5)*smoothstep(80.,10.,dist); }
    else if(m==10){ col*=.8+.4*nz(vL.xz+vL.y,.9,fw); }
    else if(m==11){ col*=.8+.3*nz(vL.xz,.35,fw)+.16*nz(vL.xz,3.,fw); }
    /* tanah kosong ke kampus siap: pendedahan jejari dengan gelang emas */
    if(uReveal.y>.001&&(m==3||m==8||m==9||m==11||m==12)){ float r=length(vL.xz-vec2(8.,-4.)); float rv=uReveal.x; float k=smoothstep(rv+1.,rv-1.,r+3.*noise(vL.xz*.4));
      if(uReveal.y>.001){ vec3 ea=lin(vec3(.62,.42,.27))*(.72+.36*noise(vL.xz*.22)+.22*noise(vL.xz*2.1)); vec2 gq=abs(fract(vL.xz/10.)-.5); float gd=smoothstep(.5-fw*.16-.006,.5,max(gq.x,gq.y)); ea+=vec3(1.,.62,.18)*gd*.55*step(r,150.); col=mix(col,mix(ea,col,k),uReveal.y); emi+=vec3(1.,.66,.2)*exp(-abs(r-rv)*.55)*1.6*uReveal.y*step(3.,rv); } }
    if(vRoom>.5&&abs(vRoom-uRoom)<.5){ float pl=.5+.5*sin(uTime*3.4); col=mix(col,vec3(1.,.72,.2),.28+.16*pl); emi+=vec3(1.,.6,.14)*(.10+.14*pl); }
    float nl=max(dot(N,uSun),0.); float sh=shadow(vS,vD,nl);
    vec3 am=mix(uGnd,uSky,N.y*.5+.5); vec3 H=normalize(uSun+V);
    if(uNight>.05&&vW.y<7.){ float g=0.; for(int i=0;i<20;i++){ vec2 q=vW.xz-uLampu[i]; g+=1./(1.+dot(q,q)*.055); } am+=vec3(1.,.6,.24)*g*uNight*.95*smoothstep(7.,2.,vW.y); }
    vec3 c=col*(am+uSunCol*nl*sh)+uSunCol*spec*pow(max(dot(N,H),0.),gl)*sh+emi;
    o=vec4(outc(fog(c,vW)),al);
  }`;

  const VS_INST = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aCol;
  layout(location=3) in vec4 iA; layout(location=4) in vec4 iB; layout(location=5) in vec4 iC;` + UB + `
  out vec3 vW; out vec3 vN; out vec3 vCol; out vec4 vS; out vec4 vD; out vec3 vL; out float vA; flat out float vVis; flat out int vMat;
  void main(){
    float t=clamp((uBuild-iB.z)/.7,0.,1.); float e=1.-pow(1.-t,3.); e*=1.+.25*sin(t*3.1416);
    float c=cos(iB.x),s=sin(iB.x); vec3 p=aPos*iA.w; float hy=p.y;
    p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vec3 n=vec3(aNor.x*c+aNor.z*s,aNor.y,-aNor.x*s+aNor.z*c);
    p*=e; p.xz+=vec2(sin(uTime*1.1+iA.x*.3),cos(uTime*.9+iA.z*.3))*iB.y*hy*.02;
    p+=iA.xyz; float v=uVis[int(iB.w+.5)]; vVis=v; vW=p; vN=n; vL=aPos*iA.w+iA.xyz;
    vCol=mix(aCol.rgb,iC.rgb*aCol.rgb*1.6,iC.a); if(aCol.a<.5) vCol=aCol.rgb; vMat=int(aCol.a*255.+.5);
    vS=uSunVP*vec4(p+n*.15,1.); vD=uSunD*vec4(p+n*.05,1.);
    /* pokok betul-betul di depan kamera dipudarkan supaya tidak menutup pandangan */
    vA=iB.y>0.?smoothstep(iA.w*.6,iA.w*1.2+2.,distance(uCam,iA.xyz+vec3(0.,iA.w*.55,0.))):1.;
    gl_Position=(t<=0.||v<.02||vA<.03)?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);
  }`;
  const FS_INST = HEAD + LIGHT + `
  in vec3 vW; in vec3 vN; in vec3 vCol; in vec4 vS; in vec4 vD; in vec3 vL; in float vA; flat in float vVis; flat in int vMat; out vec4 o;
  void main(){ float al=vA*vVis; if(al<.985) al+=(bayer(gl_FragCoord.xy)-.5)*.24; if(al<.04) discard; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=normalize(uCam-vW); vec3 col=lin(vCol); float sp=0.; vec3 emi=vec3(0.);
    if(vMat==254){ float fw=max(length(dFdx(vL)),length(dFdy(vL))); col*=.72+.5*mix(.5,noise(vL.xz*1.6+vL.y*1.3),smoothstep(.4,.14,fw)); } if(vMat==100||vMat==253) sp=.8; if(vMat==101) emi=col*(.4+2.2*uNight);
    float nl=max(dot(N,uSun),0.); if(vMat==254) nl=nl*.75+.25*max(dot(-N,uSun),0.); float sh=shadow(vS,vD,nl); vec3 H=normalize(uSun+V);
    vec3 c=col*(mix(uGnd,uSky,N.y*.5+.5)+uSunCol*nl*sh)+uSunCol*sp*pow(max(dot(N,H),0.),50.)*sh+emi; o=vec4(outc(fog(c,vW)),al); }`;

  /* manusia: anggota badan dihayun dalam shader */
  const VS_ORANG = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in float aPart;
  layout(location=3) in vec4 iP; layout(location=4) in vec4 iLeg; layout(location=5) in vec4 iArm;
  layout(location=6) in vec4 iTop; layout(location=7) in vec4 iBot; layout(location=8) in vec4 iSkin; layout(location=9) in vec4 iHead; layout(location=10) in vec4 iX;` + UB + `
  out vec3 vW; out vec3 vN; out vec3 vCol; out vec4 vS; out vec4 vD; out vec3 vL; out float vA; flat out float vVis; flat out int vMat;
  void rx(inout vec3 p,inout vec3 n,float a,float py){ float c=cos(a),s=sin(a); p.y-=py; p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c); p.y+=py; n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c); }
  void rz(inout vec3 p,inout vec3 n,float a,vec2 pv){ float c=cos(a),s=sin(a); p.xy-=pv; p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); p.xy+=pv; n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c); }
  void main(){
    int pt=int(aPart+.5); vec3 p=aPos,n=aNor; bool show=true; bool tud=iHead.a>.5; bool skirt=iBot.a>.5; bool fol=iTop.a>.5;
    vec3 col=iTop.rgb;
    if(pt==1){ col=iSkin.rgb; } else if(pt==18){ col=vec3(.07,.05,.05); }
    else if(pt==2){ col=iHead.rgb; show=!tud; }
    else if(pt==3){ col=iHead.rgb; show=tud; }
    else if(pt==4||pt==14){ col=pt==4?iTop.rgb:iSkin.rgb; rx(p,n,iArm.x,1.34); rz(p,n,-iArm.z,vec2(-.2,1.34)); }
    else if(pt==5||pt==15||pt==11){ col=pt==5?iTop.rgb:iSkin.rgb; if(pt==11){ col=vec3(.75,.12,.16); show=fol; } rx(p,n,iArm.y,1.34); rz(p,n,iArm.z,vec2(.2,1.34)); }
    else if(pt==6||pt==8||pt==16){ col=pt==16?vec3(.1):iBot.rgb; if(pt!=6) rx(p,n,iLeg.z,.46); rx(p,n,iLeg.x,.86); rz(p,n,-iX.w,vec2(-.085,.86)); show=!skirt||pt==16; }
    else if(pt==7||pt==9||pt==17){ col=pt==17?vec3(.1):iBot.rgb; if(pt!=7) rx(p,n,iLeg.w,.46); rx(p,n,iLeg.y,.86); rz(p,n,iX.w,vec2(.085,.86)); show=!skirt||pt==17; }
    else if(pt==10){ col=iBot.rgb; show=skirt; float k=clamp((.9-p.y)/.8,0.,1.); p.z+=sin(iLeg.x)*.18*k*sign(p.z+.001)*.6; }
    if(pt<6||pt==11||pt==14||pt==15||pt==18){ rx(p,n,iArm.w,.9); }
    float sc=iX.x; p*=sc; p.y+=iX.y;
    float c=cos(iP.w),s=sin(iP.w); p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);
    float lv=iX.z; int li=int(lv+.5); float t=clamp((uBuild-uEnd+1.2)/1.2,0.,1.); p*=t;
    p+=iP.xyz; float v=uVis[li]; p.y+=uExplode*max(lv-1.,0.)+(1.-v)*(1.-v)*9.;
    vVis=v; vW=p; vN=n; vCol=col; vL=p; vMat=0; vA=1.; vS=uSunVP*vec4(p+n*.05,1.); vD=uSunD*vec4(p+n*.03,1.);
    gl_Position=(!show||t<=0.||v<.02)?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);
  }`;

  const FS_DEPTH = `#version 300 es
  precision mediump float; flat in float vVis; float bayer(vec2 p){ ivec2 q=ivec2(p)&3; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[q.y*4+q.x])+.5)/16.; }
  void main(){ if(vVis<.985&&vVis<bayer(gl_FragCoord.xy)) discard; }`;
  const FS_DEPTH_S = `#version 300 es
  precision highp float; flat in float vVis; flat in float vCut; in float vRel; flat in int vMat; float bayer(vec2 p){ ivec2 q=ivec2(p)&3; int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(b[q.y*4+q.x])+.5)/16.; }
  void main(){ if(vMat==7||(vVis<.985&&vVis<bayer(gl_FragCoord.xy))) discard; if(vCut<3.3&&vRel>vCut&&!(vMat==1&&vRel<2.)) discard; }`;

  const VS_SKY = `#version 300 es
  out vec2 vP; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.; vP=p; gl_Position=vec4(p,1.,1.); }`;
  const FS_SKY = HEAD + LIGHT + `
  in vec2 vP; uniform mat4 uInv; out vec4 o;
  void main(){ vec4 a=uInv*vec4(vP,1.,1.); vec3 d=normalize(a.xyz/a.w-uCam); vec3 c=skyc(vec3(d.x,max(d.y,0.),d.z));
    if(d.y>0.){ vec2 q=d.xz/(d.y+.12); float n=noise(q*1.1+uTime*.006)*.55+noise(q*2.6+uTime*.01)*.3+noise(q*6.)*.15; float cl=smoothstep(.52,.86,n)*smoothstep(.0,.22,d.y)*(1.-.8*uNight); c=mix(c,uSunCol*.42+vec3(.32),cl*.6);
      if(uNight>.2){ vec2 g=floor(d.xz/(d.y+.3)*90.); float s=step(.9965,hash(g)); c+=vec3(1.,.9,.7)*s*uNight*smoothstep(.05,.4,d.y)*(.5+.5*sin(uTime*2.+g.x)); } }
    o=vec4(outc(c),1.); }`;

  /* hologram emas: dinding cahaya untuk sempadan, bilik terpilih dan zon keluasan */
  const VS_HOLO = `#version 300 es
  precision highp float; layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUV; uniform mat4 uVP; uniform float uLift; out vec2 vUV; out vec3 vW; void main(){ vUV=aUV; vec3 p=aPos; p.y+=uLift; vW=p; gl_Position=uVP*vec4(p,1.); }`;
  const FS_HOLO = `#version 300 es
  precision highp float; in vec2 vUV; in vec3 vW; uniform float uTime,uA; uniform vec3 uCol; out vec4 o;
  void main(){ float h=vUV.y; float a; if(h<-.5){ a=.20+.05*sin(vW.x*.8+vW.z*.8-uTime*2.); } else { float sc=smoothstep(.06,.0,abs(fract(h*1.-uTime*.22)-.5)); a=pow(1.-h,2.2)*.75+sc*.35*(1.-h)+smoothstep(.03,.0,h)*1.; a*=.75+.25*sin(vUV.x*1.3-uTime*3.); } o=vec4(uCol*a*uA,a*uA*.35); }`;

  /* titik lampu malam */
  const VS_GLOW = `#version 300 es
  precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec3 aC; uniform mat4 uVP; uniform vec3 uCam; uniform float uPx; out vec3 vC; void main(){ gl_Position=uVP*vec4(aP.xyz,1.); gl_PointSize=clamp(aP.w*uPx/distance(uCam,aP.xyz),1.,220.); vC=aC; }`;
  const FS_GLOW = `#version 300 es
  precision highp float; in vec3 vC; uniform float uA; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-d,0.),2.6)*uA; o=vec4(vC*a,0.); }`;

  function program(gl, vs, fs, nm) {
    const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(nm + ': ' + gl.getShaderInfoLog(h)); return h; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(nm + ': ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); const k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }

  class Engine {
    constructor(canvas, low) {
      const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('WebGL2 tiada');
      this.gl = gl; this.cv = canvas; this.low = low;
      this.P = {
        st: program(gl, VS_STATIC, FS_STATIC, 'static'), inst: program(gl, VS_INST, FS_INST, 'inst'), or: program(gl, VS_ORANG, FS_INST, 'orang'),
        sky: program(gl, VS_SKY, FS_SKY, 'sky'), holo: program(gl, VS_HOLO, FS_HOLO, 'holo'), glow: program(gl, VS_GLOW, FS_GLOW, 'glow'),
        dst: program(gl, VS_STATIC, FS_DEPTH_S, 'dst'), din: program(gl, VS_INST, FS_DEPTH, 'din'), dor: program(gl, VS_ORANG, FS_DEPTH, 'dor')
      };
      const maks = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.shSize = Math.min(maks, low ? 2048 : 4096); this.shD = low ? 1024 : 2048;
      const peta = n => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
        const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f }; };
      this.shA = peta(this.shSize); this.shB = peta(this.shD); this.kunci = '';
      this.meshes = []; this.holos = {}; this.frame = 0; this.emptyVao = gl.createVertexArray();
      this.s = { build: 0, end: 11.5, time: 0, explode: 0, night: 0, cut: [9, 3.5, 3.5, 3.5, 9, 9], pxm: .0008, dalam: true, dekat: true, room: 0, vis: [1, 1, 1, 1, 1, 1], reveal: [0, 1], sun: [.55, .72, -.42], sunCol: [2.3, 2, 1.6], sky: [.5, .6, .75], gnd: [.3, .26, .2], fog: [.8, .8, .75], zen: [.2, .4, .7], fogD: .0021 };
    }
    atlas(cv) { const gl = this.gl; this.at = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.at); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    static(g) {
      const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.vb, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.ib, gl.STATIC_DRAW);
      const S = 48; [[0, 3, gl.FLOAT, false, 0], [1, 3, gl.BYTE, true, 12], [2, 4, gl.UNSIGNED_BYTE, true, 16], [3, 2, gl.FLOAT, false, 20], [4, 4, gl.FLOAT, false, 28], [5, 4, gl.UNSIGNED_BYTE, false, 44]].forEach(a => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], a[2], a[3], S, a[4]); });
      this.st = { vao, n: g.ib.length, tanah: g.tanah, luar: g.luar };
    }
    /* mesh berulang: verts = [x,y,z,nx,ny,nz,r,g,b,a...]. Mesh statik dipecah kepada petak supaya petak di luar pandangan tidak dilukis. */
    instanced(verts, inst, dyn, petak = 0) {
      const gl = this.gl, vb = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      const N = inst.length / 12; let kump = [{ i: Array.from({ length: N }, (_, k) => k), r: 1e6, x: 0, z: 0 }];
      if (petak) { const g = new Map(); for (let k = 0; k < N; k++) { const a = Math.floor(inst[k * 12] / petak), b = Math.floor(inst[k * 12 + 2] / petak), q = a + ',' + b; if (!g.has(q)) g.set(q, { i: [], x: (a + .5) * petak, z: (b + .5) * petak, r: petak * .71 + 12 }); g.get(q).i.push(k); } kump = [...g.values()]; const s = new Float32Array(inst.length); let o = 0; kump.forEach(c => c.i.forEach(k => { s.set(inst.subarray(k * 12, k * 12 + 12), o); o += 12; })); inst = s; }
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); let off = 0;
      const bh = kump.map(c => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(a => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 40, a[2]); }); gl.bindBuffer(gl.ARRAY_BUFFER, ib); [3, 4, 5].forEach((l, k) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, off * 48 + k * 16); gl.vertexAttribDivisor(l, 1); }); off += c.i.length; return { vao, c: c.i.length, x: c.x, z: c.z, r: c.r }; });
      gl.bindVertexArray(null); const m = { bh, n: verts.length / 10, c: N, ib, inst, dyn }; this.meshes.push(m); return m;
    }
    lukisMesh(m, vp) {
      const gl = this.gl; for (const b of m.bh) { if (b.r < 1e5) { let luar = false; for (let a = 0; a < 2 && !luar; a++) for (const t of [1, -1]) { const A = vp[3] + t * vp[a], B = vp[7] + t * vp[4 + a], C = vp[11] + t * vp[8 + a], D = vp[15] + t * vp[12 + a]; if (A * b.x + B * 5 + C * b.z + D < -b.r * Math.hypot(A, B, C)) { luar = true; break; } } if (luar || vp[3] * b.x + vp[7] * 5 + vp[11] * b.z + vp[15] < -b.r) continue; } gl.bindVertexArray(b.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, b.c); }
    }
    orang(verts, ringkas, data) {
      const gl = this.gl, ib = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      const buat = V => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(a => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 28, a[2]); }); gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 0; i < 8; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 128, i * 16); gl.vertexAttribDivisor(3 + i, 1); } gl.bindVertexArray(null); return { vao, n: V.length / 7 }; };
      this.pp = { a: buat(verts), b: buat(ringkas), c: data.length / 32, ib, data };
    }
    glow(arr) { const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16); this.gw = { vao, n: arr.length / 7 }; }
    /* dinding hologram mengikut poligon */
    holo(key, poli, y, h, col, a, isi) {
      const gl = this.gl; let H = this.holos[key]; if (!poli) { delete this.holos[key]; return; }
      const v = []; let u = 0; const n = poli.length;
      for (let i = 0; i < n; i++) { const p = poli[i], q = poli[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); const A = [p[0], y, p[1], u, 0], B = [q[0], y, q[1], u + l, 0], C = [q[0], y + h, q[1], u + l, 1], D = [p[0], y + h, p[1], u, 1]; v.push(...A, ...B, ...C, ...A, ...C, ...D); u += l; }
      if (isi) isi.forEach(t => t.forEach(p => v.push(p[0], y + .05, p[1], 0, -1)));
      if (!H) { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); H = this.holos[key] = { vao, b }; }
      gl.bindBuffer(gl.ARRAY_BUFFER, H.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); H.n = v.length / 5; H.col = col; H.a = a; H.lift = 0;
    }
    uni(P, vp, cam) {
      const gl = this.gl, u = P.u, s = this.s; gl.useProgram(P.p);
      const f = (k, v) => u[k] && gl.uniform1f(u[k], v), v3 = (k, v) => u[k] && gl.uniform3fv(u[k], v);
      u.uVP && gl.uniformMatrix4fv(u.uVP, false, vp); u.uSunVP && gl.uniformMatrix4fv(u.uSunVP, false, this.sunVP); u.uSunD && gl.uniformMatrix4fv(u.uSunD, false, this.sunD);
      v3('uCam', cam); v3('uSun', this.sunN); v3('uSunCol', s.sunCol); v3('uSky', s.sky); v3('uGnd', s.gnd); v3('uFog', s.fog); v3('uZen', s.zen);
      f('uBuild', s.build); f('uTime', s.time); f('uExplode', s.explode); f('uNight', s.night); f('uPxm', s.pxm); f('uRoom', s.room); f('uFogD', s.fogD); f('uEnd', s.end); f('uShTex', 1 / this.shSize); f('uShTexD', 1 / this.shD);
      u.uVis && gl.uniform1fv(u.uVis, s.vis); u.uCut && gl.uniform1fv(u.uCut, s.cut); u.uReveal && gl.uniform2fv(u.uReveal, s.reveal); u.uField && gl.uniform4f(u.uField, 46, 78, 34, 22); u.uLampu && this.lampu && gl.uniform2fv(u.uLampu, this.lampu);
      u.uShadow && gl.uniform1i(u.uShadow, 0); u.uShadowD && gl.uniform1i(u.uShadowD, 2); u.uAtlas && gl.uniform1i(u.uAtlas, 1);
    }
    statik(vp, cam, depth) {
      const gl = this.gl, P = this.P, st = this.st;
      this.uni(depth ? P.dst : P.st, vp, cam); gl.bindVertexArray(st.vao);
      /* perabot dalam bilik tertutup hanya dilukis apabila bumbung dibuka */
      gl.drawElements(gl.TRIANGLES, (this.s.dalam ? st.n : st.luar) - st.tanah, gl.UNSIGNED_INT, st.tanah * 4);
      this.uni(depth ? P.din : P.inst, vp, cam); this.meshes.forEach(m => { if (m.dyn || (depth && m.noShadow)) return; this.lukisMesh(m, vp); });
    }
    /* tanah dilukis paling akhir dan mengikut turutan, tanpa menulis kedalaman: lapisan tidak lagi berebut piksel semasa zum,
       dan bahagian yang terlindung oleh bangunan tidak perlu dikira */
    lantai(vp, cam) { const gl = this.gl; this.uni(this.P.st, vp, cam); gl.bindVertexArray(this.st.vao); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, this.st.tanah, gl.UNSIGNED_INT, 0); gl.depthMask(true); }
    dinamik(vp, cam, depth) {
      const gl = this.gl, P = this.P; this.uni(depth ? P.din : P.inst, vp, cam); this.meshes.forEach(m => { if (m.dyn) this.lukisMesh(m, vp); });
      if (this.pp && this.s.build > this.s.end - 1.2) { this.uni(depth ? P.dor : P.or, vp, cam); const o = this.s.dekat ? this.pp.a : this.pp.b; gl.bindVertexArray(o.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, o.n, this.pp.c); }
    }
    /* unjuran matahari; pusat dikunci pada grid teksel dalam ruang cahaya supaya tepi bayang tidak berenang */
    cahaya(c, R, n) {
      const d = this.sunN, V = M.look([d[0] * 220, d[1] * 220, d[2] * 220], [0, 0, 0], [0, 1, 0]), q = R * 2 / n; let x = V[0] * c[0] + V[4] * c[1] + V[8] * c[2], y = V[1] * c[0] + V[5] * c[1] + V[9] * c[2]; x = Math.round(x / q) * q; y = Math.round(y / q) * q;
      return M.mul(M.ortho(x - R, x + R, y - R, y + R, -20, 460), V);
    }
    render(cam) {
      const gl = this.gl, s = this.s; this.frame++;
      const sl = Math.hypot(...s.sun); this.sunN = s.sun.map(v => v / sl);
      this.sunVP = this.cahaya([16, 0, -4], 146, this.shSize); this.sunD = this.cahaya([cam.tx, 0, cam.tz], 62, this.shD);
      if (this.pp) { gl.bindBuffer(gl.ARRAY_BUFFER, this.pp.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pp.data); }
      this.meshes.forEach(m => { if (m.dyn) { gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.inst); } });
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      /* bayang bangunan hanya dikira semula apabila bangunan atau cahaya berubah, bukan setiap kali kamera bergerak */
      const kunci = s.build < s.end + 2 ? 'b' + this.frame : [s.dalam, s.explode, ...s.vis, ...s.cut, ...this.sunN].map(v => (+v).toFixed(3)).join();
      if (kunci !== this.kunci) { this.kunci = kunci; gl.bindFramebuffer(gl.FRAMEBUFFER, this.shA.f); gl.viewport(0, 0, this.shSize, this.shSize); gl.clear(gl.DEPTH_BUFFER_BIT); this.statik(this.sunVP, cam.eye, true); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shB.f); gl.viewport(0, 0, this.shD, this.shD); gl.clear(gl.DEPTH_BUFFER_BIT); this.dinamik(this.sunD, cam.eye, true);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shA.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.shB.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.at);
      gl.depthMask(false); gl.disable(gl.DEPTH_TEST); this.uni(this.P.sky, cam.vp, cam.eye); gl.uniformMatrix4fv(this.P.sky.u.uInv, false, M.inv(cam.vp)); gl.bindVertexArray(this.emptyVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); this.statik(cam.vp, cam.eye, false); this.dinamik(cam.vp, cam.eye, false); this.lantai(cam.vp, cam.eye); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      const h = this.P.holo; gl.useProgram(h.p); gl.uniformMatrix4fv(h.u.uVP, false, cam.vp); gl.uniform1f(h.u.uTime, s.time);
      Object.values(this.holos).forEach(H => { if (H.a <= .003) return; gl.uniform3fv(h.u.uCol, H.col); gl.uniform1f(h.u.uA, H.a); gl.uniform1f(h.u.uLift, H.lift); gl.bindVertexArray(H.vao); gl.drawArrays(gl.TRIANGLES, 0, H.n); });
      if (this.gw && s.night > .02) { const g = this.P.glow; gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.uVP, false, cam.vp); gl.uniform3fv(g.u.uCam, cam.eye); gl.uniform1f(g.u.uPx, this.cv.height); gl.uniform1f(g.u.uA, s.night * .8); gl.bindVertexArray(this.gw.vao); gl.drawArrays(gl.POINTS, 0, this.gw.n); }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
    }
  }
  window.SKEngine = { Engine, M };
})();
