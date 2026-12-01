import heroImage from './assets/hero-campus.webp'
import healthcareImage from './assets/healthcare-network.webp'
import tradeImage from './assets/trade-containers.webp'
import energyImage from './assets/energy-ev-charging.webp'
import earthImage from './assets/earth-night.webp'
import gridTower from './assets/photos/grid-tower.webp'
import gridSwitchyard from './assets/photos/grid-switchyard.webp'
import clinicalHand from './assets/photos/clinical-hand.webp'
import colabLogo from './assets/partners/colab.svg'
import iitmLogo from './assets/partners/iitm.svg'
import hbkuLogo from './assets/partners/hbku.svg'
import napierLogo from './assets/partners/napier.png'
import edinburghLogo from './assets/partners/edinburgh.svg'
import heroSm from './assets/hero-campus-sm.webp'
import pressTqi from './assets/press/quantum-insider.webp'
import pressTqiSm from './assets/press/quantum-insider-sm.webp'
import pressQcr from './assets/press/quantum-computing-report.webp'
import pressQcrSm from './assets/press/quantum-computing-report-sm.webp'
import pressTfp from './assets/press/times-free-press.webp'
import pressTfpSm from './assets/press/times-free-press-sm.webp'
import pressTekno from './assets/press/teknovation.webp'
import pressTeknoSm from './assets/press/teknovation-sm.webp'
import pressIjr from './assets/press/ijr.webp'
import pressIjrSm from './assets/press/ijr-sm.webp'
import healthcareSm from './assets/healthcare-network-sm.webp'
import tradeSm from './assets/trade-containers-sm.webp'
import energySm from './assets/energy-ev-charging-sm.webp'
import gridTowerSm from './assets/photos/grid-tower-sm.webp'
import gridSwitchyardSm from './assets/photos/grid-switchyard-sm.webp'
import clinicalHandSm from './assets/photos/clinical-hand-sm.webp'
import stethoscope from './assets/photos/clinical-stethoscope.webp'
import stethoscopeSm from './assets/photos/clinical-stethoscope-sm.webp'
import evNight from './assets/photos/ev-charging-night.webp'
import evNightSm from './assets/photos/ev-charging-night-sm.webp'
import portAerial from './assets/photos/port-hamburg-aerial.webp'
import portAerialSm from './assets/photos/port-hamburg-aerial-sm.webp'
import earthSm from './assets/earth-night-sm.webp'

/* phone-size variants and natural sizes, so every <img> ships a srcset and its dimensions */
const VARIANTS = new Map([
  [pressTqi, { sm: pressTqiSm, smW: 640, w: 1280, h: 860 }],
  [pressQcr, { sm: pressQcrSm, smW: 640, w: 1280, h: 860 }],
  [pressTfp, { sm: pressTfpSm, smW: 640, w: 1280, h: 560 }],
  [pressTekno, { sm: pressTeknoSm, smW: 640, w: 1280, h: 780 }],
  [pressIjr, { sm: pressIjrSm, smW: 640, w: 1130, h: 860 }],
  [heroImage, { sm: heroSm, w: 1672, h: 941 }],
  [healthcareImage, { sm: healthcareSm, w: 1800, h: 949 }],
  [tradeImage, { sm: tradeSm, w: 1800, h: 1200 }],
  [energyImage, { sm: energySm, w: 1800, h: 1198 }],
  [gridTower, { sm: gridTowerSm, w: 1536, h: 2048 }],
  [gridSwitchyard, { sm: gridSwitchyardSm, w: 1800, h: 1350 }],
  [clinicalHand, { sm: clinicalHandSm, w: 1600, h: 2000 }],
  [stethoscope, { sm: stethoscopeSm, smW: 500, w: 1280, h: 874 }],
  [evNight, { sm: evNightSm, smW: 500, w: 1280, h: 852 }],
  [portAerial, { sm: portAerialSm, smW: 500, w: 1280, h: 853 }],
])
export const img = (src, sizes = '100vw') => {
  const v = VARIANTS.get(src)
  if (!v) return { src }
  return { src, srcSet: `${v.sm} ${v.smW ?? 820}w, ${src} ${v.w}w`, sizes, width: v.w, height: v.h }
}

export { heroImage, earthImage, earthSm }

export const CONTACT_EMAIL = 'hello@kottackal.com'

/* registered entities and where they sit */
export const OFFICES = [
  { region: 'India', entity: 'Kottackal Business Solutions Pvt. Ltd.', city: 'Thiruvananthapuram (Trivandrum)', place: 'Kerala, India', tz: 'Asia/Kolkata', tzLabel: 'IST' },
  { region: 'Qatar', entity: 'Kottackal Technologies QFZ LLC', city: 'Qatar Free Zones', place: 'Doha, Qatar', tz: 'Asia/Qatar', tzLabel: 'AST' },
]

export const NAV = [
  { label: 'Home', type: 'section', id: 'home' },
  { label: 'Products', type: 'section', id: 'products' },
  { label: 'About', type: 'route', path: '/about' },
  { label: 'Blog', type: 'route', path: '/blog' },
  { label: 'Contact', type: 'section', id: 'contact' },
]

export const PARTNERS = [
  { name: 'CO.LAB, Chattanooga, Tennessee', logo: colabLogo, h: 30, w: 120, nh: 37 },
  { name: 'IIT Madras', logo: iitmLogo, h: 70, w: 500, nh: 500 },
  { name: 'Hamad Bin Khalifa University', logo: hbkuLogo, h: 58, w: 109, nh: 56 },
  { name: 'Edinburgh Napier University', logo: napierLogo, h: 34, w: 240, nh: 72, url: 'https://www.napier.ac.uk/' },
  { name: 'The University of Edinburgh', logo: edinburghLogo, h: 52, w: 400, nh: 100, url: 'https://www.ed.ac.uk/' },
]

export const PRODUCTS = [
  {
    slug: 'trust-q',
    tag: 'GRID RESILIENCE',
    name: 'TRUST-Q',
    short: 'TRUST-Q',
    theme: 'quantum',
    color: '#e60000',
    image: gridTower,
    image2: gridSwitchyard,
    headline: 'When a line trips, a quantum-optimised recovery plan is ready in seconds.',
    summary: 'A decision pipeline for grid control rooms: QAOA quantum optimisation plans the fix, BB84 quantum keys and ML-DSA-65 signatures guard every message, and full AC power flow checks the plan before an operator approves it.',
    body: 'TRUST-Q is a decision pipeline for power-grid control rooms with three quantum layers. A QAOA circuit plans the corrective action, BB84 quantum key distribution keys the telemetry link, and every message carries an ML-DSA-65 post-quantum signature. Each plan is checked with full AC power flow, carries a proven lower bound on what any plan could achieve, and waits for an operator to approve it.',
    biz: {
      card: { line: 'A safe recovery plan, seconds after a power line fails.', fact: ['951 → 4.3 MW', 'less power lost by customers on a standard test grid'] },
      headline: 'When a power line fails, the control room gets a safe recovery plan in seconds.',
      summary: 'TRUST-Q checks that an alarm is real, works out the safest way to reroute power and hands operators a plan to approve, so homes and businesses get their power back sooner.',
      facts: [
        ['About 2 s', 'From a line failing to a first checked plan on the operator’s screen'],
        ['People decide', 'Nothing changes until an operator approves; cutting customers needs two'],
        ['951 → 4.3 MW', 'Less power lost by customers across the worst failures on a standard test grid'],
      ],
    },
    tags: ['QAOA optimiser', 'BB84 key distribution', 'ML-DSA-65 signatures', 'AC power flow'],
    facts: [
      ['Quantum optimiser', 'A QAOA circuit plans re-dispatch and lines to open, beside classical solvers on every answer'],
      ['Quantum-keyed link', 'BB84 key exchange keys the telemetry; eavesdroppers caught in 100 of 100 drills'],
      ['951 → 4.3 MW', 'Forced customer load loss on the IEEE 39-bus grid, with corrective switching'],
    ],
    steps: [
      { title: 'Sense & secure', body: 'Line sensors report trips and rising temperatures over a link encrypted with keys from a quantum key exchange, every message carrying a post-quantum signature.' },
      { title: 'Verify', body: 'State estimation checks the alarm against every other sensor and the grid physics. A claim the physics contradicts is held, and no plan is offered on it.' },
      { title: 'Optimise', body: 'A quantum search and classical solvers each propose generator moves and lines to open. Every plan is re-checked with full AC power flow and carries a proven lower bound.' },
      { title: 'Decide & act', body: 'An operator approves; a plan that cuts load needs a second supervisor. Set points go to the grid, and opted-in GreenPoint chargers slow down before any customer is cut.' },
    ],
    quantum: {
      lede: 'Three layers of TRUST-Q are quantum by design.',
      layers: [
        { spec: 'QAOA', name: 'Quantum optimiser', body: 'Searches every way to reroute power at once.' },
        { spec: 'BB84', name: 'Quantum key distribution', body: 'A key built from quantum states, never sent, impossible to overhear unnoticed.' },
        { spec: 'ML-DSA-65 · FIPS 204', name: 'Post-quantum signatures', body: 'Every message sealed against tomorrow’s quantum computers.' },
      ],
      hardware: 'Circuits designed for today’s quantum processors.',
    },
    stack: [
      { spec: 'AC power flow · convex bound', name: 'Physics engine', body: 'Every plan, quantum or classical, is checked with full AC power flow: voltages, reactive power and MVA ratings. Each answer carries a proven lower bound from a convex relaxation of the same model.' },
      { spec: 'Re-dispatch · corrective switching', name: 'Switching search', body: 'Beyond moving generators, TRUST-Q opens healthy lines on purpose to re-route power, and offers the least load cut only when nothing else is enough.' },
      { spec: 'State estimation · learned trust', name: 'Evidence and trust', body: 'Readings, their origin, the physics check and the decision are kept together as one record. Each sensor’s reliability is learned from outcomes, and confidence is scored against what turned out true.' },
      { spec: 'ISA-101 · TOTP · append-only audit', name: 'Operator console', body: 'A seven-stage incident tracker, from detect to learn. Sign-in with an authenticator code, a two-person rule for load cuts, and a record of who decided what, on which data.' },
    ],
    metrics: [
      ['951 → 4.3 MW', 'Customer load cut across the 8 forcing failures on the IEEE 39-bus grid'],
      ['65 / 65', 'Failures needing action answered with a valid full-physics plan'],
      ['0.5–1.8 s', 'From line trip to a verified plan on the operator’s screen'],
      ['100 / 100', 'Eavesdroppers on the quantum key exchange detected'],
    ],
  },
  {
    slug: 'vericura-ai',
    tag: 'HEALTHCARE',
    name: 'VeriCura AI',
    short: 'VeriCura',
    theme: 'healthcare',
    color: '#ff6b5e',
    image: healthcareImage,
    pageImage: stethoscope,
    headline: 'Prescription safety checks that prove how they were made.',
    summary: 'Drug–allergy safety checks from a clinical vector memory, a knowledge graph of 733 drug classes and three scoped agents, with zero-knowledge proofs that the records were handled correctly.',
    body: 'VeriCura AI checks a proposed drug against a patient’s allergies, diagnoses and active prescriptions. A clinical vector memory, a knowledge graph of 733 drug classes and three scoped agents find the risk and explain it. Zero-knowledge proofs, checked on-chain, show the records were handled correctly without exposing them.',
    biz: {
      card: { line: 'Every prescription checked against the patient, with proof.', fact: ['733', 'drug classes checked for every prescription'] },
      headline: 'Safer prescriptions, with a record that proves how every check was made.',
      summary: 'Before a drug is prescribed, VeriCura AI checks it against the patient’s allergies, conditions and current medicines, explains the risk in plain words, and keeps a tamper-proof record without exposing patient data.',
      facts: [
        ['733 drug classes', 'Every proposed prescription is checked across all of them'],
        ['300,000+ records', 'Of clinical knowledge from standard medical sources behind each check'],
        ['Private by design', 'Patient identities never leave the system, and each record carries proof of it'],
      ],
    },
    tags: ['Vector memory', 'Knowledge graph', 'Scoped agents', 'Groth16 proofs'],
    facts: [
      ['733 drug classes', 'Every case encoded across drug classes, diagnoses and demographics, searched by similarity'],
      ['300,000+ records', 'Graph seeded from RxNorm, MED-RT, PharmGKB, SNOMED CT and ICD-10-CM'],
      ['Zero-knowledge proofs', 'Proof that no raw identifiers left the pipeline'],
    ],
    steps: [
      { title: 'Resolve', body: 'Clinical language processing reads uploaded records and codes diagnoses to ICD-10. Drugs and allergens resolve to standard terminology before any comparison.' },
      { title: 'Recall', body: 'A vector memory retrieves similar cases, and the knowledge graph adds the links from drug to class to allergen.' },
      { title: 'Explain', body: 'Three agents split the work: one scores risk across all patients, one reads this patient’s history, one joins them into a frozen record. The explanation never calls a drug “safe”.' },
      { title: 'Prove', body: 'De-identified data goes to decentralised storage. Zero-knowledge proofs are verified before use, then recorded and checked again on-chain.' },
    ],
    stack: [
      { spec: 'Vector search', name: 'Clinical memory', body: 'A custom clinical embedding that grows with the drug-class registry, with a score breakdown on every match so a clinician sees why a case was found.' },
      { spec: 'Knowledge graph · ATC classes', name: 'Clinical knowledge graph', body: 'Drugs, classes, allergens and diagnoses as nodes; patients only as anonymised tokens. A contraindication is a path you can read, not a hidden weight.' },
      { spec: 'LangGraph · scoped agents', name: 'Agent pipeline', body: 'The agents run side by side and never see each other’s inputs; only the coordinator holds the full context. The scoping is structural, not a convention.' },
      { spec: 'Groth16 zero-knowledge proofs', name: 'Zero-knowledge circuits', body: 'Identity, allergy, prescription and insurance-coverage records are each proven without being revealed, and every proof is verified before it is trusted.' },
      { spec: 'Ethereum · ERC-721 · IPFS', name: 'On-chain audit', body: 'Consultations, access grants, prescriptions and compliance checks each leave a record on-chain that no single party controls.' },
      { spec: 'Tokenisation · encryption at rest', name: 'Privacy by construction', body: 'Every identifying field is tokenised before it is used or shared, and keys are encrypted at rest.' },
    ],
    metrics: [
      ['733', 'Drug classes in the live registry'],
      ['300,000+', 'Clinical records behind the knowledge graph'],
      ['≈ 250,000', 'Drug-interaction pairs checked'],
      ['4', 'Zero-knowledge circuits in the live pipeline'],
    ],
  },
  {
    slug: 'greenpoint',
    tag: 'ENERGY',
    name: 'GreenPoint',
    short: 'GreenPoint',
    theme: 'energy',
    color: '#ccc5b0',
    image: energyImage,
    image2: evNight,
    headline: 'EV charging that doubles as a grid reserve.',
    summary: 'An OCPP 1.6 charging platform with live MQTT telemetry and geospatial routing. Linked to TRUST-Q, opted-in chargers slow down in a grid emergency, confirmed in under a second.',
    body: 'GreenPoint is an EV charging platform built on OCPP 1.6. Drivers find, route to and pay for a charge; operators run live sessions. Linked to TRUST-Q, opted-in chargers slow down in a grid emergency through OCPP charging profiles, confirmed in under a second, before any customer loses power.',
    biz: {
      card: { line: 'EV charging that also helps keep the grid up.', fact: ['Under 1 s', 'from approval to a charger slowing down'] },
      headline: 'EV charging for drivers and operators that also helps keep the grid up.',
      summary: 'Drivers find, reach and pay for a charge; operators run their stations live. In a grid emergency, stations that opted in slow down for a while, so homes and businesses keep their power.',
      facts: [
        ['Open standard', 'Built on OCPP, the protocol most public chargers speak'],
        ['Under 1 s', 'From approval to the charger slowing down'],
        ['Operators in control', 'Opt-in only, and never below the minimum each operator sets'],
      ],
    },
    tags: ['OCPP 1.6', 'MQTT telemetry', 'Geospatial routing', 'Grid flexibility'],
    facts: [
      ['OCPP 1.6', 'Chargers connect to a central system; limits go out as standard charging profiles'],
      ['0.5–0.9 s', 'From the second approval to the charger accepting its new limit'],
      ['Operator floor', 'Curtailment never takes a station below the power its operator sets'],
    ],
    steps: [
      { title: 'Connect', body: 'Chargers speak OCPP 1.6 to a central system. Vehicles and stations stream state of charge, temperature and power draw in real time.' },
      { title: 'Charge', body: 'Drivers find nearby stations, are routed around live availability, and pay in the app.' },
      { title: 'Operate', body: 'Operators watch live sessions, battery health and throughput. A temperature-aware battery model adjusts discharge to live weather.' },
      { title: 'Flex', body: 'When TRUST-Q asks for relief, two approvals send per-station kW limits through SetChargingProfile, never below the operator’s floor.' },
    ],
    stack: [
      { spec: 'OCPP 1.6', name: 'Charge-point control', body: 'A central system sends start, stop and charging-limit commands to every charger and records each answer.' },
      { spec: 'MQTT', name: 'Live telemetry', body: 'State of charge, temperature and power for every session, pushed in real time to driver and operator dashboards.' },
      { spec: 'Geospatial search · routing', name: 'Discovery and routing', body: 'Proximity queries find nearby stations; routes are planned, and re-planned, around live availability.' },
      { spec: 'SetChargingProfile · two approvals', name: 'Grid-support bridge', body: 'Turns an approved TRUST-Q plan into per-station kW limits, opt-in per station, with every charger’s response written to the evidence trail.' },
      { spec: 'Role-based accounts · in-app payment', name: 'Accounts and payments', body: 'Separate driver and operator roles with token-based sessions, and in-app payment for every charge.' },
      { spec: 'AWS · TLS', name: 'Production deployment', body: 'Runs in a hardened production cloud environment with encrypted connections throughout.' },
    ],
    metrics: [
      ['0.5–0.9 s', 'Second approval to charger accepting a limit'],
      ['OCPP 1.6', 'Open protocol: any compliant charger connects'],
      ['2 approvals', 'Required before any charger is slowed'],
    ],
  },
  {
    slug: 'tradetrip',
    tag: 'TRADE FINANCE',
    name: 'TradeTrip',
    short: 'TradeTrip',
    theme: 'trade',
    color: '#ff4d4d',
    image: tradeImage,
    image2: portAerial,
    headline: 'Letter-of-credit trade, run end to end by an AI agent.',
    summary: 'A LangGraph ReAct orchestrator drives 19 single-function agents through 52 steps, from an invoice PDF to a commercial invoice confirmed on-chain, with every document pinned to IPFS.',
    body: 'TradeTrip turns one uploaded invoice into a complete letter-of-credit trade. One orchestrating agent coordinates 19 others, each doing exactly one job: reading the invoice, finding the parties, storing documents, or signing one step of the trade with the right party’s key. Seven transactions later the commercial invoice is confirmed on-chain, and every role sees the order in its own dashboard.',
    biz: {
      card: { line: 'Upload an invoice; the letter-of-credit trade runs from there.', fact: ['One upload', 'starts the whole trade, no forms to fill in'] },
      headline: 'Drop in an invoice. TradeTrip runs the letter-of-credit trade from there.',
      summary: 'TradeTrip reads the invoice, opens the order, funds and issues the letter of credit, and moves the packing list, bill of lading and commercial invoice through every party, each step on a record no one can quietly change.',
      facts: [
        ['One upload', 'An invoice PDF or scan starts the whole trade; no forms to fill in'],
        ['6 roles, one order', 'Buyer, seller, both banks, shipping agency and carrier each see it in their own dashboard'],
        ['Tamper-evident', 'Every step recorded on-chain, every document fingerprinted'],
      ],
    },
    tags: ['LangGraph ReAct', '19 function agents', 'Solidity + ERC-721', 'IPFS documents'],
    facts: [
      ['52 steps', 'From an uploaded invoice to a commercial invoice confirmed on-chain, no human in between'],
      ['19 agents', 'Each does exactly one job: read, pin, validate, or sign one contract function'],
      ['7 transactions', 'Order, letter of credit, packing lists, bill of lading and invoice, each signed by its own party'],
    ],
    steps: [
      { title: 'Read', body: 'The invoice is read, from a PDF or a scan, and turned into structured trade data. A second agent scores its confidence before anything touches the chain.' },
      { title: 'Resolve', body: 'The seller, both banks, the shipping agency, the carrier and the port authorities are looked up on-chain. All six must be found before money moves.' },
      { title: 'Finance', body: 'The order is saved on-chain, payment tokens move into escrow, the buyer applies for the letter of credit and the issuing bank issues it, each signed with its own wallet.' },
      { title: 'Ship and close', body: 'Seller and agency packing lists, a bill of lading minted as an ERC-721 token, an audit log entry, and finally the commercial invoice.' },
    ],
    stack: [
      { spec: 'LangGraph · reason and act', name: 'One orchestrator', body: 'A single reason-and-act orchestrator holds the plan and calls 19 tools. It decides fallbacks and retries; the agents themselves hold no state and no keys.' },
      { spec: 'Text extraction · OCR', name: 'Extraction as step zero', body: 'Reading the invoice is part of the pipeline, not a browser pre-step, so the orchestrator can judge extraction quality, fall back from text to OCR, and stop before a bad field reaches the chain.' },
      { spec: 'Party-signed transactions', name: 'Signed by the right party', body: 'Each blockchain agent handles exactly one step of the trade, signed by the party responsible for it: buyer, issuing bank, seller, agency or carrier.' },
      { spec: 'Solidity · ERC-721', name: 'Trade contracts', body: 'Smart contracts hold the order, the escrowed payment and the letter of credit, the packing lists and the commercial invoice. The bill of lading is issued as a token that stands for the cargo.' },
      { spec: 'IPFS', name: 'Content-addressed documents', body: 'Every trade document is stored on IPFS and fingerprinted on-chain, so any later change to a document shows.' },
      { spec: 'Stage-by-stage trace', name: 'One trace per trade', body: 'Every extraction result, validation decision, IPFS hash and transaction hash lands in one order record, stage by stage, which also drives the live progress view.' },
    ],
    metrics: [
      ['52', 'Agent steps from invoice file to confirmed commercial invoice'],
      ['19', 'Single-function agents behind one orchestrator'],
      ['7', 'On-chain transactions, each signed by its own party'],
      ['6', 'Roles that see the finished order in their own dashboard'],
    ],
  },
]

/* the short statement beside each hero slide, one line per row */
const HERO_CAPTIONS = {
  intro: ['Technology', 'for people,', 'industries', 'and a cleaner', 'tomorrow.'],
  'trust-q': ['Keeping', 'the lights on', 'when a power', 'line fails.'],
  'vericura-ai': ['Safer', 'prescriptions,', 'each one', 'checked', 'with proof.'],
  greenpoint: ['EV charging', 'that helps', 'the grid', 'hold steady.'],
  tradetrip: ['Trade finance', 'that starts', 'with a single', 'upload.'],
}

/* caption ink per slide on desktop: 'dark' where the photo is light behind it (phones put the caption on white) */
const HERO_CAPTION_TONE = { 'trust-q': 'dark', tradetrip: 'dark' }

export const HERO_SLIDES = [
  { kind: 'intro', image: heroImage, theme: 'intro', eyebrow: 'REAL PROBLEMS. REAL SYSTEMS.', caption: HERO_CAPTIONS.intro },
  ...PRODUCTS.map((p) => ({ kind: 'product', ...p, caption: HERO_CAPTIONS[p.slug] ?? HERO_CAPTIONS.intro, tone: HERO_CAPTION_TONE[p.slug] })),
]

export const FEATURES = [
  {
    icon: 'lock',
    n: '01',
    title: 'Product Development',
    body: 'End-to-end delivery, from research and prototyping to production-grade systems built to hold up in the real world.',
    flow: ['IDEA', 'DEPLOY'],
    color: '#bd000c',
  },
  {
    icon: 'layers',
    n: '02',
    title: 'Domain Knowledge',
    body: 'Deep regulatory and operational fluency in power grids, healthcare, trade finance and energy infrastructure.',
    flow: ['CONTEXT', 'CLARITY'],
    color: '#e60000',
  },
  {
    icon: 'network',
    n: '03',
    title: 'Technology, Applied',
    body: 'Quantum-secured links, zero-knowledge proofs, knowledge graphs and multi-agent AI, used only where they beat the plain alternative.',
    flow: ['RESEARCH', 'SOLUTIONS'],
    color: '#d9d6c9',
  },
]

export const PROOF = [
  { text: '951 → 4.3 MW', label: 'Power cut off from customers across the eight worst line failures on a standard test grid: before TRUST-Q, then with its recovery plans' },
  { text: '100 of 100', label: 'Eavesdropping attempts caught on TRUST-Q’s protected control-room link in drills' },
  { text: '733', label: 'Drug classes VeriCura AI checks every prescription against' },
  { text: '0.5–0.9 s', label: 'From approval to an EV charger easing off the grid, in GreenPoint' },
]

export const TEAM = [
  { role: 'Founder & CEO', blurb: 'Sets direction across product, engineering, and the industries we build for.' },
  { role: 'Head of Engineering', blurb: 'Owns technical architecture and delivery across all four product lines.' },
  { role: 'Lead, Grid & Quantum', blurb: 'Drives TRUST-Q: power flow, optimisation and quantum-secured transport.' },
  { role: 'Lead, Healthcare AI', blurb: 'Drives VeriCura AI: clinical knowledge graphs, agents and zero-knowledge proofs.' },
  { role: 'Lead, Energy Systems', blurb: 'Drives GreenPoint: EV charging, telemetry and grid flexibility.' },
  { role: 'Lead, Trade Finance', blurb: 'Drives TradeTrip: blockchain rails and trade-lifecycle automation.' },
]

/* Blog: press coverage (with a screenshot of each article and a link to it) and field notes.
   Facts only, attributed to their source; nothing internal, nothing unfinished. */
const CEO_QUOTE = { text: 'Quantum companies don’t fail for lack of science. They stall in the gap between a breakthrough and a paying customer.', by: 'Tasia Malakasis, CEO of CO.LAB, quoted in Teknovation' }

export const BLOG_POSTS = [
  {
    slug: 'quantum-insider-colab-q',
    theme: 'press', press: true,
    image: pressTqi,
    category: 'Press',
    date: '2026-11-02',
    title: 'The Quantum Insider: Kottackal among four startups in Chattanooga’s quantum program',
    excerpt: 'The Quantum Insider reported Kottackal’s selection for the inaugural CO.LAB Q cohort, describing it as a sensing company.',
    source: { name: 'The Quantum Insider', url: 'https://thequantuminsider.com/2026/11/02/chattanooga-accelerator-selects-four-quantum-startups-for-commercialization-program/', author: 'Matt Swayne' },
    pull: 'Kottackal combines quantum and conventional sensors with secure networking, software that brings together data from multiple sources, and artificial intelligence.',
    body: [
      'The Quantum Insider, the quantum-industry news publication, reported on 2 November 2026 that Chattanooga’s CO.LAB Q had selected its first four companies.',
      'Kottackal is named alongside Ridge Quantum, Superquantum and Esoteriq in the inaugural cohort of the 12-month commercialization program, run by The Company Lab (CO.LAB).',
    ],
  },
  {
    slug: 'quantum-computing-report-colab-q',
    theme: 'press', press: true,
    image: pressQcr,
    category: 'Press',
    date: '2026-11-07',
    title: 'Quantum Computing Report names Kottackal Business Solutions in CO.LAB Q’s first cohort',
    excerpt: 'Quantum Computing Report covered the launch of CO.LAB Q, a 12-month studio built to take quantum technology from proof to enterprise deployment.',
    source: { name: 'Quantum Computing Report', url: 'https://quantumcomputingreport.com/co-lab-selects-four-startups-for-inaugural-co-lab-q-commercialization-studio-in-chattanooga/' },
    pull: 'The four selected companies—RidgeQuantum, Superquantum, esoteriq, and Kottackal Business Solutions—will follow structured commercialization roadmaps, connecting directly with regional quantum testbeds, technical partners, and prospective customers.',
    body: [
      'Quantum Computing Report, the industry-analysis publication from GQI, described CO.LAB Q as a 12-month quantum commercialization studio designed to bridge the gap between technical proof-of-concept and enterprise deployment.',
      'The program draws on Chattanooga’s quantum infrastructure, including the EPB Quantum Center’s IonQ Forte Enterprise trapped-ion system and the city’s quantum communications network.',
    ],
  },
  {
    slug: 'times-free-press-colab-q',
    theme: 'press', press: true,
    image: pressTfp,
    category: 'Press',
    date: '2026-11-02',
    title: 'Chattanooga Times Free Press: CO.LAB taps four startups to bring quantum tech to market',
    excerpt: 'Chattanooga’s daily newspaper listed Kottackal among the four companies in the first CO.LAB Q cohort.',
    source: { name: 'Chattanooga Times Free Press', url: 'https://www.timesfreepress.com/news/2026/nov/02/co-lab-taps-4-startups-for-local-project-to-bring-quantum-tech-to-market/' },
    pull: 'Kottackal is developing a system that combines quantum and conventional sensors, secure networking, and AI to monitor equipment or infrastructure.',
    body: [
      'The Chattanooga Times Free Press reported that four companies were selected for the first cohort of CO.LAB Q, a yearlong program bringing quantum teams to Chattanooga to develop commercial uses for the technology.',
      'Kottackal is one of the four, working on infrastructure monitoring that brings quantum and conventional sensing together with secure networking and AI.',
    ],
  },
  {
    slug: 'teknovation-colab-q',
    theme: 'press', press: true,
    image: pressTekno,
    category: 'Press',
    date: '2026-11-01',
    title: 'Teknovation: Chattanooga’s quantum commercialization studio kicks off with four teams',
    excerpt: 'Teknovation, which covers technology and entrepreneurship in the US Southeast, profiled each company in the CO.LAB Q cohort, Kottackal included.',
    source: { name: 'Teknovation.biz', url: 'https://www.teknovation.biz/chattanoogas-quantum-commercialization-studio-kicks-off-with-four-teams/', author: 'Katelyn Biefeldt' },
    pull: 'Kottackal offers a secure sensing and intelligence platform that combines quantum and classical sensors, secure networking, data fusion and AI. It serves energy and battery operators, industrial infrastructure and defense.',
    quote: CEO_QUOTE,
    body: [
      'Teknovation reported the announcement of CO.LAB Q’s first cohort on 1 November 2026, the first-of-its-kind quantum accelerator in Chattanooga.',
      'Each team receives a commercialization readiness score covering business, leadership, product, market fit and technology, and follows an individual roadmap connecting its technology to quantum infrastructure, technical experts, customers and capital.',
    ],
  },
  {
    slug: 'ijr-colab-q',
    theme: 'press', press: true,
    image: pressIjr,
    category: 'Press',
    date: '2026-11-03',
    title: 'IJR: Chattanooga selects four startups for its first quantum accelerator cohort',
    excerpt: 'IJR News summarised the CO.LAB Q announcement from six sources, naming Kottackal among the four startups.',
    source: { name: 'IJR News', url: 'https://ijr.com/discover/chattanooga-launches-quantum-startup-accelerator-with-four-teams-93b2d6f0' },
    pull: 'Chattanooga’s CO.LAB has launched its first 12-month CO.LAB Q cohort, selecting Ridge Quantum, Superquantum, Esoteriq and Kottackal to help bring quantum technologies to market.',
    body: [
      'IJR News summarised the cohort announcement from six sources, reporting that the program connects its startups with technical resources, infrastructure, prospective customers and investors.',
    ],
  },
  {
    slug: 'joining-colab-q',
    theme: 'company',
    image: heroImage,
    category: 'Company',
    date: '2026-11-03',
    title: 'Kottackal joins CO.LAB Q, Chattanooga’s quantum accelerator',
    excerpt: 'We are one of four startups in the inaugural cohort of CO.LAB Q, a 12-month quantum commercialization studio in Chattanooga, Tennessee.',
    quote: CEO_QUOTE,
    body: [
      'Kottackal Business Solutions has been selected for the inaugural cohort of CO.LAB Q, the 12-month quantum commercialization studio run by The Company Lab (CO.LAB) in Chattanooga, Tennessee. We are one of four companies, alongside Ridge Quantum, Superquantum and Esoteriq.',
      'CO.LAB Q connects its teams with Chattanooga’s quantum infrastructure, including the EPB Quantum Center’s IonQ Forte Enterprise system and the city’s quantum communications network, with technical experts, customers and capital. Its founding partners include EPB, Quantinuum, Davidson Technologies, the University of Tennessee at Chattanooga, Middle Tennessee Electric, Quantum Machines and Classiq, with research collaboration from Oak Ridge National Laboratory.',
      'Our work in the program is secure sensing and intelligence for critical assets: quantum and classical sensors, secure networking, data fusion and AI, for energy and battery operators, industrial infrastructure and defense.',
      'The selection was covered by The Quantum Insider, Quantum Computing Report, the Chattanooga Times Free Press, Teknovation and IJR News.',
    ],
  },
  {
    slug: 'quantum-on-the-grid',
    theme: 'quantum',
    image: gridSwitchyard,
    category: 'Grid',
    date: '2026-11-10',
    title: 'Quantum optimisation on the grid, checked by full physics',
    excerpt: 'How TRUST-Q pairs a quantum search with full AC power-flow checks, so control rooms get plans they can trust.',
    body: [
      'When a transmission line fails, every minute without a plan costs homes and businesses their power. TRUST-Q gives the control room a checked recovery plan about two seconds after the failure.',
      'Quantum and classical solvers search side by side, and every plan from either is checked against full AC power flow before an operator sees it. Each answer also comes with a proven bound: the best any plan could achieve.',
      'On a standard IEEE 39-bus test grid, TRUST-Q’s recovery plans cut the power lost by customers across the worst failures from 951 MW to 4.3 MW. A person approves every plan; cutting customers needs two.',
    ],
  },
  {
    slug: 'zero-knowledge-clinical-ai',
    theme: 'healthcare',
    image: stethoscope,
    category: 'Healthcare',
    date: '2026-08-14',
    title: 'Why VeriCura AI proves its privacy instead of promising it',
    excerpt: 'Clinical trust cannot be an afterthought. VeriCura AI checks every prescription and proves no patient identity left the system.',
    body: [
      'Before a drug is prescribed, VeriCura AI checks it against the patient’s allergies, conditions and current medicines across 733 drug classes and about 250,000 known drug interactions.',
      'A known contraindication is flagged the first time it appears, even with no similar case on record, and every result says whether it comes from a confirmed rule or an elevated score.',
      'Every record is de-identified before it is stored, and a zero-knowledge proof, verified on-chain, shows that no identity left the system. Privacy is proven, not promised.',
    ],
  },
  {
    slug: 'chargers-as-a-grid-resource',
    theme: 'energy',
    image: energyImage,
    category: 'Energy',
    date: '2026-10-08',
    title: 'Slow the chargers first: EVs as a grid resource',
    excerpt: 'How GreenPoint and TRUST-Q let opted-in EV chargers ease off for a while, before any customer loses power.',
    body: [
      'GreenPoint is a charging platform built on OCPP 1.6, the open protocol most public chargers speak. Drivers find, reach and pay for a charge; operators run their stations live.',
      'In a grid emergency, TRUST-Q can ask opted-in stations to slow down for a short time. Two people approve, and the charger accepts its new limit 0.5 to 0.9 seconds later.',
      'Operators stay in control: only stations that opted in take part, and no charger is ever slowed below the minimum its operator sets.',
    ],
  },
  {
    slug: 'inside-tradetrip',
    theme: 'trade',
    image: tradeImage,
    category: 'Trade Finance',
    date: '2026-07-02',
    title: 'Inside TradeTrip: one invoice, a whole letter-of-credit trade',
    excerpt: 'How one uploaded invoice becomes a complete, signed and tamper-evident letter-of-credit trade.',
    body: [
      'TradeTrip starts with a single upload: an invoice as a PDF, a scan or a photo. The trade data is read and checked before anything touches the chain.',
      'From there it runs 52 steps automatically: the order, the escrowed payment, the letter of credit, the packing lists, the bill of lading and the commercial invoice, across seven on-chain transactions, each signed by the right party.',
      'Every document is fingerprinted on-chain, and buyer, seller, both banks, the shipping agency and the carrier each see the finished trade in their own dashboard.',
    ],
  },
  {
    slug: 'building-in-regulated-industries',
    theme: 'company',
    image: heroImage,
    category: 'Engineering',
    date: '2026-02-04',
    title: 'Building technically serious products in regulated industries',
    excerpt: 'Healthcare, trade finance and energy do not forgive shortcuts. How we build for fields where a wrong answer is expensive.',
    body: [
      'Kottackal builds for power grids, healthcare, energy and trade finance: fields where a wrong answer is expensive and every decision has to be explained.',
      'Every product we ship shows how it reached its answer. TRUST-Q checks each plan against full grid physics, VeriCura AI proves its privacy, GreenPoint enforces every safeguard twice, and TradeTrip fingerprints every document on-chain.',
      'And people stay in charge: in every product, the decisions that matter are approved by a person.',
    ],
  },
].sort((a, b) => b.date.localeCompare(a.date))

export const CREDITS = 'Photographs via Wikimedia Commons. Partner logos are trademarks of their owners.'
export const CREDITS_FULL = 'Transmission tower and switchyard: Novoklimov (CC0, CC BY 4.0). Tablets in hand: Joekyabby1 (CC BY-SA 4.0). Stethoscope: Jacek Halicki (CC BY-SA 4.0). Electric car charging: Ivan Radic (CC BY 2.0). Port of Hamburg from the air: Andrzej Otrębski (CC BY-SA 4.0). All via Wikimedia Commons. Article screenshots © their publishers, shown with links to the original coverage.'
