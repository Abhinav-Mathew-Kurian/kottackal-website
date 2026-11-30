/* Product-page explorer content. Short by design: one line per chapter and a handful of
   steps a visitor clicks through. What it does and what it has shown; never how it is built
   inside, and never what is still to come. */

export const TECH = {
  'trust-q': {
    lede: 'From a failed line to a plan the operator can trust, in four moves.',
    chapters: [
      {
        id: 'search', title: 'Find the recovery',
        line: 'Every possible fix is searched at once, by quantum and classical methods side by side.',
        steps: [
          ['Fault', 'A line trips and the alarm is confirmed against every other sensor.'],
          ['Search', 'Quantum and classical solvers each propose how to move power.'],
          ['Score', 'Every option is weighed on cost, line stress and how far plants must move.'],
          ['Best plan', 'The strongest plan from either side goes forward.'],
        ],
      },
      {
        id: 'physics', title: 'Prove it is safe',
        line: 'Nothing reaches the operator until full grid physics says it holds.',
        steps: [
          ['Plan', 'Generator moves and any lines to open.'],
          ['Physics check', 'Full AC power flow: voltages, reactive power, ratings.'],
          ['Proven bound', 'The best result any plan could achieve, worked out exactly.'],
          ['Gap', 'How close this plan sits to that best possible result.'],
        ],
      },
      {
        id: 'switching', title: 'Reroute without cuts',
        line: 'Opening the right healthy lines takes load off the overloaded ones, in seconds.',
        steps: [
          ['Overload', 'After the failure, a line is pushed past its rating.'],
          ['Switch', 'TRUST-Q finds lines to open that change how power divides.'],
          ['Next failure', 'The new grid must survive any further failure as well as before.'],
          ['Result', '951 MW of lost supply falls to 4.3 MW on a standard test grid.'],
        ],
      },
      {
        id: 'link', title: 'Keep the link unbreakable',
        line: 'Every reading travels on a key built from quantum states and never sent.',
        steps: [
          ['Quantum key', 'Both ends build the same key with BB84; it never crosses the wire.'],
          ['Tamper alarm', 'Anyone listening disturbs the key and is caught: 100 of 100 drills.'],
          ['Post-quantum seal', 'Every message is signed with ML-DSA-65 as well as a classical signature.'],
          ['Standard delivery', 'Keys reach devices through ETSI GS QKD 014.'],
        ],
      },
    ],
    proof: [
      ['951 → 4.3 MW', 'Less power lost on a standard test grid'],
      ['≈ 2 s', 'To a first checked plan'],
      ['100 / 100', 'Eavesdroppers caught'],
      ['2,976', 'Safety checks, zero findings'],
    ],
  },

  'vericura-ai': {
    lede: 'From a proposed prescription to a risk a clinician can read, and a record no one can fake.',
    chapters: [
      {
        id: 'read', title: 'Understand the patient',
        line: 'Allergies, medicines and conditions are read and put into standard clinical terms.',
        steps: [
          ['Record', 'Uploaded notes and documents are read automatically.'],
          ['Codes', 'Diagnoses are coded to ICD-10; drugs and allergens to standard terms.'],
          ['Allergy type', 'A true anaphylaxis counts far more than a mild intolerance.'],
          ['Profile', 'The patient becomes one clinical picture, ready to check.'],
        ],
      },
      {
        id: 'check', title: 'Check the prescription',
        line: 'Similar cases and a clinical knowledge graph weigh in, and every match shows why.',
        steps: [
          ['Similar cases', 'Past cases like this one are recalled.'],
          ['Knowledge graph', 'Links from allergy to drug class are traced directly.'],
          ['Hard rules', 'A known contraindication is flagged even if never seen before.'],
          ['Risk', 'A clear level, marked as a confirmed rule or an elevated score.'],
        ],
      },
      {
        id: 'explain', title: 'Explain in plain words',
        line: 'Three separate agents decide, add context and record evidence, each seeing only its part.',
        steps: [
          ['Decision', 'Scores the risk without ever seeing who the patient is.'],
          ['Context', 'Reads this patient’s own history.'],
          ['Evidence', 'Freezes the decision at the moment it is made.'],
          ['Explanation', 'Plain words, with no advice and never the word “safe”.'],
        ],
      },
      {
        id: 'prove', title: 'Prove privacy',
        line: 'Zero-knowledge proofs show the record was handled correctly without revealing it.',
        steps: [
          ['De-identify', 'Every identifying detail is replaced before storage.'],
          ['Prove', 'A zero-knowledge proof confirms no identity left the system.'],
          ['Verify', 'The proof is checked, then checked again on-chain.'],
          ['Credential', 'A tamper-proof record anyone authorised can confirm.'],
        ],
      },
    ],
    proof: [
      ['733', 'Drug classes in every check'],
      ['300,000+', 'Clinical records of knowledge'],
      ['≈ 250,000', 'Drug interactions known'],
      ['4', 'Record types proven privately'],
    ],
  },

  greenpoint: {
    lede: 'A charging network for drivers and operators that can steady the grid in under a second.',
    chapters: [
      {
        id: 'charge', title: 'Charge anywhere',
        line: 'Drivers find, reach and pay for a charge; operators run every station live.',
        steps: [
          ['Find', 'Nearby stations with live availability.'],
          ['Route', 'Directions that adjust as stations fill up.'],
          ['Pay', 'In the app, in one tap.'],
          ['Operate', 'Live sessions, battery health and temperature for operators.'],
        ],
      },
      {
        id: 'open', title: 'Open by design',
        line: 'Built on OCPP 1.6, so any compliant charger joins without custom hardware.',
        steps: [
          ['Connect', 'A charger joins the network over the open protocol.'],
          ['Stream', 'State of charge, temperature and power, in real time.'],
          ['Control', 'Start, stop and charging limits from one central system.'],
          ['Record', 'Every command and answer is logged.'],
        ],
      },
      {
        id: 'grid', title: 'Steady the grid',
        line: 'In a grid emergency, opted-in stations slow down briefly so homes keep their power.',
        steps: [
          ['Alert', 'TRUST-Q detects a line in trouble.'],
          ['Offer', 'Opted-in stations offer what they can spare above their minimum.'],
          ['Approve', 'Two people sign off before any charger slows.'],
          ['Act', 'The charger accepts its new limit in under a second.'],
        ],
      },
      {
        id: 'control', title: 'Operators stay in control',
        line: 'Every safeguard is enforced twice, in TRUST-Q and again in GreenPoint.',
        steps: [
          ['Opt-in', 'Only stations whose operators said yes.'],
          ['Minimum', 'Never below the power each operator sets.'],
          ['Time limit', 'Every limit expires on its own.'],
          ['Release', 'Normal charging resumes the moment it ends.'],
        ],
      },
    ],
    proof: [
      ['0.5–0.9 s', 'Approval to charger response'],
      ['OCPP 1.6', 'Open protocol'],
      ['2 approvals', 'Before any charger slows'],
      ['100%', 'Of limits above the operator’s minimum'],
    ],
  },

  tradetrip: {
    lede: 'One invoice in. A complete letter-of-credit trade out, signed by every party.',
    chapters: [
      {
        id: 'read', title: 'Read the invoice',
        line: 'Drop in a PDF or a scan; the trade data is read and checked before anything moves.',
        steps: [
          ['Upload', 'A PDF, scan or photo of the invoice.'],
          ['Read', 'Seller, buyer, amounts, items and ports are extracted.'],
          ['Check', 'Fields, amounts and totals are verified and scored.'],
          ['Go', 'Only confident data moves on to the chain.'],
        ],
      },
      {
        id: 'finance', title: 'Finance the trade',
        line: 'The order, the escrowed payment and the letter of credit, each signed by its own party.',
        steps: [
          ['Parties', 'Seller, both banks, agency, carrier and ports are confirmed.'],
          ['Order', 'Created on-chain by the buyer.'],
          ['Escrow', 'The buyer’s payment is held safely.'],
          ['Letter of credit', 'Applied for by the buyer, issued by the bank.'],
        ],
      },
      {
        id: 'ship', title: 'Ship the goods',
        line: 'Packing lists and the bill of lading move from party to party, on the record.',
        steps: [
          ['Seller', 'Records the packing list.'],
          ['Agency', 'Adds vessel and container details.'],
          ['Carrier', 'Issues the bill of lading as a cargo token.'],
          ['Invoice', 'The seller closes the trade with the commercial invoice.'],
        ],
      },
      {
        id: 'trust', title: 'Trust every document',
        line: 'Every document is fingerprinted on-chain, so any change shows instantly.',
        steps: [
          ['Store', 'Each document is kept in decentralised storage.'],
          ['Fingerprint', 'Its unique fingerprint is recorded on-chain.'],
          ['Track', 'Every step is visible to every party in its own dashboard.'],
          ['Hand-off', 'Anything unusual stops for a person, with the reason.'],
        ],
      },
    ],
    proof: [
      ['1 upload', 'Starts the whole trade'],
      ['52 steps', 'Run automatically'],
      ['7', 'On-chain transactions'],
      ['6 roles', 'One shared, tamper-evident record'],
    ],
  },
}
