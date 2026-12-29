{
const $ = s => document.querySelector(s), quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const plata = n => NEGOCIO.moneda + " " + String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const PRODUCTOS = Object.fromEntries([...HAMBURGUESAS, ...EXTRAS.flatMap(e => e.items)].map(p => [p.id, p]));

/* ---------- Contenido ---------- */
$("#cinta").innerHTML = Array(2).fill(HAMBURGUESAS.concat(HAMBURGUESAS).map(h => `<span>${h.nombre}</span>`).join("")).join("");
$("#burgers").innerHTML = HAMBURGUESAS.map(h => `<article class="burger"><img alt="${h.nombre}" data-foto="${h.id}" width="560" height="560">
  <div><h3>${h.nombre}</h3><p>${h.texto}</p></div><div class="pie"><span class="precio">${plata(h.precio)}</span><button class="mas" data-id="${h.id}" aria-label="Agregar ${h.nombre}">Agregar</button></div></article>`).join("");
$("#extras").innerHTML = EXTRAS.map(e => `<div><h3>${e.titulo}</h3><ul>${e.items.map(i => `<li><div><b>${i.nombre}</b><span>${i.texto}</span></div><span class="precio">${plata(i.precio)}</span><button class="mas" data-id="${i.id}" aria-label="Agregar ${i.nombre}">Agregar</button></li>`).join("")}</ul></div>`).join("");
$("#direccion").textContent = NEGOCIO.direccion;
$("#envio").textContent = `Envío a domicilio: ${plata(NEGOCIO.envio)}. Retiro en el local sin cargo.`;
if (NEGOCIO.mapa) { $("#mapa").href = NEGOCIO.mapa; $("#mapa").hidden = false; }

/* ---------- Horarios: abierto o cerrado, también pasada la medianoche ---------- */
const DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
const minutos = t => { const [h,m] = t.split(":").map(Number); return h*60+m; };
function estado(fecha = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:NEGOCIO.zonaHoraria,weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(fecha).map(x => [x.type,x.value]));
  const d = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday), m = +p.hour*60 + +p.minute, H = NEGOCIO.horarios;
  const ayer = H[(d+6)%7], hoy = H[d];
  if (ayer && minutos(ayer[1]) <= minutos(ayer[0]) && m < minutos(ayer[1])) return {d, texto:`Abierto hasta las ${ayer[1]}`};
  if (hoy) { const a = minutos(hoy[0]), c = minutos(hoy[1]) <= a ? minutos(hoy[1])+1440 : minutos(hoy[1]);
    if (m >= a && m < c) return {d, texto:`Abierto hasta las ${hoy[1]}`};
    if (m < a) return {d, texto:`Hoy abre a las ${hoy[0]}`}; }
  for (let i=1;i<8;i++) { const k=(d+i)%7; if (H[k]) return {d, texto:`Cerrado. Abre ${i===1?"mañana":"el "+DIAS[k].toLowerCase()} a las ${H[k][0]}`}; }
  return {d, texto:"Cerrado"};
}
function mostrarEstado() { const e = estado(); $("#estado").textContent = e.texto;
  $("#horarios").innerHTML = [1,2,3,4,5,6,0].map(i => `<div class="${i===e.d?"hoy":""}"><dt>${DIAS[i]}</dt><dd>${NEGOCIO.horarios[i] ? NEGOCIO.horarios[i].join(" a ") : "Cerrado"}</dd></div>`).join(""); }
mostrarEstado(); setInterval(mostrarEstado, 60000);

/* ---------- Pedido ---------- */
let pedido = [];
try { pedido = JSON.parse(localStorage.getItem("apilada-pedido") || "[]").filter(l => l.cant > 0 && (l.receta ? ARMADOR.ingredientes.every(i => l.receta[i.id] >= i.min && l.receta[i.id] <= i.max) : PRODUCTOS[l.id])); } catch { pedido = []; }
const precioArmado = r => ARMADOR.base + ARMADOR.ingredientes.reduce((s,i) => s + i.precio*r[i.id], 0);
const detalle = r => ARMADOR.ingredientes.filter(i => r[i.id]).map(i => (r[i.id] > 1 ? r[i.id]+"x " : "") + i.nombre.toLowerCase()).join(", ") || "solo pan";
const info = l => l.receta ? {nombre:"Armada a tu gusto", precio:precioArmado(l.receta), detalle:detalle(l.receta)} : {...PRODUCTOS[l.id], detalle:""};
const conEnvio = () => $("#formulario").modo.value === "envio";
const suma = () => pedido.reduce((s,l) => s + info(l).precio*l.cant, 0);
function pintarPedido() {
  try { localStorage.setItem("apilada-pedido", JSON.stringify(pedido)); } catch {}
  const n = pedido.reduce((s,l) => s+l.cant, 0);
  $(".cuenta").textContent = n; $(".flotante").hidden = !n; $(".resumen").textContent = `${n} ${n===1?"producto":"productos"}, ${plata(suma())}`;
  $("#vacio").hidden = !!n; $("#formulario").hidden = !n;
  $("#lineas").innerHTML = pedido.map((l,i) => { const p = info(l); return `<li><div><b>${p.nombre}</b>${p.detalle?`<small>${p.detalle}</small>`:""}<small>${plata(p.precio*l.cant)}</small></div>
    <div class="paso"><button type="button" data-l="${i}" data-d="-1" aria-label="Quitar ${p.nombre}">−</button><output>${l.cant}</output><button type="button" data-l="${i}" data-d="1" aria-label="Sumar ${p.nombre}">+</button></div></li>`; }).join("");
  const e = conEnvio(); $("#campoDomicilio").hidden = !e; $("#domicilio").required = e;
  $("#total").textContent = plata(suma() + (e ? NEGOCIO.envio : 0));
}
let reloj; const avisar = t => { const a = $("#aviso"); a.textContent = t; a.classList.add("si"); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove("si"), 1800); };
function agregar(linea) {
  const clave = l => l.id + JSON.stringify(l.receta || ""), ya = pedido.find(l => clave(l) === clave(linea));
  ya ? ya.cant++ : pedido.push({...linea, cant:1}); pintarPedido(); avisar(`${info(linea).nombre}: agregada al pedido`.replace("agregada", linea.receta || HAMBURGUESAS.some(h => h.id===linea.id) ? "agregada" : "se agregó"));
}
const verVista = v => { $("#vista").hidden = !v; if (v) $("#formulario").hidden = true; else pintarPedido(); };
document.addEventListener("click", e => {
  const id = e.target.closest("[data-id]"), abre = e.target.closest("[data-abrir]"), l = e.target.closest("[data-l]");
  if (id) agregar({id:id.dataset.id});
  if (abre) { verVista(false); $("#pedido").showModal(); }
  if (l) { const i=+l.dataset.l, d=l.dataset.d; pedido[i].cant += +d; const queda = pedido[i].cant > 0; if (!queda) pedido.splice(i,1); pintarPedido(); (queda ? $(`[data-l="${i}"][data-d="${d}"]`) : $("#cerrar")).focus(); }
});
$("#cerrar").onclick = $("#irMenu").onclick = () => $("#pedido").close();
$("#pedido").addEventListener("click", e => { if (e.target === $("#pedido") && e.clientX < $("#pedido").getBoundingClientRect().left) $("#pedido").close(); });
$("#formulario").addEventListener("change", e => { if (e.target.name === "modo") pintarPedido(); });
$("#volver").onclick = () => verVista(false);
$("#formulario").onsubmit = e => {
  e.preventDefault(); const f = e.target, env = conEnvio();
  const texto = [`Hola, soy ${f.nombre.value.trim()}. Quiero hacer este pedido:`, "", ...pedido.map(l => { const p = info(l); return `${l.cant}x ${p.nombre}${p.detalle?` (${p.detalle})`:""}: ${plata(p.precio*l.cant)}`; }), "",
    env ? `Envío a: ${f.domicilio.value.trim()} (${plata(NEGOCIO.envio)})` : "Retiro en el local", ...(f.notas.value.trim() ? [`Aclaraciones: ${f.notas.value.trim()}`] : []), `Total: ${plata(suma() + (env ? NEGOCIO.envio : 0))}`].join("\n");
  if (NEGOCIO.whatsapp) window.open(`https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  else { $("#mensaje").textContent = texto; verVista(true); $("#volver").focus(); }
};
pintarPedido();

/* ---------- Armador ---------- */
const receta = Object.fromEntries(ARMADOR.ingredientes.map(i => [i.id, i.ini]));
let alCambiar = () => {};
$("#ingredientes").innerHTML = ARMADOR.ingredientes.map(i => `<li><b>${i.nombre}</b><span class="unidad">${plata(i.precio)}</span><div class="paso"><button data-i="${i.id}" data-s="-1" aria-label="Quitar ${i.nombre}">−</button><output id="n-${i.id}"></output><button data-i="${i.id}" data-s="1" aria-label="Sumar ${i.nombre}">+</button></div></li>`).join("");
function pintarArmado() { for (const i of ARMADOR.ingredientes) { $("#n-"+i.id).textContent = receta[i.id]; $(`[data-i="${i.id}"][data-s="-1"]`).disabled = receta[i.id] <= i.min; $(`[data-i="${i.id}"][data-s="1"]`).disabled = receta[i.id] >= i.max; } $("#totalArmado").textContent = plata(precioArmado(receta)); alCambiar(); }
$("#ingredientes").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { receta[b.dataset.i] += +b.dataset.s; pintarArmado(); } };
$("#agregarArmada").onclick = () => agregar({id:"armada", receta:{...receta}});
pintarArmado();

/* ---------- 3D ---------- */
function girable(el) { const g = {y:0, v:0, activo:false}; let x;
  el.addEventListener("pointerdown", e => { g.activo = true; x = e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; });
  el.addEventListener("pointermove", e => { if (g.activo) { g.v = (e.clientX-x)*.009; g.y += g.v; x = e.clientX; } });
  for (const t of ["pointerup","pointercancel"]) el.addEventListener(t, () => { g.activo = false; el.style.cursor = ""; });
  return g; }
const visible = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

function tresD() {
  const {pieza, escena, sombraSuelo, apilar, suave, mix, hash} = Cocina;

  // Portada
  const P = escena($("#portada")), torre = new THREE.Group(), ids = PORTADA.map(p => p[0]), {pos,total} = apilar(ids), suelo = sombraSuelo();
  P.s.add(torre, suelo);
  const capas = ids.map((id,i) => { const o = pieza(id); o.userData = {base:pos[i]-total/2, i}; torre.add(o); return o; });
  const N = 60, semillas = new THREE.InstancedMesh(new THREE.SphereGeometry(.05,8,6).scale(.6,.4,1), new THREE.MeshStandardMaterial({color:"#fff0c4",roughness:.5}), N), aux = new THREE.Object3D(); P.s.add(semillas); semillas.frustumCulled = false;
  $("#etiquetas").innerHTML = PORTADA.map((p,i) => `<li class="${i%2?"izq":"der"}"><div><b>${p[1]}</b><span>${p[2]}</span></div></li>`).join("");
  const etiquetas = [...$("#etiquetas").children], intro = $(".intro"), cierre = $(".cierre"), viaje = $(".viaje"), dedo = girable($("#portada")), raton = {x:0,y:0}; let avance = null;
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { raton.x = e.clientX/innerWidth-.5; raton.y = e.clientY/innerHeight-.5; } });
  const v = new THREE.Vector3();
  function portada(t, dt) {
    if (!P.medir()) return;
    const w = innerWidth, meta = Math.min(1, Math.max(0, scrollY/(viaje.offsetHeight-innerHeight)));
    avance = avance === null || quieto ? meta : avance + (meta-avance)*(1-Math.exp(-dt*9));
    const p = avance, e = suave(.1,.36,p) - suave(.7,.88,p), movil = w <= 760, asp = P.cam.aspect;
    const sep = asp < .8 ? .92 : .6, HE = total + sep*(ids.length-1) + (movil?2:1.3);
    const H0 = movil ? 3.3/asp : 4.3, inicio = 1-suave(.06,.3,p), fin = suave(.72,.9,p);
    const hv = P.encuadrar(mix(mix(H0,movil?H0:4.9,fin),HE,e), mix(3.2,movil?5.7:5.6,e), mix(.24,.13,e));
    const lado = movil ? 0 : hv*asp*.23*inicio, sube = movil ? -hv*.17*inicio + hv*.08*fin*(1-e) : hv*.09*fin*(1-e) - hv*.03;
    if (!dedo.activo && !quieto) { dedo.v *= Math.exp(-dt*3); dedo.y += dedo.v; }
    torre.rotation.y = dedo.y + p*5 + (quieto ? 0 : t*.22);
    torre.position.set(lado, sube + (quieto ? 0 : Math.sin(t*1.3)*.045), 0);
    torre.rotation.x = (quieto?0:raton.y*.22)*(1-e*.7); torre.rotation.z = (quieto?0:-raton.x*.16)*(1-e*.7);
    const golpe = quieto ? 0 : Math.sin(Math.min(1,Math.max(0,(p-.86)/.08))*Math.PI)*.07; torre.scale.set(1+golpe*.6,1-golpe,1+golpe*.6);
    const medio = (ids.length-1)/2;
    capas.forEach((o,i) => { const k = i-medio, u = o.userData; o.position.y = u.base + k*sep*e; o.rotation.y = e*k*.32; o.rotation.z = e*Math.sin(i*2.3)*.09; o.position.x = e*Math.sin(i*1.9)*.08; });
    suelo.position.set(lado, torre.position.y-total/2-.12, 0); suelo.material.opacity = 1-e; suelo.visible = e < .98;
    semillas.visible = e > .01;
    if (semillas.visible) { for (let i=0;i<N;i++) { const a = hash(i,1,1)*6.28 + t*.05, r = (1.2+hash(i,2,1)*2.6)*e; aux.position.set(Math.cos(a)*r, (hash(i,3,1)-.5)*HE*e + Math.sin(t+i)*.06, Math.sin(a)*r-.6); aux.rotation.set(i+t*.4,i*2+t*.3,i); aux.scale.setScalar(e*(.7+hash(i,4,1)*.8)); aux.updateMatrix(); semillas.setMatrixAt(i,aux.matrix); } semillas.instanceMatrix.needsUpdate = true; }
    P.r.render(P.s, P.cam);
    const cw = $("#portada").clientWidth, ch = $("#portada").clientHeight;
    etiquetas.forEach((el,i) => { const op = suave(.72+i*.018,.84+i*.018,e), izq = i%2; capas[i].getWorldPosition(v); v.x = lado + (izq?-1:1)*(movil?1.36:1.5); v.y += ids[i]==="panArriba"?.35:.12; v.z = 0; v.project(P.cam);
      const x = (v.x*.5+.5)*cw, y = (-v.y*.5+.5)*ch, an = el.offsetWidth, borde = 8; el.style.opacity = op;
      const libre = izq ? x-borde : cw-borde-x; el.style.width = Math.min(230, libre)+"px"; el.style.transform = `translate(${izq ? x-Math.min(230,libre)-(1-op)*30 : x+(1-op)*30}px,${y}px)`; });
    const io = 1-suave(.03,.12,p); intro.style.opacity = io; intro.style.visibility = io < .02 ? "hidden" : "visible";
    const co = suave(.9,.97,p); cierre.style.opacity = co; cierre.style.visibility = co < .02 ? "hidden" : "visible";
  }

  // Taller y fotos del menú
  const A = escena($("#taller")), plato = new THREE.Group(), sombra = sombraSuelo(); A.s.add(plato);
  A.r.setPixelRatio(1); A.r.setSize(560,560,false); A.cam.aspect = 1; A.cam.updateProjectionMatrix();
  for (const h of HAMBURGUESAS) { const lista = ["panAbajo",...h.capas,"panArriba"], q = apilar(lista), g = new THREE.Group();
    lista.forEach((id,i) => { const o = pieza(id); o.position.y = q.pos[i]-q.total/2; o.rotation.y = i*.7; g.add(o); }); g.rotation.y = .5; plato.add(g); A.encuadrar(Math.max(3.1,q.total+1.05),3.1,.2); A.r.render(A.s,A.cam); $(`[data-foto="${h.id}"]`).src = $("#taller").toDataURL("image/webp",.9); plato.remove(g); }
  A.r.setPixelRatio(Math.min(devicePixelRatio,1.75)); sombra.scale.setScalar(.8); plato.add(sombra);
  const vivas = new Map(), dedo2 = girable($("#taller")); let altoTotal = 2, altoVista = 0, primera = true;
  function lista() { const r = receta, L = [["panAbajo",0]], n = id => { for (let k=0;k<r[id];k++) L.push([id,k]); }; n("lechuga"); n("tomate");
    for (let k=0;k<Math.max(r.carne,r.queso);k++) { if (k<r.carne) L.push(["carne",k]); if (k<r.queso) L.push(["queso",k]); } n("panceta"); n("huevo"); n("cebolla"); n("pepino"); n("salsa"); L.push(["panArriba",0]); return L; }
  alCambiar = () => { const L = lista(), q = apilar(L.map(x => x[0])), claves = new Set(); altoTotal = q.total;
    L.forEach(([id,k],i) => { const c = id+k; claves.add(c); let m = vivas.get(c); if (!m || m.sale) { if (m) plato.remove(m.o); const o = pieza(id); o.rotation.y = i*.9; m = {o, y:q.pos[i]+(primera||quieto?0:3), v:0}; vivas.set(c,m); plato.add(o); } m.meta = q.pos[i]; });
    for (const [c,m] of vivas) if (!claves.has(c)) m.sale = m.sale || .001; primera = false; };
  alCambiar();
  function taller(t, dt) {
    if (!A.medir()) return; altoVista += (altoTotal-altoVista)*(altoVista && !quieto ? 1-Math.exp(-dt*5) : 1);
    A.encuadrar(altoVista+1.5, 3.7, .24);
    for (const [c,m] of vivas) {
      if (m.sale) { m.sale += dt*(quieto?100:3); m.o.position.x += dt*9; m.o.position.y += dt*2; m.o.rotation.z -= dt*4; m.o.scale.setScalar(Math.max(.01,1-m.sale)); if (m.sale >= 1) { plato.remove(m.o); vivas.delete(c); } continue; }
      if (quieto) m.y = m.meta; else { m.v += ((m.meta-m.y)*150 - m.v*15)*dt; m.y += m.v*dt; }
      m.o.position.y = m.y; m.o.scale.y = 1 + Math.max(-.16,Math.min(.1,-m.v*.012)); }
    if (!dedo2.activo && !quieto) { dedo2.v *= Math.exp(-dt*3); dedo2.y += dedo2.v + dt*.25; }
    plato.rotation.y = dedo2.y; plato.position.y = -altoVista/2; sombra.position.y = -.05; A.r.render(A.s,A.cam);
  }
  window.cuadro = (t,dt) => { if (visible(viaje)) portada(t,dt); if (visible($("#taller"))) taller(t,dt); };
  let antes = performance.now(); requestAnimationFrame(function paso(ahora) { const dt = Math.min(.033,Math.max(0,(ahora-antes)/1000)); antes = ahora; window.cuadro(ahora/1000,dt); requestAnimationFrame(paso); });
}
try { tresD(); } catch (e) { console.error(e); document.documentElement.classList.add("no3d"); alCambiar = () => {}; }

/* ---------- Tarjetas que se inclinan ---------- */
if (!quieto && matchMedia("(hover:hover)").matches) for (const c of document.querySelectorAll(".burger")) {
  c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty("--ry",((e.clientX-r.left)/r.width-.5)*14+"deg"); c.style.setProperty("--rx",(.5-(e.clientY-r.top)/r.height)*10+"deg"); };
  c.onpointerleave = () => { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); };
}
}
