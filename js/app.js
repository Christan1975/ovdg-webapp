'use strict';

// ── STORAGE KEYS ────────────────────────────────────────────
const SK = {
  PWD:          'ovdg_pwd_hash',
  SETTINGS:     'ovdg_settings',
  INCIDENT:     'ovdg_incident',
  TELEFOONBOEK: 'ovdg_telefoonboek',
  TEKENPLAAT:   'ovdg_tekenplaat'
};

// ── CONSTANTS ────────────────────────────────────────────────
const THEMA_TYPES = {
  'Meervoudig letsel': ['Verkeersongeval', 'Val / Instorting', 'Explosie', 'Brand', 'Arbeidsongeval', 'Overig letsel'],
  'CBRN': ['Chemisch (gas)', 'Chemisch (vloeistof / vast)', 'Biologisch', 'Radiologisch', 'Nucleair'],
  'Massa ziekte': ['Voedselvergiftiging', 'Infectieziekte', 'CO-vergiftiging', 'Intoxicatie / overdosis'],
  'Extreem geweld': ['Schietpartij', 'Steekincident', 'Explosie / aanslag', 'Overig geweld'],
  'Verdrinking': ['Verdrinking', 'Scheepsramp'],
  'Overig': ['Overig']
};

const GEVAAR_TYPES = [
  'Geen bijzonder gevaar',
  'Brand / explosiegevaar',
  'Gevaarlijke stoffen \u2014 chemisch',
  'Gevaarlijke stoffen \u2014 biologisch',
  'Gevaarlijke stoffen \u2014 radiologisch',
  'Hoogspanning',
  'Instortingsgevaar',
  'Verkeersonveilig',
  'Extreem geweld / schietpartij',
  'Verdrinkingsgevaar',
  'Overig'
];

const WINDRICHTINGEN = ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'];

const CODE_INFO = {
  '10': {
    label: 'Code 10 \u2014 10 tot 20 slachtoffers',
    inzet: '10 ambulances \u00b7 1\u00d7 MMT \u00b7 1\u00d7 OvD-G',
    acties: ['Gewondenspreiding', 'Informeer: leidinggevende RAV + ACGZ'],
    grip: 'Geen GRIP / GRIP 1'
  },
  '20': {
    label: 'Code 20 \u2014 20 tot 30 slachtoffers',
    inzet: '14 ambulances \u00b7 1\u00d7 MMT \u00b7 1\u00d7 OvD-G',
    acties: ['Activeer: gewondenspreiding', 'Vrije instroom RAV', 'Informeer: leidinggevende RAV + ACGZ'],
    grip: 'GRIP 1 / GRIP 2'
  },
  '30': {
    label: 'Code 30 \u2014 30 tot 40 slachtoffers',
    inzet: '16 ambulances \u00b7 1\u00d7 calvo \u00b7 1\u00d7 noodhulp \u00b7 2\u00d7 MMT \u00b7 2\u00d7 OvD-G + MBC',
    acties: ['Inventariseer: MBC', 'Activeer: gewondenspreiding + vrije instroom RAV + noodhulp T3', 'Informeer: leidinggevende RAV + ACGZ'],
    grip: 'GRIP 2'
  },
  '40': {
    label: 'Code 40 \u2014 40 tot 50 slachtoffers',
    inzet: '18 ambulances \u00b7 1\u00d7 calvo \u00b7 1\u00d7 noodhulp \u00b7 3\u00d7 MMT \u00b7 2\u00d7 OvD-G + MBC',
    acties: ['Activeer: gewondenspreiding + vrije instroom RAV + noodhulp T3', 'Overweeg: shelter (opvanglocatie T3)'],
    grip: 'GRIP 2 / GRIP 3'
  },
  '50': {
    label: 'Code 50 \u2014 50 of meer slachtoffers',
    inzet: '20\u201340 ambulances \u00b7 2\u00d7 calvo \u00b7 2\u00d7 noodhulp \u00b7 3\u00d7 MMT \u00b7 2\u00d7 OvD-G + MBC',
    acties: ['Activeer: gewondenspreiding + vrije instroom RAV + noodhulp T3', 'Overweeg: shelter'],
    grip: 'GRIP 3 / GRIP 4'
  }
};

const GRIP_INFO = {
  '0':    { label: 'Geen GRIP', desc: 'Mono-disciplinaire inzet / RAV. Co\u00f6rdinatie door leidinggevende RAV.' },
  '1':    { label: 'GRIP 1',    desc: 'CoPI actief (brongebied). Multi-disciplinaire co\u00f6rdinatie ter plaatse. Leider CoPI: meest politie. GHOR: OvD-G in CoPI.' },
  '2':    { label: 'GRIP 2',    desc: 'CoPI + ROT (bron- \u00e9n effectgebied). Regionaal Operationeel Team actief. GHOR: ACGZ in ROT.' },
  '3':    { label: 'GRIP 3',    desc: 'CoPI + ROT + GBT (1 gemeente). Gemeentelijk Beleidsteam actief. Burgemeester beleidsteam.' },
  '4':    { label: 'GRIP 4',    desc: 'CoPI + ROT + RBT (meerdere gemeenten). Regionaal Beleidsteam actief.' },
  '5':    { label: 'GRIP 5',    desc: 'Interregionaal (I-ROT / I-RBT).' },
  'rijk': { label: 'GRIP Rijk', desc: 'Nationaal Crisis Centrum. Ministeri\u00eble co\u00f6rdinatie.' }
};

const DEFAULT_TELEFOONBOEK = [
  { id: 1, naam: 'MKA',                   rol: 'Meldkamer Ambulancezorg',               nummer: '', notes: '' },
  { id: 2, naam: 'ACGZ',                  rol: 'Alg. Commandant Geneeskundige Zorg',    nummer: '', notes: '' },
  { id: 3, naam: 'HAG',                   rol: 'Huisartsgeneeskundige',                 nummer: '', notes: '' },
  { id: 4, naam: 'MMT',                   rol: 'Mobiel Medisch Team',                   nummer: '', notes: '' },
  { id: 5, naam: 'Leider CoPI',           rol: 'CoPI',                                 nummer: '', notes: '' },
  { id: 6, naam: 'DCMR Chemisch advies',  rol: 'DCMR Milieudienst Rijnmond',            nummer: '010-246 86 42', notes: 'Dag en nacht bereikbaar' },
  { id: 7, naam: 'LIOGS Noodcomm.',       rol: 'Landelijk Informatieknooppunt OGS',     nummer: '18160', notes: '' },
  { id: 8, naam: 'Traumacentrum',         rol: 'Regionaal traumacentrum',               nummer: '', notes: '' },
  { id: 9, naam: 'Calamiteitenhospitaal', rol: 'UMC Utrecht CBRN',                      nummer: '088-755 8888', notes: '24/7 bereikbaar voor CBRN' }
];

// ── AUTH ─────────────────────────────────────────────────────
async function hashPwd(pwd) {
  const enc = new TextEncoder().encode(pwd);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function isLoggedIn() {
  return !!sessionStorage.getItem('ovdg_session');
}

function checkAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'index.html';
  }
}

function logout() {
  sessionStorage.removeItem('ovdg_session');
  window.location.href = 'index.html';
}

// ── SETTINGS ─────────────────────────────────────────────────
function getSettings() {
  const d = localStorage.getItem(SK.SETTINGS);
  return d ? JSON.parse(d) : { regio: 'Regio 25' };
}

function saveSettings(s) {
  localStorage.setItem(SK.SETTINGS, JSON.stringify(s));
}

// ── INCIDENT DATA ────────────────────────────────────────────
function createNewIncident() {
  return {
    id: Date.now(),
    startTime: new Date().toISOString(),
    methane: {
      major: '', location: '', locationLat: null, locationLng: null,
      thema: '', incidenttype: '', toelichting: '',
      gevaartype: '', gevaarToelichting: '',
      access: '',
      t1: 0, t2: 0, t3: 0, t0: 0,
      emergencyServices: '',
      windrichting: '', windkracht: '', temperatuur: '', bijzonderheden: ''
    },
    cscattt: {
      commandCallsign: '',
      safetySelf: false, safetyScene: false, safetySurvivors: false, safetyNotes: '',
      communicationNotes: '',
      assessmentNotes: '',
      triageT1: 0, triageT2: 0, triageT3: 0, triageT0: 0, tvTriage: '',
      gvp: '', t3loc: '', tvTreatment: '',
      aanvoerroute: '', afvoerroute: '', ziekenhuizen: '', tvTransport: '', calamiteitenhospitaal: ''
    },
    opschaling: { code: '', grip: '', notes: '' },
    acties: {
      instrueren: false, informeerMKA: false, overweegOpschaling: false,
      overweegInzet: false, achterwacht: false, acgzGeinfo: false,
      gewondenspreiding: false, ziekenhuizenMKA: false,
      tvCC: false, tvTriage: false, tvTreatment: false, tvTransport: false, tvSecTriage: false
    },
    mkoCopi: {
      leiderCopi: '', acgz: '', hag: '', brongebied: '', effectgebied: '',
      tijdstipAfkondiging: '', tijdstipAfschaling: '',
      rondes: [],
      media: '', bestuurder: '', besluitenActielijst: '',
      probleemdefintie: '', oplossingsmogelijkheden: '', voorkeursoplossing: ''
    },
    igs: {
      stofnaam: '', geviNr: '', unNr: '',
      ontsmettingVereist: false, ontsmettingLocatie: '', ontsmettingOperationeel: false,
      antidotum: '', cbrnZiekenhuis: '', medischeNotities: '',
      mmtGealarmeerd: false, brandweerCbrn: false, mkaGeinfo: false, alarmeringNotities: ''
    },
    logboek: [],
    notities: ''
  };
}

function getIncident() {
  const d = localStorage.getItem(SK.INCIDENT);
  return d ? JSON.parse(d) : null;
}

function saveIncident(data) {
  localStorage.setItem(SK.INCIDENT, JSON.stringify(data));
}

function startNewIncident() {
  const inc = createNewIncident();
  inc.logboek.push({ tijd: formatTime(), tekst: 'Nieuwe melding gestart', type: 'system' });
  saveIncident(inc);
  return inc;
}

function hasActiveIncident() {
  return !!localStorage.getItem(SK.INCIDENT);
}

// ── TELEFOONBOEK ─────────────────────────────────────────────
function getTelefoonboek() {
  const d = localStorage.getItem(SK.TELEFOONBOEK);
  return d ? JSON.parse(d) : JSON.parse(JSON.stringify(DEFAULT_TELEFOONBOEK));
}

function saveTelefoonboek(t) {
  localStorage.setItem(SK.TELEFOONBOEK, JSON.stringify(t));
}

// ── LOGGING ──────────────────────────────────────────────────
function formatTime(date) {
  return (date || new Date()).toTimeString().slice(0, 8);
}

function formatDate(date) {
  return (date || new Date()).toLocaleDateString('nl-NL');
}

function addLog(tekst, type) {
  const inc = getIncident();
  if (!inc) return;
  inc.logboek.push({ tijd: formatTime(), tekst: tekst, type: type || 'user' });
  saveIncident(inc);
}

// ── HELPERS ──────────────────────────────────────────────────
function getMethaneLines(m) {
  if (!m) return {};
  const total = (parseInt(m.t1)||0) + (parseInt(m.t2)||0) + (parseInt(m.t3)||0) + (parseInt(m.t0)||0);
  return {
    M: m.major || '\u2014',
    E: m.location || '\u2014',
    T: ([m.thema, m.incidenttype].filter(Boolean).join(' / ') || '\u2014') + (m.toelichting ? ': ' + m.toelichting : ''),
    H: ([m.gevaartype, m.gevaarToelichting].filter(Boolean).join(': ')) || '\u2014',
    A: m.access || '\u2014',
    N: 'T1(R): ' + (m.t1||0) + ', T2(G): ' + (m.t2||0) + ', T3(Gr): ' + (m.t3||0) + ', T0(Z): ' + (m.t0||0) + ' \u2014 Totaal: ' + total,
    E2: m.emergencyServices || '\u2014'
  };
}

// Build thema/incidenttype dropdowns
function buildThemaSelect(selectEl, selectedThema) {
  selectEl.innerHTML = '<option value="">— kies thema —</option>';
  Object.keys(THEMA_TYPES).forEach(t => {
    const opt = document.createElement('option');
    opt.value = t; opt.textContent = t;
    if (t === selectedThema) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

function buildIncidenttypeSelect(selectEl, thema, selectedType) {
  selectEl.innerHTML = '<option value="">— kies eerst thema —</option>';
  if (thema && THEMA_TYPES[thema]) {
    selectEl.innerHTML = '<option value="">— kies incidenttype —</option>';
    THEMA_TYPES[thema].forEach(t => {
      const opt = document.createElement('option');
      opt.value = t; opt.textContent = t;
      if (t === selectedType) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }
}
