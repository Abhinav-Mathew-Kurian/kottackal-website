# CryptoScan technical documentation

Dev site: https://client-indol-delta-10.vercel.app/

As of 2026-12-14.

## Overview

CryptoScan is Kottackal's free cryptographic discovery and post-quantum readiness scanner, live at `/cryptoscan` on the Kottackal website. It finds where an organisation uses cryptography, rates each use against the NIST post-quantum standards (FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA) and says what to change first.

It has two scanners and one shared rule set:

- **Website or API scan** (server side): non-invasive TLS handshakes against a public HTTPS endpoint, plus passive web security checks of what the site shows every visitor.
- **Code repository scan** (in the browser): reads a ZIP, a folder or a public GitHub repository and finds algorithms, crypto libraries, keys and certificates. Source code never leaves the user's machine.

Every scan produces an inventory of findings, A+ to F grades, a JSON and PDF report, a shareable link that stores nothing on a server, and (for websites) a live embeddable badge.

**What it deliberately does not do:** no attack payloads, no port scanning, no brute forcing, no probing for hidden files, and no storage of scan results. Active testing is planned separately as Phase B and needs proof of domain ownership (see Roadmap).

| Item | Value |
| --- | --- |
| Page | `/cryptoscan` (old `/cryptomap` links redirect) |
| Shared report | `/cryptoscan/r#<report>` |
| Scan API | `POST /api/cryptoscan-tls` |
| Badge API | `GET /api/cryptoscan-badge?host=` |
| CLI | `node tools/cryptoscan/cryptoscan.mjs` |
| Runtime | Node 24 (OpenSSL 3.5) on Vercel; React/Vite front end |
| Cost to users | Free, no sign-up |

## Architecture

The code scanner runs entirely in the browser. Only website scans and badges touch the server, and they make only read-only connections to public addresses.

```
┌─ In the visitor's browser ──────────────────────────────┐
│  CryptoScan page               Code scanner             │      GitHub
│  /cryptoscan, React SPA        ZIP, folder or GitHub ───┼──▶   api.github.com (tree)
│  forms, results, grades        scanCode.js, x509.js     │      raw.githubusercontent.com
│  JSON, PDF, share links        code never leaves        │
└──────────┬──────────────────────────────────────────────┘
           │ POST target
┌─ Vercel functions (Node 24) ────────────────────────────┐
│  /api/cryptoscan-tls           /api/cryptoscan-badge ◀──┼──  Other websites
│  TLS scan + web checks         TLS scan only, A+..F     │    (embed the badge)
│  same origin, consent          SVG, 24 h cache          │
└──────────┬───────────────────────────┬──────────────────┘
           │ handshakes, GETs, lookups │ handshakes
┌─ Public internet, read-only ────────────────────────────┐
│  Target endpoint     Public DNS             Cert logs   │
│  ~40 TLS handshakes  SPF, DMARC, CAA        Cert Spotter│
│  home page,          DNSSEC via             then crt.sh │
│  security.txt        Cloudflare DoH                     │
└─────────────────────────────────────────────────────────┘
Shared core: rules.js, grade.js, x509.js — used by the page, both scanners, both functions and the CLI
```

| Path | Role |
| --- | --- |
| `client/src/pages/CryptoScan.jsx` | Page: tabs, forms, results, grades, filters, share view |
| `client/src/components/CryptoScanBand.jsx` | Home-page band with algorithm checker |
| `client/src/cryptoscan/rules.js` | Algorithm catalogue, statuses, priority, OID tables |
| `client/src/cryptoscan/x509.js` | DER parser for certificates, CSRs, public and private key headers, OpenSSH keys |
| `client/src/cryptoscan/scanCode.js` | Code patterns, manifests, PEM and SSH parsing |
| `client/src/cryptoscan/sources.js` | ZIP, folder and GitHub readers |
| `client/src/cryptoscan/tlsScan.node.js` | TLS handshake scanner and SSRF guard |
| `client/src/cryptoscan/webScan.node.js` | Passive web, DNS and certificate-log checks |
| `client/src/cryptoscan/estateScan.node.js` | Edge-network detection, own-server and mail-server post-quantum checks |
| `client/src/cryptoscan/grade.js` | Grades and badge SVG |
| `client/src/cryptoscan/report.js`, `share.js` | JSON/PDF reports and share links |
| `client/api/cryptoscan-tls.js`, `cryptoscan-badge.js` | Vercel function handlers |
| `server/index.js` | Express server mounting the same handlers |
| `tools/cryptoscan/cryptoscan.mjs` | Command-line scanner |

## Website and API scanner (TLS)

The TLS scanner (`tlsScan.node.js`) learns an endpoint's cryptography by making ordinary TLS handshakes, each offering exactly one option, and closing them as soon as they complete. It sends no HTTP requests itself. A full scan makes about 40 handshakes and finishes inside a 22-second budget.

### Input and resolution

1. `parseTarget` accepts `example.com`, `https://example.com/path` or `example.com:8443`. Only `https` is allowed, with no username or password in the URL.
2. The port must be one of 443, 8443, 4443, 4433, 9443 or 10443.
3. Names ending in `localhost`, `local`, `internal`, `intranet`, `lan`, `home`, `corp`, `localdomain` or `home.arpa` are refused as private.
4. `resolvePublic` looks the name up once, keeps only public addresses, and pins one (IPv4 preferred). Every handshake goes to that pinned address, so DNS rebinding cannot redirect later connections.

### The handshake sequence

1. **Default handshake** with the certificate chain requested (7 s timeout). On `ECONNRESET` it waits 600 ms and retries once. If that still fails, it retries permissively (`minVersion TLSv1`, `ALL:@SECLEVEL=0`) so legacy-only servers can still be graded.
2. **Protocol versions:** one handshake each for TLS 1.0, 1.1, 1.2 and 1.3, pinned to that version only.
3. **Key exchange groups:** one TLS 1.3 handshake per group, offering only that group via `ecdhCurve`. This is needed because Node's `getEphemeralKeyInfo` returns nothing on TLS 1.3.
4. **Cipher suites:** 26 TLS 1.2 suites and 3 TLS 1.3 suites, one per handshake.
5. Steps 2 to 4 run through a pool of 6 concurrent handshakes, 5 s each, cut off when less than 800 ms of budget is left.

| Group tested | Rated as |
| --- | --- |
| X25519MLKEM768 | Post-quantum hybrid (PQC) |
| SecP256r1MLKEM768 | Post-quantum hybrid (PQC) |
| X25519 | Quantum-vulnerable (Review if a PQ group is also offered) |
| P-256, P-384, P-521 | Quantum-vulnerable ECDH (Review if PQ offered) |
| ffdhe2048 | Quantum-vulnerable finite-field DH (Review if PQ offered) |

When the server offers a post-quantum group, its classical groups are downgraded from Vulnerable to Review: they remain for older clients, and PQ-capable clients negotiate the hybrid. If TLS 1.3 works but both ML-KEM groups are refused, a "No post-quantum key exchange" finding is added. A group the scanner's own OpenSSL cannot offer is left out rather than reported as unsupported.

### Cipher suite rating

- 3DES or RC4: Weak.
- Static RSA key transport (no ECDHE/DHE): Weak, no forward secrecy.
- CBC mode: Review; AEAD (GCM, ChaCha20-Poly1305) is preferred.
- AES-128: Reduced margin (Grover halves effective strength). AES-256 and ChaCha20: Resistant.

### Certificates

The chain from the default handshake is walked leaf to root and each certificate is parsed by CryptoScan's own DER parser (`x509.js`). For each it records subject, issuer, validity dates, signature algorithm, SHA-256 fingerprint, key type, size and curve (and up to 12 SANs on the leaf).

- RSA under 2048 bits: Weak. RSA and ECDSA keys: Quantum-vulnerable, rated Medium because certificate keys only sign and are not exposed to harvest-now-decrypt-later.
- MD5 or SHA-1 signatures on a non-root certificate: Weak.
- Leaf expired: Weak. Expiring within 30 days: Review.
- Chain not publicly trusted: flagged with the validation error.

The result also carries the negotiated protocol and cipher, supported protocols, groups and suites, and scan duration. TLS finding ids are numbered `CM-0001` upward.

## Passive web checks (Phase A)

The web checker (`webScan.node.js`) runs alongside the TLS scan and reads only what the site already shows every visitor: the home page, its headers and cookies, `/.well-known/security.txt`, the site's own script files, public DNS and public certificate-transparency logs. It sends no attack payloads and does not guess hidden paths. Web finding ids are `CW-0001` upward.

### How requests are made

- Each GET resolves the host with `resolvePublic`, pins that address, and sends `Host` and SNI for the real name. Ports allowed: 80, 443, 8080, 8443.
- Redirects are followed by hand, up to 5 hops, and every hop is resolved and checked again.
- User-Agent: `KottackalCryptoScan/1.0 (+passive security check)`. Bodies are capped at 1.5 MB (home page), 400 KB (scripts), 50 KB (security.txt).
- Five lookups run in parallel: the HTTPS home page, plain `http://host/`, security.txt, DNS policy records and certificate logs.

### Bot walls and platform domains

- If the home page returns HTTP 400 or above, or contains a challenge page ("security checkpoint", "just a moment...", captcha), it is treated as walled. Header, cookie, page and library checks are skipped and one "Home page not readable" Review finding explains why, so a bot wall is never graded as the real site.
- Hostnames on shared platforms (`vercel.app`, `netlify.app`, `github.io`, `pages.dev`, `herokuapp.com` and about 20 more) skip DNS and certificate-log checks, because those records belong to the platform.

### Checks performed

| Area | Check | Weak when | Review when | Passes when |
| --- | --- | --- | --- | --- |
| Header | Strict-Transport-Security | Missing | max-age under 6 months | max-age 6 months or more |
| Header | Content-Security-Policy | | Missing, or unsafe-inline / unsafe-eval / wildcard script sources | Present without unsafe script sources |
| Header | Clickjacking (X-Frame-Options or frame-ancestors) | | Neither present | Either present |
| Header | X-Content-Type-Options | | Not nosniff | nosniff |
| Header | Referrer-Policy | | Missing or unsafe-url | Present and safe |
| Header | Permissions-Policy | | Missing | Present |
| Header | Server, X-Powered-By, X-AspNet(Mvc)-Version | | Contains a version number | |
| Cookie | Secure, HttpOnly, SameSite | Session-like cookie missing Secure or HttpOnly | Any flag missing | All three set |
| Redirect | Plain HTTP on port 80 | Served without redirect to HTTPS | | Redirects to HTTPS, or port 80 closed |
| Page | Mixed content | Scripts, styles or frames over http:// | Images or media over http:// | None |
| Library | Front-end library versions | Known CVE or end of life | | Version not affected |
| DNS | SPF | Missing (domain has MX) or ends +all/?all | Missing (no MX) | Ends -all or ~all |
| DNS | DMARC | Missing (domain has MX) | Missing (no MX) or p=none | p=quarantine or p=reject |
| DNS | CAA | | Missing | Present |
| DNS | DNSSEC | | Not validated | Validated (AD flag from Cloudflare DoH) |
| Subdomains | Certificate-transparency hostnames | | Names like dev, staging, admin, jenkins, grafana, vpn | No risky names |
| Policy | security.txt (RFC 9116) | | Missing or expired | Present with Contact |

Cookie values are never recorded: evidence shows `name=[…]` and the attributes only. Session-like names match `sess`, `sid`, `auth`, `token`, `login`, `jwt`, `connect.` and `csrf`.

### Library fingerprints

Versions are read from the page HTML, script URLs, and the first 4 KB of up to 6 same-host script files.

| Library | Flagged when | Reason |
| --- | --- | --- |
| jQuery | Below 3.5.0 | XSS, CVE-2020-11022 and CVE-2020-11023 |
| jQuery UI | Below 1.13.0 | XSS, CVE-2021-41182, -41183, -41184 |
| Bootstrap | Below 3.4.1, or 4.x below 4.3.1 | XSS in data attributes, CVE-2019-8331 |
| AngularJS | Any 1.x | End of life December 2021 |
| Lodash | Below 4.17.21 | Command injection, CVE-2021-23337 |
| Moment.js | Below 2.29.4 | ReDoS, CVE-2022-31129 |
| Handlebars | Below 4.7.7 | Remote code execution, CVE-2021-23369 |
| Vue 2 | Any 2.x | End of life 31 December 2023 |

### DNS and subdomains

DNS checks run on the registrable domain (`apexOf`, which knows two-level public suffixes such as `.co.in`, `.bank.in`, `.gov.in`, `.co.uk` and `.nhs.uk`; a bare public suffix is never treated as one organisation, so DNS, certificate-log and own-server checks are skipped for it). Subdomains come from Cert Spotter first and crt.sh as a fallback, capped at 300 names; the list is shown in the results.

## Beyond the edge: CDN, own servers, mail servers

A site behind a CDN or hosting platform answers with the provider's TLS stack. Cloudflare, Akamai, Fastly, Google, Microsoft and Vercel all enable `X25519MLKEM768` by default, so the endpoint result alone credits the provider, not the company. `estateScan.node.js` adds three things, all under the same passive line as the rest of the scanner: only names the domain publishes (DNS, certificate logs) and only ordinary handshakes.

**Edge network.** Named from the scanned page's response headers (`cf-ray`, `x-amz-cf-id`, Akamai and Fastly cache headers, `x-vercel-id`, `x-nf-request-id`, `x-azure-ref`, `x-iinfo`, `x-sucuri-id` and others), else from the DNS alias chain, Cloudflare/Fastly/Vercel published address ranges, or reverse DNS (`akamaitechnologies.com`, `cloudfront.net`, `1e100.net`). Reported as a Review finding ("Served through …") and as a note on the post-quantum result.

**Own servers.** Up to 30 certificate-log hostnames are resolved, key names first (`api.`, `vpn.`, `portal.`, `mail.`, `login.` …). Names behind a CDN or platform (same detection as above) are counted, not tested. Of the rest, up to 6 distinct addresses get the post-quantum handshake on port 443 (`X25519MLKEM768` only, then an ordinary handshake to record what is offered instead).

**Mail servers.** The first two MX hosts by preference. Port 25 with `EHLO` + `STARTTLS` first; many networks (including most cloud functions) block outbound 25, so the same host's submission ports 465 (implicit TLS) and 587 (STARTTLS) are tried next and the port is shown. A host that cannot be reached is marked "not reachable from the scanner", never failed. Hosted mail (Google Workspace, Microsoft 365, Zoho, mgovcloud, Proofpoint, Mimecast …) is labelled so the result is credited to the provider. A server that answers but offers no `STARTTLS` is Weak.

Origin discovery (finding the address a CDN hides) is deliberately not done: it would help attackers bypass the CDN's protections. Checking an origin belongs behind ownership verification (Phase B).

These findings have `source: "estate"` and IDs `CE-nnnn`. They appear in the findings table and the "Beyond the edge" panel but do not change the endpoint grade, which stays a grade of the scanned endpoint.

## Code repository scanner

The code scanner (`scanCode.js`) is a set of pure functions: give it a file path and its text, get findings back. It runs entirely in the visitor's browser, so source code is never uploaded. The CLI runs the same functions in Node.

### Sources (`sources.js`)

| Source | How it is read | Limits |
| --- | --- | --- |
| ZIP archive | Own ZIP reader: finds the central directory (ZIP64 aware), inflates only wanted files with `DecompressionStream('deflate-raw')` | Stored and deflate entries; a single top folder is stripped from paths |
| Folder | `<input webkitdirectory>` or dropped files, read with `File.text()` | Whatever the browser exposes |
| Public GitHub repo | `api.github.com` for metadata and one recursive tree listing, then each file from `raw.githubusercontent.com` pinned to the commit SHA, 12 files prefetched ahead | 1,500 files; private repos and anonymous rate limits return a message suggesting ZIP upload |

Accepted GitHub input: `owner/name`, `https://github.com/owner/name`, or a `/tree/<branch>` URL.

### File selection (`wantFile`)

- About 90 source, config, key and manifest extensions, plus named files such as `Dockerfile`, `go.mod`, `Cargo.toml`, `pom.xml`, `package.json`, `nginx.conf`, `id_rsa`, `authorized_keys`.
- Skipped: `node_modules`, `.git`, `dist`, `build`, `target`, `vendor`, virtualenvs, `.next`, `coverage` and similar; lockfiles; minified `.min.js/.css`; files over 1 MB; binary files.
- Path decides confidence: documentation (`.md`, `.rst`, `.txt`) gives Potential/Low; config files promote a named algorithm to Confirmed; test paths (`test`, `spec`, `fixtures`, `examples`, `vectors`, `samples`, `mocks`) lower confidence to Medium and mark committed private keys as Potential.

### What it detects

1. **PEM blocks.** Certificates, CSRs, public keys, RSA public keys, DH parameters and private keys are decoded and parsed by `x509.js` for key type, size and curve. Private keys are reported with algorithm and size only; the secret bytes are never read out. Encrypted private keys are noted as passphrase-protected. Certificates also get signature and expiry checks. An unparseable block becomes an Unclassified Review finding.
2. **OpenSSH public keys** (`ssh-rsa`, `ssh-ed25519`, `ssh-dss`, ECDSA and security-key types), decoded for key size.
3. **67 code and configuration patterns** across Java, Python, Node.js, Go, C/OpenSSL, .NET, Rust, Ruby, PHP and Web Crypto. A *call* (the code invokes the algorithm) is Confirmed; a *name* (e.g. a JWT `RS256` string) is Potential.
4. **Dependency manifests** in 8 ecosystems: `package.json`, `requirements*.txt` / `Pipfile` / `pyproject.toml` / `setup.py`, `go.mod`, `Cargo.toml`, `pom.xml` / `build.gradle`, `Gemfile` / `.gemspec`, `composer.json`, `.csproj`. Known crypto libraries become Dependency findings; post-quantum capable ones (e.g. `@noble/post-quantum`, `liboqs-python`, `cloudflare/circl`, `aws-lc-rs`, `ml-kem`, BouncyCastle `bcprov-jdk18on`) are rated PQC; `pycrypto` is flagged as unmaintained.

| Pattern family | Examples matched |
| --- | --- |
| RSA | `KeyPairGenerator.getInstance("RSA")`, `rsa.generate_private_key`, `generateKeyPair('rsa')`, `rsa.EncryptOAEP`, `RSA_generate_key_ex`, `RSA.Create()` |
| ECDSA / ECC | `SHA256withECDSA`, `ec.ECDSA`, `ecdsa.Sign`, curves `secp256r1`, `P-384`, JWT `ES256` |
| Key exchange | `createECDH`, `KeyAgreement "ECDH"`, `ecdh.X25519()`, `crypto_box_keypair`, `createDiffieHellman` |
| Signatures | Ed25519/Ed448, DSA |
| Symmetric | AES-128/192/256 modes, ChaCha20-Poly1305, 3DES, DES, RC4, ECB mode |
| Hashes | MD5 and SHA-1 calls in each language |
| Post-quantum | X25519MLKEM768, ML-KEM, ML-DSA, SLH-DSA, FN-DSA; pre-standard Kyber, Dilithium, SPHINCS+ flagged for migration |
| TLS config | nginx `ssl_protocols`, Apache `SSLProtocol`, old `minVersion`, old versions in Python/Java/Go, weak cipher strings, hybrid groups configured |
| Verification off | `InsecureSkipVerify: true`, `rejectUnauthorized: false`, `verify=False`, `CERT_NONE`, `NODE_TLS_REJECT_UNAUTHORIZED=0` |

### Noise control

- One finding per algorithm per line, at most 3 hits of the same pattern per file, at most 200 pattern findings per file.
- Lines over 2,000 characters are skipped.
- Evidence is redacted: runs of 40+ base64-like characters become `[…]`, lines are capped at 180 characters.
- Progress is reported every 25 files, and the scan can be cancelled.

## Classification model

Every scanner emits findings in one shape (`rules.js` → `finding()`), so the page, reports, grades and CLI treat them the same way.

**Fields:** `id`, `source` (tls, web, repository), `location`, `asset`, `algorithm`, `algo`, `detail`, `role`, `keySize`, `curve`, `certificate`, `evidence`, `method`, `classification`, `confidence`, `status`, `priority`, `recommendation`.

### Status, worst first

| Status | Meaning | Examples |
| --- | --- | --- |
| Weak today | Unsafe against classical attacks now | MD5, SHA-1, DES, 3DES, RC4, ECB, DSA, RSA < 2048, TLS 1.0/1.1, static RSA key transport, verification disabled, private key in source, expired certificate |
| Quantum-vulnerable | Breakable by a large quantum computer (Shor) | RSA, ECDSA, ECDH, EdDSA, X25519, finite-field DH |
| Reduced margin | Grover's search halves effective strength | AES-128 |
| Review | Needs a human look | TLS 1.2, CBC suites, AES of unknown size, pre-standard PQ names, most web checks |
| Quantum-resistant | Safe against known quantum attacks | AES-192/256, ChaCha20-Poly1305, SHA-256/384/512, TLS 1.3 |
| Post-quantum | A NIST PQC standard | ML-KEM, ML-DSA, SLH-DSA, FN-DSA, X25519MLKEM768, PQ-capable libraries |
| Passed | A web check that passed | HSTS present, DMARC enforced |

### Classification and confidence

| Classification | When |
| --- | --- |
| Confirmed use | A handshake proved it, a key or certificate was parsed, or code calls the algorithm |
| Potential use | Only named (string, docs, JWT name), or a private key in a test path |
| Dependency | A crypto library in a manifest; presence does not prove use |
| Unclassified | A PEM block that could not be parsed |

Confidence is High for handshakes, parsed keys and calls in production code; Medium for test paths, named references and dependencies; Low for documentation.

### Priority

1. Weak: **High**, or Medium if only Potential.
2. Quantum-vulnerable and Confirmed: **High** for key exchange or encryption (ECDH, X25519, DH, RSA not on a certificate, signature or SSH key), because recorded traffic can be decrypted later. **Medium** for signature and certificate keys.
3. Quantum-vulnerable but not Confirmed: Low.
4. Reduced margin or Review: Low.
5. Resistant, Post-quantum, Passed: None.

The catalogue in `rules.js` holds 44 entries, each with a name, role, default status and a migration recommendation naming the FIPS standard to move to. It also maps public-key, curve and signature OIDs (including ML-KEM 512/768/1024, ML-DSA 44/65/87 and the SLH-DSA range).

## Grades

`grade.js` turns findings into A+ to F grades. A website scan shows post-quantum readiness and web security side by side; a code scan shows one grade. Every grade lists its reasons and the points each cost.

Bands: 100 = A+, 90+ = A, 75+ = B, 60+ = C, 45+ = D, below 45 = F. A cap can only lower a grade.

### Post-quantum readiness of an endpoint (`gradeTls`)

| Condition | Effect |
| --- | --- |
| No post-quantum key exchange | −30 and capped at B |
| TLS 1.3 not offered | −15 |
| TLS 1.0 or 1.1 accepted | −20 |
| 3DES or RC4 suites accepted | −25 |
| Static-RSA suites | −8 |
| CBC-mode suites | −2 |
| Certificate key under 2048 bits | −30 |
| Certificate signed with SHA-1 or MD5 | −30 |
| Certificate expires within 30 days | −5 |
| Certificate expired or not publicly trusted | Capped at F |

Only an endpoint offering an ML-KEM hybrid group can reach A or A+. Own-server and mail-server findings (`source: "estate"`) are excluded.

### Post-quantum readiness of code (`gradeRepo`)

Only Confirmed findings count.

| Condition | Effect |
| --- | --- |
| Private key committed to source | Capped at D |
| Each weak use (except the key itself) | −10, up to −40 |
| Each quantum-vulnerable key exchange or encryption use | −5, up to −30 |
| Each quantum-vulnerable signature or key use | −3, up to −15 |
| Post-quantum algorithms in use | +10 (max 100) |
| Quantum-vulnerable use and no post-quantum use | Capped at B |

### Web security (`gradeWeb`)

| Condition | Effect |
| --- | --- |
| Each weak web finding (first 4) | −15 |
| Each Review item | −3, up to −24 |
| "Home page not readable" / "Shared platform domain" | No deduction; explained in reasons |

### Reference results

| Target | PQ readiness | Web security |
| --- | --- | --- |
| Kottackal site (Vercel deployment) | A+ (X25519MLKEM768) | |
| Cloudflare | A | |
| Google | C | |
| GitHub | C (no PQ key exchange) | B |
| example.com | | D |
| Test fixture repository with committed keys | F | |

## Reports, share links and badge

None of these store anything on Kottackal's servers.

- **JSON** (`report.js` → `buildReport`): `{ tool, version, generatedAt, scan, grades, summary, statusLegend, classificationLegend, standards, inventory, disclaimer }`, saved as `cryptoscan-<target>-<date>.json`.
- **PDF**: `printPdf` adds the `cm-print` class and opens the print dialog; print styles hide controls and render a findings table.
- **Share links** (`share.js`): the report travels in the URL `#fragment`, which browsers never send to a server.
  1. Findings are packed into compact rows; catalogue text is rebuilt on open.
  2. JSON is compressed with `deflate-raw` and base64url-encoded into `/cryptoscan/r#<data>`.
  3. Over 60,000 characters, evidence is dropped from safe and dependency findings, then the list is trimmed to the highest priorities; the page says how many are shown.
  4. Links expire 30 days after the scan; expired or damaged links show a clear message.
  Typical links are 3,000 to 5,000 characters. Old `/cryptomap/r#…` links redirect.
- **Live badge**: `GET /api/cryptoscan-badge?host=example.com` returns an SVG "CryptoScan | PQ readiness <grade>", coloured by grade, from a fresh TLS scan cached 24 h (function + CDN `s-maxage=86400`), with `Cross-Origin-Resource-Policy: cross-origin`. Snippet offered to site owners:

```html
<a href="https://<site>/cryptoscan?scan=example.com"><img src="https://<site>/api/cryptoscan-badge?host=example.com" alt="CryptoScan post-quantum readiness grade for example.com" height="22"></a>
```

Errors return a grey badge: "invalid host", "unavailable" or "try later".

## API reference and limits

Both endpoints are Vercel functions in `client/api/` with `maxDuration: 30`; `server/index.js` mounts the same handlers for local development.

### POST /api/cryptoscan-tls

```json
{ "target": "example.com", "consent": true }
```

Checks in order: POST, `Content-Type: application/json`, body ≤ 2 KB, same-origin `Origin`, `consent === true`, valid target; then cache, rate limit, scan. TLS and web checks run in parallel; the own-server and mail checks start alongside and use the web checks' hostname list, all within a 25 s deadline. Findings are merged.

Response: `target`, `host`, `port`, `address`, `scannedAt`, `durationMs`, `negotiated`, `trusted`, `protocols`, `groups`, `suites`, `certificates`, `findings`, `web` (`finalUrl`, `status`, `redirects`, `subdomains`), `estate` (`edge`, `own`: `considered`, `resolved`, `onEdge`, `checked`; `mail`: `total`, `servers`), and `cached: true` when served from cache.

| Status | `error` | Meaning |
| --- | --- | --- |
| 405 | method | Not POST |
| 415 | type | Not JSON |
| 413 | size | Body over 2 KB |
| 403 | origin | Cross-origin request |
| 422 | consent | Authorisation box not ticked |
| 422 | invalid, port, private, dns | Bad, non-HTTPS-port, private or unresolvable target |
| 429 | rate | Over the per-IP limit |
| 502 | timeout, connect | No TLS handshake possible |
| 500 | scan | Unexpected failure |

### GET /api/cryptoscan-badge?host=

Returns `image/svg+xml` in every case, including errors. Accepts GET and HEAD.

### Limits

| Limit | Scan API | Badge API |
| --- | --- | --- |
| Requests per IP per 10 minutes | 8 | 30 |
| Result cache per host:port | 5 minutes | 24 hours (plus CDN) |
| Concurrent scans of one target | Shared job | Shared job |
| TLS time budget | 22 s | 22 s |
| Function timeout | 30 s | 30 s |

Rate-limit and cache state live in function memory, per instance. Extra origins can be allowed with `ALLOWED_ORIGINS` (comma-separated). In development, localhost origins are accepted.

## Security and privacy design

### SSRF protection

- **Public addresses only.** Separate IPv4 and IPv6 `net.BlockList`s block loopback, RFC 1918, carrier-grade NAT, link-local (including the 169.254.169.254 metadata address), documentation, benchmark, multicast and reserved ranges, IPv4-mapped IPv6, NAT64, 6to4, Teredo, unique-local and link-local IPv6. They are kept apart because Node otherwise matches every IPv4 address against the IPv4-mapped range.
- **Filter, then pin.** DNS answers are filtered to public addresses and one is pinned for every connection of the request, defeating DNS rebinding.
- **Ports.** TLS: 443, 8443, 4443, 4433, 9443, 10443. Web GETs: 80, 443, 8080, 8443.
- **Redirects** followed manually, up to 5, re-checking each hop.
- **Private names** (`localhost`, `.internal`, `.corp`, `.lan`, `.home.arpa`…) refused before lookup.

### Abuse controls

- Same-origin only, JSON only, 2 KB body cap.
- Explicit authorisation checkbox sent as `consent: true`.
- Per-IP rate limits, per-target cache, one shared job per target.
- Hard time budget and short per-handshake timeouts.
- No attack payloads, path guessing or port sweeps. Active testing waits for ownership verification (Phase B).

### Privacy

- Website scan results are not stored or logged; they sit in function memory for 5 minutes (24 h for badge grades) only to absorb repeats.
- Code never leaves the browser; GitHub fetches go straight from the browser to GitHub.
- Share links carry the report in the URL fragment.
- Private key contents are never read; cookie values are never recorded; long base64 runs are redacted.

### Site headers

The CSP `connect-src` allows `https://api.github.com` and `https://raw.githubusercontent.com` for repository scans. The four copies of the security headers (`client/vercel.json`, `client/public/_headers`, `server/security-headers.json`, the meta tag in `client/vite.config.js`) are kept identical. The badge route has its own rule (CORP cross-origin, minimal CSP) so it can be embedded elsewhere.

## CLI usage

```bash
# scan a repository or folder
node tools/cryptoscan/cryptoscan.mjs ./my-repo

# scan a public endpoint (TLS + passive web checks)
node tools/cryptoscan/cryptoscan.mjs --tls example.com
node tools/cryptoscan/cryptoscan.mjs --tls api.example.com:8443

# options
#   --json report.json   write the full JSON report
#   --all                also list resistant, post-quantum and passed findings
```

Output: a header line (target, address, protocols, trust, groups, or files scanned), one coloured line per finding sorted worst first, a status summary, every applicable grade with reasons, and the disclaimer. The folder walk skips symlinks and `node_modules`, `.git`, `dist`, `build`, `target`, `vendor` and virtualenvs. Exit code 2 means the endpoint could not be scanned.

## Testing done and known behaviour

All features were tested end to end in Chromium (Playwright) and through the API and CLI before each push, with no console errors.

| Area | What was verified |
| --- | --- |
| TLS scan | Cloudflare and Google negotiate the PQ hybrid; GitHub does not; the Kottackal Vercel deployment negotiates X25519MLKEM768 and grades A+ |
| Legacy servers | badssl.com legacy test hosts handled by retry and permissive fallback |
| SSRF | Private IPs, metadata address, private-only names, disallowed ports, cross-origin and missing consent all refused |
| Code scan | ZIP, folder and GitHub; pyca/cryptography produced 1,143 findings |
| Reports | JSON, PDF, share links of 3,000–5,000 characters, damaged and expired links |
| Badge | SVG served, grade colours, embed snippet |
| Layout | Desktop and mobile, including the badge panel |
| Rename | `/cryptomap` and `/cryptomap/r#…` redirect to `/cryptoscan`, keeping prefill and shared report |

### Known behaviour

- **Bot protection.** Sites behind a bot wall (including Vercel's Security Checkpoint) are detected; page checks are skipped and explained. The TLS grade is unaffected.
- **Badge behind a firewall.** If the host's firewall challenges `/api/cryptoscan-badge`, embedded badges will not load elsewhere; the path needs a firewall exemption.
- **Per-instance limits.** Rate limits and caches are approximate across function instances.
- **Third-party sources.** Subdomains depend on Cert Spotter / crt.sh and DNSSEC on Cloudflare DoH; if they are down, those checks are skipped.
- **Indicative results.** Findings do not replace a full security audit; every report carries this disclaimer.
- **Consent wording.** The checkbox still says the scan makes "no requests to the application", which predates the passive web checks. It should be updated.

## Roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| MVP | TLS scanner, code scanner, inventory, PQC classification, JSON/PDF | Live |
| Stage 1 | A+ to F grades, share links, live badge | Live |
| Phase A | Passive web checks and web security grade | Live |
| Rename | CryptoMap → CryptoScan, old links redirect | Built, ready to push |
| Phase B | Active scanning with ownership verification | Planned |
| Domain switch | Dev deployment → kottackal.com | January 2027 |

### Phase B plan

1. **Ownership first.** Control is proved with a DNS TXT record or a `/.well-known/` file holding a one-time token. Active tests never run on a consent checkbox alone.
2. **Separate host.** Active tooling runs on an Oracle Cloud Always Free ARM VM, away from the website's functions. Kottackal must create the account.
3. **Off until ready.** The website keeps Phase A only until the VM, acceptable-use position and verification flow are in place.

### Domain switch

The site stays on the Vercel dev deployment until January 2027, then moves to kottackal.com (currently parked). Badge and share links will then use the new domain, and the badge path will need its firewall exemption on the production project.
