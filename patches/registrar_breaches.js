// ---------- registrars with a recent, publicly confirmed breach ----------
// Shared by the scanner and the monitor (injected into both by patches/apply_fixes.py).
// Only breaches confirmed by the registrar itself or credible press, each with its source.
// A domain is flagged for FLAG_DAYS after disclosure: long enough to rotate credentials, not forever.
// Match: IANA registrar id from RDAP first, then whole words of the registrar name (RDAP fn / WHOIS "Registrar:").
const REGISTRAR_BREACH_FLAG_DAYS = 180;
const REGISTRAR_BREACHES = [
  { id: "easydns-2026-11", name: "easyDNS", ianaIds: ["469"], words: ["easydns"], breached: "2026-11-25", disclosed: "2026-11-27",
    summary: "easyDNS disclosed a breach on 27 Nov 2026: attackers got into its systems on 25 Nov and copied customer data.",
    leaked: "names, emails, addresses, phone numbers, limited billing data (card last 4 and expiry), unsalted easyMail password hashes, and AWS keys customers stored for easyRoute53. easyDNS says control panel passwords and API keys were not exposed.",
    source: "https://easydns.com/blog/2026/11/27/easydns-data-breach/",
    extra: "If you stored an AWS key for easyRoute53, rotate it. Change any easyMail password." },
  { id: "internetx-2026-12", name: "InterNetX", ianaIds: ["151"], words: ["internetx"], breached: "2026-12-05", disclosed: "2026-12-07",
    summary: "InterNetX (AutoDNS) disclosed unauthorized access to its systems on 7 Dec 2026; attackers changed DNS records of individual customers.",
    leaked: "DNS records of individual customers were manipulated (a brief change was reversed). All transfer auth codes were reset as a precaution.",
    source: "https://domainnamewire.com/2026/12/07/internetx-reports-security-breach-goes-into-lockdown-mode/",
    extra: "Compare your zone in AutoDNS with your own records, and treat any auth code issued before the reset as void." },
  { id: "dominiospt-2026-12", name: "Dominios.pt", ianaIds: [], words: ["dominios pt"], breached: "2026-12-14", disclosed: "2026-12-22",
    summary: "Dominios.pt confirmed on 22 Dec 2026 that customer data was accessed and taken in an incident detected on 14 Dec.",
    leaked: "Customer Area usernames and (protected) passwords, plus names, emails, addresses, phone numbers, company names and support tickets sent since 21 Oct. All passwords and 2FA were reset.",
    source: "https://www.rtp.pt/noticias/economia/tecnologica-dominiospt-alvo-de-ciberataque-que-acede-a-dados-pessoais-de-clientes_n1787254",
    extra: "Set a new unique password and re-enrol 2FA from the official site; Dominios.pt never asks for passwords or codes by email, phone or SMS." },
  { id: "above-2026-12", name: "Above.com", ianaIds: ["940"], words: ["above com"], breached: "2026-12-15", disclosed: "2026-12-22",
    summary: "Above.com disclosed on 22 Dec 2026 that an attacker got into customer databases (found 15 Dec).",
    leaked: "payment card numbers (encrypted, but the attacker likely got the key), contact details, emails, IP addresses and account balances. Passwords were force-reset and API keys are being replaced.",
    source: "https://domainnamewire.com/2026/12/22/above-com-hacked-credit-card-numbers-stolen/",
    extra: "Treat the card on file as compromised and replace it. Replace any Above.com API key." },
  { id: "megazone-hostingkr-2026-12", name: "Megazone (HOSTING.KR)", ianaIds: ["1489"], words: ["megazone", "hosting kr", "hostingkr"], breached: "2026-12-17", disclosed: "2026-12-21",
    summary: "Megazone's HOSTING.KR disclosed on 21 Dec 2026 that customer data leaked after unauthorized access on 17 Dec (press reports followed on 22 Dec).",
    leaked: "names, emails and domain names of some customers who had applied to change a domain's owner or admin contact (the attacker abused an account-change lookup API). Megazone says phone numbers, account numbers and passwords were not exposed; the number of customers affected was not disclosed.",
    source: "https://help.hosting.kr/hc/ko/articles/65611878527129",
    extra: "Expect fake HOSTING.KR emails about expiry, renewal payment or ownership checks that name your domain; sign in only at hosting.kr directly, and confirm the domain lock is on." },
];
const REGISTRAR_BREACH_STEPS = [
  "Change the registrar account password and turn on 2FA (a hardware key if offered); sign out other sessions and remove unknown users and API keys.",
  "Confirm the domain still has its registrar lock / transfer lock (clientTransferProhibited) and that no transfer is pending.",
  "Check that your nameservers and DS (DNSSEC) records are the ones you set, and watch for changes.",
  "Expect phishing that uses the leaked contact details: the registrar won't ask for passwords or codes.",
  "If the account controls a high-value domain, consider moving it to a registrar that offers Registry Lock.",
];
// -> null, or { ...breach, registrar, ianaId, until, advice[] } while the flag window is open
function registrarBreach(registrar, ianaId, now = Date.now()) {
  const id = ianaId == null ? "" : String(ianaId).trim(), name = String(registrar || "");
  if (!id && !name) return null;
  // names are compared as whole lowercase words ("Above.com Pty Ltd." -> " above com pty ltd "), never as URLs
  const norm = " " + name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const b = REGISTRAR_BREACHES.find(x => (id && x.ianaIds.includes(id)) || (name && x.words.some(w => norm.includes(" " + w + " "))));
  if (!b) return null;
  const until = Date.parse(b.disclosed + "T00:00:00Z") + REGISTRAR_BREACH_FLAG_DAYS * 864e5;
  if (now > until) return null;
  const { words, ianaIds, ...pub } = b;
  return { ...pub, registrar: name || b.name, ianaId: id || null, until: new Date(until).toISOString().slice(0, 10), advice: [...REGISTRAR_BREACH_STEPS, b.extra] };
}
