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
      lede: 'Three layers of TRUST-Q are quantum by design: the optimiser that plans the recovery, the key exchange that protects the link, and the signatures that will hold when large quantum computers arrive.',
      layers: [
        { spec: 'QAOA', name: 'Quantum optimiser', body: 'The recovery is posed as a search over generator settings, scored on cost, line stress and how far each plant has to move. It runs beside classical solvers, and the better plan wins.' },
        { spec: 'BB84', name: 'Quantum key distribution', body: 'Both ends build the same key from quantum states and never transmit it. Anyone listening disturbs those states, the error rate rises, and the key is thrown away before it is used.' },
        { spec: 'ML-DSA-65 · FIPS 204 · ETSI QKD 014', name: 'Post-quantum signatures', body: 'Every message is signed twice, RSA-PSS and ML-DSA-65, and both must verify: 8.8 ms to sign, 2.1 ms to verify. Keys reach devices through the ETSI GS QKD 014 interface.' },
      ],
      hardware: 'Circuits designed for today’s quantum processors. First runs on quantum hardware: December 2026.',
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

export const HERO_SLIDES = [
  { kind: 'intro', image: heroImage, theme: 'intro', eyebrow: 'REAL PROBLEMS. REAL SYSTEMS.' },
  ...PRODUCTS.map((p) => ({ kind: 'product', ...p })),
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
  { text: 'Dec 2026', label: 'First TRUST-Q runs on real quantum hardware are planned' },
]

export const TEAM = [
  { role: 'Founder & CEO', blurb: 'Sets direction across product, engineering, and the industries we build for.' },
  { role: 'Head of Engineering', blurb: 'Owns technical architecture and delivery across all four product lines.' },
  { role: 'Lead, Grid & Quantum', blurb: 'Drives TRUST-Q: power flow, optimisation and quantum-secured transport.' },
  { role: 'Lead, Healthcare AI', blurb: 'Drives VeriCura AI: clinical knowledge graphs, agents and zero-knowledge proofs.' },
  { role: 'Lead, Energy Systems', blurb: 'Drives GreenPoint: EV charging, telemetry and grid flexibility.' },
  { role: 'Lead, Trade Finance', blurb: 'Drives TradeTrip: blockchain rails and trade-lifecycle automation.' },
]

export const BLOG_POSTS = [
  {
    slug: 'joining-colab-q',
    theme: 'company',
    image: heroImage,
    category: 'Company',
    date: '2026-11-03',
    title: 'Kottackal joins CO.LAB Q, Chattanooga’s quantum accelerator',
    excerpt: 'We are one of four startups in the first cohort of CO.LAB Q, working toward a regional asset-monitoring pilot with energy and industrial partners.',
  },
  {
    slug: 'quantum-on-the-grid',
    theme: 'quantum',
    image: gridSwitchyard,
    category: 'Grid',
    date: '2026-11-10',
    title: 'Quantum optimisation on the grid: pairing physics with provable bounds',
    excerpt: 'How TRUST-Q combines classical AC power-flow verification with quantum optimisation so control rooms get provable bounds without black-box guesses.',
  },
  {
    slug: 'zero-knowledge-clinical-ai',
    theme: 'healthcare',
    image: clinicalHand,
    category: 'Healthcare',
    date: '2026-08-14',
    title: 'Why we built a zero-knowledge proof layer for clinical AI',
    excerpt: 'Clinical trust cannot be an afterthought. Here is why VeriCura AI verifies every recommendation without ever exposing the underlying patient data.',
  },
  {
    slug: 'chargers-as-a-grid-resource',
    theme: 'energy',
    image: energyImage,
    category: 'Energy',
    date: '2026-10-08',
    title: 'Slow the chargers first: EVs as a grid resource',
    excerpt: 'How GreenPoint and TRUST-Q turn opted-in EV chargers into the first rung of a relief ladder, before any customer loses power.',
  },
  {
    slug: 'inside-tradetrip',
    theme: 'trade',
    image: tradeImage,
    category: 'Trade Finance',
    date: '2026-07-02',
    title: 'Inside TradeTrip: automating trade finance end to end',
    excerpt: 'A look at how role-based dashboards and an autonomous agent pipeline collapse weeks of trade-finance paperwork into a single connected flow.',
  },
  {
    slug: 'building-in-regulated-industries',
    theme: 'company',
    image: heroImage,
    category: 'Engineering',
    date: '2026-02-04',
    title: 'Building technically serious products in regulated industries',
    excerpt: 'Healthcare, trade finance, and energy do not forgive shortcuts. Some notes on how we approach product development in high-stakes domains.',
  },
]

export const CREDITS = 'Photographs via Wikimedia Commons. Partner logos are trademarks of their owners.'
export const CREDITS_FULL = 'Transmission tower and switchyard: Novoklimov (CC0, CC BY 4.0). Tablets in hand: Joekyabby1 (CC BY-SA 4.0). Stethoscope: Jacek Halicki (CC BY-SA 4.0). Electric car charging: Ivan Radic (CC BY 2.0). Port of Hamburg from the air: Andrzej Otrębski (CC BY-SA 4.0). All via Wikimedia Commons.'
