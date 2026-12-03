/* SNCF Connect — maquette concept non officielle. Script classique (pas de module) : fonctionne aussi en file://. */

/* =========================================================
   Utilitaires
   ========================================================= */
const $ = s => document.querySelector(s);
const DOW = ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
const DOWL = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const MONL = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const pad = n => String(n).padStart(2,'0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (s,n) => { const d = parseISO(s); d.setDate(d.getDate()+n); return iso(d); };
const TODAY = iso(new Date());
const toMin = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };
const fromMin = m => `${pad(Math.floor(m/60)%24)}:${pad(m%60)}`;
const hm = t => { const m = typeof t === 'number' ? t : toMin(t); return `${pad(Math.floor(m/60)%24)}h${pad(m%60)}`; };
const dur = m => `${Math.floor(m/60)}h${pad(m%60)}`;
const eur = n => (Math.round(n*100)/100).toLocaleString('fr-FR',{minimumFractionDigits: n%1 ? 2 : 0, maximumFractionDigits:2}) + ' €';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function hash(s){ let h = 2166136261; for (const c of String(s)){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed){ let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function dayLabel(s){
  if (s === TODAY) return "Aujourd'hui";
  if (s === addDays(TODAY,1)) return 'Demain';
  const d = parseISO(s); return `${DOW[d.getDay()]}. ${pad(d.getDate())}/${pad(d.getMonth()+1)}`;
}
const dayLong = s => { const d = parseISO(s); return `${DOWL[d.getDay()]} ${d.getDate()} ${MONL[d.getMonth()]}`; };
function legDT(leg, field='dep'){ const d = parseISO(leg.date); const m = toMin(leg[field]); d.setHours(0, m, 0, 0); if (field==='arr' && toMin(leg.arr) < toMin(leg.dep)) d.setDate(d.getDate()+1); return d; }

/* =========================================================
   Icônes
   ========================================================= */
const sv = (p, cls='ic') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${p}</svg>`;
const I = {
  dep: sv('<path d="M3 5v14M7 12h13M14 6l6 6-6 6"/>'),
  arr: sv('<path d="M3 12h13M10 6l6 6-6 6M21 5v14"/>'),
  user: sv('<circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>'),
  plusc: sv('<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v9M7.5 12h9"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
  back: sv('<path d="M15 5l-7 7 7 7"/>'),
  chev: sv('<path d="M9 5l7 7-7 7"/>'),
  swap: sv('<path d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"/>'),
  down: sv('<path d="M12 3v13M7 11l5 5 5-5M6 21h12"/>'),
  ar: sv('<path d="M7 3v14M3.5 13.5 7 17l3.5-3.5M4 21h6M17 21V7M13.5 10.5 17 7l3.5 3.5M14 3h6"/>'),
  card: sv('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 7h2"/>'),
  star: sv('<circle cx="12" cy="12" r="9.5"/><path d="m12 7 1.5 3.2 3.4.4-2.5 2.3.7 3.4L12 14.6 8.9 16.3l.7-3.4-2.5-2.3 3.4-.4z"/>'),
  bike: sv('<circle cx="6" cy="15" r="3.5"/><circle cx="18" cy="15" r="3.5"/><path d="M6 15l4-7h5l3 7M10 8 9 6H7.5M12 15l3-7"/>'),
  pct: sv('<path d="M12 2.5l2.2 1.7 2.8-.2.9 2.6 2.4 1.5-.8 2.7.8 2.7-2.4 1.5-.9 2.6-2.8-.2L12 21.5l-2.2-1.7-2.8.2-.9-2.6-2.4-1.5.8-2.7-.8-2.7 2.4-1.5.9-2.6 2.8.2z"/><path d="m9 15 6-6M9.3 9.3h.01M14.7 14.7h.01"/>'),
  wheel: sv('<circle cx="11" cy="4.5" r="1.8"/><path d="M11 8v6h5l2 5M11 11h5"/><path d="M8 11.5a5 5 0 1 0 7.6 5.4"/>'),
  check: sv('<path d="M5 12.5 10 17.5 19 7"/>'),
  clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  alert: sv('<path d="M12 3 2 20h20z"/><path d="M12 10v4.5M12 17.2v.3"/>'),
  xc: sv('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>'),
  okc: sv('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>'),
  cal: sv('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.3"/>'),
  pin: sv('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  train: sv('<rect x="5" y="3" width="14" height="14" rx="4"/><path d="M5 10h14M9 21l1.5-4M15 21l-1.5-4M9 13.5h.01M15 13.5h.01"/>'),
  search: sv('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  more: sv('<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>'),
  bell: sv('<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  wallet: sv('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>'),
  seat: sv('<path d="M7 4v8a2 2 0 0 0 2 2h7l2 6M7 12h9M6 20h7"/>'),
  ex: sv('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
  trash: sv('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>'),
  reset: sv('<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/>'),
  gear: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
  sun: sv('<path d="M12 3v2M12 19v2M3 12h2M19 12h2"/><circle cx="12" cy="12" r="4"/>'),
};

/* Placement à bord (TGV INOUI Duplex) */
// Vu de dessus, fenêtre = trait épais à gauche ; siège rempli = place choisie
const PLC = {
  duo:    {label:'Duo',     min:2, ic: sv('<path d="M2 4.5v15" stroke-width="2.4"/><rect x="5" y="8" width="8" height="8" rx="1.8"/><rect x="14.5" y="8" width="8" height="8" rx="1.8"/>')},
  carre:  {label:'Carré',   min:2, ic: sv('<rect x="3" y="3" width="8" height="8" rx="1.8"/><rect x="13" y="3" width="8" height="8" rx="1.8"/><rect x="3" y="13" width="8" height="8" rx="1.8"/><rect x="13" y="13" width="8" height="8" rx="1.8"/>')},
  fenetre:{label:'Fenêtre', min:1, ic: sv('<path d="M2 4.5v15" stroke-width="2.4"/><rect x="5" y="8" width="8" height="8" rx="1.8" fill="currentColor"/><rect x="14.5" y="8" width="8" height="8" rx="1.8"/>')},
  couloir:{label:'Couloir', min:1, ic: sv('<path d="M2 4.5v15" stroke-width="2.4"/><rect x="5" y="8" width="8" height="8" rx="1.8"/><rect x="14.5" y="8" width="8" height="8" rx="1.8" fill="currentColor"/>')},
};
// Rame TGV à deux niveaux vue de profil, sans roues (nez aérodynamique à droite) ; niveau rempli = salle choisie
const SALLE = {
  basse:{label:'Salle basse', short:'Basse', ic: sv('<g transform="translate(0 1)"><path d="M1.5 10.85H20.13C21.375 12.245 22.05 13.85 22.5 15.5Q22.8 17 21.3 17H3A1.5 1.5 0 0 1 1.5 15.5Z" fill="currentColor"/><path d="M3 5H12C17 5 21 10 22.5 15.5Q22.8 17 21.3 17H3A1.5 1.5 0 0 1 1.5 15.5V6.5A1.5 1.5 0 0 1 3 5Z"/><path d="M1.5 10.85H20.13"/></g>')},
  haute:{label:'Salle haute', short:'Haute', ic: sv('<g transform="translate(0 1)"><path d="M1.5 10.85V6.5A1.5 1.5 0 0 1 3 5H12C15.5 5 17.53 7.45 20.13 10.85Z" fill="currentColor"/><path d="M3 5H12C17 5 21 10 22.5 15.5Q22.8 17 21.3 17H3A1.5 1.5 0 0 1 1.5 15.5V6.5A1.5 1.5 0 0 1 3 5Z"/><path d="M1.5 10.85H20.13"/></g>')},
};
const isSeated = p => p.type !== 'bebe' && p.type !== 'animal';
const PROMOS = { BIENVENUE:{label:'Bienvenue · −10 %', pct:10}, NOEL26:{label:'Noël 2026 · −15 €', fix:15} };
const promoDisc = sub => { const P = S.promo && PROMOS[S.promo]; if (!P) return 0; return Math.min(sub, P.pct ? Math.round(sub*P.pct)/100 : P.fix); };
function plcChips(l){
  return `<span class="lplc">${l.plc ? `<span>${PLC[l.plc].ic}${PLC[l.plc].label}</span>` : ''}${l.salle ? `<span class="sl">${SALLE[l.salle].ic}${SALLE[l.salle].label}</span>` : ''}</span>`;
}

/* =========================================================
   Référentiel : gares, trains, cartes
   ========================================================= */
const STATIONS = [
  {n:'Paris Montparnasse', c:'Paris', lat:48.8406, lon:2.3195, hub:true},
  {n:'Paris Gare de Lyon', c:'Paris', lat:48.8443, lon:2.3744, hub:true},
  {n:'Paris Gare du Nord', c:'Paris', lat:48.8809, lon:2.3553, hub:true},
  {n:'Paris Est', c:'Paris', lat:48.8768, lon:2.3592, hub:true},
  {n:'Bordeaux Saint-Jean', c:'Bordeaux', lat:44.8259, lon:-0.5563, paris:'Paris Montparnasse', line:85, d:129},
  {n:'Lyon Part-Dieu', c:'Lyon', lat:45.7606, lon:4.8594, paris:'Paris Gare de Lyon', line:66, d:116},
  {n:'Marseille Saint-Charles', c:'Marseille', lat:43.3027, lon:5.3806, paris:'Paris Gare de Lyon', line:61, d:198},
  {n:'Lille Flandres', c:'Lille', lat:50.6366, lon:3.0707, paris:'Paris Gare du Nord', line:72, d:62},
  {n:'Nantes', c:'Nantes', lat:47.2173, lon:-1.5420, paris:'Paris Montparnasse', line:88, d:126},
  {n:'Rennes', c:'Rennes', lat:48.1035, lon:-1.6722, paris:'Paris Montparnasse', line:80, d:89},
  {n:'Strasbourg', c:'Strasbourg', lat:48.5850, lon:7.7346, paris:'Paris Est', line:24, d:106},
  {n:'Toulouse Matabiau', c:'Toulouse', lat:43.6114, lon:1.4536, paris:'Paris Montparnasse', line:85, d:262},
];
const ST = Object.fromEntries(STATIONS.map(s => [s.n, s]));

/* Horaires relevés (recherche web, 2026) — voir note de la maquette */
const SOURCED = {
  'Paris Montparnasse>Bordeaux Saint-Jean': [
    {num:'8531', dep:'06:38', arr:'09:09'},
    {num:'8537', dep:'10:05', arr:'12:14'},
    {num:'8549', dep:'15:56', arr:'18:12'} ],
  'Bordeaux Saint-Jean>Paris Montparnasse': [
    {num:'8534', dep:'08:47', arr:'10:55'} ],
  'Paris Gare de Lyon>Lyon Part-Dieu': [
    {num:'6603', dep:'07:00', arr:'08:56'},
    {num:'6607', dep:'09:00', arr:'10:56'},
    {num:'6611', dep:'11:00', arr:'12:56'},
    {num:'6615', dep:'12:50', arr:'14:56'} ],
};
/* Durées approximatives province ↔ province (min) */
const PAIRS = {'Lyon-Marseille':100, 'Lille-Lyon':182, 'Bordeaux-Toulouse':125, 'Lyon-Strasbourg':228, 'Lille-Marseille':292, 'Bordeaux-Lyon':300, 'Lyon-Nantes':290, 'Lyon-Rennes':262, 'Lille-Rennes':210, 'Lille-Nantes':222, 'Lille-Strasbourg':215, 'Marseille-Strasbourg':330, 'Lille-Bordeaux':300, 'Marseille-Nantes':400, 'Bordeaux-Marseille':355, 'Marseille-Toulouse':235, 'Lyon-Toulouse':265, 'Nantes-Rennes':75, 'Bordeaux-Nantes':250, 'Bordeaux-Rennes':300, 'Rennes-Strasbourg':330, 'Nantes-Strasbourg':340};
const SLOTS = ['06:10','07:04','07:56','08:52','09:56','10:52','11:56','12:52','13:56','14:52','15:56','16:52','17:56','18:52','19:56','20:52'];

function km(a,b){ const R=6371, r=x=>x*Math.PI/180; const dLat=r(b.lat-a.lat), dLon=r(b.lon-a.lon); const h=Math.sin(dLat/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLon/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }

/* Paris : redirige vers la bonne gare parisienne */
function resolveRoute(from, to){
  let note = null;
  const A = ST[from], B = ST[to];
  if (A.hub && B.paris && A.n !== B.paris){ note = `Les TGV pour ${B.c} partent de ${B.paris}.`; from = B.paris; }
  if (B.hub && A.paris && B.n !== A.paris){ note = `Les TGV depuis ${A.c} arrivent à ${A.paris}.`; to = A.paris; }
  return {from, to, note};
}

function getTrains(from, to, date){
  const A = ST[from], B = ST[to];
  const key = `${from}>${to}`;
  const away = !!A.hub;                // parité : impair en s'éloignant de Paris
  const prov = A.hub ? B : B.hub ? A : null;
  const pk = [A.c, B.c].sort().join('-');
  const base = prov ? prov.d : (PAIRS[pk] || Math.round(km(A,B)*1.45/170*60 + 25));
  const line = prov ? prov.line : 53;
  const sourced = (SOURCED[key] || []).map(t => ({...t, src:true}));
  const taken = new Set(sourced.map(t => +t.num));
  const seed = hash(key);
  let list = [...sourced];
  SLOTS.forEach((slot, i) => {
    if (((seed >>> i) & 1) && i % 3 === 1) return;          // quelques trous réalistes
    const dm = toMin(slot) + ((seed >>> (i+3)) % 3) * 2 - 2;
    if (sourced.some(s => Math.abs(toMin(s.dep) - dm) < 45)) return;
    const d = base + ((seed >>> (i+5)) % 4) * 3;
    list.push({num:null, dep:fromMin(dm), arr:fromMin(dm + d), src:false});
  });
  list = list.filter(t => t.src || toMin(t.dep) + base + 9 < 24*60);
  list.sort((a,b) => toMin(a.dep) - toMin(b.dep));
  /* Numérotation cohérente : impair en s'éloignant de Paris, pair vers Paris, croissante dans la journée */
  const par = away ? 1 : 0;
  const fi = list.findIndex(t => t.src);
  if (fi === -1){
    let n = (prov ? line*100 : 5200) + 1 + (seed % 6)*2; if (n % 2 !== par) n += 1;
    list.forEach(t => { t.num = String(n); n += 2; });
  } else {
    for (let i = fi - 1; i >= 0; i--){ let n = +list[i+1].num - 2; while (taken.has(n)) n -= 2; list[i].num = String(n); }
    let prev = +list[fi].num;
    for (let i = fi + 1; i < list.length; i++){
      if (list[i].src){ prev = +list[i].num; continue; }
      const nextSrc = list.slice(i+1).find(t => t.src);
      let n = prev + 2; while (taken.has(n)) n += 2;
      if (nextSrc && n >= +nextSrc.num){ list[i].drop = true; continue; }
      list[i].num = String(n); prev = n;
    }
    list = list.filter(t => !t.drop);
  }
  return list.map(t => ({...t, type:'TGV INOUI', durMin: toMin(t.arr) - toMin(t.dep), maxOk: hash(t.num + date) % 3 !== 0}))
             .sort((a,b) => toMin(a.dep) - toMin(b.dep));
}

const CARDS = {
  'avantage-jeune':  {label:'Carte Avantage Jeune',  short:'Jeune',   for:['jeune']},
  'avantage-adulte': {label:'Carte Avantage Adulte', short:'Adulte',  for:['adulte']},
  'avantage-senior': {label:'Carte Avantage Senior', short:'Senior',  for:['senior']},
  'liberte':         {label:'Carte Liberté',         short:'Liberté', for:['jeune','adulte','senior']},
  'max-jeune':       {label:'Abonnement MAX JEUNE',  short:'Max', for:['jeune'], max:true},
};
const TYPES = {
  adulte:{label:'Adulte', age:'28–59 ans'}, jeune:{label:'Jeune', age:'12–27 ans'}, senior:{label:'Senior', age:'60 ans et +'},
  enfant:{label:'Enfant', age:'4–11 ans'}, bebe:{label:'Bébé', age:'0–3 ans'}, animal:{label:'Animal', age:'chien, chat…'}
};
const STATUS_GV = { gv:{label:'Grand Voyageur', short:'GV', cls:'gv'}, club:{label:'Le Club', cls:'club'} };

/* Prix simulés (déterministes) */
function basePrice(t, date, cls){
  const h = hash(t.num + date); const m = toMin(t.dep);
  let p = 32 + (h % 48) + Math.round(t.durMin/60*7);
  if ((m >= 420 && m <= 540) || (m >= 1020 && m <= 1140)) p += 16;
  const dow = parseISO(date).getDay(); if (dow === 5 || dow === 0) p += 11;
  if (cls === 1) p = Math.round(p*1.3 + 9);
  return p;
}
function fareFor(tv, t, date, cls){
  const base = basePrice(t, date, cls);
  if (tv.type === 'bebe') return {price:0, base:0, label:'Moins de 4 ans, sur les genoux'};
  if (tv.type === 'animal') return {price:10, base:10, label:'Petit animal (tarif fixe simulé)'};
  let price = base, label = 'Plein tarif';
  const c = CARDS[tv.card];
  if (c && c.max){
    if (cls === 2 && t.maxOk){ price = 0; label = 'MAX JEUNE · place à 0 €'; }
    else { price = Math.round(base*.7); label = 'MAX JEUNE · −30 %'; }
  } else if (tv.card && tv.card.startsWith('avantage')){ price = Math.round(base*.7); label = `${c.label} · −30 %`; }
  else if (tv.card === 'liberte'){ label = 'Carte Liberté · billet flexible'; }
  else if (tv.type === 'enfant'){ price = Math.round(base*.5); label = 'Tarif enfant'; }
  if (tv.velo){ price += 10; label += ' + vélo'; }
  return {price, base: base + (tv.velo ? 10 : 0), label};
}
const groupPrice = (tvs, t, date, cls) => tvs.reduce((s, tv) => s + fareFor(tv, t, date, cls).price, 0);

/* =========================================================
   État
   ========================================================= */
const DEFAULT_TRAVELERS = [
  {id:'t1', name:'Louis',  type:'adulte', card:'avantage-adulte', status:'club',     velo:false, pmr:false},
  {id:'t2', name:'Marion', type:'adulte', card:'avantage-adulte', status:null,       velo:true,  pmr:false},
  {id:'t3', name:'Camille', type:'jeune',  card:'max-jeune',       status:null,       velo:false, pmr:false},
];
const store = {
  get(){ try { return JSON.parse(localStorage.getItem('sncfc-maquette-v2')) || {}; } catch(e){ return {}; } },
  set(v){ try { localStorage.setItem('sncfc-maquette-v2', JSON.stringify(v)); } catch(e){} }
};
const saved = store.get();
const now0 = new Date();
let defTime = now0.getHours() + 1; let defDate = TODAY;
if (defTime > 21){ defTime = 8; defDate = addDays(TODAY,1); }

const S = {
  view:'home', stack:[],
  travelers: (saved.travelers || structuredClone(DEFAULT_TRAVELERS)).map(t => ({...t, status: STATUS_GV[t.status] ? t.status : null})),
  selected: new Set(saved.selected || ['t1','t2']),
  bought: saved.bought || [],
  removed: saved.removed || [],
  search: {from:'Paris Montparnasse', to:'', date:defDate, time:`${pad(Math.max(defTime,6))}:00`, ret:null, retTime:'17:00'},
  flow: null, tripsTab:'up', tripId:null,
  statusOv:{}, tk:null, pref:'window',
};
const persist = () => store.set({travelers:S.travelers, selected:[...S.selected], bought:S.bought, removed:S.removed});

function makeLeg(id, from, to, date, t, cls, pax, pref, opt={}){
  const h = hash(id + t.num + date);
  const voiture = cls === 1 ? 1 + (h % 3) : 4 + (h % 5);
  let place = voiture*100 + 11 + (h % 52); let k = 0;   // numérotation TGV INOUI : 1er chiffre = voiture
  const seats = pax.map(p => {
    if (p.type === 'bebe' || p.type === 'animal') return {tid:p.id, name:p.name, type:p.type, place:null, voiture};
    const s = {tid:p.id, name:p.name, type:p.type, voiture, place: place + (pref === 'side' ? k : k*3)}; k++; return s;
  });
  return {id, from, to, date, dep:t.dep, arr:t.arr, num:t.num, type:'TGV INOUI', cls, seats, voie:voieFor(from, h), src:!!t.src, plc:opt.plc || null, salle:opt.salle || null};
}
function voieFor(st, h){
  if (st === 'Paris Gare de Lyon' || st === 'Lyon Part-Dieu') return 'ABCDEFGHIJKLMN'[h % 12];
  if (st === 'Paris Montparnasse') return String(1 + (h % 24));
  return String(1 + (h % 11));
}
const findT = (k, n) => ({...SOURCED[k].find(x => x.num === n), src:true});
const PMB = 'Paris Montparnasse>Bordeaux Saint-Jean', BPM = 'Bordeaux Saint-Jean>Paris Montparnasse', PLY = 'Paris Gare de Lyon>Lyon Part-Dieu';

function baseTrips(){
  const nowMin = now0.getHours()*60 + now0.getMinutes();
  const d1 = nowMin < toMin('15:56') + 20 ? TODAY : addDays(TODAY,1);
  const tv = id => { const t = S.travelers.find(x => x.id === id) || DEFAULT_TRAVELERS.find(x => x.id === id); return {id:t.id, name:t.name, type:t.type}; };
  const LM = [tv('t1'), tv('t2')], ALL = [tv('t1'), tv('t2'), tv('t3')];
  return [
    {id:'b1', ref:'QXK7PL', total:158, pax:LM, legs:[
      makeLeg('b1a','Paris Montparnasse','Bordeaux Saint-Jean', d1, findT(PMB,'8549'), 2, LM, 'side', {plc:'duo', salle:'haute'}),
      makeLeg('b1r','Bordeaux Saint-Jean','Paris Montparnasse', addDays(d1,3), findT(BPM,'8534'), 2, LM, 'side', {plc:'duo', salle:'haute'})]},
    {id:'b2', ref:'LMY2RA', total:0, pax:[tv('t3')], legs:[
      makeLeg('b2a','Paris Gare de Lyon','Lyon Part-Dieu', addDays(TODAY,11), findT(PLY,'6603'), 2, [tv('t3')])]},
    {id:'b3', ref:'NOE24B', total:214, pax:ALL, legs:[
      makeLeg('b3a','Paris Montparnasse','Bordeaux Saint-Jean', addDays(TODAY,25), findT(PMB,'8537'), 2, ALL, 'side', {plc:'carre', salle:'basse'}),
      makeLeg('b3r','Bordeaux Saint-Jean','Paris Montparnasse', addDays(TODAY,32), findT(BPM,'8534'), 2, ALL, 'side', {plc:'carre', salle:'basse'})]},
    {id:'p1', ref:'KTR9WD', total:46, pax:[tv('t1')], legs:[
      makeLeg('p1a','Paris Gare de Lyon','Lyon Part-Dieu', addDays(TODAY,-19), findT(PLY,'6611'), 1, [tv('t1')])]},
    {id:'p2', ref:'HBX3QA', total:172, pax:LM, legs:[
      makeLeg('p2a','Paris Montparnasse','Bordeaux Saint-Jean', addDays(TODAY,-47), findT(PMB,'8531'), 2, LM, 'side', {plc:'duo', salle:'haute'}),
      makeLeg('p2r','Bordeaux Saint-Jean','Paris Montparnasse', addDays(TODAY,-44), findT(BPM,'8534'), 2, LM, 'side', {plc:'duo', salle:'haute'})]},
  ];
}
const BASE = baseTrips();
const allTrips = () => [...BASE.filter(t => !S.removed.includes(t.id)), ...S.bought];
const tripEnd = tr => legDT(tr.legs[tr.legs.length-1], 'arr');
const nextLegOf = tr => tr.legs.find(l => legDT(l,'arr') > new Date());
function upcomingTrips(){
  return allTrips().filter(tr => tripEnd(tr) > new Date())
    .sort((a,b) => legDT(nextLegOf(a)) - legDT(nextLegOf(b)));
}
const pastTrips = () => allTrips().filter(tr => tripEnd(tr) <= new Date()).sort((a,b) => legDT(b.legs[0]) - legDT(a.legs[0]));
function findLeg(legId){ for (const tr of allTrips()) for (const l of tr.legs) if (l.id === legId) return {tr, leg:l}; return null; }

/* Statut d'un train */
const STATUS = {
  prevu:   {label:'Prévu',      c:'var(--plan)',   ic:I.clock},
  heure:   {label:"À l'heure",  c:'var(--ok)',     ic:I.okc},
  retard:  {label:'En retard',  c:'var(--late)',   ic:I.alert},
  supprime:{label:'Supprimé',   c:'var(--cancel)', ic:I.xc},
};
const DELAY = 15;
function legStatus(leg){
  if (S.statusOv[leg.id]) return S.statusOv[leg.id];
  const diff = (legDT(leg) - Date.now())/60000;
  return diff <= 120 ? 'heure' : 'prevu';
}

/* =========================================================
   Rendu des écrans
   ========================================================= */
const LOGO = `<div class="logo" aria-label="SNCF Connect"><div class="tg"><span class="pill"></span><span class="dot"></span></div><div class="w"><b>sncf</b>connect</div><span class="concept">Maquette concept · non officielle</span></div>`;

function pills(tv){
  const out = [];
  const c = CARDS[tv.card];
  if (c && c.max) out.push(`<span class="pl max">${I.pct}${c.short}</span>`);
  else if (c) out.push(`<span class="pl card">${I.card}${c.short}</span>`);
  else out.push(`<span class="pl type">${TYPES[tv.type].label}${tv.type==='adulte'||tv.type==='jeune'||tv.type==='senior' ? '<span class="nc"> · sans carte</span>' : ''}</span>`);
  if (tv.status) out.push(`<span class="pl ${STATUS_GV[tv.status].cls}">${I.star}${STATUS_GV[tv.status].short || STATUS_GV[tv.status].label}</span>`);
  if (tv.velo) out.push(`<span class="pl velo">${I.bike}Vélo</span>`);
  if (tv.pmr) out.push(`<span class="pl pmr">${I.wheel}Fauteuil</span>`);
  return out.join('');
}
function travCard(tv, opts={}){
  const on = S.selected.has(tv.id);
  const sel = opts.static ? '' : `data-a="toggleTrav" data-id="${tv.id}"`;
  return `<div class="tv ${opts.static ? 'on' : on ? 'on' : 'off'}" ${sel} role="button" aria-pressed="${on}" tabindex="0">
    ${opts.static ? '' : `<span class="chk">${I.check}</span><button class="edit" data-a="editTrav" data-id="${tv.id}" aria-label="Modifier ${esc(tv.name)}">${I.more}</button>`}
    <span class="av">${I.user}</span><span class="nm">${esc(tv.name || 'Voyageur')}</span>${pills(tv)}</div>`;
}

function homeTravs(){
  const sel = S.travelers.filter(t => S.selected.has(t.id)), rest = S.travelers.filter(t => !S.selected.has(t.id));
  const shown = [...sel, ...rest].slice(0, 4);           // 4 tuiles voyageurs au maximum
  const hidden = S.travelers.length - shown.length;
  const hiddenSel = sel.filter(t => !shown.includes(t)).length;
  const compact = shown.length >= 3;                       // la tuile « + » se réduit pour laisser la place
  const label = hidden ? `<b>+${hidden}</b>${hiddenSel ? `<small>${hiddenSel} coché${hiddenSel>1?'s':''}</small>` : ''}`
              : compact ? 'Ajouter' : 'Voyageur,<br>Bébé,<br>Animal…';
  return shown.map(tv => travCard(tv)).join('') +
    `<button class="tv add ${compact ? 'cmp' : ''}" data-a="${hidden ? 'travList' : 'addTrav'}" aria-label="${hidden ? 'Voir tous les voyageurs' : 'Ajouter un voyageur'}">${I.plusc}<span>${label}</span></button>`;
}
function travRow(t){
  const on = S.selected.has(t.id);
  return `<div class="trow ${on ? 'on' : ''}"><button class="trow-m" data-a="toggleTravL" data-id="${t.id}"><span class="chk">${I.check}</span><div><b>${esc(t.name)}</b><small>${TYPES[t.type].label}${CARDS[t.card] ? ' · ' + CARDS[t.card].label : ''}${t.status ? ' · ' + STATUS_GV[t.status].label : ''}${t.velo ? ' · Vélo' : ''}${t.pmr ? ' · Fauteuil' : ''}</small></div></button><button class="trow-e" data-a="editTrav" data-id="${t.id}" aria-label="Modifier ${esc(t.name)}">${I.more}</button></div>`;
}
function sheetTravList(){
  const n = S.selected.size;
  const body = `<p class="hint" style="margin-top:0">Cochez les voyageurs de ce trajet.</p>${S.travelers.map(travRow).join('')}
    <button class="li" data-a="addTrav">${I.plusc}<div><b>Ajouter un voyageur</b><small>Adulte, enfant, bébé, animal…</small></div></button>
    <button class="cta" style="width:100%;margin:12px 0 0" data-a="closeSheet">Valider · ${n} voyageur${n>1?'s':''}</button>`;
  if ($('#sheet').classList.contains('on') && S.sheetCtx && S.sheetCtx.list) $('#shb').innerHTML = body;
  else { openSheet('Voyageurs', body); S.sheetCtx = {list:true}; }
}

function tripCard(tr, past=false){
  const out = tr.legs[0], ret = tr.legs[1];
  const d = parseISO(out.date);
  const nl = nextLegOf(tr);
  let st = '';
  if (!past && nl){
    const k = legStatus(nl);
    if (k !== 'prevu' || (legDT(nl) - Date.now()) < 864e5) st = `<span class="tc-st" style="background:${STATUS[k].c}">${STATUS[k].label}${k==='retard' ? ` +${DELAY} min` : ''}</span>`;
  }
  const rd = ret ? parseISO(ret.date) : null;
  return `<button class="tcard ${past ? 'past' : ''}" data-a="openTrip" data-id="${tr.id}">
    <div class="tc-d"><b>${DOW[d.getDay()]}</b><b>${pad(d.getDate())}/${pad(d.getMonth()+1)}</b><span>${hm(out.dep)}</span></div>
    <div class="tc-m"><b>${out.from}</b><b>${out.to}</b>${st}</div>
    <div class="tc-i">${ret ? I.ar : I.down}<span class="px">${I.user}${tr.pax.length}</span></div>
    ${ret ? `<div class="tc-d r"><b>${DOW[rd.getDay()]}</b><b>${pad(rd.getDate())}/${pad(rd.getMonth()+1)}</b><span>${hm(ret.dep)}</span></div>` : `<div class="tc-d r empty"></div>`}
  </button>`;
}

function vHome(){
  const s = S.search; const n = S.selected.size;
  const up = upcomingTrips().slice(0,3);
  const r = s.to ? resolveRoute(s.from, s.to) : null;
  return `<header class="hdr">${LOGO}<div class="acts"><button class="icon-btn" data-a="go" data-to="traffic" aria-label="Infos trafic">${I.bell}<span class="badge"></span></button></div></header>
  <div class="scroll" id="sc">
    <h2 class="ttl">Réserver votre voyage</h2>
    <div class="search">
      <div class="srow">
        <button class="sfield" data-a="pickStation" data-k="from">${I.dep}<span>${esc(s.from)}</span></button>
        <button class="sdate" data-a="pickDate" data-k="out"><span>${dayLabel(s.date)}</span><b>${hm(s.time)}</b></button>
      </div>
      <div class="srow">
        <button class="sfield" data-a="pickStation" data-k="to">${I.arr}<span class="${s.to ? '' : 'ph'}">${s.to ? esc(s.to) : 'Arrivée'}</span></button>
        <button class="sdate" data-a="pickDate" data-k="ret">${s.ret ? `<span>${dayLabel(s.ret)}</span><b>${hm(s.retTime)}</b>` : `<span class="ph">+ Retour</span>`}</button>
      </div>
      <button class="swap" data-a="swap" aria-label="Inverser départ et arrivée">${I.swap}</button>
    </div>
    ${r && r.note ? `<p class="note">${I.info}${r.note}</p>` : ''}
    <div class="travs-w"><div class="travs" id="travs">${homeTravs()}</div></div>
    <button class="cta" data-a="search" ${n ? '' : 'disabled'}>${I.search}${s.to ? `Rechercher · ${n} voyageur${n>1?'s':''}` : 'Où allez-vous ?'}</button>
    <section class="mv">
      <div class="mv-h"><h2 class="ttl">Mes voyages</h2><button class="link" data-a="go" data-to="trips">Tout voir${I.chev}</button></div>
      <div class="tlist">${up.length ? up.map(t => tripCard(t)).join('') : `<p class="empty-st">Aucun voyage à venir.</p>`}</div>
    </section>
  </div>`;
}

function flowLeg(){
  const f = S.flow;
  return f.step === 'out' ? {from:f.from, to:f.to, date:f.date, time:f.time, lbl:'Aller'}
                          : {from:f.to, to:f.from, date:f.ret, time:f.retTime, lbl:'Retour'};
}
function stepsBar(cur){
  const f = S.flow; const st = f.ret ? ['out','ret','pay'] : ['out','pay'];
  const L = {out:'Aller', ret:'Retour', pay:'Paiement'};
  const ci = st.indexOf(cur);
  return `<div class="steps">${st.map((k,i) => `<span class="${i===ci ? 'on' : i<ci ? 'done' : ''}">${i+1}. ${L[k]}</span>`).join('')}</div>`;
}
function vResults(){
  const f = S.flow; const L = flowLeg();
  const tvs = f.pax;
  let trains = getTrains(L.from, L.to, L.date);
  const minDep = L.date === TODAY ? (new Date().getHours()*60 + new Date().getMinutes() + 10) : 0;
  trains = trains.filter(t => toMin(t.dep) >= minDep);
  if (f.step === 'ret' && f.ret === f.date && f.out) trains = trains.filter(t => toMin(t.dep) > toMin(f.out.t.arr) + 30);
  const early = trains.filter(t => toMin(t.dep) < toMin(L.time) - 30);
  const shown = f.showEarly ? trains : trains.filter(t => toMin(t.dep) >= toMin(L.time) - 30);
  const minD = f.step === 'ret' ? f.date : TODAY;
  let start = addDays(L.date, -2); if (start < minD) start = minD;
  const days = Array.from({length:7}, (_,i) => addDays(start, i));
  const n = tvs.length;
  return `<div class="topbar"><div class="row"><button class="back" data-a="back" aria-label="Retour">${I.back}</button>
      <div style="min-width:0"><h1>${L.from} → ${L.to}</h1><div class="sub">${L.lbl} · ${dayLabel(L.date)} · ${n} voyageur${n>1?'s':''}</div></div></div>
      ${stepsBar(f.step)}</div>
  <div class="scroll" id="sc">
    <div class="days">${days.map(d => {
      let ts = getTrains(L.from, L.to, d); if (d === TODAY) ts = ts.filter(t => toMin(t.dep) >= minDep);
      const m = ts.length ? Math.min(...ts.map(t => groupPrice(tvs, t, d, 2))) : null;
      const dd = parseISO(d);
      return `<button class="day ${d === L.date ? 'on' : ''}" data-a="setDay" data-d="${d}"><small>${DOW[dd.getDay()]}.</small><b>${pad(dd.getDate())}/${pad(dd.getMonth()+1)}</b><em>${m === null ? '—' : eur(m)}</em></button>`;
    }).join('')}</div>
    ${f.note && f.step === 'out' ? `<div class="fix">${I.info}<span>${f.note}</span></div>` : ''}
    ${!f.showEarly && early.length ? `<button class="earlier" data-a="showEarly">Voir ${early.length} train${early.length>1?'s':''} plus tôt</button>` : ''}
    <div class="trains">${shown.length ? shown.map(t => {
      const p2 = groupPrice(tvs, t, L.date, 2), p1 = groupPrice(tvs, t, L.date, 1);
      const anyMax = tvs.some(tv => CARDS[tv.card]?.max);
      const open = f.open === t.num;
      const seatedN = tvs.filter(isSeated).length;
      return `<div class="tr ${open ? 'open' : ''}">
        <button class="tr-h" data-a="openTrain" data-num="${t.num}">
          <div class="tr-times"><b>${hm(t.dep)}</b><span class="tr-line">${dur(t.durMin)}<i></i>Direct</span><b>${hm(t.arr)}</b></div>
          <div class="tr-price"><small>dès</small><b>${eur(p2)}</b><small>${n>1 ? `pour ${n}` : '2de classe'}</small></div>
          <div class="tr-meta"><span class="chip inoui">TGV INOUI ${t.num}</span>${anyMax && t.maxOk ? `<span class="chip maxok">Places MAX</span>` : ''}${t.src ? '' : `<span class="chip sim">simulé</span>`}</div>
        </button>
        <div class="tr-x">
          <button class="cls ${open && f.cls === 2 ? 'on' : ''}" data-a="pickCls" data-num="${t.num}" data-cls="2"><small>2de classe</small><b>${eur(p2)}</b><span>${open && f.cls === 2 ? '✓ Sélectionnée' : 'Sélectionner'}</span></button>
          <button class="cls ${open && f.cls === 1 ? 'on' : ''}" data-a="pickCls" data-num="${t.num}" data-cls="1"><small>1re classe</small><b>${eur(p1)}</b><span>${open && f.cls === 1 ? '✓ Sélectionnée' : `+${eur(p1-p2)}`}</span></button>
        </div>
        ${open && f.cls ? `<div class="plc"><div class="plc-g">
            <small class="plc-t" style="grid-column:1/5">Placement</small><small class="plc-t sl" style="grid-column:6/8">Salle</small>
            ${Object.entries(PLC).map(([k,v]) => `<button class="pi ${f.plc === k ? 'on' : ''}" data-a="setPlc" data-v="${k}" ${seatedN < v.min ? 'disabled' : ''}>${v.ic}<span>${v.label}</span></button>`).join('')}<i class="plc-sep"></i>
            ${Object.entries(SALLE).map(([k,v]) => `<button class="pi sl ${f.salle === k ? 'on' : ''}" data-a="setSalle" data-v="${k}">${v.ic}<span>${v.short}</span></button>`).join('')}
          </div><button class="cta" data-a="confirmTrain" data-num="${t.num}">Continuer · ${eur(f.cls === 1 ? p1 : p2)}</button></div>` : ''}
        </div>`;
    }).join('') : `<p class="empty-st">Plus aucun train ce jour-là. Essayez le lendemain.</p>`}</div>
    <p class="foot">Tarifs simulés, réductions appliquées automatiquement selon les cartes de chaque voyageur.</p>
  </div>`;
}

function vRecap(){
  const f = S.flow; const tvs = f.pax;
  const legs = [f.out, f.retSel].filter(Boolean);
  const fares = legs.map(l => tvs.map(tv => fareFor(tv, l.t, l.date, l.cls)));
  const total = fares.flat().reduce((s,x) => s + x.price, 0);
  const disc = promoDisc(total);
  return `<div class="topbar"><div class="row"><button class="back" data-a="back" aria-label="Retour">${I.back}</button>
      <div><h1>Récapitulatif</h1><div class="sub">Vérifiez et payez — c'est la dernière étape</div></div></div>${stepsBar('pay')}</div>
  <div class="scroll" id="sc">
    <div class="box"><h3>Trajet${legs.length>1?'s':''}</h3>${legs.map((l,i) => `<div class="leg">
      <span class="lbl">${i ? 'Retour' : 'Aller'} · ${dayLabel(l.date)} · TGV INOUI ${l.t.num} · ${l.cls === 1 ? '1re' : '2de'} classe</span>
      <span class="t">${hm(l.t.dep)}</span><span class="s">${l.from}</span><span class="c">${dur(l.t.durMin)}</span>
      <span class="t">${hm(l.t.arr)}</span><span class="s">${l.to}</span><span class="c">Direct</span>${plcChips(l)}</div>`).join('')}</div>
    <div class="box"><h3>Voyageurs</h3>${tvs.map((tv, j) => {
      const tot = fares.reduce((s, fl) => s + fl[j].price, 0), base = fares.reduce((s, fl) => s + fl[j].base, 0);
      return `<div class="pax"><div><b>${esc(tv.name)}</b><small>${fares[0][j].label}</small></div><b>${base > tot ? `<s>${eur(base)}</s>` : ''}${eur(tot)}</b></div>`;
    }).join('')}</div>
    <div class="box promo">${S.promo ? `<div class="pax" style="padding:0"><div><b>Code ${S.promo}</b><small>${PROMOS[S.promo].label}</small></div><b class="okv">−${eur(disc)}</b><button class="link" data-a="promoDel">Retirer</button></div>`
      : S.promoOpen ? `<h3>Code promo</h3><div class="promo-f"><input id="promo" placeholder="Saisissez votre code" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(S.promoTry || '')}"><button class="opt on" data-a="promoApply">Appliquer</button></div>${S.promoErr ? `<p class="err">${S.promoErr}</p>` : `<p class="hint">Codes de démo : BIENVENUE (−10 %) · NOEL26 (−15 €)</p>`}`
      : `<button class="li" data-a="promoOpen" style="padding:0">${I.pct}<div><b>Ajouter un code promo</b><small>Réduction, bon d'achat…</small></div>${I.chev.replace('class="ic"','class="ic chv"')}</button>`}</div>
    <p class="foot" style="padding-top:8px">Échangeable et remboursable sans frais jusqu'à 3 jours avant le départ (conditions simulées).</p>
  </div>
  <div class="paybar"><div class="tot"><span>Total · ${tvs.length} voyageur${tvs.length>1?'s':''}</span><b>${disc ? `<s class="was">${eur(total)}</s>` : ''}${eur(total - disc)}</b></div>
    <button class="cta" data-a="pay" id="payBtn">${S.paying ? '<span class="spin"></span>' : `Payer ${eur(total - disc)}`}</button>
    <div class="pm">${I.wallet}Visa •••• 4242 · <button class="link" style="font-size:12.5px" data-a="toast" data-msg="Moyen de paiement (simulé)">changer</button></div></div>`;
}

function vTrips(){
  const list = S.tripsTab === 'up' ? upcomingTrips() : pastTrips();
  return `<div class="topbar"><div class="row"><div><h1 style="font-size:19px;font-style:italic">Mes voyages</h1><div class="sub">${upcomingTrips().length} à venir</div></div></div></div>
  <div class="scroll" id="sc">
    <div class="tabs"><button class="${S.tripsTab==='up'?'on':''}" data-a="tripsTab" data-v="up">À venir</button><button class="${S.tripsTab==='past'?'on':''}" data-a="tripsTab" data-v="past">Passés</button></div>
    <div class="mvp"><div class="tlist">${list.length ? list.map(t => tripCard(t, S.tripsTab==='past')).join('') : `<p class="empty-st">Rien ici pour l'instant.<br><button class="link" style="margin:10px auto 0" data-a="go" data-to="home">Réserver un voyage ${I.chev}</button></p>`}</div></div>
  </div>`;
}

function vTrip(){
  const tr = allTrips().find(t => t.id === S.tripId);
  if (!tr) return vTrips();
  const past = tripEnd(tr) <= new Date();
  return `<div class="topbar"><div class="row"><button class="back" data-a="back" aria-label="Retour">${I.back}</button>
    <div style="min-width:0"><h1>${tr.legs[0].from} → ${tr.legs[0].to}</h1><div class="sub">${tr.legs.length > 1 ? 'Aller-retour' : 'Aller simple'} · ${tr.pax.length} voyageur${tr.pax.length>1?'s':''} · Réf. ${tr.ref}</div></div></div></div>
  <div class="scroll" id="sc">
    ${tr.legs.map((l,i) => {
      const legPast = legDT(l,'arr') <= new Date();
      const k = legStatus(l);
      return `<div class="lg"><div class="lg-h"><b>${tr.legs.length>1 ? (i ? 'Retour' : 'Aller') : 'Trajet'} · ${dayLong(l.date)}</b>${legPast ? '<span class="chip sim">Effectué</span>' : `<span class="tc-st" style="background:${STATUS[k].c}">${STATUS[k].label}${k==='retard'?` +${DELAY} min`:''}</span>`}</div>
      <div class="lg-b"><div class="tl">
        <span class="tm">${hm(l.dep)}</span><span class="dot"></span><span class="st">${l.from}</span>
        <span></span><span class="bar"></span><span class="mid">TGV INOUI ${l.num} · ${dur(toMin(l.arr)-toMin(l.dep))} · ${l.cls===1?'1re':'2de'} classe${l.plc ? ' · ' + PLC[l.plc].label : ''}${l.salle ? ' · ' + SALLE[l.salle].label.toLowerCase() : ''}</span>
        <span class="tm">${hm(l.arr)}</span><span class="dot"></span><span class="st">${l.to}</span>
      </div></div>
      <div class="seats">${l.seats.map(s => `<div class="seat"><b>${esc(s.name)}</b>${s.place ? `Voit. ${s.voiture} · Pl. ${s.place}` : (s.type==='animal' ? 'Avec vous' : 'Sur les genoux')}</div>`).join('')}</div>
      ${legPast ? '' : `<button class="cta" data-a="ticketLeg" data-id="${l.id}">${I.train}Afficher le billet</button>`}</div>`;
    }).join('')}
    ${past ? '' : `<div class="acts2"><button class="cta ghost" data-a="exchange" data-id="${tr.id}">${I.ex}Échanger</button><button class="cta ghost danger" data-a="cancelTrip" data-id="${tr.id}">${I.trash}Annuler</button></div>`}
    <p class="foot">Total payé : ${eur(tr.total)} · Visa •••• 4242</p>
  </div>`;
}

function vTraffic(){
  const L = [
    ['Paris ↔ Bordeaux', 'Trafic normal', 'var(--ok)'],
    ['Paris ↔ Lyon', 'Trafic normal', 'var(--ok)'],
    ['Paris ↔ Marseille', 'Ralentissements possibles entre Valence et Avignon (travaux)', 'var(--late)'],
    ['Paris ↔ Lille', 'Trafic normal', 'var(--ok)'],
    ['Paris ↔ Strasbourg', 'Trafic normal', 'var(--ok)'],
  ];
  const up = upcomingTrips()[0];
  return `<div class="topbar"><div class="row"><div><h1 style="font-size:19px;font-style:italic">Infos trafic</h1><div class="sub">Lignes TGV INOUI · données simulées</div></div></div></div>
  <div class="scroll" id="sc">
    ${up ? `<div class="box"><h3>Votre prochain train</h3><button class="li" data-a="ticket">${I.train}<div><b>TGV INOUI ${nextLegOf(up).num} · ${hm(nextLegOf(up).dep)}</b><small>${nextLegOf(up).from} → ${nextLegOf(up).to} · ${STATUS[legStatus(nextLegOf(up))].label}</small></div>${I.chev.replace('class="ic"','class="ic chv"')}</button></div>` : ''}
    <div class="box"><h3>Grandes lignes</h3>${L.map(([a,b,c]) => `<div class="traf"><i style="background:${c}"></i><div><b>${a}</b><small>${b}</small></div></div>`).join('')}</div>
  </div>`;
}

function vAccount(){
  const me = S.travelers.find(t => t.id === 't1') || S.travelers[0];
  return `<div class="topbar"><div class="row"><div><h1 style="font-size:19px;font-style:italic">Mon compte</h1></div></div></div>
  <div class="scroll" id="sc">
    ${me ? `<div class="prof"><span class="av">${I.user}</span><div style="flex:1"><div class="prof-h"><h2>${esc(me.name)}</h2>${me.status ? `<span class="pl ${STATUS_GV[me.status].cls}">${I.star}${STATUS_GV[me.status].label}</span>` : ''}</div>
      ${gauges()}</div></div>` : ''}
    <div class="box"><h3>Mes voyageurs</h3>${S.travelers.map(t => `<button class="li" data-a="editTrav" data-id="${t.id}">${I.user}<div><b>${esc(t.name)}</b><small>${TYPES[t.type].label}${CARDS[t.card] ? ' · ' + CARDS[t.card].label : ''}${t.status ? ' · ' + STATUS_GV[t.status].label : ''}${t.velo ? ' · Vélo' : ''}</small></div>${I.chev.replace('class="ic"','class="ic chv"')}</button>`).join('')}
      <button class="li" data-a="addTrav">${I.plusc}<div><b>Ajouter un voyageur</b><small>Adulte, enfant, bébé, animal…</small></div></button></div>
    <div class="box"><h3>Paiement & préférences</h3>
      <button class="li" data-a="toast" data-msg="Moyens de paiement (simulé)">${I.wallet}<div><b>Visa •••• 4242</b><small>Paiement en 1 clic</small></div>${I.chev.replace('class="ic"','class="ic chv"')}</button>
      <button class="li" data-a="toast" data-msg="Placement préféré : fenêtre, salle haute (simulé)">${I.seat}<div><b>Placement préféré</b><small>Fenêtre · salle haute</small></div>${I.chev.replace('class="ic"','class="ic chv"')}</button>
      <button class="li" data-a="toast" data-msg="Notifications activées : voie, retard, suppression">${I.bell}<div><b>Notifications</b><small>Voie affichée, retard, suppression</small></div>${I.chev.replace('class="ic"','class="ic chv"')}</button>
    </div>
    <div class="box"><button class="li" data-a="reset">${I.reset}<div><b>Réinitialiser la démo</b><small>Voyageurs et voyages d'origine</small></div></button></div>
    <p class="credit-m">design by Louis BRILLOT - <a href="mailto:louis.brillot@datapuzzle.fr">louis.brillot@datapuzzle.fr</a></p>
  </div>`;
}

/* Jauges fidélité. Seuils statut publiés par SNCF : Grand Voyageur 1 500, Le Club 2 200 points Statut.
   Le palier Prime (15 000) est simulé : le coût d'une récompense varie selon le trajet. */
const fmt = n => Number(n).toLocaleString('fr-FR');
const PTS = { prime: 11240, primeGoal: 15000, statut: 5240, statutMax: 6000, club: 2200 };
function gauges(){
  const pc = (v, m) => Math.min(100, v / m * 100).toFixed(1) + '%';
  return `<div class="ptsg">
      <div class="pts"><span>Points Prime</span><b>${fmt(PTS.prime)}</b>
        <div class="bar"><i style="width:${pc(PTS.prime, PTS.primeGoal)}"></i></div>
        <small>Objectif ${fmt(PTS.primeGoal)} (simulé)</small></div>
      <div class="pts st"><span>Points Statut</span><b>${fmt(PTS.statut)}</b>
        <div class="bar"><i style="width:${pc(PTS.statut, PTS.statutMax)}"></i><em style="left:${pc(PTS.club, PTS.statutMax)}"></em></div>
        <small class="pt-mk">Le Club dès ${fmt(PTS.club)}</small></div>
    </div>`;
}

const VIEWS = {home:vHome, results:vResults, recap:vRecap, trips:vTrips, trip:vTrip, traffic:vTraffic, account:vAccount};
const TAB_OF = {home:'home', results:'home', recap:'home', trips:'trips', trip:'trips', traffic:'traffic', account:'account'};
const NO_TAB = ['recap'];

function render(anim){
  const v = $('#view');
  const old = $('#sc'); const keep = !anim && old ? old.scrollTop : 0;
  const travs = $('#travs'); const keepX = !anim && travs ? travs.scrollLeft : 0;
  v.className = 'view'; void v.offsetWidth;
  v.className = 'view' + (NO_TAB.includes(S.view) ? ' notab' : '') + (anim === 'fwd' ? ' enter' : anim === 'back' ? ' enter-back' : '');
  v.innerHTML = VIEWS[S.view]();
  void v.offsetWidth;
  const sc = $('#sc'); if (sc) sc.scrollTop = keep;
  const tv = $('#travs'); if (tv) tv.scrollLeft = keepX;
  $('#tabbar').classList.toggle('hide', NO_TAB.includes(S.view));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.t === TAB_OF[S.view]));
}
function revealIn(el){
  const sc = $('#sc'); if (!el || !sc) return;
  const r = el.getBoundingClientRect(), b = sc.getBoundingClientRect();
  const over = r.bottom - (b.bottom - 92);
  if (over > 0) sc.scrollBy({top: over, behavior:'smooth'});
}
function go(view, opts={}){
  if (view === S.view && !opts.force) { const sc = $('#sc'); if (sc) sc.scrollTo({top:0, behavior:'smooth'}); return; }
  if (opts.root) S.stack = []; else S.stack.push(S.view);
  S.view = view; render('fwd');
}
function back(){
  if (S.view === 'results' && S.flow && S.flow.step === 'ret'){ S.flow.step = 'out'; S.flow.retSel = null; S.flow.open = null; S.stack.pop(); render('back'); return; }
  S.view = S.stack.pop() || 'home'; render('back');
}

/* =========================================================
   Feuilles (bottom sheets)
   ========================================================= */
function openSheet(title, body){
  $('#sheet').innerHTML = `<div class="sh-h"><h3>${title}</h3><button class="sh-x" data-a="closeSheet" aria-label="Fermer">${I.close}</button></div><div class="sh-b" id="shb">${body}</div>`;
  $('#sheet').classList.add('on'); $('#backdrop').classList.add('on');
}
function closeSheet(){ $('#sheet').classList.remove('on'); $('#backdrop').classList.remove('on'); S.sheetCtx = null; }

/* Gares */
function stationList(q, k){
  const qq = norm(q.trim());
  const other = k === 'from' ? S.search.to : S.search.from;
  const oh = other && ST[other].hub;
  const L = STATIONS.filter(s => s.n !== other && !(oh && s.hub) && (!qq || norm(s.n).includes(qq) || norm(s.c).includes(qq)));
  if (!L.length) return `<p class="hint">Aucune gare trouvée. Essayez « Lyon », « Nantes », « Lille »…</p>`;
  return L.map(s => `<button class="sti" data-a="setStation" data-k="${k}" data-n="${s.n}">${I.pin}<div><b>${s.n}</b><small>${s.hub ? 'Paris · grandes lignes' : `${s.c} · TGV INOUI`}</small></div></button>`).join('');
}
function sheetStation(k){
  openSheet(k === 'from' ? 'Gare de départ' : "Gare d'arrivée",
    `<div class="inp">${I.search}<input id="stq" placeholder="Ville ou gare" autocomplete="off" aria-label="Rechercher une gare"></div><div class="stl" id="stl">${stationList('', k)}</div>`);
  const inp = $('#stq');
  inp.addEventListener('input', () => { $('#stl').innerHTML = stationList(inp.value, k); });
  setTimeout(() => inp.focus({preventScroll:true}), 320);
}

/* Dates */
function sheetDate(k){
  const s = S.search;
  S.sheetCtx = {k, date: k === 'out' ? s.date : (s.ret || addDays(s.date, 2)), time: k === 'out' ? s.time : s.retTime};
  renderDateSheet(true);
}
function renderDateSheet(open){
  const c = S.sheetCtx; const min = c.k === 'out' ? TODAY : S.search.date;
  const first = parseISO(TODAY); first.setDate(first.getDate() - ((first.getDay()+6)%7));
  const rs = c.k === 'ret' ? S.search.date : c.date, re = c.k === 'ret' ? c.date : S.search.ret;
  let cells = ['L','M','M','J','V','S','D'].map(d => `<span class="h">${d}</span>`).join('');
  for (let i = 0; i < 42; i++){
    const d = new Date(first); d.setDate(first.getDate()+i); const id = iso(d);
    if (d.getDate() === 1 && i > 0) cells += `<span class="m">${MONL[d.getMonth()]} ${d.getFullYear()}</span>` + '<span></span>'.repeat((d.getDay()+6)%7);
    let cls = id === TODAY ? 'td' : '';
    if (rs && re && rs < re && id >= rs && id <= re) cls += id === rs ? ' on rs' : id === re ? ' on re' : ' rg';
    else if (id === c.date) cls += ' on';
    cells += `<button data-a="calDay" data-d="${id}" class="${cls}" ${id < min ? 'disabled' : ''}>${d.getDate()}</button>`;
  }
  const head = `<span class="m">${MONL[first.getMonth()]} ${first.getFullYear()}</span>`;
  const rows = [['Matin', ['06:00','08:00','10:00','12:00']], ['Après-midi', ['14:00','16:00','18:00','20:00']]];
  const body = `<div class="cal">${head}${cells}</div>
    <div class="sec">À partir de</div><div class="hrs">${rows.map(([l, ts]) => `<span class="hl">${l}</span>${ts.map(t => `<button class="opt ${t === c.time ? 'on' : ''}" data-a="calTime" data-t="${t}">${hm(t)}</button>`).join('')}`).join('')}</div>
    <button class="cta" style="width:100%;margin:14px 0 0" data-a="calOk">Valider · ${dayLabel(c.date)}, ${hm(c.time)}</button>
    ${c.k === 'ret' ? `<button class="cta ghost" style="width:100%;margin:8px 0 0" data-a="calOneWay">Aller simple (sans retour)</button>` : ''}`;
  if (open) openSheet(c.k === 'out' ? 'Date de l’aller' : 'Date du retour', body);
  else $('#shb').innerHTML = body;
}

/* Voyageurs */
function sheetTrav(id){
  const t = id ? S.travelers.find(x => x.id === id) : {id:null, name:'', type:'adulte', card:null, status:null, velo:false, pmr:false};
  S.sheetCtx = {trav: {...t}, edit: !!id};
  renderTravSheet(true);
}
function renderTravSheet(open){
  const t = S.sheetCtx.trav; const human = !['animal','bebe'].includes(t.type);
  const cards = Object.entries(CARDS).filter(([,c]) => c.for.includes(t.type));
  const body = `<label class="fld"><span class="sec" style="display:block;margin-top:4px">${t.type === 'animal' ? 'Nom de l’animal' : 'Prénom'}</span><input id="tvName" value="${esc(t.name)}" placeholder="${t.type === 'animal' ? 'Ex. Pixel' : 'Ex. Lucas'}" maxlength="18" autocomplete="off"></label>
    <div class="sec">Profil</div><div class="chips g3">${Object.entries(TYPES).map(([k,v]) => `<button class="opt ${t.type===k?'on':''}" data-a="tvType" data-v="${k}">${v.label} <small>${v.age}</small></button>`).join('')}</div>
    ${cards.length ? `<div class="sec">Carte ou abonnement</div><div class="chips"><button class="opt ${!t.card?'on':''}" data-a="tvCard" data-v="">Aucune</button>${cards.map(([k,c]) => `<button class="opt ${t.card===k?'on':''}" data-a="tvCard" data-v="${k}">${c.max ? I.pct : I.card}${c.label.replace('Carte ','').replace('Abonnement ','')}</button>`).join('')}</div>` : ''}
    ${human ? `<div class="sec">Statut Grand Voyageur</div><div class="chips"><button class="opt ${!t.status?'on':''}" data-a="tvStatus" data-v="">Aucun</button>${Object.entries(STATUS_GV).map(([k,v]) => `<button class="opt ${t.status===k?'on':''}" data-a="tvStatus" data-v="${k}">${I.star}${v.label}</button>`).join('')}</div>
    <div class="sec">Options</div><div class="chips"><button class="opt ${t.velo?'on':''}" data-a="tvOpt" data-v="velo">${I.bike}Vélo</button><button class="opt ${t.pmr?'on':''}" data-a="tvOpt" data-v="pmr">${I.wheel}Fauteuil roulant</button></div>` : `<p class="hint">${t.type === 'bebe' ? 'Voyage gratuit sur les genoux d’un adulte (moins de 4 ans).' : 'Petit animal transporté dans un sac ou panier. Tarif simulé.'}</p>`}
    <button class="cta" style="width:100%;margin:14px 0 0" data-a="tvSave">${S.sheetCtx.edit ? 'Enregistrer' : 'Ajouter le voyageur'}</button>
    ${S.sheetCtx.edit ? `<button class="cta ghost danger" style="width:100%;margin:8px 0 0" data-a="tvDel">${I.trash}Supprimer</button>` : ''}`;
  if (open){ openSheet(S.sheetCtx.edit ? 'Modifier le voyageur' : 'Ajouter un voyageur', body); }
  else { const sc = $('#shb').scrollTop; $('#shb').innerHTML = body; $('#shb').scrollTop = sc; }
  const inp = $('#tvName');
  inp.addEventListener('input', () => { S.sheetCtx.trav.name = inp.value; });
}

/* =========================================================
   Billet (pop-up QR)
   ========================================================= */
function qrSVG(seed){
  const N = 29, r = rng(hash(seed)), m = [];
  for (let y = 0; y < N; y++){ m[y] = []; for (let x = 0; x < N; x++) m[y][x] = r() < .48; }
  const finder = (ox, oy) => { for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++){ const X = ox+x, Y = oy+y; if (X<0||Y<0||X>=N||Y>=N) continue; const ring = Math.max(Math.abs(x-3), Math.abs(y-3)); m[Y][X] = ring === 3 || ring <= 1; } };
  finder(0,0); finder(N-7,0); finder(0,N-7);
  for (let i = 8; i < N-8; i++){ m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++){ const ring = Math.max(Math.abs(x), Math.abs(y)); m[N-7+y][N-7+x] = ring !== 1; }
  let d = ''; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y][x]) d += `M${x+2} ${y+2}h1v1h-1z`;
  return `<svg viewBox="0 0 ${N+4} ${N+4}" shape-rendering="crispEdges" role="img" aria-label="QR code du billet (fictif)"><rect width="${N+4}" height="${N+4}" fill="#fff"/><path d="${d}" fill="#0C131F"/></svg>`;
}
function countdown(leg){
  const ms = legDT(leg) - Date.now(); const min = Math.round(ms/60000);
  if (min < 0) return 'Départ imminent';
  if (min < 60) return `Départ dans ${min} min`;
  if (leg.date === TODAY) return `Départ dans ${Math.floor(min/60)} h ${pad(min%60)}`;
  if (leg.date === addDays(TODAY,1)) return `Départ demain à ${hm(leg.dep)}`;
  return `Départ ${dayLong(leg.date)} à ${hm(leg.dep)}`;
}
function openTicket(legId){
  let ctx;
  if (legId) ctx = findLeg(legId);
  else { const tr = upcomingTrips()[0]; if (tr) ctx = {tr, leg: nextLegOf(tr)}; }
  if (!ctx){ toast('Aucun billet à venir — réservez votre prochain voyage !'); return; }
  S.tk = {legId: ctx.leg.id, pax: 0};
  renderTicket(); $('#tkw').classList.add('on');
}
function renderTicket(){
  const {tr, leg} = findLeg(S.tk.legId);
  const k = legStatus(leg); const st = STATUS[k];
  const seat = leg.seats[S.tk.pax] || leg.seats[0];
  const late = k === 'retard', cx = k === 'supprime', planned = k === 'prevu';
  const dep = late ? toMin(leg.dep) + DELAY : toMin(leg.dep), arr = late ? toMin(leg.arr) + DELAY : toMin(leg.arr);
  const sub = cx ? 'Ce train ne circulera pas' : late ? `Retard estimé de ${DELAY} min · ${countdown(leg)}` : planned ? countdown(leg) : `${countdown(leg)} · Voie ${leg.voie}`;
  const legLbl = tr.legs.length > 1 ? (tr.legs[0].id === leg.id ? 'Aller' : 'Retour') : 'Aller simple';
  $('#tkw').innerHTML = `<div class="tk" style="--sc:${st.c}" role="dialog" aria-modal="true" aria-label="Mon billet">
    <div class="tk-top">
      <div class="r1"><span class="tk-st">${st.ic}${st.label}${late ? ` · +${DELAY} min` : ''}</span><button class="x" data-a="closeTicket" aria-label="Fermer">${I.close}</button></div>
      <p>${sub}</p>
      <div class="tk-route">
        <div class="e">${late ? `<s>${hm(leg.dep)}</s>` : ''}<b>${hm(dep)}</b><span>${leg.from}</span></div>
        <div class="mid">${I.train}TGV INOUI ${leg.num}<em>${dur(toMin(leg.arr) - toMin(leg.dep))}</em></div>
        <div class="e">${late ? `<s>${hm(leg.arr)}</s>` : ''}<b>${hm(arr)}</b><span>${leg.to}</span></div>
      </div>
    </div>
    <div class="tk-perf"><i></i></div>
    <div class="tk-b">
      <div class="tk-g">
        <div class="${!planned && !cx ? 'hl' : ''}"><small>Voie</small>${planned ? '<b class="sm">~20 min avant</b>' : cx ? '<b>—</b>' : `<b>${leg.voie}</b>`}</div>
        <div><small>Voiture</small><b>${seat.voiture}</b></div>
        <div><small>Place</small><b>${seat.place || '—'}</b></div>
        <div><small>Classe</small><b>${leg.cls === 1 ? '1re' : '2de'}</b></div>
      </div>
      ${leg.seats.length > 1 ? `<div class="tk-px" role="tablist">${leg.seats.map((s,i) => `<button class="${i === S.tk.pax ? 'on' : ''}" data-a="tkPax" data-i="${i}" role="tab">${I.user}${esc(s.name)}${s.place ? ` · ${s.place}` : ''}</button>`).join('')}</div>` : ''}
      ${cx ? `<div class="cxl"><b>Train supprimé</b>Échange ou remboursement sans frais. Nous vous proposons les trains suivants vers ${leg.to.split(' ')[0]}.</div>
        <button class="cta" data-a="alternatives">Voir les alternatives</button>
        <button class="cta ghost" data-a="toast" data-msg="Demande de remboursement envoyée (simulé)">Me faire rembourser</button>`
      : `<div class="qr">${qrSVG(tr.ref + leg.id + seat.tid)}<small>${esc(seat.name)} · ${legLbl} · ${dayLabel(leg.date)} · Réf. ${tr.ref}<br>QR fictif · luminosité augmentée automatiquement</small></div>`}
    </div>
    <div class="tk-demo"><small>Démo · simuler le statut du train</small><div class="seg">${Object.entries(STATUS).map(([kk,v]) => `<button class="${kk === k ? 'on' : ''}" data-a="tkStatus" data-v="${kk}"><i style="background:${v.c}"></i>${v.label}</button>`).join('')}</div></div>
  </div>`;
}
function closeTicket(){ $('#tkw').classList.remove('on'); if (['home','trips','trip','traffic'].includes(S.view)) render(); }

/* =========================================================
   Toast
   ========================================================= */
let toastT;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }

/* =========================================================
   Actions
   ========================================================= */
function startSearch(){
  const s = S.search;
  if (!s.to){ sheetStation('to'); return; }
  const pax = S.travelers.filter(t => S.selected.has(t.id));
  if (!pax.length){ toast('Sélectionnez au moins un voyageur'); return; }
  if (!pax.some(t => t.type !== 'animal' && t.type !== 'bebe')){ toast('Un bébé ou un animal voyage avec un adulte'); return; }
  const r = resolveRoute(s.from, s.to);
  S.promo = null; S.promoOpen = false; S.promoErr = null; S.promoTry = '';
  S.flow = {step:'out', from:r.from, to:r.to, note:r.note, date:s.date, time:s.time, ret:s.ret, retTime:s.retTime, pax, open:null, showEarly:false, out:null, retSel:null};
  go('results');
}
const A = {
  go: d => go(d.to, {root: ['home','trips','traffic','account'].includes(d.to)}),
  back: () => back(),
  toast: d => toast(d.msg),
  ticket: () => openTicket(),
  ticketLeg: d => openTicket(d.id),
  closeTicket: () => closeTicket(),
  tkPax: d => { S.tk.pax = +d.i; renderTicket(); },
  tkStatus: d => { S.statusOv[S.tk.legId] = d.v; renderTicket(); },
  alternatives: () => {
    const {leg} = findLeg(S.tk.legId);
    $('#tkw').classList.remove('on');
    S.search = {...S.search, from:leg.from, to:leg.to, date:leg.date, time:leg.dep, ret:null};
    const {tr} = findLeg(leg.id);
    S.selected = new Set(tr.pax.map(p => p.id).filter(id => S.travelers.some(t => t.id === id)));
    if (!S.selected.size) S.selected.add(S.travelers[0].id);
    startSearch();
  },
  pickStation: d => sheetStation(d.k),
  setStation: d => { S.search[d.k] = d.n; const o = d.k === 'from' ? 'to' : 'from'; if (S.search[o] && ST[S.search[o]].hub && ST[d.n].hub) S.search[o] = d.k === 'from' ? '' : 'Bordeaux Saint-Jean'; closeSheet(); render(); },
  swap: () => { const s = S.search; if (!s.to){ toast('Choisissez d’abord une arrivée'); return; } [s.from, s.to] = [s.to, s.from]; render(); },
  pickDate: d => sheetDate(d.k),
  calDay: d => { S.sheetCtx.date = d.d; renderDateSheet(); },
  calTime: d => { S.sheetCtx.time = d.t; renderDateSheet(); },
  calOk: () => { const c = S.sheetCtx; if (c.k === 'out'){ S.search.date = c.date; S.search.time = c.time; if (S.search.ret && S.search.ret < c.date) S.search.ret = c.date; } else { S.search.ret = c.date; S.search.retTime = c.time; } closeSheet(); render(); },
  calOneWay: () => { S.search.ret = null; closeSheet(); render(); },
  toggleTrav: d => { S.selected.has(d.id) ? S.selected.delete(d.id) : S.selected.add(d.id); persist(); render(); },
  addTrav: () => sheetTrav(null),
  travList: () => sheetTravList(),
  toggleTravL: d => { S.selected.has(d.id) ? S.selected.delete(d.id) : S.selected.add(d.id); persist(); render(); sheetTravList(); },
  editTrav: d => sheetTrav(d.id),
  tvType: d => { const t = S.sheetCtx.trav; t.type = d.v; if (t.card && !CARDS[t.card].for.includes(d.v)) t.card = null; if (['animal','bebe'].includes(d.v)){ t.status = null; t.velo = false; t.pmr = false; } renderTravSheet(); },
  tvCard: d => { S.sheetCtx.trav.card = d.v || null; renderTravSheet(); },
  tvStatus: d => { S.sheetCtx.trav.status = d.v || null; renderTravSheet(); },
  tvOpt: d => { S.sheetCtx.trav[d.v] = !S.sheetCtx.trav[d.v]; renderTravSheet(); },
  tvSave: () => {
    const t = S.sheetCtx.trav; t.name = ($('#tvName').value || '').trim();
    if (!t.name){ $('#tvName').focus(); toast(t.type === 'animal' ? 'Donnez un nom à votre animal' : 'Indiquez un prénom'); return; }
    if (S.sheetCtx.edit){ S.travelers = S.travelers.map(x => x.id === t.id ? t : x); toast(`${t.name} mis à jour`); }
    else { t.id = 't' + Date.now().toString(36); S.travelers.push(t); S.selected.add(t.id); toast(`${t.name} ajouté·e et sélectionné·e`); }
    const added = !S.sheetCtx.edit; persist(); closeSheet(); render();
    if (added && S.view === 'home'){ const tv = $('#travs'); if (tv) tv.scrollTo({left: tv.scrollWidth, behavior:'smooth'}); }
  },
  tvDel: () => { const id = S.sheetCtx.trav.id; const n = S.sheetCtx.trav.name; S.travelers = S.travelers.filter(x => x.id !== id); S.selected.delete(id); persist(); closeSheet(); render(); toast(`${n} supprimé·e`); },
  closeSheet: () => closeSheet(),
  search: () => startSearch(),
  setDay: d => { const f = S.flow; if (f.step === 'out'){ f.date = d.d; if (f.ret && f.ret < d.d) f.ret = d.d; } else f.ret = d.d; f.open = null; f.showEarly = false; render(); $('#sc').scrollTop = 0; },
  showEarly: () => { S.flow.showEarly = true; render(); },
  openTrain: d => { const f = S.flow; f.open = f.open === d.num ? null : d.num; f.cls = null; render(); },
  pickCls: d => {
    const f = S.flow; const n = f.pax.filter(isSeated).length;
    f.open = d.num; f.cls = +d.cls;
    if (!f.plc || PLC[f.plc].min > n) f.plc = n >= 2 ? 'duo' : 'fenetre';
    if (!f.salle) f.salle = 'haute';
    render(); revealIn($('.plc'));
  },
  setPlc: d => { S.flow.plc = d.v; render(); },
  setSalle: d => { S.flow.salle = d.v; render(); },
  confirmTrain: d => {
    const f = S.flow; const L = flowLeg();
    const t = getTrains(L.from, L.to, L.date).find(x => x.num === d.num);
    const sel = {t, cls:f.cls, date:L.date, from:L.from, to:L.to, plc:f.plc, salle:f.salle};
    if (f.step === 'out'){ f.out = sel; if (f.ret){ f.step = 'ret'; f.open = null; f.cls = null; f.showEarly = false; S.stack.push('results'); render('fwd'); return; } }
    else f.retSel = sel;
    go('recap');
  },
  promoOpen: () => { S.promoOpen = true; S.promoErr = null; render(); setTimeout(() => $('#promo')?.focus(), 50); },
  promoApply: () => {
    const v = ($('#promo')?.value || '').trim().toUpperCase().replace(/\s+/g, '');
    S.promoTry = v;
    if (!v){ S.promoErr = 'Saisissez un code.'; render(); return; }
    if (!PROMOS[v]){ S.promoErr = `Le code « ${v} » n'est pas valide.`; render(); setTimeout(() => $('#promo')?.focus(), 50); return; }
    S.promo = v; S.promoErr = null; S.promoOpen = false; render(); toast(`Code ${v} appliqué`);
  },
  promoDel: () => { S.promo = null; S.promoTry = ''; render(); },
  pay: () => {
    if (S.paying) return; S.paying = true; render();
    setTimeout(() => {
      const f = S.flow; const id = 'u' + Date.now().toString(36);
      const pax = f.pax.map(p => ({id:p.id, name:p.name, type:p.type}));
      const legs = [f.out, f.retSel].filter(Boolean).map((l,i) => makeLeg(id + (i ? 'r' : 'a'), l.from, l.to, l.date, l.t, l.cls, pax, (l.plc === 'duo' || l.plc === 'carre') ? 'side' : 'window', l));
      const sub = [f.out, f.retSel].filter(Boolean).reduce((s,l) => s + groupPrice(f.pax, l.t, l.date, l.cls), 0);
      const total = sub - promoDisc(sub); S.promo = null; S.promoOpen = false; S.promoTry = '';
      const ref = Array.from({length:6}, (_,i) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[hash(id+i) % 32]).join('');
      S.bought.push({id, ref, total, pax, legs}); persist();
      S.paying = false; S.lastTrip = id;
      openSheet('', `<div class="cent"><div class="okc">${I.check}</div><h3>C'est réservé !</h3><p>${legs[0].from} → ${legs[0].to}<br>${dayLabel(legs[0].date)} à ${hm(legs[0].dep)} · Réf. <b>${ref}</b></p><p style="font-size:13px">Vos billets sont dans « Mes voyages » et accessibles via le bouton QR.</p></div>
        <button class="cta" style="width:100%;margin:14px 0 0" data-a="seeNew">${I.train}Voir mon billet</button>
        <button class="cta ghost" style="width:100%;margin:8px 0 0" data-a="homeAfter">Retour à l'accueil</button>`);
      S.stack = []; S.view = 'home'; S.search.to = ''; S.search.ret = null; render();
    }, 1300);
  },
  seeNew: () => { closeSheet(); const tr = allTrips().find(t => t.id === S.lastTrip); if (tr) openTicket(tr.legs[0].id); },
  homeAfter: () => closeSheet(),
  tripsTab: d => { S.tripsTab = d.v; render(); },
  openTrip: d => { S.tripId = d.id; go('trip'); },
  exchange: d => {
    const tr = allTrips().find(t => t.id === d.id); const l = tr.legs[0];
    S.search = {...S.search, from:l.from, to:l.to, date:l.date, time:l.dep, ret:tr.legs[1]?.date || null, retTime:tr.legs[1]?.dep || '17:00'};
    S.selected = new Set(tr.pax.map(p => p.id).filter(id => S.travelers.some(t => t.id === id)));
    if (!S.selected.size) S.selected.add(S.travelers[0].id);
    toast('Choisissez votre nouveau train'); startSearch();
  },
  cancelTrip: d => {
    const tr = allTrips().find(t => t.id === d.id);
    openSheet('Annuler ce voyage ?', `<p class="hint" style="font-size:15px;color:var(--ink)">${tr.legs[0].from} → ${tr.legs[0].to}, ${dayLabel(tr.legs[0].date)}.<br>Remboursement simulé de <b>${eur(tr.total)}</b> sur Visa •••• 4242.</p>
      <button class="cta" style="width:100%;margin:14px 0 0;background:var(--cancel);box-shadow:none" data-a="cancelOk" data-id="${tr.id}">Confirmer l'annulation</button>
      <button class="cta ghost" style="width:100%;margin:8px 0 0" data-a="closeSheet">Garder mon voyage</button>`);
  },
  cancelOk: d => {
    if (BASE.some(t => t.id === d.id)) S.removed.push(d.id); else S.bought = S.bought.filter(t => t.id !== d.id);
    persist(); closeSheet(); S.stack = []; S.view = 'trips'; render('back'); toast('Voyage annulé · remboursement en cours');
  },
  reset: () => { try { localStorage.removeItem('sncfc-maquette-v2'); } catch(e){} location.reload(); },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || !document.getElementById('app').contains(el)) return;
  e.stopPropagation();
  const fn = A[el.dataset.a]; if (fn) fn(el.dataset, el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape'){ if ($('#tkw').classList.contains('on')) closeTicket(); else if ($('#sheet').classList.contains('on')) closeSheet(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.tv[data-a]')){ e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'promo'){ e.preventDefault(); A.promoApply(); }
});
$('#tkw').addEventListener('click', e => { if (e.target.id === 'tkw') closeTicket(); });

/* Horloge & mise à l'échelle desktop */
function tick(){ const d = new Date(); $('#clock').textContent = `${d.getHours()}:${pad(d.getMinutes())}`; }
tick(); setInterval(tick, 20000);
function fit(){ const p = $('#phone'); if (innerWidth <= 760){ p.style.zoom = 1; return; } p.style.zoom = Math.min(1, (innerHeight - 32) / 866).toFixed(3); }
fit(); addEventListener('resize', fit);

render();
