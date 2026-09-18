import heroImage from './assets/hero-campus-v2.png'
import healthcareImage from './assets/healthcare-network.jpg'
import tradeImage from './assets/trade-containers.jpg'
import energyImage from './assets/energy-ev-charging.jpg'
import quantumImage from './assets/quantum-structure.png'
import earthImage from './assets/earth-night.jpg'

export { heroImage, earthImage }

export const NAV = [
  { label: 'Home', type: 'section', id: 'home' },
  { label: 'Products', type: 'section', id: 'products' },
  { label: 'About', type: 'route', path: '/about' },
  { label: 'Blog', type: 'route', path: '/blog' },
  { label: 'Contact', type: 'section', id: 'contact' },
]

export const PRODUCTS = [
  {
    slug: 'vericura-ai',
    tag: 'HEALTHCARE',
    name: 'VeriCura AI',
    short: 'VeriCura',
    theme: 'healthcare',
    image: healthcareImage,
    headline: 'Clinical intelligence, with verifiable trust.',
    body: 'A clinical AI platform for drug-interaction and diagnostic risk intelligence, powered by a large drug knowledge graph, vector-search clinical memory, multi-agent reasoning, and a zero-knowledge proof layer.',
    tags: ['Knowledge Graph', 'Zero-Knowledge Proofs', 'Clinical AI'],
    steps: [
      { title: 'Ingest & structure', body: 'Clinical data, drug-interaction datasets, and diagnostic guidelines are ingested and structured into a large-scale knowledge graph.' },
      { title: 'Retrieve & reason', body: 'A multi-agent reasoning layer queries the knowledge graph and vector-search clinical memory to surface relevant interactions and risks.' },
      { title: 'Verify', body: 'Every output passes through a zero-knowledge proof layer, so clinicians can verify results without exposing underlying patient data.' },
      { title: 'Deliver', body: 'Risk scores and recommendations are surfaced directly inside clinical workflows, in real time.' },
    ],
  },
  {
    slug: 'tradetrip',
    tag: 'TRADE FINANCE',
    name: 'TradeTrip',
    short: 'TradeTrip',
    theme: 'trade',
    image: tradeImage,
    headline: 'Smarter trade. Fewer boundaries.',
    body: 'A blockchain-based international trade finance platform that digitizes and automates the full trade lifecycle, connecting all stakeholders through role-based dashboards and an AI agent pipeline that can run trades autonomously end to end.',
    tags: ['Blockchain', 'Trade Automation', 'Multi-Agent AI'],
    steps: [
      { title: 'Digitize', body: 'Trade documents and contracts are digitized and anchored on-chain for tamper-proof provenance.' },
      { title: 'Connect', body: 'Role-based dashboards bring exporters, importers, banks, and customs authorities onto one shared pipeline.' },
      { title: 'Automate', body: 'An AI agent pipeline monitors milestones and triggers the next step in the trade lifecycle automatically.' },
      { title: 'Settle', body: 'Trades run end-to-end, from issuance to settlement, with full auditability at every step.' },
    ],
  },
  {
    slug: 'greenpoint',
    tag: 'ENERGY',
    name: 'GreenPoint',
    short: 'GreenPoint',
    theme: 'energy',
    image: energyImage,
    headline: 'Charging a cleaner future.',
    body: 'An EV fleet management and charging platform built on the OCPP 1.6 protocol, giving fleet operators a single control layer over vehicle telemetry, charging network orchestration, and renewable energy sourcing.',
    tags: ['OCPP 1.6', 'EV Fleet', 'Renewable Energy'],
    steps: [
      { title: 'Connect fleet', body: 'Vehicles and chargers are connected over OCPP 1.6, giving a single telemetry feed for the whole fleet.' },
      { title: 'Orchestrate', body: 'The charging network is orchestrated in real time, balancing load, cost, and availability across sites.' },
      { title: 'Source renewably', body: 'Charging sessions are matched against renewable energy sourcing to minimize carbon impact.' },
      { title: 'Report', body: 'Fleet operators get a live control layer plus reporting for utilization, cost, and emissions.' },
    ],
  },
  {
    slug: 'em-quantum',
    tag: 'EXPERIMENTAL COMPUTE',
    name: 'EM Quantum',
    short: 'EM Quantum',
    theme: 'quantum',
    image: quantumImage,
    headline: 'Next-generation compute, applied early.',
    body: 'An early-stage exploration into quantum-inspired optimization and cryptography, built to complement our knowledge-graph and multi-agent systems as they scale into harder computational territory.',
    tags: ['Quantum-Inspired', 'Optimization', 'R&D'],
    steps: [
      { title: 'Explore', body: "Early research into quantum-inspired optimization algorithms for problems our knowledge graphs can't yet solve efficiently." },
      { title: 'Prototype', body: 'Small, focused prototypes test where quantum-inspired methods beat classical approaches.' },
      { title: 'Integrate', body: 'Promising techniques are wrapped as services our other products can call into.' },
      { title: 'Harden', body: 'Cryptographic primitives are evaluated for post-quantum readiness before adoption.' },
    ],
  },
]

export const HERO_SLIDES = [
  {
    kind: 'intro',
    image: heroImage,
    eyebrow: 'REAL PROBLEMS. REAL SYSTEMS.',
  },
  ...PRODUCTS.map((p) => ({ kind: 'product', ...p })),
]

export const FEATURES = [
  {
    icon: 'lock',
    n: '01',
    title: 'Product Development',
    body: 'End-to-end delivery, from research and prototyping to production-grade systems built to hold up in the real world.',
    flow: ['IDEA', 'DEPLOY'],
    color: '#3f74ff',
  },
  {
    icon: 'layers',
    n: '02',
    title: 'Domain Knowledge',
    body: 'Deep regulatory and operational fluency in healthcare, trade finance, and energy infrastructure.',
    flow: ['CONTEXT', 'CLARITY'],
    color: '#8a5ef0',
  },
  {
    icon: 'network',
    n: '03',
    title: 'Technology, Applied',
    body: 'We use cryptography, knowledge graphs and multi-agent AI only where they solve a real problem.',
    flow: ['RESEARCH', 'SOLUTIONS'],
    color: '#1fb88a',
  },
]

export const STATS = [
  ['10+', 'Proof of Concept Projects'],
  ['2', 'Pilot Implementations'],
  ['2', 'Accelerator Selections'],
]

export const TEAM = [
  { role: 'Founder & CEO', blurb: 'Sets direction across product, engineering, and the industries we build for.' },
  { role: 'Head of Engineering', blurb: 'Owns technical architecture and delivery across all four product lines.' },
  { role: 'Lead, Healthcare AI', blurb: 'Drives VeriCura AI — clinical knowledge graphs, agents, and verification.' },
  { role: 'Lead, Trade Finance', blurb: 'Drives TradeTrip — blockchain rails and trade-lifecycle automation.' },
  { role: 'Lead, Energy Systems', blurb: 'Drives GreenPoint — EV fleet, charging, and renewable sourcing.' },
  { role: 'Design & Product', blurb: 'Shapes how our systems look, feel, and fit into real operator workflows.' },
]

export const BLOG_POSTS = [
  {
    slug: 'zero-knowledge-clinical-ai',
    theme: 'healthcare',
    image: healthcareImage,
    category: 'Healthcare',
    date: '2026-08-14',
    title: 'Why we built a zero-knowledge proof layer for clinical AI',
    excerpt: 'Clinical trust cannot be an afterthought. Here is why VeriCura AI verifies every recommendation without ever exposing the underlying patient data.',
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
    slug: 'ocpp-1-6-lessons',
    theme: 'energy',
    image: energyImage,
    category: 'Energy',
    date: '2026-05-21',
    title: 'What OCPP 1.6 gets right (and where fleets still struggle)',
    excerpt: 'Notes from building GreenPoint on top of OCPP 1.6 — the protocol’s strengths, its rough edges, and what fleet operators actually need.',
  },
  {
    slug: 'quantum-inspired-optimization',
    theme: 'quantum',
    image: quantumImage,
    category: 'Experimental Compute',
    date: '2026-03-11',
    title: 'Quantum-inspired optimization: separating signal from hype',
    excerpt: 'Early findings from our EM Quantum research track on where quantum-inspired methods are genuinely useful today, and where they are not yet.',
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
  {
    slug: 'poc-to-pilot',
    theme: 'company',
    image: heroImage,
    category: 'Company',
    date: '2026-01-19',
    title: 'From proof of concept to pilot: what we learned in year one',
    excerpt: 'Ten-plus proofs of concept, two pilots, two accelerator selections. A candid look back at our first year of applied technology.',
  },
]
