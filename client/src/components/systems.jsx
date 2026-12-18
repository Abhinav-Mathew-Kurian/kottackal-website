/*
  Each product's architecture, at the level shown publicly. Coordinates are in the diagram's own viewBox; `extra` is the product's signature layer.
*/

/* TRUST-Q: photons crossing the BB84 link, polarised in the four BB84 bases */
function PhotonStream({ nodes }) {
  const a = nodes.tx, b = nodes.rx
  const y = a.y + a.h / 2
  const x0 = a.x + a.w + 6, x1 = b.x - 6
  const path = `M${x0} ${y} L${x1} ${y}`
  const angles = [0, 45, 90, 135, 90, 0, 135, 45]
  return (
    <g className="sd-photons">
      <text className="sd-note" x={(x0 + x1) / 2} y={y - 22} textAnchor="middle">quantum states</text>
      {angles.map((deg, i) => (
        <g key={i}>
          <g transform={`rotate(${deg})`}><line x1="-6" y1="0" x2="6" y2="0" /><circle r="2" /></g>
          <animateMotion dur="2.4s" begin={`${i * 0.3}s`} repeatCount="indefinite" path={path} />
        </g>
      ))}
    </g>
  )
}

/* VeriCura: a dashed seal turning round the prover while each proof is made and verified */
function ProofSeal({ nodes }) {
  const n = nodes.zk
  const cx = n.x + 24, cy = n.y + n.h / 2
  return (
    <g className="sd-seal">
      <circle className="sd-seal-ring" cx={cx} cy={cy} r="26" />
      <circle className="sd-seal-ring2" cx={cx} cy={cy} r="34" />
    </g>
  )
}

/* GreenPoint: each charger's power bar throttles toward the operator's floor and recovers */
function ChargerBars({ nodes }) {
  return (
    <g className="sd-bars">
      {['c1', 'c2', 'c3', 'c4'].map((id, i) => {
        const n = nodes[id]
        const x = n.x + 38, y = n.y + n.h - 13, w = n.w - 52
        return (
          <g key={id}>
            <rect className="sd-bar-track" x={x} y={y} width={w} height="4" rx="2" />
            <rect className="sd-bar" x={x} y={y} width={w} height="4" rx="2" style={{ animationDelay: `${i * 0.35}s` }} />
            <line className="sd-floor" x1={x + w * 0.4} y1={y - 3} x2={x + w * 0.4} y2={y + 7} />
          </g>
        )
      })}
    </g>
  )
}

/* TradeTrip: the ReAct loop, reason → act → observe, running round the agent */
function ReactLoop({ nodes }) {
  const n = nodes.agent
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2
  const rx = n.w / 2 + 34, ry = n.h / 2 + 34
  const path = `M${cx - rx} ${cy} a${rx} ${ry} 0 1 1 ${rx * 2} 0 a${rx} ${ry} 0 1 1 ${-rx * 2} 0`
  return (
    <g className="sd-loop">
      <path d={path} />
      <text className="sd-note" x={cx} y={cy - ry - 8} textAnchor="middle">reason</text>
      <text className="sd-note" x={cx + rx + 8} y={cy + 4}>act</text>
      <text className="sd-note" x={cx} y={cy + ry + 16} textAnchor="middle">observe</text>
      <circle r="4.5" className="sd-loop-dot"><animateMotion dur="3.6s" repeatCount="indefinite" path={path} /></circle>
    </g>
  )
}

export const SYSTEMS = {
  'trust-q': {
    w: 1160, h: 570,
    label: 'TRUST-Q architecture: line sensors send readings over a BB84 quantum-keyed link to the evidence service, the QAOA optimiser and classical solvers propose plans, an AC power-flow check and an operator approve them, and set points go to the grid and GreenPoint chargers.',
    zones: [
      { label: 'Field', x: 16, y: 40, w: 212, h: 480 },
      { label: 'Quantum-secured link', x: 244, y: 40, w: 440, h: 300 },
      { label: 'Decision core', x: 700, y: 40, w: 248, h: 480 },
      { label: 'Control room', x: 964, y: 40, w: 188, h: 480 },
    ],
    nodes: [
      { id: 'sensors', x: 36, y: 110, t: 'Line sensors', s: 'trips · thermal drift', kind: 'io' },
      { id: 'chargers', x: 36, y: 420, t: 'EV chargers', s: 'GreenPoint · OCPP', kind: 'io' },
      { id: 'tx', x: 258, y: 110, w: 162, t: 'Sender', s: 'BB84 · key manager', kind: 'quantum' },
      { id: 'rx', x: 508, y: 110, w: 162, t: 'Receiver', s: 'BB84 · key manager', kind: 'quantum' },
      { id: 'pki', x: 364, y: 250, w: 200, t: 'PKI · ETSI QKD 014', s: 'RSA-PSS + ML-DSA-65', kind: 'chain' },
      { id: 'dce', x: 724, y: 110, w: 200, t: 'Evidence service', s: 'state estimation · trust', kind: 'core' },
      { id: 'qaoa', x: 724, y: 220, w: 200, t: 'QAOA optimiser', s: 'quantum search', kind: 'quantum', hero: true },
      { id: 'lp', x: 724, y: 330, w: 200, t: 'Classical solvers', s: 'run on every answer', kind: 'core' },
      { id: 'ac', x: 724, y: 440, w: 200, t: 'AC power-flow check', s: 'proven lower bound', kind: 'core' },
      { id: 'grid', x: 978, y: 220, w: 162, t: 'Grid set points', s: 're-dispatch · switching', kind: 'io' },
      { id: 'op', x: 978, y: 440, w: 162, t: 'Operator', s: 'approve · co-sign', kind: 'person' },
    ],
    edges: [
      { a: 'sensors', b: 'tx', label: 'MQTT', lx: 245, ly: 132 },
      { a: 'tx', b: 'rx', hot: true, label: 'encrypted', lx: 464, ly: 178 },
      { a: 'pki', b: 'tx', dash: true },
      { a: 'pki', b: 'rx', dash: true },
      { a: 'rx', b: 'dce' },
      { a: 'dce', b: 'qaoa', hot: true },
      { a: 'dce', b: 'lp', d: 'M724 140 C690 140 690 360 724 360' },
      { a: 'qaoa', b: 'ac', hot: true, d: 'M924 250 C952 250 952 470 924 470' },
      { a: 'lp', b: 'ac' },
      { a: 'ac', b: 'op' },
      { a: 'op', b: 'grid' },
      { a: 'op', b: 'chargers', d: 'M1059 500 C1059 556 120 556 120 480', label: 'SetChargingProfile · two approvals', lx: 588, ly: 548, dur: 4.2 },
    ],
    extra: PhotonStream,
  },

  'vericura-ai': {
    w: 1200, h: 620,
    label: 'VeriCura AI architecture: clinical records are coded by clinical NLP and resolved, Decision and Context agents run in parallel over a vector memory and the knowledge graph, the Evidence agent feeds a guard-railed narrative to the doctor, and de-identified data goes to IPFS, a Groth16 prover and Ethereum anchors.',
    zones: [
      { label: 'Intake', x: 16, y: 40, w: 216, h: 520 },
      { label: 'Reasoning · LangGraph', x: 248, y: 40, w: 524, h: 520 },
      { label: 'Proof & audit', x: 788, y: 40, w: 220, h: 520 },
    ],
    nodes: [
      { id: 'doc', x: 32, y: 90, t: 'Clinical record', s: 'PDF · scan · notes', kind: 'io' },
      { id: 'nlp', x: 32, y: 210, t: 'Clinical NLP', s: 'ICD-10 coding', kind: 'agent' },
      { id: 'resolve', x: 32, y: 330, t: 'Resolve features', s: 'RxNorm · SNOMED CT', kind: 'core' },
      { id: 'deid', x: 32, y: 460, t: 'De-identify', s: 'identifiers tokenised', kind: 'core' },
      { id: 'dA', x: 280, y: 150, w: 196, t: 'Decision agent', s: 'risk across all patients', kind: 'agent' },
      { id: 'cA', x: 280, y: 330, w: 196, t: 'Context agent', s: 'this patient’s history', kind: 'agent' },
      { id: 'memo', x: 552, y: 90, w: 196, t: 'Vector memory', s: 'similar cases', kind: 'store' },
      { id: 'neo', x: 552, y: 210, w: 196, t: 'Knowledge graph', s: '733 drug classes', kind: 'store' },
      { id: 'eA', x: 552, y: 330, w: 196, t: 'Evidence agent', s: 'one evidence object', kind: 'agent', hero: true },
      { id: 'narr', x: 552, y: 460, w: 196, t: 'Narrative', s: 'guard-railed LLM', kind: 'agent' },
      { id: 'chain', x: 808, y: 90, w: 182, t: 'Ethereum anchors', s: 'ERC-721 · verifier', kind: 'chain' },
      { id: 'zk', x: 804, y: 210, w: 192, t: 'Groth16 prover', s: 'verified before use', kind: 'proof', hero: true },
      { id: 'ipfs', x: 808, y: 330, w: 182, t: 'IPFS', s: 'de-identified payload', kind: 'store' },
      { id: 'doctor', x: 1030, y: 460, w: 152, t: 'Doctor', s: 'risk + evidence', kind: 'person' },
    ],
    edges: [
      { a: 'doc', b: 'nlp' },
      { a: 'nlp', b: 'resolve' },
      { a: 'resolve', b: 'dA', dir: 'h' },
      { a: 'resolve', b: 'cA', dir: 'h' },
      { a: 'dA', b: 'memo', dir: 'h', both: true },
      { a: 'dA', b: 'neo', dir: 'h', dash: true, both: true },
      { a: 'dA', b: 'eA', dir: 'h', hot: true },
      { a: 'cA', b: 'eA', hot: true },
      { a: 'eA', b: 'narr' },
      { a: 'narr', b: 'doctor', hot: true },
      { a: 'doc', b: 'deid', d: 'M32 120 C4 120 4 490 32 490' },
      { a: 'deid', b: 'ipfs', d: 'M116 520 V578 Q116 594 132 594 H883 Q899 594 899 578 V390', dur: 4 },
      { a: 'ipfs', b: 'zk' },
      { a: 'zk', b: 'chain', hot: true },
    ],
    extra: ProofSeal,
  },

  greenpoint: {
    w: 1160, h: 520,
    label: 'GreenPoint architecture: a TRUST-Q relief request passes two approvals to the grid-support bridge, which sends charging profiles through an OCPP central system to each station; stations stream telemetry over MQTT to the operator dashboard and the driver app.',
    zones: [
      { label: 'Grid emergency', x: 16, y: 40, w: 212, h: 440 },
      { label: 'Charging network', x: 244, y: 40, w: 608, h: 440 },
      { label: 'Drivers & operators', x: 868, y: 40, w: 276, h: 440 },
    ],
    nodes: [
      { id: 'trustq', x: 36, y: 120, t: 'TRUST-Q', s: 'relief request · MW', kind: 'quantum' },
      { id: 'approve', x: 36, y: 290, t: 'Two approvals', s: 'operator + supervisor', kind: 'person' },
      { id: 'bridge', x: 264, y: 205, w: 184, t: 'Grid-support bridge', s: 'per-station kW limits', kind: 'core', hero: true },
      { id: 'central', x: 488, y: 205, w: 172, t: 'Central system', s: 'OCPP 1.6', kind: 'core' },
      { id: 'c1', x: 700, y: 72, w: 136, h: 66, t: 'Station 1', s: 'OCPP 1.6', kind: 'io' },
      { id: 'c2', x: 700, y: 168, w: 136, h: 66, t: 'Station 2', s: 'OCPP 1.6', kind: 'io' },
      { id: 'c3', x: 700, y: 264, w: 136, h: 66, t: 'Station 3', s: 'OCPP 1.6', kind: 'io' },
      { id: 'c4', x: 700, y: 360, w: 136, h: 66, t: 'Station 4', s: 'OCPP 1.6', kind: 'io' },
      { id: 'mqtt', x: 900, y: 100, w: 184, t: 'MQTT telemetry', s: 'SoC · temperature · kW', kind: 'core' },
      { id: 'dash', x: 900, y: 230, w: 184, t: 'Operator dashboard', s: 'sessions · health', kind: 'io' },
      { id: 'driver', x: 900, y: 360, w: 184, t: 'Driver app', s: 'find · route · pay', kind: 'person' },
    ],
    edges: [
      { a: 'trustq', b: 'approve' },
      { a: 'approve', b: 'bridge', hot: true },
      { a: 'bridge', b: 'central', hot: true, label: 'SetChargingProfile', lx: 468, ly: 196 },
      { a: 'central', b: 'c1', dir: 'h' }, { a: 'central', b: 'c2', dir: 'h' }, { a: 'central', b: 'c3', dir: 'h' }, { a: 'central', b: 'c4', dir: 'h' },
      { a: 'c1', b: 'mqtt', dir: 'h', dur: 2 }, { a: 'c2', b: 'mqtt', dir: 'h', dur: 2 }, { a: 'c3', b: 'mqtt', dir: 'h', dur: 2 }, { a: 'c4', b: 'mqtt', dir: 'h', dur: 2 },
      { a: 'mqtt', b: 'dash' },
      { a: 'mqtt', b: 'driver', d: 'M1084 130 C1118 130 1118 390 1084 390' },
    ],
    extra: ChargerBars,
    extraOver: true,
  },

  tradetrip: {
    w: 1160, h: 520,
    label: 'TradeTrip architecture: party workspaces and a marketplace feed an orchestrating agent that runs reason, act and observe over five phase tools, from letter-of-credit issuance to settlement; each phase is verified by a smart-contract checkpoint and documents are stored on IPFS.',
    zones: [
      { label: 'Parties', x: 16, y: 40, w: 212, h: 440 },
      { label: 'Agent', x: 244, y: 40, w: 408, h: 440 },
      { label: 'Phase tools', x: 668, y: 40, w: 220, h: 440 },
      { label: 'On-chain checkpoints', x: 904, y: 40, w: 240, h: 440 },
    ],
    nodes: [
      { id: 'parties', x: 36, y: 140, t: 'Party workspaces', s: '8 role-scoped types', kind: 'person' },
      { id: 'market', x: 36, y: 300, t: 'Marketplace', s: 'buyers meet sellers', kind: 'io' },
      { id: 'agent', x: 318, y: 170, w: 260, h: 76, t: 'Trade orchestrator', s: 'reason · act · observe', kind: 'agent', hero: true },
      { id: 'ipfs', x: 330, y: 380, w: 236, t: 'IPFS documents', s: 'content-hashed · audit trail', kind: 'store' },
      { id: 't1', x: 686, y: 66, w: 184, h: 56, t: 'LC issuance', s: 'letter of credit', kind: 'core' },
      { id: 't2', x: 686, y: 146, w: 184, h: 56, t: 'Document compliance', s: 'docs vs. the credit', kind: 'core' },
      { id: 't3', x: 686, y: 226, w: 184, h: 56, t: 'Freight', s: 'carrier milestones', kind: 'core' },
      { id: 't4', x: 686, y: 306, w: 184, h: 56, t: 'Port clearance', s: 'customs release', kind: 'core' },
      { id: 't5', x: 686, y: 386, w: 184, h: 56, t: 'Settlement', s: 'trade closes', kind: 'core' },
      { id: 'b1', x: 924, y: 66, w: 200, h: 56, t: 'Checkpoint 1', s: 'Solidity · Ethereum', kind: 'chain' },
      { id: 'b2', x: 924, y: 146, w: 200, h: 56, t: 'Checkpoint 2', s: 'Solidity · Ethereum', kind: 'chain' },
      { id: 'b3', x: 924, y: 226, w: 200, h: 56, t: 'Checkpoint 3', s: 'Solidity · Ethereum', kind: 'chain' },
      { id: 'b4', x: 924, y: 306, w: 200, h: 56, t: 'Checkpoint 4', s: 'Solidity · Ethereum', kind: 'chain' },
      { id: 'b5', x: 924, y: 386, w: 200, h: 56, t: 'Checkpoint 5', s: 'Solidity · Ethereum', kind: 'chain' },
    ],
    edges: [
      { a: 'market', b: 'parties' },
      { a: 'parties', b: 'agent', dir: 'h', hot: true },
      { a: 'agent', b: 't1', dir: 'h' }, { a: 'agent', b: 't2', dir: 'h' }, { a: 'agent', b: 't3', dir: 'h', hot: true }, { a: 'agent', b: 't4', dir: 'h' }, { a: 'agent', b: 't5', dir: 'h' },
      { a: 't1', b: 'b1' }, { a: 't2', b: 'b2' }, { a: 't3', b: 'b3' }, { a: 't4', b: 'b4' }, { a: 't5', b: 'b5' },
      { a: 'b1', b: 'b2', dash: true, both: true }, { a: 'b2', b: 'b3', dash: true, both: true }, { a: 'b3', b: 'b4', dash: true, both: true }, { a: 'b4', b: 'b5', dash: true, both: true },
      { a: 'agent', b: 'ipfs', d: 'M448 246 C448 300 448 330 448 380' },
    ],
    extra: ReactLoop,
  },
}
