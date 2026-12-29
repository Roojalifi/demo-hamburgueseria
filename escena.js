// Ingredientes 3D generados por código: no hay modelos ni fotos que descargar.
const Cocina = (() => {
  const T = THREE, cache = {};
  const hash = (x,y,z) => { const s = Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  const mix = (a,b,t) => a+(b-a)*t;
  const suave = (a,b,x) => { const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
  function ruido(x,y,z){
    const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z), f=v=>v*v*(3-2*v), u=f(x-X),v=f(y-Y),w=f(z-Z);
    const c=(i,j,k)=>hash(X+i,Y+j,Z+k);
    return mix(mix(mix(c(0,0,0),c(1,0,0),u),mix(c(0,1,0),c(1,1,0),u),v), mix(mix(c(0,0,1),c(1,0,1),u),mix(c(0,1,1),c(1,1,1),u),v),w);
  }
  const fbm = (x,y,z) => ruido(x,y,z)*.55+ruido(x*2.1,y*2.1,z*2.1)*.3+ruido(x*4.3,y*4.3,z*4.3)*.15;

  function lienzo(n, dibujar, color){
    const c=document.createElement("canvas"); c.width=c.height=n; dibujar(c.getContext("2d"),n);
    const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4;
    if(color) t.colorSpace=T.SRGBColorSpace; return t;
  }
  // Relieve de grano que se repite sin costura visible
  const grano = (celda, u, v) => { const t=lienzo(256,(g,n)=>{
      const d=g.createImageData(n,n);
      for(let i=0;i<n*n;i++){ const x=i%n,y=i/n|0; const m=n/celda;
        const r=(s)=>{const k=m*s, a=x/n*k,b=y/n*k,A=a|0,B=b|0,fx=a-A,fy=b-B,h=(p,q)=>hash(p%k,q%k,s);
          return mix(mix(h(A,B),h(A+1,B),fx),mix(h(A,B+1),h(A+1,B+1),fx),fy);};
        const c=(r(1)*.6+r(2)*.4)*255; d.data.set([c,c,c,255],i*4); }
      g.putImageData(d,0,0); }); t.repeat.set(u,v); return t; };

  const mover = (geo,fn) => { const p=geo.attributes.position, v=new T.Vector3();
    for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); fn(v); p.setXYZ(i,v.x,v.y,v.z); } geo.computeVertexNormals(); return geo; };
  const pintar = (geo,fn) => { const p=geo.attributes.position, a=new Float32Array(p.count*3), c=new T.Color();
    for(let i=0;i<p.count;i++){ fn(c,p.getX(i),p.getY(i),p.getZ(i)); c.toArray(a,i*3); } geo.setAttribute("color",new T.BufferAttribute(a,3)); return geo; };
  const C = h => new T.Color(h);
  function disco(R,h,canto,seg=96){
    const pts=[], n=12; for(let i=0;i<=n;i++) pts.push(new T.Vector2((R-canto)*i/n,0));
    for(let i=1;i<10;i++){ const a=-Math.PI/2+Math.PI*i/10; pts.push(new T.Vector2(R-canto+canto*Math.cos(a), h/2+h/2*Math.sin(a))); }
    for(let i=n;i>=0;i--) pts.push(new T.Vector2((R-canto)*i/n,h)); return new T.LatheGeometry(pts,seg);
  }
  const mat = o => new T.MeshPhysicalMaterial({vertexColors:true, side:T.DoubleSide, roughness:.6, ...o});
  function malla(geo,m){ const o=new T.Mesh(geo,m); o.castShadow=o.receiveShadow=true; return o; }
  const grupo = (...hijos) => { const g=new T.Group(); g.add(...hijos); return g; };

  const recetas = {
    panAbajo(){
      const g=mover(disco(1.25,.42,.17),v=>{const r=1+(fbm(v.x*2,v.y*2,v.z*2)-.5)*.05; v.x*=r; v.z*=r;});
      const miga=C("#f3d49a"), corteza=C("#c9762b"), oscuro=C("#8f4414");
      pintar(g,(c,x,y,z)=>{ const r=Math.hypot(x,z), n=fbm(x*5,y*5,z*5);
        c.copy(corteza).lerp(oscuro,n*.6); if(y>.36) c.lerp(miga,suave(1.2,1.1,r)).lerp(oscuro,n>.6&&r<1.1?(n-.6)*2:0); });
      return grupo(malla(g,mat({bumpMap:grano(8,8,3),bumpScale:1.2,roughness:.62})));
    },
    panArriba(){
      const pts=[]; for(let i=0;i<=8;i++) pts.push(new T.Vector2(1.12*i/8,0));
      pts.push(new T.Vector2(1.22,.05)); for(let i=0;i<=30;i++){ const a=Math.PI/2*i/30; pts.push(new T.Vector2(1.29*Math.pow(Math.cos(a),.82),.17+.74*Math.sin(a))); }
      const g=mover(new T.LatheGeometry(pts,112),v=>{const r=1+(fbm(v.x*1.6+4,v.y*1.6,v.z*1.6)-.5)*.05; v.x*=r; v.z*=r;});
      const claro=C("#eeb765"), dorado=C("#cf7526"), tostado=C("#96430f"), miga=C("#f5dba6");
      pintar(g,(c,x,y,z)=>{ const n=fbm(x*2.4,y*2.4,z*2.4); c.copy(claro).lerp(dorado,suave(.05,.42,y+n*.16)).lerp(tostado,suave(.4,1.05,y+n*.35)); if(y<.02) c.copy(miga).lerp(dorado,n*.4); });
      const pan=malla(g,mat({bumpMap:grano(4,9,4),bumpScale:.45,roughness:.38,clearcoat:.35,clearcoatRoughness:.35}));
      const N=95, semilla=new T.SphereGeometry(.052,10,8); semilla.scale(.62,.42,1);
      const s=new T.InstancedMesh(semilla,new T.MeshStandardMaterial({color:"#fbe7b8",roughness:.45}),N), o=new T.Object3D(), y=new T.Vector3(0,1,0);
      for(let i=0;i<N;i++){ const a=Math.PI/2*(1-Math.sqrt((i+.5)/N)*.74)+(hash(i,1,2)-.5)*.08, t=i*2.39996+hash(i,3,1)*.35;
        const r=1.29*Math.pow(Math.cos(a),.82); o.position.set(r*Math.cos(t),.17+.74*Math.sin(a),r*Math.sin(t));
        const nor=new T.Vector3(Math.cos(a)*Math.cos(t)*.62,Math.sin(a),Math.cos(a)*Math.sin(t)*.62).normalize();
        const k=1+(fbm(o.position.x*1.6+4,o.position.y*1.6,o.position.z*1.6)-.5)*.05; o.position.x*=k;o.position.z*=k; o.position.addScaledVector(nor,.008);
        o.quaternion.setFromUnitVectors(y,nor); o.rotateY(hash(i,7,9)*6.28); o.updateMatrix(); s.setMatrixAt(i,o.matrix); }
      s.castShadow=true; return grupo(pan,s);
    },
    carne(){
      const g=mover(disco(1.29,.36,.16,150),v=>{ const n=fbm(v.x*5.5,v.y*5.5,v.z*5.5)-.5, r=Math.hypot(v.x,v.z)||1, b=suave(1,1.2,r); v.x*=1+n*.15*b; v.z*=1+n*.15*b; v.y+=n*.12; });
      const a=C("#6b3119"), b=C("#260d06"), d=C("#a1552c");
      pintar(g,(c,x,y,z)=>{const n=fbm(x*6,y*6,z*6), m=ruido(x*15,y*15,z*15); c.copy(b).lerp(a,suave(.3,.62,n)).lerp(d,suave(.66,.95,m)*.55);});
      return grupo(malla(g,mat({bumpMap:grano(8,10,4),bumpScale:4,roughness:.5,clearcoat:.3,clearcoatRoughness:.45})));
    },
    queso(){
      const g=mover(new T.BoxGeometry(2.62,.055,2.62,48,2,48),v=>{ const r=Math.hypot(v.x,v.z), L=1.31; if(r>L){ const q=r-L, k=(L+q*.52)/r, a=Math.atan2(v.z,v.x); v.x*=k; v.z*=k; v.y-=q*(.85+.25*Math.sin(a*7)); } });
      pintar(g,(c,x,y,z)=>c.set("#ff8200").lerp(C("#ff9d12"),fbm(x*2,y,z*2)*.5));
      const m=malla(g,mat({roughness:.3,clearcoat:.5,clearcoatRoughness:.3})); m.position.y=.03; return grupo(m);
    },
    lechuga(){
      const g=new T.RingGeometry(.02,1.4,180,20); g.rotateX(-Math.PI/2);
      mover(g,v=>{ const r=Math.hypot(v.x,v.z), a=Math.atan2(v.z,v.x), f=Math.pow(r/1.4,3.2); const k=1+f*(.06*Math.sin(a*5+1)+.035*Math.sin(a*13)); v.x*=k; v.z*=k; v.y=.05+f*(.11*Math.sin(a*11+Math.sin(a*3)*1.4)+.07*Math.sin(a*25+2)-.05); });
      const cl=C("#dcefa0"), ve=C("#5fae2e"), os=C("#2f7d1c");
      pintar(g,(c,x,y,z)=>{ const r=Math.hypot(x,z), a=Math.atan2(z,x), n=fbm(x*4,1,z*4); c.copy(cl).lerp(ve,suave(.5,1.2,r+n*.25)).lerp(os,suave(1.15,1.5,r)*.75); if(Math.abs(Math.sin(a*9+n*2))<.09) c.lerp(cl,.45); });
      return grupo(malla(g,mat({roughness:.42,bumpMap:grano(16,5,5),bumpScale:1.5,clearcoat:.2})));
    },
    tomate(){
      const R=.64, tx=lienzo(512,(g,n)=>{ const c=n/2; g.fillStyle="#c81f12"; g.fillRect(0,0,n,n);
        const q=g.createRadialGradient(c,c,20,c,c,c); q.addColorStop(0,"#f7a184"); q.addColorStop(.3,"#ee5a3c"); q.addColorStop(.88,"#e03a22"); q.addColorStop(1,"#b51a0f"); g.fillStyle=q; g.beginPath(); g.arc(c,c,c,0,7); g.fill();
        for(let i=0;i<6;i++){ g.save(); g.translate(c,c); g.rotate(i*Math.PI/3+.2); g.fillStyle="#b92411"; g.beginPath(); g.ellipse(n*.29,0,n*.125,n*.098,0,0,7); g.fill(); g.fillStyle="#d9481f"; g.beginPath(); g.ellipse(n*.29,0,n*.1,n*.074,0,0,7); g.fill();
          g.fillStyle="#ffdf9a"; for(let k=0;k<7;k++){ g.beginPath(); g.ellipse(n*(.215+hash(i,k,1)*.15),n*(hash(i,k,2)-.5)*.11,n*.013,n*.008,hash(i,k,3)*6,0,7); g.fill(); } g.restore(); } },true);
      const g=disco(R,.11,.03,64), p=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/R/2+.5,p.getZ(i)/R/2+.5);
      const m=new T.MeshPhysicalMaterial({map:tx,roughness:.22,clearcoat:.7,clearcoatRoughness:.2,side:T.DoubleSide}), out=new T.Group();
      for(let i=0;i<3;i++){ const o=malla(g,m), a=i*2.094+.4; o.position.set(Math.cos(a)*.68,.012*i,Math.sin(a)*.68); o.rotation.set(.03,i*1.3,.03*(i-1)); out.add(o); } return out;
    },
    cebolla(){
      const out=new T.Group(), m=mat({roughness:.3,clearcoat:.4,transparent:true,opacity:.95}), bl=C("#f8e9f1"), mo=C("#9c2a72");
      [[.62,.5,0],[.5,-.45,.45],[.56,-.35,-.52],[.36,.5,.05],[.3,-.4,-.45],[.28,-.45,.4]].forEach(([r,x,z],i)=>{
        const g=new T.TorusGeometry(r,.055,12,72); g.rotateX(Math.PI/2); mover(g,v=>{v.y*=.8; v.y+=.02*Math.sin(Math.atan2(v.z,v.x)*3+i);});
        pintar(g,(c,a,b,d)=>c.copy(bl).lerp(mo,suave(r+.005,r+.05,Math.hypot(a,d)))); const o=malla(g,m); o.position.set(x,.05,z); out.add(o); }); return out;
    },
    pepino(){
      const g=mover(disco(.4,.08,.02,72),v=>{const r=Math.hypot(v.x,v.z),a=Math.atan2(v.z,v.x),k=1+.045*Math.sin(a*14)*suave(.25,.4,r); v.x*=k; v.z*=k;}), cl=C("#c5cf62"), os=C("#466a16");
      pintar(g,(c,x,y,z)=>{const r=Math.hypot(x,z),a=Math.atan2(z,x); c.copy(cl).lerp(os,suave(.33,.4,r)); if(r>.13&&r<.25&&Math.sin(a*8)>.45) c.lerp(C("#f1efb4"),.7);});
      const m=mat({roughness:.25,clearcoat:.6}), out=new T.Group();
      for(let i=0;i<5;i++){ const o=malla(g,m),a=i*1.2566; o.position.set(Math.cos(a)*.8,.008*i,Math.sin(a)*.8); o.rotation.y=i; out.add(o);} return out;
    },
    panceta(){
      const m=mat({roughness:.35,clearcoat:.45,bumpMap:grano(8,5,2),bumpScale:2}), ro=C("#8e2417"), gr=C("#f0b58c"), os=C("#4f0f0a"), out=new T.Group();
      for(let i=0;i<3;i++){ const g=mover(new T.BoxGeometry(2.95,.045,.5,70,1,12),v=>{ v.z+=.05*Math.sin(v.x*4+i*2); v.y+=.055*Math.sin(v.x*7.5+i*1.7)+.02*Math.sin(v.z*9); });
        pintar(g,(c,x,y,z)=>{const s=Math.sin(z*17+fbm(x*1.6,i*5,z*2)*7); c.copy(ro).lerp(gr,suave(.25,.6,s)).lerp(os,fbm(x*4,i,z*4)*.45);});
        const o=malla(g,m); o.position.set(0,.06+i*.012,(i-1)*.62); o.rotation.y=(i-1)*.12; out.add(o);} return out;
    },
    huevo(){
      const g=mover(disco(1.2,.08,.05,120),v=>{const r=Math.hypot(v.x,v.z),a=Math.atan2(v.z,v.x),k=1+(.09*Math.sin(a*3+1)+.05*Math.sin(a*7))*r/1.2; v.x*=k; v.z*=k; v.y+=.035*(ruido(v.x*3,2,v.z*3)-.5)-suave(1.1,1.35,r)*.05;}), bl=C("#fffdf6"), bo=C("#c98a3a");
      pintar(g,(c,x,y,z)=>{const r=Math.hypot(x,z); c.copy(bl).lerp(bo,suave(1.08,1.32,r+fbm(x*5,1,z*5)*.16)*.8);});
      const ye=malla(new T.SphereGeometry(.42,40,20,0,6.2832,0,Math.PI/2),new T.MeshPhysicalMaterial({color:"#ff9a0a",roughness:.15,clearcoat:.8})); ye.scale.y=.42; ye.position.set(.62,.05,.66);
      return grupo(malla(g,mat({roughness:.28,clearcoat:.4})),ye);
    },
    salsa(){
      const g=mover(disco(1.12,.07,.035,140),v=>{const r=Math.hypot(v.x,v.z),a=Math.atan2(v.z,v.x),k=1+(.09*Math.sin(a*6)+.06*Math.sin(a*11+1))*suave(.5,1.1,r); v.x*=k; v.z*=k; v.y+=.03*(ruido(v.x*4,0,v.z*4)-.5)-suave(1.12,1.32,r*k)*.17;});
      pintar(g,(c,x,y,z)=>c.set("#e4572a").lerp(C("#f59a55"),fbm(x*3,y,z*3)*.6)); return grupo(malla(g,mat({roughness:.18,clearcoat:.8,clearcoatRoughness:.15})));
    }
  };
  const alto = { panAbajo:.42, lechuga:.1, tomate:.13, carne:.37, queso:.06, cebolla:.1, pepino:.1, panceta:.12, huevo:.14, salsa:.06, panArriba:.91 };
  const pieza = id => (cache[id] ||= recetas[id]()).clone();

  function escena(canvas, sombras=true){
    const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true}); r.setPixelRatio(Math.min(devicePixelRatio,1.75));
    r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.12; r.shadowMap.enabled=sombras; r.shadowMap.type=T.PCFSoftShadowMap;
    const s=new T.Scene(), cam=new T.PerspectiveCamera(28,1,.1,100);
    // Estudio de luz: paneles que se reflejan en el queso, el pan y la salsa
    const e=new T.Scene(), caja=new T.BoxGeometry(); const panel=(col,k,p,q)=>{const m=new T.Mesh(caja,new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),side:T.DoubleSide})); m.position.set(...p); m.scale.set(...q); e.add(m);};
    panel("#ffe3b8",.55,[0,0,0],[20,20,20]); panel("#ffffff",9,[-5,7,4],[5,.1,4]); panel("#fff1da",5,[8,2,2],[.1,5,4]); panel("#ff9d5c",3,[0,1,-9],[9,4,.1]);
    const pm=new T.PMREMGenerator(r); s.environment=pm.fromScene(e,.03).texture; pm.dispose();
    const sol=new T.DirectionalLight("#fff3df",2.6); sol.position.set(-4,8,6); sol.castShadow=true; sol.shadow.mapSize.set(1024,1024); sol.shadow.radius=5; sol.shadow.bias=-.0006; sol.shadow.normalBias=.03;
    Object.assign(sol.shadow.camera,{left:-4,right:4,top:6,bottom:-6,near:1,far:22}); s.add(sol);
    const contra=new T.DirectionalLight("#ff8a4a",1.4); contra.position.set(5,3,-6); s.add(contra);
    return { r, s, cam, medir(){ const w=canvas.clientWidth,h=canvas.clientHeight; if(!w||!h) return false; const b=r.getDrawingBufferSize(new T.Vector2()), q=r.getPixelRatio(); if(Math.floor(w*q)!==b.x||Math.floor(h*q)!==b.y){ r.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); } return true; },
      encuadrar(H,W,elev=.2){ const t=Math.tan(cam.fov*Math.PI/360), hv=Math.max(H,W/cam.aspect), d=hv/2/t; cam.position.set(0,Math.sin(elev)*d,Math.cos(elev)*d); cam.lookAt(0,0,0); return hv; } };
  }
  function sombraSuelo(){ const t=lienzo(128,(g,n)=>{const q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2); q.addColorStop(0,"rgba(60,15,0,.6)"); q.addColorStop(.5,"rgba(60,15,0,.28)"); q.addColorStop(1,"rgba(60,15,0,0)"); g.fillStyle=q; g.fillRect(0,0,n,n);},true);
    const m=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})); m.rotation.x=-Math.PI/2; return m; }
  function apilar(ids){ let y=0; const pos=ids.map(id=>{const p=y; y+=alto[id]; return p;}); return {pos,total:y}; }
  return { pieza, escena, sombraSuelo, apilar, suave, mix, hash };
})();
