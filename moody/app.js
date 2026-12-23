/* Moody Crow – app logic */

/* ================= settings (stay on the device) ================= */
const SKEY = "moodycrow-settings";
const blankForm = (type) => ({ off: [], custom: [], order: Object.keys(DEFAULT_QUESTIONS[type]) });
let settings = { theme: "light", lang: (navigator.language || "en").startsWith("de") ? "de" : "en",
                 forms: { emotion: blankForm("emotion"), behaviour: blankForm("behaviour") } };
try {
  const s = JSON.parse(localStorage.getItem(SKEY));
  if(s){ Object.assign(settings, s); settings.forms = { emotion: blankForm("emotion"), behaviour: blankForm("behaviour"), ...(s.forms||{}) }; }
} catch(e){}
const saveSettings = () => { try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch(e){} };

/* ================= helpers ================= */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const NS = "http://www.w3.org/2000/svg";
const t = k => UI[settings.lang][k];
const W = w => settings.lang === "de" ? (DE[w] || w) : w;
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad = n => String(n).padStart(2, "0");
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;   // local date, not UTC
const longDate = d => d.toLocaleDateString(t("locale"), { weekday:"long", day:"numeric", month:"long", year:"numeric" });
function toast(msg){ const el = $("toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(()=>el.classList.remove("show"), 2200); }

/* ================= drafts (what you're currently filling in) ================= */
const newDraft = () => ({ answers: {}, logged: new Map(), intensity: 50 });
const drafts = { emotion: newDraft(), behaviour: newDraft() };
let formType = "emotion";
const D = () => drafts[formType];

/* questions of a form in the user's order */
function allQuestions(type){
  const f = settings.forms[type], map = {};
  for(const [id,q] of Object.entries(DEFAULT_QUESTIONS[type])) map[id] = { id, title: q[settings.lang][0], hint: q[settings.lang][1] };
  f.custom.forEach(q => map[q.id] = { ...q, custom: true });
  const ids = f.order.filter(id => map[id]);
  Object.keys(map).forEach(id => { if(!ids.includes(id)) ids.push(id); });
  f.order = ids;
  return ids.map(id => map[id]);
}
const activeQuestions = type => allQuestions(type).filter(q => !settings.forms[type].off.includes(q.id));

/* ================= routing ================= */
function route(keep){
  const h = location.hash.replace(/^#\/?/, "");
  $("homeScreen").hidden = $("formScreen").hidden = $("entryScreen").hidden = true;
  if(keep !== true) $$(".modal").forEach(m => m.classList.remove("show"));
  if(h === "emotion" || h === "behaviour"){ formType = h; showForm(); }
  else if(h.startsWith("entry/")){ showEntry(decodeURIComponent(h.slice(6))); }
  else { showHome(); }
  if(keep !== true) window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => route());
const go = h => { location.hash = "#/" + h; };
$$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
$$("[data-home]").forEach(b => b.onclick = () => history.length > 1 ? history.back() : go(""));

/* ================= home ================= */
let entriesCache = [];
function entryType(name){ return /verhalten|behavio/i.test(name) ? "behaviour" : "emotion"; }
function entrySummary(e){
  const lines = e.text.split("\n");
  if(entryType(e.name) === "emotion"){
    const words = lines.filter(l => l.startsWith("  • ")).map(l => l.slice(4).split(" › ").pop());
    if(words.length) return words.slice(0,4).join(", ") + (words.length > 4 ? " …" : "");
  }
  for(let i = 0; i < lines.length; i++){
    if(lines[i].startsWith("— ") && lines[i+1] && !/^\(.*\)$/.test(lines[i+1].trim())) return lines[i+1];
  }
  return "";
}
const CORE_INDEX = {};   // core name in either language -> wheel index
WHEEL.forEach(([c],i) => { CORE_INDEX[c] = i; CORE_INDEX[DE[c]] = i; });
const entryTime = e => (e.text.split("\n")[1] || "").match(/(\d{1,2}):(\d{2})\s*$/)?.slice(1).join("") || "0000";
function entryIcon(e){
  if(entryType(e.name) === "behaviour")
    return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="12" r="3"/><circle cx="19" cy="12" r="3"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`;
  const cores = [...new Set(e.text.split("\n").filter(l => l.startsWith("  • ")).map(l => CORE_INDEX[l.slice(4).split(" › ")[0]]).filter(i => i !== undefined))];
  const cols = cores.length ? cores.slice(0,3).map(i => TONES[i][0]) : ["var(--lav-400)"];   // old entries (previous wheel): neutral dot
  return `<span class="mini">${cols.map(c => `<i style="background:${c}"></i>`).join("")}</span>`;
}
function dayLabel(iso){
  const d = new Date(iso + "T12:00:00"), now = new Date(), y = new Date(); y.setDate(now.getDate()-1);
  if(iso === isoDay(now)) return t("today");
  if(iso === isoDay(y)) return t("yesterday");
  return longDate(d);
}
async function showHome(){
  $("homeScreen").hidden = false;
  const list = $("entryList");
  entriesCache = (await Store.list()).sort((a,b) => b.name.slice(0,10).localeCompare(a.name.slice(0,10)) || entryTime(b).localeCompare(entryTime(a)) || b.ts - a.ts);
  if(!entriesCache.length){ list.innerHTML = `<div class="emptyList">${t("noEntries")}</div>`; return; }
  let html = "", lastDay = "";
  for(const e of entriesCache){
    const day = e.name.slice(0,10);
    if(day !== lastDay){ html += `<div class="dayHead">${esc(dayLabel(day))}</div>`; lastDay = day; }
    const type = entryType(e.name);
    html += `<button class="entry" data-entry="${esc(e.name)}">
      <div class="ico">${entryIcon(e)}</div>
      <div class="main"><div class="d">${t(type === "emotion" ? "emotionTitle" : "behaviourTitle")}</div>
      <div class="s">${esc(entrySummary(e))}</div></div><span class="chev">›</span></button>`;
  }
  list.innerHTML = html;
  list.querySelectorAll("[data-entry]").forEach(b => b.onclick = () => go("entry/" + encodeURIComponent(b.dataset.entry)));
}

/* ================= entry view ================= */
let openEntry = null;
async function showEntry(name){
  if(!entriesCache.find(e => e.name === name)) entriesCache = await Store.list();
  openEntry = entriesCache.find(e => e.name === name);
  if(!openEntry){ go(""); return; }
  $("entryScreen").hidden = false;
  const type = entryType(name);
  $("entryTitle").textContent = t(type === "emotion" ? "emotionTitle" : "behaviourTitle");
  $("entryDate").textContent = dayLabel(name.slice(0,10));
  $("entryText").textContent = openEntry.text;
  $("exportBtn").hidden = Store.isNative;
  disarm();
}
function disarm(){ $("delBtn").classList.remove("armed"); $("delBtn").textContent = t("del"); }
$("delBtn").onclick = async () => {
  const b = $("delBtn");
  if(!b.classList.contains("armed")){ b.classList.add("armed"); b.textContent = t("delConfirm"); setTimeout(disarm, 3000); return; }
  await Store.remove(openEntry.name); toast(t("deleted")); go("");
};
$("exportBtn").onclick = () => Store.exportText(openEntry.name, openEntry.text);

/* ================= mood wheel ================= */
const segs = new Map();
const C = 500, R = [0, 190, 335, 496];
const pt = (r,a) => [C + r*Math.sin(a*Math.PI/180), C - r*Math.cos(a*Math.PI/180)];
function arc(r0,r1,a0,a1){
  const big = (a1-a0) > 180 ? 1 : 0;
  const [x0,y0]=pt(r1,a0),[x1,y1]=pt(r1,a1),[x2,y2]=pt(r0,a1),[x3,y3]=pt(r0,a0);
  if(r0 === 0) return `M${C},${C}L${x0},${y0}A${r1},${r1} 0 ${big} 1 ${x1},${y1}Z`;
  return `M${x0},${y0}A${r1},${r1} 0 ${big} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${big} 0 ${x3},${y3}Z`;
}
function toggle(path){
  const k = path.join(" › "), L = drafts.emotion.logged;
  L.has(k) ? L.delete(k) : L.set(k, path);
  refreshEmotions();
}
function addSeg(svg, path, r0,r1,a0,a1, fill, size, cls){
  const p = document.createElementNS(NS,"path");
  p.setAttribute("d", arc(r0,r1,a0,a1)); p.setAttribute("class","wseg"); p.setAttribute("fill", fill);
  p.addEventListener("click", () => toggle(path));
  svg.appendChild(p);
  const tx = document.createElementNS(NS,"text");
  tx.setAttribute("class","lbl " + (cls||""));
  svg.appendChild(tx);
  segs.set(path.join(" › "), { p, tx, geo: { word: path[path.length-1], r0, r1, a0, a1, size } });
}
function drawWheel(){
  const svg = $("wheel");
  const total = WHEEL.reduce((n,[,m]) => n + Object.keys(m).length*2, 0);
  const step = 360/total; let a = 0;
  const later = [];   // labels are drawn after all segments so no segment covers a label
  WHEEL.forEach(([core,mids],i) => {
    const tone = TONES[i], start = a;
    for(const [mid,outers] of Object.entries(mids)){
      outers.forEach((o,j) => addSeg(svg,[core,mid,o],R[2],R[3],a+j*step,a+(j+1)*step,tone[2],17));
      addSeg(svg,[core,mid],R[1],R[2],a,a+2*step,tone[1],19,"mid");
      a += 2*step;
    }
    addSeg(svg,[core],0,R[1],start,a,tone[0],26,"core");
  });
  [R[1],R[2],R[3]-1].forEach(r => {
    const c = document.createElementNS(NS,"circle");
    c.setAttribute("cx",C); c.setAttribute("cy",C); c.setAttribute("r",r); c.setAttribute("fill","none");
    c.setAttribute("stroke-width","3"); c.style.stroke = "var(--card)"; c.style.pointerEvents = "none"; svg.appendChild(c);
  });
  for(const { tx } of segs.values()) svg.appendChild(tx);
}
/* Write a label into its slice. The font size is chosen so the text also fits at its inner (narrower) end;
   long names break into two lines, one below the other. Family names in the centre all end at the same
   distance from the edge of the inner circle. */
function placeLabel(tx, word, { r0, r1, a0, a1, size: maxSize }){
  const a = (a0+a1)/2, half = (a1-a0)/2*Math.PI/180, rot = (a%360) < 180 ? a-90 : a+90;
  const inner = r0 === 0 ? R[1]*0.18 : r0+8, outer = r1 - (r0 === 0 ? 16 : 8);
  function fit(lines){
    const longest = Math.max(...lines.map(l => l.length));
    for(let s = maxSize; s >= 6; s -= 0.25){
      const L = longest*0.58*s;
      if(L > outer-inner) continue;
      const mid = r0 === 0 ? outer - L/2 : (r0+r1)/2;
      if(mid + L/2 > outer + 0.01) continue;
      if(lines.length*s*1.14 <= 2*(mid - L/2)*Math.sin(half) - 6) return { s, mid };
    }
    return { s: 6, mid: (r0+r1)/2 || R[1]*0.6 };
  }
  let lines = [word], best = fit(lines);
  const sp = word.lastIndexOf(" ");
  if(sp > 0){
    const two = [word.slice(0,sp), word.slice(sp+1)], f2 = fit(two);
    if(f2.s > best.s*1.1){ lines = two; best = f2; }
  }
  const [x,y] = pt(r0 === 0 ? outer : best.mid, a), s = best.s;
  tx.setAttribute("transform", `rotate(${rot} ${x} ${y})`);
  tx.setAttribute("font-size", s.toFixed(1));
  tx.style.textAnchor = r0 === 0 ? ((a%360) < 180 ? "end" : "start") : "middle";
  tx.textContent = "";
  lines.forEach((l,i) => {
    const ts = document.createElementNS(NS,"tspan");
    ts.setAttribute("x", x); ts.setAttribute("y", y + (i - (lines.length-1)/2) * s*1.12);
    ts.textContent = l; tx.appendChild(ts);
  });
}
function labelWheel(){
  for(const { tx, geo } of segs.values()) placeLabel(tx, W(geo.word), geo);
}

/* ================= emotion cards ================= */
let activeFam = 0;
function mkChip(path, cls=""){
  const b = document.createElement("button");
  b.className = "chip " + cls + (drafts.emotion.logged.has(path.join(" › ")) ? " on" : "");
  b.textContent = W(path[path.length-1]); b.onclick = () => toggle(path);
  return b;
}
function mkCard(core, mid, outers, i, showFrom){
  const c = document.createElement("div"); c.className = "card"; c.style.background = TONES[i][1];
  c.appendChild(mkChip([core,mid],"mid"));
  if(showFrom){ const f = document.createElement("div"); f.className = "from"; f.textContent = W(core); c.appendChild(f); }
  const o = document.createElement("div"); o.className = "outs";
  outers.forEach(w => o.appendChild(mkChip([core,mid,w])));
  c.appendChild(o); return c;
}
function renderCards(){
  const raw = $("search").value.trim(), q = raw.toLowerCase(), L = drafts.emotion.logged;
  const tabs = $("tabs"); tabs.innerHTML = "";
  WHEEL.forEach(([core],i) => {
    const n = [...L.values()].filter(p => p[0] === core).length;
    const b = document.createElement("button");
    b.className = "tab" + (i === activeFam && !q ? " on" : "");
    b.innerHTML = `<i style="background:${TONES[i][0]}"></i>${W(core)}${n ? ` <b>${n}</b>` : ""}`;
    b.onclick = () => { activeFam = i; $("search").value = ""; renderCards(); };
    tabs.appendChild(b);
  });
  const grid = $("grid"), head = $("famHead"); grid.innerHTML = ""; head.innerHTML = "";
  if(q){
    head.innerHTML = `<small>${t("results")} “${esc(raw)}”</small>`;
    WHEEL.forEach(([core,mids],i) => {
      for(const [mid,outers] of Object.entries(mids))
        if([core,mid,...outers].some(w => w.toLowerCase().includes(q) || W(w).toLowerCase().includes(q)))
          grid.appendChild(mkCard(core,mid,outers,i,true));
    });
    if(!grid.children.length) grid.innerHTML = `<div class="none">${t("noMatch")}</div>`;
    return;
  }
  const [core,mids] = WHEEL[activeFam];
  head.appendChild(mkChip([core]));
  const s = document.createElement("small"); s.textContent = t("specific"); head.appendChild(s);
  for(const [mid,outers] of Object.entries(mids)) grid.appendChild(mkCard(core,mid,outers,activeFam,false));
}
function refreshEmotions(){
  const L = drafts.emotion.logged;
  for(const [k,{p,tx}] of segs){ const on = L.has(k); p.classList.toggle("on",on); tx.classList.toggle("on",on); }
  renderCards();
  const el = $("logged"); el.innerHTML = "";
  if(!L.size){ el.innerHTML = `<div class="empty">${t("nothing")}</div>`; return; }
  for(const [k,path] of L){
    const fi = WHEEL.findIndex(([c]) => c === path[0]);
    const tag = document.createElement("div"); tag.className = "tag";
    tag.innerHTML = `<i style="background:${TONES[fi][0]}"></i>${esc(W(path[path.length-1]))} <span>✕</span>`;
    tag.onclick = () => { L.delete(k); refreshEmotions(); };
    el.appendChild(tag);
  }
}
function setView(v){
  $("cardsView").hidden = v !== "cards"; $("wheelView").hidden = v !== "wheel";
  $("vCards").classList.toggle("on", v === "cards"); $("vWheel").classList.toggle("on", v === "wheel");
}
$("vCards").onclick = () => setView("cards");
$("vWheel").onclick = () => setView("wheel");
/* ---- wheel zoom: pinch with two fingers, ctrl+scroll on a computer, or the Whole / Zoom buttons ---- */
const ZMIN = 1, ZMAX = 4;
let zoom = 1;
function setZoom(z, fx, fy, px, py){
  // fx/fy: point of the wheel (0..1) that should end up under the screen point px/py inside the box
  const w = $("wrap"), svg = $("wheel");
  zoom = Math.min(ZMAX, Math.max(ZMIN, z));
  svg.style.width = (zoom*100) + "%";
  const size = w.clientWidth * zoom;
  w.scrollLeft = fx*size - px; w.scrollTop = fy*size - py;
  $("zoomBtn").classList.toggle("on", zoom > 1.02); $("fitBtn").classList.toggle("on", zoom <= 1.02);
}
function animateZoom(target){
  const w = $("wrap"), half = w.clientWidth/2, start = zoom, t0 = performance.now();
  const fx = (w.scrollLeft + half)/(w.clientWidth*zoom), fy = (w.scrollTop + half)/(w.clientWidth*zoom);
  const cx = target === 1 ? .5 : fx, cy = target === 1 ? .5 : fy;
  (function step(now){
    const k = Math.min(1, (now - t0)/220), e = k*(2-k);
    setZoom(start + (target-start)*e, fx + (cx-fx)*e, fy + (cy-fy)*e, half, half);
    if(k < 1) requestAnimationFrame(step);
  })(t0);
}
$("zoomBtn").onclick = () => animateZoom(zoom > 1.02 ? Math.min(ZMAX, zoom*1.5) : 2.3);
$("fitBtn").onclick = () => animateZoom(1);
(() => {
  const w = $("wrap"); let pinch = null;
  const mid = (t, r) => [((t[0].clientX + t[1].clientX)/2) - r.left, ((t[0].clientY + t[1].clientY)/2) - r.top];
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  w.addEventListener("touchstart", e => {
    if(e.touches.length !== 2) return;
    e.preventDefault();
    const r = w.getBoundingClientRect(), [mx,my] = mid(e.touches, r), size = w.clientWidth*zoom;
    pinch = { d: dist(e.touches), z: zoom, fx: (w.scrollLeft+mx)/size, fy: (w.scrollTop+my)/size };
  }, { passive: false });
  w.addEventListener("touchmove", e => {
    if(!pinch || e.touches.length !== 2) return;
    e.preventDefault();
    const r = w.getBoundingClientRect(), [mx,my] = mid(e.touches, r);
    setZoom(pinch.z * dist(e.touches)/pinch.d, pinch.fx, pinch.fy, mx, my);   // the point between the fingers stays put
  }, { passive: false });
  const end = e => { if(e.touches.length < 2) pinch = null; };
  w.addEventListener("touchend", end); w.addEventListener("touchcancel", end);
  // Safari's own page-zoom gesture would fight the pinch: stop it inside the wheel
  ["gesturestart","gesturechange"].forEach(n => w.addEventListener(n, e => e.preventDefault(), { passive: false }));
  // computer: ctrl + scroll wheel / trackpad pinch
  w.addEventListener("wheel", e => {
    if(!e.ctrlKey) return;
    e.preventDefault();
    const r = w.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, size = w.clientWidth*zoom;
    setZoom(zoom * Math.exp(-e.deltaY/200), (w.scrollLeft+mx)/size, (w.scrollTop+my)/size, mx, my);
  }, { passive: false });
})();
$("search").oninput = renderCards;
$("intensity").oninput = e => { $("intVal").textContent = e.target.value; drafts.emotion.intensity = +e.target.value; };

/* ================= form ================= */
function showForm(){
  $("formScreen").hidden = false;
  const emo = formType === "emotion";
  $("formTitle").textContent = t(emo ? "emotionTitle" : "behaviourTitle");
  $("emotionPart").hidden = !emo;
  $("qHead").textContent = t(emo ? "observe" : "chain");
  if(emo){ $("intensity").value = drafts.emotion.intensity; $("intVal").textContent = drafts.emotion.intensity; refreshEmotions(); }
  renderQuestions();
}
function renderQuestions(){
  const qs = activeQuestions(formType), A = D().answers;
  $("questions").innerHTML = qs.length ? qs.map(q => `
    <div class="q"><label for="q_${q.id}">${esc(q.title)}</label>${q.hint ? `<small>${esc(q.hint)}</small>` : ""}
    <textarea id="q_${q.id}" data-id="${q.id}" placeholder="${t("write")}">${esc(A[q.id] || "")}</textarea></div>`).join("")
    : `<div class="emptyQ">${t("allOff")}</div>`;
  $("questions").querySelectorAll("textarea").forEach(x => x.oninput = () => A[x.dataset.id] = x.value);
}
function buildTxt(){
  const now = new Date(), emo = formType === "emotion", d = D();
  let s = `${t(emo ? "txtEmotion" : "txtBehaviour")}\n${longDate(now)}, ${pad(now.getHours())}:${pad(now.getMinutes())}\n${"=".repeat(32)}\n`;
  if(emo){
    s += `\n${t("txtEmotions")}:\n`;
    s += d.logged.size ? [...d.logged.values()].map(p => "  • " + p.map(W).join(" › ")).join("\n") : "  " + t("txtNone");
    s += `\n\n${t("intensity")}: ${d.intensity}/100\n`;
  }
  activeQuestions(formType).forEach(q => { s += `\n— ${q.title} —\n${(d.answers[q.id] || "").trim() || t("txtNoAnswer")}\n`; });
  return { base: `${isoDay(now)}_${t(emo ? "fileEmotion" : "fileBehaviour")}`, text: s };
}
let lastSaved = null;
$("saveBtn").onclick = async () => {
  const d = D();
  const hasText = activeQuestions(formType).some(q => (d.answers[q.id] || "").trim());
  if(!hasText && !(formType === "emotion" && d.logged.size)){ toast(t("emptyForm")); return; }
  const { base, text } = buildTxt();
  const name = await Store.save(base, text);
  lastSaved = { name, text };
  drafts[formType] = newDraft();
  $("savedWhere").textContent = (Store.isNative ? t("savedNative") : t("savedWeb")) + " · " + name;
  $("preview").textContent = text;
  $("savedExport").hidden = Store.isNative;
  $("savedSheet").classList.add("show");
};
$("savedExport").onclick = () => Store.exportText(lastSaved.name, lastSaved.text);
$("savedDone").onclick = () => { $("savedSheet").classList.remove("show"); go(""); };

/* ================= settings ================= */
let sortMode = false, setForm = "emotion";
function renderQList(flashId){
  const f = settings.forms[setForm], qs = allQuestions(setForm);
  $$("button[data-form]").forEach(b => b.classList.toggle("on", b.dataset.form === setForm));
  $("sortBtn").textContent = sortMode ? t("sortOn") : "↕ " + t("sortOff");
  $("sortBtn").classList.toggle("on", sortMode);
  $("qHint").textContent = sortMode ? t("hintSort") : t("hintNormal");
  $("qList").innerHTML = qs.map((q,i) => {
    const on = !f.off.includes(q.id);
    const right = sortMode
      ? `<div class="arrows"><button data-up="${q.id}" ${i===0?"disabled":""}>▲</button><button data-down="${q.id}" ${i===qs.length-1?"disabled":""}>▼</button></div>`
      : `${q.custom ? `<button class="del" data-del="${q.id}">🗑</button>` : ""}
         <label class="switch"><input type="checkbox" data-q="${q.id}" ${on?"checked":""}><span></span></label>`;
    return `<div class="qRow ${on?"":"off"} ${q.id===flashId?"flash":""}">
      <div class="txt"><div class="t">${esc(q.title)}${q.custom ? `<span class="badge">${t("custom")}</span>` : ""}</div>
        ${q.hint ? `<div class="h">${esc(q.hint)}</div>` : ""}</div>${right}</div>`;
  }).join("");
  if(flashId) setTimeout(() => document.querySelector(".qRow.flash")?.classList.remove("flash"), 350);

  const after = id => { saveSettings(); renderQList(id); if(!$("formScreen").hidden) renderQuestions(); };
  $("qList").querySelectorAll("[data-q]").forEach(c => c.onchange = () => {
    f.off = c.checked ? f.off.filter(x => x !== c.dataset.q) : [...f.off, c.dataset.q]; after();
  });
  $("qList").querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
    const id = b.dataset.del;
    f.custom = f.custom.filter(q => q.id !== id); f.off = f.off.filter(x => x !== id); f.order = f.order.filter(x => x !== id);
    delete drafts[setForm].answers[id]; after();
  });
  const move = (id,dir) => { const o = f.order, i = o.indexOf(id); [o[i],o[i+dir]] = [o[i+dir],o[i]]; after(id); };
  $("qList").querySelectorAll("[data-up]").forEach(b => b.onclick = () => move(b.dataset.up,-1));
  $("qList").querySelectorAll("[data-down]").forEach(b => b.onclick = () => move(b.dataset.down,1));
}
$$("button[data-form]").forEach(b => b.onclick = () => { setForm = b.dataset.form; renderQList(); });
$("sortBtn").onclick = () => { sortMode = !sortMode; renderQList(); };
$("addQ").onclick = () => {
  const title = $("newQ").value.trim(); if(!title){ $("newQ").focus(); return; }
  const id = "c" + Date.now(), f = settings.forms[setForm];
  f.custom.push({ id, title, hint: $("newHint").value.trim() }); f.order.push(id);
  $("newQ").value = ""; $("newHint").value = "";
  saveSettings(); renderQList(id); if(!$("formScreen").hidden) renderQuestions();
};
$$("button[data-theme]").forEach(b => b.onclick = () => { settings.theme = b.dataset.theme; saveSettings(); applyAll(); });
$$("button[data-lang]").forEach(b => b.onclick = () => { settings.lang = b.dataset.lang; saveSettings(); applyAll(); });
$$("[data-open-settings]").forEach(b => b.onclick = () => {
  sortMode = false; setForm = $("formScreen").hidden ? "emotion" : formType;
  renderQList(); $("settings").classList.add("show");
});
$("setClose").onclick = () => $("settings").classList.remove("show");
$("settings").onclick = e => { if(e.target.id === "settings") $("settings").classList.remove("show"); };
/* import: single entry files, or one "export all" file (entries separated by "##### name #####") */
$("importAll").onclick = () => $("importFile").click();
$("importFile").onchange = async e => {
  const files = [...e.target.files]; e.target.value = ""; if(!files.length) return;
  let n = 0;
  try {
    for(const f of files){
      const text = (await f.text()).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
      const parts = [];
      const re = /^##### (.+?) #####\n\n?/gm; let m, last = null;
      while((m = re.exec(text))){ if(last) parts.push([last.name, text.slice(last.end, m.index).replace(/\n+$/, "\n")]); last = { name: m[1], end: re.lastIndex }; }
      if(last) parts.push([last.name, text.slice(last.end).replace(/\n+$/, "\n")]);
      else parts.push([f.name, text]);
      for(let [name, body] of parts){
        if(!/^\d{4}-\d{2}-\d{2}_/.test(name)) name = `${isoDay(new Date(f.lastModified || Date.now()))}_${name}`;
        if(!/\.txt$/i.test(name)) name += ".txt";
        if(await Store.importEntry(name, body)) n++;
      }
    }
    toast(n ? t("importedN").replace("{n}", n) : t("importNone"));
  } catch(err){ toast(t("importFailed") + (err.message || err)); }
};
$("exportAll").onclick = async () => {
  const all = (await Store.list()).sort((a,b) => a.name.localeCompare(b.name));
  if(!all.length){ toast(t("nothingToExport")); return; }
  const text = all.map(e => `##### ${e.name} #####\n\n${e.text}`).join("\n\n");
  const r = await Store.exportText(`moody-crow_${isoDay(new Date())}_all.txt`, text);
  if(r) toast(r === "native" ? t("savedDocs") : t("exported"));
};

/* ================= theme + language ================= */
const GEAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
  <line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/>
  <circle cx="9" cy="7" r="2.4" fill="var(--card)"/><circle cx="15" cy="17" r="2.4" fill="var(--card)"/></svg>`;
function applyAll(){
  const h = document.documentElement;
  h.dataset.theme = settings.theme; h.lang = settings.lang;
  document.querySelector('meta[name="theme-color"]').content = settings.theme === "dark" ? "#16161b" : "#eceef5";
  try { window.Capacitor?.Plugins?.SystemBars?.setStyle({ style: settings.theme === "dark" ? "DARK" : "LIGHT" }); } catch(e){}
  $$("button[data-theme]").forEach(b => b.classList.toggle("on", b.dataset.theme === settings.theme));
  $$("button[data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === settings.lang));
  $$("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
  $$("[data-date]").forEach(el => el.textContent = longDate(new Date()));
  $("search").placeholder = t("search"); $("newQ").placeholder = t("newQ"); $("newHint").placeholder = t("newHint");
  $("storageInfo").textContent = Store.isNative ? t("storageNative") : t("storageWeb");
  $("privacyLink").href = `https://kyuheri.github.io/Kyu-s-Murder/datenschutz/?lang=${settings.lang}`;
  labelWheel();
  if($("settings").classList.contains("show")) renderQList();
  route(true);
}

/* ================= start ================= */
$$("[data-open-settings]").forEach(b => b.innerHTML = GEAR);
drawWheel();
applyAll();
if("serviceWorker" in navigator && !Store.isNative && location.protocol.startsWith("http"))
  navigator.serviceWorker.register("sw.js").catch(()=>{});
