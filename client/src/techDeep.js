/* Technical deep dives for the product pages. Written for technical buyers: what each part
   does, which open standards it follows and what it has measurably shown. Deliberately no
   source code, formulas, internal parameters, weights, thresholds or function names: the
   methods stay ours. Figures come from the product teams' own engineering records. */

export const TECH = {
  /* ------------------------------------------------------------------ TRUST-Q */
  'trust-q': {
    lede: 'How a line failure becomes a plan an operator can trust: a recovery search that runs on quantum and classical methods side by side, a full physics check with a proven bound, line switching that removes customer cuts, and a link keyed by quantum states.',
    chapters: [
      {
        id: 'search',
        spec: 'Combinatorial optimisation · quantum and classical',
        title: 'The recovery as a search',
        body: [
          'After a failure there are many ways to move power stations, and most of them make something else worse. TRUST-Q poses the recovery as a search over generator settings in which every candidate is a balanced, physically possible dispatch, so no answer has to be thrown away for breaking the basics.',
          'Each candidate is scored on what the grid operator cares about: what it costs to run, how hard it pushes the lines that are already stressed, and how far each plant has to move from where it is now.',
        ],
        art: {
          label: 'What every candidate plan is judged on',
          kind: 'table',
          head: ['Criterion', 'Why it matters'],
          rows: [
            ['Running cost', 'The cheapest safe dispatch is the one a control room would choose anyway'],
            ['Line stress', 'Lines near their rating get the most weight, so the plan relieves them first'],
            ['Movement', 'Small moves are faster and gentler on plants than large ones'],
            ['Plant limits', 'No unit is asked for more, or less, than it can deliver'],
          ],
        },
      },
      {
        id: 'quantum',
        spec: 'QAOA · built for today’s processors',
        title: 'Quantum and classical, side by side',
        body: [
          'The quantum optimiser is a QAOA circuit designed to fit what today’s quantum processors can run. It never works alone: classical solvers run on every request beside it, every plan from either side goes through the same physics check, and the better plan wins.',
          'Every answer is also measured against honest baselines, so the control room can see how much the circuit itself contributed rather than taking it on trust.',
        ],
        art: {
          label: 'How a plan is chosen',
          kind: 'flow',
          rows: [
            ['Quantum search', 'QAOA proposes generator moves and lines to open'],
            ['Classical solvers', 'Run on the same request, every time'],
            ['Physics check', 'Every plan from either side, full AC power flow'],
            ['Best plan wins', 'Whichever is safest and cheapest is recommended'],
          ],
        },
      },
      {
        id: 'physics',
        spec: 'AC power flow · convex relaxation · proven bound',
        title: 'Full physics, and a bound no plan can beat',
        body: [
          'Optimisation works on a simplified model of the grid. Nothing reaches an operator on that alone: every plan, quantum or classical, is re-checked with full AC power flow, including voltages, reactive power and thermal ratings.',
          'Each answer also carries a proven lower bound: a mathematical floor that no plan, found by any method, can get below. The gap between the plan and that floor tells the operator how close to the best possible answer they are. On the intact IEEE 30-bus grid the bound sits within 0.01% of the published optimum.',
        ],
        art: {
          label: 'What comes with every plan',
          kind: 'flow',
          rows: [
            ['Plan', 'Generator moves and any lines to open'],
            ['Physics check', 'Full AC power flow: voltages, reactive power, ratings'],
            ['Bound', 'The least any plan could achieve, proven'],
            ['Gap', 'How far this plan is from that floor'],
          ],
        },
      },
      {
        id: 'switching',
        spec: 'Corrective line switching · N-1 secure',
        title: 'Opening healthy lines on purpose',
        body: [
          'Moving generators is not always enough. Opening a healthy line changes how power divides across the network and can take load off an overloaded one: it takes seconds, burns no fuel and cuts no customer.',
          'Every switching plan must pass one firm rule: it may not trade this emergency for the next. The grid after switching has to survive any further single-line failure at least as well as before. Quantum and classical searches both propose switching plans, and the product recommends whichever is best.',
          'When a switching plan cuts fewer customers than the proven minimum of every plan that keeps all lines in service, it is proven better than all of them, by any method.',
        ],
        art: {
          label: 'Customers cut on the IEEE 39-bus grid (MW, worst failures summed)',
          kind: 'table',
          head: ['Approach', 'Customers cut'],
          rows: [
            ['Generators only, no switching', '951.1'],
            ['Quantum switching search', '250.3'],
            ['Classical switching search', '4.3'],
            ['Recommended plan', '4.3'],
          ],
        },
      },
      {
        id: 'event',
        spec: 'IEEE 39-bus · live run',
        title: 'One failure, end to end',
        body: [
          'In this test the failed line is the only link to a 650 MW power station. Keeping every other line in service would have left 225.5 MW of customers without power.',
          'TRUST-Q found a pair of lines to open that removes every cut and still passes the next-failure rule, proven better than any plan that keeps all lines in service. After it was applied, 43 of 43 lines landed within three points of their predicted loading.',
        ],
        art: {
          label: 'Measured on the live system',
          kind: 'timeline',
          rows: [
            ['0 s', 'Trip reported over the quantum-keyed link'],
            ['0.5–1.1 s', 'Corroborated against every other sensor'],
            ['≈ 2 s', 'First checked plan on the operator’s screen'],
            ['138 s', 'Full answer: physics-checked plans, proven bound, switching search'],
            ['Decision', 'Open two lines: no customer cut, against 225.5 MW without switching'],
            ['+5 s', 'Outcome measured: 43 of 43 lines as predicted'],
          ],
        },
      },
      {
        id: 'link',
        spec: 'BB84 · ML-DSA-65 (FIPS 204) · ETSI GS QKD 014',
        title: 'A key that is never sent',
        body: [
          'The link from the field to the control room is keyed with BB84 quantum key distribution. Both ends build the same key from quantum states and never transmit it. Anyone listening disturbs those states, the error rate rises and the key is thrown away. If a safe key cannot be made, the link fails closed rather than falling back to a weaker one.',
          'Every message is also signed twice, with a classical signature and the post-quantum ML-DSA-65, and both must verify, so the link stays trustworthy when large quantum computers arrive. Keys reach devices through the ETSI GS QKD 014 interface.',
        ],
        art: {
          label: 'Measured on a 2% noisy fibre channel',
          kind: 'table',
          head: ['Measure', 'Result'],
          rows: [
            ['Key per window', '698–982 bits in about 3 s'],
            ['Eavesdroppers detected', '100 of 100 drills'],
            ['False alarms', '0 of 100 drills'],
            ['Post-quantum signature', '8.8 ms to sign, 2.1 ms to verify'],
          ],
        },
      },
    ],
    bench: {
      title: 'Measured, not promised',
      note: 'Benchmark of 23 October 2026: 107 single-line failures across three IEEE test grids, with no errors. An independent power-flow tool confirms 60 of 60 plans.',
      tables: [
        {
          caption: 'Plan validity across the benchmark',
          head: ['Grid', 'Failures', 'Need action', 'Quantum plan valid', 'Standard plan valid'],
          rows: [
            ['IEEE 14-bus', '20', '20', '20 / 20', '20 / 20'],
            ['IEEE 30-bus', '41', '8', '8 / 8', '8 / 8'],
            ['IEEE 39-bus', '46', '37', '35 / 37', '37 / 37'],
          ],
        },
      ],
      checks: [
        ['2,976', 'Solves checked against 21 safety invariants, no findings'],
        ['155 / 155', 'Whole-system integration checks'],
        ['39 / 39', 'Browser end-to-end tests on the 39-bus grid'],
        ['0', 'Accessibility violations across 11 console screens (WCAG 2 AA)'],
      ],
    },
    limits: {
      proven: [
        'Every recommended plan is valid under the full AC power-flow model.',
        'Each answer reports its distance to a proven lower bound.',
        'Where switching wins, it is proven better than every plan that keeps all lines in service.',
      ],
      next: [
        'First runs on quantum hardware, December 2026. At today’s grid sizes classical methods match the circuit, so no quantum advantage is claimed.',
        'Dynamic stability, protection settings and generator ramp rates are not yet modelled.',
        'Real utility data and a field test are still ahead; the committed CO.LAB Q goal is a regional asset-monitoring pilot.',
      ],
    },
  },

  /* -------------------------------------------------------------- VeriCura AI */
  'vericura-ai': {
    lede: 'How a prescription becomes a risk a clinician can read: each case as a clinical fingerprint, retrieval that shows its working, hard rules kept apart from statistics, agents that cannot see what they should not, and proofs checked on-chain.',
    chapters: [
      {
        id: 'fingerprint',
        spec: 'Clinical embedding · grows with the drug-class registry',
        title: 'Each case as a clinical fingerprint',
        body: [
          'Every check turns the patient and the proposed drug into a clinical fingerprint: allergies, the drug’s classes, current medicines, diagnoses and a light touch of demographics. It grows automatically as new drug classes are added to the registry.',
          'The weighting is clinical, not statistical convenience. A confirmed allergy counts for far more than a patient’s age or region, so two people who merely look alike on paper can never outweigh a real allergy. Allergies are typed, too: a confirmed anaphylaxis is treated very differently from a mild intolerance, because self-reported drug allergies are often wrong.',
        ],
        art: {
          label: 'What goes into a case',
          kind: 'table',
          head: ['Signal', 'Weight in the match'],
          rows: [
            ['Allergies, by type and severity', 'Highest'],
            ['Proposed drug and its classes', 'Highest'],
            ['Current medicines', 'Highest'],
            ['Diagnoses and drug group', 'Moderate'],
            ['Age, sex, region', 'Light'],
          ],
        },
      },
      {
        id: 'retrieval',
        spec: 'Vector search · knowledge graph · explained matches',
        title: 'Retrieval that shows its working',
        body: [
          'Similar past cases come from a vector memory, and the knowledge graph adds what it knows directly: whether a path runs from this patient’s allergies to the proposed drug’s class. Each match comes back with its parts shown separately, so the clinician sees why a case was found, not just that it was.',
          'Privacy is enforced in the search itself. A patient’s own check sees only their own history, and no search can surface one patient’s record in another’s results. If the graph is unavailable the check carries on with less evidence, rather than failing.',
        ],
        art: {
          label: 'Every match shows',
          kind: 'flow',
          rows: [
            ['Similarity', 'How closely the past case resembles this one'],
            ['Graph link', 'Whether an allergy-to-drug-class path exists for this patient'],
            ['Drug', 'Whether the same or a related drug was involved'],
            ['Diagnosis', 'How many conditions the two cases share'],
          ],
        },
      },
      {
        id: 'rules',
        spec: 'Rule-based overrides · confirmed fact or elevated score',
        title: 'Known facts, kept apart from statistics',
        body: [
          'Risk starts from what similar cases showed, with the severity of each outcome built in. Matches that agree only on demographics or only on an allergy can lower the system’s certainty, but can never create risk on their own.',
          'Hard rules sit above the statistics. If the drug’s class is contraindicated or cross-reactive for this patient, or the drug pair appears as contraindicated among about 250,000 known interaction pairs, the result is HIGH even with no similar case on record, so a dangerous combination is caught the first time it ever appears.',
        ],
        art: {
          label: 'What the clinician is told',
          kind: 'table',
          head: ['Result', 'Meaning'],
          rows: [
            ['Confirmed rule', 'A known contraindication fired: a fact, not an estimate'],
            ['Elevated score', 'Similar cases point to risk, with the evidence shown'],
            ['Low or unknown', 'Little or no evidence of risk, with how much evidence there was'],
          ],
        },
      },
      {
        id: 'agents',
        spec: 'Three scoped agents · frozen evidence · guard-railed explanations',
        title: 'Three agents, scoped by construction',
        body: [
          'One agent scores the case against all patients and is never given the patient’s identity. Another reads this patient’s own history and is never given their allergy data. They run side by side, and only the coordinator holds the full picture: the separation is built into the system, not left to convention.',
          'A third agent freezes the decision at the moment it is made, because reference data changes and a decision must never be explained later with tomorrow’s knowledge. The record is fingerprinted and anchored on-chain without slowing the answer.',
          'The written explanation is generated only from that frozen record and has to pass guard rails: no prescribing advice, no claims of certainty, never calling a drug “safe”, and never describing a high risk as low. An explanation that fails is discarded and not attributed to the model that wrote it.',
        ],
        art: {
          label: 'Who sees what',
          kind: 'flow',
          rows: [
            ['Resolve', 'Allergies, drug, diagnoses and interactions put into standard terms'],
            ['Decision', 'Scores risk across all patients; never sees who the patient is'],
            ['Context', 'Reads this patient’s history; never sees their allergies'],
            ['Evidence', 'Freezes the decision, fingerprints it and anchors it on-chain'],
          ],
        },
      },
      {
        id: 'proofs',
        spec: 'Groth16 zero-knowledge proofs · on-chain verification · ERC-721',
        title: 'Proofs that no identity left',
        body: [
          'Before a record is stored, identifying details are replaced with tokens and checked for any remaining name, birth date, phone number or patient id. Zero-knowledge proofs then show facts about the record without revealing it: that no identity is exposed, that a licensed practitioner was involved, that insurance cover exists.',
          'Every proof is verified before it is trusted, issued as a clinical credential, and verified again on-chain by a dedicated verifier, so no single party has to be taken at its word.',
          'A doctor who overrides a confirmed contraindication can still prescribe, but the prescription goes to an admin review queue: the riskiest action the platform allows is also the most visible.',
        ],
        art: {
          label: 'A record’s path to the chain',
          kind: 'flow',
          rows: [
            ['Extract', 'Clinical facts and diagnosis codes read from the upload'],
            ['De-identify', 'Every identifying field replaced with a token'],
            ['Prove', 'Zero-knowledge proof generated and verified'],
            ['Store', 'De-identified record and proof kept in decentralised storage'],
            ['Record', 'Credential issued; proof verified again on-chain'],
          ],
        },
      },
    ],
    bench: {
      title: 'The knowledge behind every check',
      note: 'Reference knowledge is drawn from RxNorm, MED-RT, PharmGKB, SNOMED CT and ICD-10-CM, and is read, never changed, when a check runs.',
      tables: [
        {
          caption: 'Knowledge base',
          head: ['Collection', 'Size'],
          rows: [
            ['Drugs', '18,464'],
            ['Drug classes', '733'],
            ['Known interaction pairs', '≈ 250,000'],
            ['Clinical records behind the graph', '300,000+'],
            ['Record types proven with zero knowledge', '4'],
          ],
        },
      ],
    },
    limits: {
      proven: [
        'Every proof is verified before use and again on-chain.',
        'Agent separation is structural: the scoring agent cannot receive a patient’s identity.',
        'Each decision is frozen and anchored at the moment it is made.',
      ],
      next: [
        'A multi-party setup ceremony for the proof system before production use.',
        'Drug-metabolism (enzyme) interactions, which the platform supports but has not yet loaded.',
        'Wider class coverage across the full drug catalogue.',
      ],
    },
  },

  /* --------------------------------------------------------------- GreenPoint */
  greenpoint: {
    lede: 'A charging platform built on open standards, and the bridge that lets an approved grid plan reach a real charger in under a second, safely and on the operator’s terms.',
    chapters: [
      {
        id: 'ocpp',
        spec: 'OCPP 1.6 · open protocol',
        title: 'Chargers on an open protocol',
        body: [
          'Every charger speaks OCPP 1.6, the open protocol most public chargers already use. Sessions start and stop through standard messages, and a grid limit reaches the charger as a standard charging profile, so any compliant charger can join without custom hardware or firmware.',
          'A grid limit is always temporary. When the event ends, or the operator says so, the limit is cleared and the charger returns to its normal rate.',
        ],
        art: {
          label: 'A grid limit, start to finish',
          kind: 'flow',
          rows: [
            ['Session', 'A driver is charging at their normal rate'],
            ['Limit sent', 'A time-bounded charging profile, never below the operator’s minimum'],
            ['Accepted', 'The charger confirms and draws less power'],
            ['Released', 'On expiry or the operator’s word, normal charging resumes'],
          ],
        },
      },
      {
        id: 'platform',
        spec: 'Real-time telemetry · geospatial search · in-app payment',
        title: 'Live data, routing and payment',
        body: [
          'Vehicles and stations stream state of charge, temperature and power to driver and operator dashboards in real time, and a temperature-aware battery model adjusts its estimates to the live weather.',
          'Drivers find nearby stations, are routed and re-routed around live availability, and pay in the app. Drivers and operators have separate roles, and the platform runs in a hardened production cloud environment with encryption throughout.',
        ],
        art: {
          label: 'What each session reports',
          kind: 'table',
          head: ['Signal', 'Used for'],
          rows: [
            ['State of charge', 'Driver range, session end'],
            ['Temperature', 'Battery model, weather adjustment'],
            ['Power draw', 'Operator view, grid flexibility'],
            ['Grid-support status', 'The driver’s banner while a limit applies'],
          ],
        },
      },
      {
        id: 'ladder',
        spec: 'Priced flexibility · exact sizing',
        title: 'A grid reserve with a price',
        body: [
          'When TRUST-Q has moved every power station it can and a line is still overloaded, opted-in charging is the next lever. It is priced so that it is always used after power stations and always before any customer is cut, and customer cuts cover only what is left.',
          'The amount of charging to slow is sized exactly from how the grid responds at each location, so no driver is slowed more than the grid actually needs. The console says plainly which part of a plan came from which method.',
        ],
        art: {
          label: 'The order of relief',
          kind: 'flow',
          rows: [
            ['1  Power stations', 'Re-dispatch first, from quantum and classical plans'],
            ['2  EV charging', 'Opted-in stations, where slowing helps most'],
            ['3  Customer cuts', 'Only what is left, only where nothing else helps'],
          ],
        },
      },
      {
        id: 'rules',
        spec: 'Two approvals · opt-in · minimums · time limits',
        title: 'Safety rules, enforced twice',
        body: [
          'Every rule is enforced both in TRUST-Q and again in GreenPoint, so a fault in one cannot override the other.',
        ],
        art: {
          label: 'Where each rule is enforced',
          kind: 'table',
          head: ['Rule', 'TRUST-Q', 'GreenPoint'],
          rows: [
            ['Opted-in stations only', 'Offers flexibility only where enabled', 'Refuses any other station'],
            ['Never below the minimum', 'Offers only what is above it', 'Raises any lower limit back to it'],
            ['People decide', 'A second approval before any charger slows', '—'],
            ['Sent once', 'One action per decision', 'Repeats are ignored'],
            ['Limited in time', '30 minutes by default', 'Never more than 2 hours'],
            ['Authenticated link', 'Signed requests only', 'Unsigned requests refused'],
          ],
        },
      },
      {
        id: 'loop',
        spec: 'Measured live · 8 October 2026',
        title: 'One decision, end to end',
        body: [
          'A real 22 kW charging session feeds a line that no power station can relieve. When a nearby line trips, the plan slows that charger to its operator’s 7 kW minimum first, and cuts customers only for what is left.',
          'Scale is stated plainly: a charger is kilowatts and a grid is megawatts, so one station relieves 15 kW of a 4 MW problem. Fleet-size scenarios are always labelled as scenarios.',
        ],
        art: {
          label: 'Measured on the live system',
          kind: 'timeline',
          rows: [
            ['Sense', '22 kW session live, reported over the quantum-keyed link'],
            ['1.0 s', 'Trip confirmed; the station’s opt-in and minimum read'],
            ['Plan', 'Power stations first, then 15 kW of charging, then the remaining cut'],
            ['Approve', 'Operator approves; a second supervisor co-signs'],
            ['0.5–0.9 s', 'Charger accepts; draw falls to 7.0 kW'],
            ['Release', 'Normal charging resumes on expiry or the operator’s word'],
          ],
        },
      },
    ],
    limits: {
      proven: [
        'A real charger accepted a grid limit 0.5–0.9 s after the second approval.',
        'Charging was never slowed below a station’s minimum, and never without two people agreeing.',
        'Classical and quantum plans are shown side by side, including when the classical one is better.',
      ],
      next: [
        'Fleet-scale trials: today one live station is scaled up as a labelled scenario.',
        'Vehicle batteries discharging back to the grid are not part of the product yet.',
      ],
    },
  },

  /* ---------------------------------------------------------------- TradeTrip */
  tradetrip: {
    lede: 'One orchestrating agent, nineteen agents that each do exactly one job, and fifty-two steps from an invoice file to a commercial invoice confirmed on-chain.',
    chapters: [
      {
        id: 'orchestrator',
        spec: 'LangGraph · reason and act',
        title: 'One orchestrator, nineteen specialists',
        body: [
          'A single orchestrating agent holds the plan for the whole trade. At each step it looks at where the trade stands, calls one specialist, reads the result and decides what comes next, including when to retry and when to stop.',
          'The specialists are deliberately small: each does exactly one job, keeps no state and holds no keys. The orchestrator gives each signing step the authority of the party who must sign it, which is what lets one system act for many parties. A new document step is one new specialist, and nothing else changes.',
        ],
        art: {
          label: 'The specialists',
          kind: 'table',
          head: ['Group', 'Count', 'Job'],
          rows: [
            ['Reading', '2', 'Read the invoice and score how sure the reading is'],
            ['Records and storage', '6', 'Look up parties, store documents, track progress, double-check data'],
            ['Signing', '10', 'One step of the trade each, signed by the right party'],
            ['Hand-off', '1', 'Stop and ask a person, with a specific reason'],
          ],
        },
      },
      {
        id: 'extraction',
        spec: 'Text extraction · OCR · confidence scoring',
        title: 'Reading the invoice is step zero',
        body: [
          'Reading the invoice is part of the pipeline, not a step in the browser. A text PDF is read directly; a scan or photo goes through OCR first. Either way, the content becomes structured trade data: invoice number and date, seller and buyer, amount and currency, items, ports of loading and discharge.',
          'A second specialist checks the result before anything touches the chain: required fields present, amounts real and non-zero, parties named, line items adding up to the stated total. When it is not confident enough, the orchestrator decides whether to proceed with a caveat, ask for a new upload or hand the trade to a person.',
        ],
        art: {
          label: 'Before anything touches the chain',
          kind: 'flow',
          rows: [
            ['Detect', 'Text PDF, scanned PDF or image'],
            ['Read', 'Direct text, or OCR for scans'],
            ['Structure', 'Invoice fields, items and ports'],
            ['Check', 'Fields, amounts and totals; a confidence score'],
            ['Record', 'Stored with its score before the trade moves on'],
          ],
        },
      },
      {
        id: 'parties',
        spec: 'Party-signed transactions · escrow · tokenised bill of lading',
        title: 'Seven transactions, each signed by its own party',
        body: [
          'First, every party is found on-chain: the seller, both banks, the shipping agency, the carrier and the port authorities. All must be found before any money moves.',
          'Then the trade runs in order. The order is created, the buyer’s payment goes into escrow, the buyer applies for the letter of credit and the bank issues it. The seller and the agency record their packing lists, the carrier issues the bill of lading as a token that stands for the cargo, and the seller closes with the commercial invoice. Amounts and references are double-checked before every financial or document step.',
        ],
        art: {
          label: 'Who signs what',
          kind: 'table',
          head: ['Step', 'Signed by', 'Then visible to'],
          rows: [
            ['Create the order', 'Buyer', 'Buyer and seller'],
            ['Apply for the letter of credit', 'Buyer', 'Issuing and advising banks'],
            ['Issue the letter of credit', 'Issuing bank', 'All parties'],
            ['Seller’s packing list', 'Seller', 'Shipping agency'],
            ['Agency’s packing list', 'Shipping agency', 'Carrier'],
            ['Bill of lading, issued as a token', 'Carrier', 'All parties'],
            ['Commercial invoice', 'Seller', 'All parties: trade complete'],
          ],
        },
      },
      {
        id: 'documents',
        spec: 'IPFS · content addressing',
        title: 'Documents that cannot be quietly changed',
        body: [
          'Every trade document is stored in decentralised storage, where a document’s address comes from its own contents, and that address is recorded on-chain. Change a single character of any document afterwards and it no longer matches its record.',
          'Each document builds on the last: vessel and container details, freight terms and product codes are added stage by stage, and every version is kept, so the record shows the whole trade, not only how it ended.',
        ],
        art: {
          label: 'Documents in a trade',
          kind: 'flow',
          rows: [
            ['Order', 'Buyer, seller, goods and amount'],
            ['Letter of credit', 'The bank’s commitment to pay'],
            ['Packing lists', 'Weights, measurements, vessel and container'],
            ['Bill of lading', 'Proof of shipment, held as a cargo token'],
            ['Commercial invoice', 'The final document of the trade'],
          ],
        },
      },
      {
        id: 'trace',
        spec: 'Stage-by-stage trace · human hand-off',
        title: 'Every trade, one traceable record',
        body: [
          'Each trade moves through a fixed sequence of stages, and every reading, check, document fingerprint and transaction lands in one record. The upload page only sends the file and watches that record, which drives the live progress view.',
          'When something genuinely cannot be resolved automatically, the trade stops with a specific reason for a person to act on, rather than guessing. Once complete, every party sees the order in its existing dashboard exactly as if it had been entered by hand.',
        ],
        art: {
          label: 'The stages of a trade',
          kind: 'flow',
          rows: [
            ['Received', 'Invoice uploaded'],
            ['Read', 'Trade data extracted and scored'],
            ['Parties found', 'All six roles confirmed on-chain'],
            ['Financed', 'Order created, letter of credit applied for and issued'],
            ['Shipped', 'Packing lists and bill of lading recorded'],
            ['Complete', 'Commercial invoice confirmed'],
            ['Needs review', 'Stopped for a person, with the reason'],
          ],
        },
      },
    ],
    limits: {
      proven: [
        'One invoice upload runs all 52 steps and confirms seven transactions on-chain.',
        'The finished order appears in every party’s existing dashboard, unchanged.',
        'Low-confidence readings and failed checks stop the trade before it reaches the chain.',
      ],
      next: [
        'Two human moments stay by design: physical inspection by the port authority, and the bank’s release of funds.',
      ],
    },
  },
}
