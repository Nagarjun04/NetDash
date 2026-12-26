const CFG = {
  refreshMins: 3,
  vpnKeywords: [
    "vpn",
    "mullvad",
    "nord",
    "proton",
    "expressvpn",
    "surfshark",
    "m247",
    "datacamp",
    "cyberghost",
    "private internet",
    "pia",
    "windscribe",
    "ipvanish",
    "tunnelbear",
    "hide.me",
    "hosting",
    "digitalocean",
    "linode",
    "vultr",
    "ovh",
    "amazon",
    "choopa",
    "leaseweb",
    "quadranet"
  ],
  knownDns: ["cloudflare", "google", "quad9", "opendns", "cisco", "adguard", "nextdns"],
  alertOnVpnDrop: true,
  fontSize: 9,
};

const G = new Color("#00ff41"),
  DIM = new Color("#2e8b3e"),
  RED = new Color("#ff4d4d");
const AMB = new Color("#ffb000"),
  CYN = new Color("#35e0d0");
const mono = (s, bold) =>
  bold ? Font.boldMonospacedSystemFont(s) : Font.regularMonospacedSystemFont(s);

const fm = FileManager.local();
const dir = fm.documentsDirectory();
const P = n => fm.joinPath(dir, n);

const readJSON = n => {
  try {
    return fm.fileExists(P(n)) ? JSON.parse(fm.readString(P(n))) : null;
  } catch (e) {
    return null;
  }
};

const writeJSON = (n, o) => fm.writeString(P(n), JSON.stringify(o));

const STATE = "netdash_state.json",
  BASE = "netdash_baseline.json",
  SHORT = "netdash_shortcut.json",
  SPEED = "netdash_speed.json";

async function getJSON(url, t = 4) {
  try {
    const r = new Request(url);
    r.timeoutInterval = t;
    return await r.loadJSON();
  } catch (e) {
    return null;
  }
}

async function getText(url, t = 4) {
  try {
    const r = new Request(url);
    r.timeoutInterval = t;
    return await r.loadString();
  } catch (e) {
    return null;
  }
}

const parseTrace = t => {
  const o = {};
  (t || "").split("\n").forEach(l => {
    const i = l.indexOf("=");
    if (i > 0) o[l.slice(0, i)] = l.slice(i + 1).trim();
  });
  return o;
};

const ageStr = ms => {
  const m = Math.round(ms / 60000);
  return m < 60 ? m + "m" : m < 1440 ? Math.round(m / 60) + "h" : Math.round(m / 1440) + "d";
};

const cut = (s, n) => {
  s = String(s || "");
  return s.length > n ? s.slice(0, n - 1) + "~" : s;
};

const shortV6 = ip => {
  if (!ip || !ip.includes(":")) return ip || "?";
  const p = ip.split(":");
  return p.slice(0, 2).join(":") + "::" + p[p.length - 1];
};

async function collect(prev) {
  const d = { ts: Date.now() };
  const tracePromise = (async () => {
    const t = Date.now();
    const x = await getText("https://cloudflare.com/cdn-cgi/trace", 4);
    return { x, ms: Date.now() - t };
  })();

  const [tr, edns, v6, portal] = await Promise.all([
    tracePromise,
    getJSON("http://edns.ip-api.com/json", 4),
    getText("https://api64.ipify.org", 3),
    getText("http://captive.apple.com/hotspot-detect.html", 3),
  ]);

  d.trace = parseTrace(tr.x);
  d.latency = tr.x ? tr.ms : null;
  d.ip = d.trace.ip || null;
  d.dnsIp = edns && edns.dns ? edns.dns.ip : null;
  d.v6 = v6 && v6.includes(":") ? v6.trim() : null;
  d.portal = portal === null ? null : portal.includes("Success");

  const needGeo = d.ip && !(prev && prev.ip === d.ip && prev.org);
  const needDns = d.dnsIp && !(prev && prev.dnsIp === d.dnsIp && prev.dnsOrg !== undefined);
  const [info, di] = await Promise.all([
    needGeo ? getJSON("https://ipinfo.io/" + d.ip + "/json", 4) : null,
    needDns ? getJSON("https://ipinfo.io/" + d.dnsIp + "/json", 4) : null,
  ]);

  if (needGeo) {
    d.city = info ? info.city : "";
    d.region = info ? info.region : "";
    d.country = info ? info.country : d.trace.loc;
    d.org = info ? (info.org || "") : "";
  } else if (d.ip) {
    d.city = prev.city;
    d.region = prev.region;
    d.country = prev.country;
    d.org = prev.org;
  }

  d.asn = ((d.org || "").match(/^AS\d+/) || [""])[0];
  d.dnsOrg = needDns ? (di ? (di.org || "") : "") : (prev ? prev.dnsOrg : "");
  return d;
}

function analyze(d, base, sh) {
  const out = {};
  const org = (d.org || "").toLowerCase();
  let score = 0;
  const why = [];

  if (CFG.vpnKeywords.some(k => org.includes(k))) {
    score += 2;
    why.push("VPN/hosting ASN");
  }

  const warp = d.trace && d.trace.warp;
  if (warp === "on" || warp === "plus") {
    score += 3;
    why.push("WARP on");
  }

  if (base) {
    if (base.asn && d.asn && base.asn !== d.asn) {
      score += 2;
      why.push("ASN != home");
    }
    if (base.country && d.country && base.country !== d.country) {
      score += 1;
      why.push("country != home");
    }
  }

  if (sh && sh.vpn === true) {
    score += 3;
    why.push("shortcut says VPN");
  }

  const vpnOn = score >= 2;
  out.vpnOn = vpnOn;
  out.vpn = vpnOn ? { t: "ON", c: G } : { t: base ? "OFF" : "OFF?", c: base ? AMB : DIM };
  out.vpnWhy = why.join(", ");

  const checks = [];

  if (d.portal === null) checks.push({ n: "portal", s: "warn", m: "check failed" });
  else
    checks.push({
      n: "portal",
      s: d.portal ? "ok" : "fail",
      m: d.portal ? "no captive portal" : "captive portal/MITM?"
    });

  checks.push({
    n: "https",
    s: d.latency === null ? "fail" : "ok",
    m: d.latency === null ? "egress blocked" : "tls egress ok"
  });

  const dorg = (d.dnsOrg || "").toLowerCase();
  const pub = CFG.knownDns.some(k => dorg.includes(k));
  out.dnsTag = d.dnsIp ? (pub ? "public" : (dorg && dorg === org ? "own-net" : "isp")) : "?";

  if (vpnOn && base && base.dnsOrg && d.dnsOrg === base.dnsOrg && d.dnsOrg !== d.org)
    checks.push({ n: "dns", s: "fail", m: "DNS LEAK (home ISP resolver)" });
  else
    checks.push({
      n: "dns",
      s: d.dnsIp ? "ok" : "warn",
      m: d.dnsIp ? "resolver " + out.dnsTag : "unknown"
    });

  if (d.v6 && vpnOn) checks.push({ n: "ipv6", s: "warn", m: "IPv6 exposed under VPN" });
  else checks.push({ n: "ipv6", s: "ok", m: d.v6 ? "v6 present" : "no v6" });

  if (d.latency > 500) checks.push({ n: "lat", s: "warn", m: "high latency" });
  if (!vpnOn && sh && base && base.ssid && sh.ssid && sh.ssid !== base.ssid)
    checks.push({ n: "wifi", s: "warn", m: "untrusted Wi-Fi, no VPN" });

  out.checks = checks;
  const lvl = checks.some(c => c.s === "fail")
    ? "RISK"
    : checks.some(c => c.s === "warn")
      ? "CAUTION"
      : "SECURE";
  out.sec = { t: lvl, c: lvl === "SECURE" ? G : lvl === "CAUTION" ? AMB : RED };

  if (sh) {
    const age = Date.now() - sh.ts;
    out.stale = age > 6 * 3600e3;
    out.ssid = sh.ssid || "";
    out.type = sh.type || (sh.ssid ? "wifi" : "cell");
    out.lan = sh.localIP || "";
    if (out.type === "wifi" && sh.localIP && /^\d+\.\d+\.\d+\.\d+$/.test(sh.localIP))
      out.gw = sh.localIP.split(".").slice(0, 3).join(".") + ".1";
    out.age = Math.round(age / 60000);
  }

  return out;
}

function spark(arr) {
  const v = (arr || []).filter(x => x > 0);
  if (!v.length) return "";

  const mx = Math.max(...v),
    mn = Math.min(...v),
    ch = "▁▂▃▄▅▆▇█";

  return arr
    .map(x => x <= 0 ? "x" : ch[Math.min(7, Math.floor((x - mn) / ((mx - mn) || 1) * 7))])
    .join("");
}

function row(st, size, k, v, c) {
  const h = st.addStack();
  h.layoutHorizontally();
  h.spacing = 0;

  const kt = h.addText(k.padEnd(3) + " ");
  kt.font = mono(size, true);
  kt.textColor = DIM;
  kt.lineLimit = 1;

  const vt = h.addText(String(v));
  vt.font = mono(size);
  vt.textColor = c || G;
  vt.lineLimit = 1;
  vt.minimumScaleFactor = 0.8;
}

function buildWidget(d, a) {
  const size = CFG.fontSize;
  const w = new ListWidget();

  const g = new LinearGradient();
  g.colors = [new Color("#030603"), new Color("#0a140a")];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.setPadding(8, 10, 8, 10);
  w.refreshAfterDate = new Date(Date.now() + CFG.refreshMins * 60000);

  const hd = w.addStack();
  hd.layoutHorizontally();
  hd.centerAlignContent();

  const t1 = hd.addText(d.offline ? "root@net:~$ OFFLINE" : "root@net:~$ netstat --live");
  t1.font = mono(size + 0.5, true);
  t1.textColor = d.offline ? RED : G;
  t1.lineLimit = 1;
  hd.addSpacer();

  const clock =
    new Date(d.ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }) +
    (d.cached ? " cache" : "") +
    (a.age != null ? " sc:" + ageStr(a.age * 60000) : "");
  const t2 = hd.addText(clock);
  t2.font = mono(size - 1);
  t2.textColor = DIM;
  t2.lineLimit = 1;
  w.addSpacer(5);

  if (d.offline) {
    const t = w.addText("no route to host");
    t.font = mono(size);
    t.textColor = RED;
    return w;
  }

  const cols = w.addStack();
  cols.layoutHorizontally();
  cols.spacing = 12;

  const L = cols.addStack();
  L.layoutVertically();
  L.spacing = 2;

  const R = cols.addStack();
  R.layoutVertically();
  R.spacing = 2;

  const spd = readJSON(SPEED);
  const loc = [d.city, d.country].filter(Boolean).join(", ") || "?";
  const isp = (d.org || "?").replace(/^AS\d+\s*/, "");
  const v6txt = !d.v6 ? "none" : d.v6 === d.ip ? "= PUB" : shortV6(d.v6);

  row(L, size, "PUB", cut(shortV6(d.ip), 24), CYN);
  row(L, size, "V6", v6txt, d.v6 && a.vpnOn ? AMB : G);
  row(L, size, "ISP", cut(isp, 24), G);
  row(L, size, "LOC", cut(loc, 24), G);
  row(L, size, "DNS", cut((d.dnsIp || "?") + " (" + a.dnsTag + ")", 24), G);
  row(
    L,
    size,
    "IP",
    "same " + ageStr(Date.now() - (d.ipSince || d.ts)) + " (" + (d.ipChanges || 0) + "chg)",
    DIM
  );

  row(R, size, "VPN", a.vpn.t, a.vpn.c);
  row(R, size, "SEC", a.sec.t, a.sec.c);

  if (a.type) {
    row(
      R,
      size,
      "NET",
      cut(a.type === "wifi" ? "WIFI " + a.ssid : "CELLULAR", 19),
      a.stale ? AMB : G
    );
    if (a.gw) row(R, size, "GW", a.gw + " ~", G);
    if (a.lan) row(R, size, "LAN", a.lan, G);
  } else row(R, size, "NET", "? (shortcut)", DIM);

  row(
    R,
    size,
    "LAT",
    (d.latency ? d.latency + "ms " : "timeout ") + spark((d.hist || []).slice(-8)),
    !d.latency || d.latency > 500 ? AMB : G
  );

  if (spd) row(R, size, "SPD", spd.mbps + "Mbps " + ageStr(Date.now() - spd.ts), DIM);

  w.addSpacer();

  const cs = w.addStack();
  cs.layoutHorizontally();
  cs.spacing = 7;

  const lab = cs.addText("chk:");
  lab.font = mono(size - 1, true);
  lab.textColor = DIM;

  a.checks.forEach(c => {
    const col = c.s === "ok" ? G : c.s === "warn" ? AMB : RED;
    const sym = c.s === "ok" ? "+" : c.s === "warn" ? "!" : "x";
    const x = cs.addText(sym + c.n);
    x.font = mono(size - 1);
    x.textColor = col;
    x.lineLimit = 1;
  });

  return w;
}

async function notify(title, body) {
  try {
    const n = new Notification();
    n.title = title;
    n.body = body;
    await n.schedule();
  } catch (e) {}
}

async function speedTest() {
  const t = Date.now();
  const r = new Request("https://speed.cloudflare.com/__down?bytes=5000000");
  r.timeoutInterval = 20;

  try {
    await r.load();
    const secs = (Date.now() - t) / 1000;
    const mbps = Math.round(5000000 * 8 / secs / 1e6 * 10) / 10;
    writeJSON(SPEED, { mbps, ts: Date.now() });
    return mbps;
  } catch (e) {
    return null;
  }
}

async function main() {
  const sp = args.shortcutParameter;
  if (sp) {
    try {
      const o = typeof sp === "string" ? JSON.parse(sp) : sp;
      o.ts = Date.now();
      writeJSON(SHORT, o);
    } catch (e) {
      console.log("bad shortcut parameter: " + e);
    }
    Script.complete();
    return;
  }

  const prev = readJSON(STATE);
  let d = await collect(prev);
  const base = readJSON(BASE),
    sh = readJSON(SHORT);
  let a;

  if (!d.ip) {
    if (prev) {
      d = prev;
      d.cached = true;
    } else d = { offline: true, ts: Date.now() };
    a = d.offline ? {} : analyze(d, base, sh);
  } else {
    d.ipSince = prev && prev.ip === d.ip ? (prev.ipSince || d.ts) : d.ts;
    d.ipChanges =
      (prev ? prev.ipChanges || 0 : 0) + (prev && prev.ip && prev.ip !== d.ip ? 1 : 0);
    a = analyze(d, base, sh);
    d.hist = ((prev && prev.hist) || []).concat([d.latency || 0]).slice(-20);
    d.vpnOn = a.vpnOn;

    if (CFG.alertOnVpnDrop && prev && prev.vpnOn === true && !a.vpnOn)
      await notify("VPN dropped", "Real IP exposed: " + d.ip + " (" + (d.org || "") + ")");

    if (prev && prev.ip && prev.ip !== d.ip && a.vpnOn)
      await notify("IP changed", prev.ip + " -> " + d.ip);

    writeJSON(STATE, d);
  }

  if (config.runsInWidget) {
    Script.setWidget(buildWidget(d, a));
  } else {
    const al = new Alert();
    al.title = "NetDash";
    al.message = d.offline
      ? "offline"
      : "VPN: " + a.vpn.t + " | SEC: " + a.sec.t + "\nPUB: " + d.ip + "\nDNS: " + d.dnsIp;

    [
      "Preview widget",
      "Set home baseline (VPN OFF!)",
      "Run speed test (~5MB)",
      "Shortcut setup help"
    ].forEach(x => al.addAction(x));
    al.addCancelAction("Close");

    const i = await al.presentAlert();
    if (i === 0) await buildWidget(d, a).presentMedium();

    if (i === 1) {
      writeJSON(BASE, {
        asn: d.asn,
        country: d.country,
        dnsOrg: d.dnsOrg,
        ssid: sh ? sh.ssid : "",
        ts: Date.now()
      });
      const ok = new Alert();
      ok.title = "Baseline saved";
      ok.message = "Home ASN: " + d.asn + "\nDNS: " + d.dnsOrg;
      ok.addAction("OK");
      await ok.present();
    }

    if (i === 2) {
      const m = await speedTest();
      const ok = new Alert();
      ok.title = "Speed";
      ok.message = m ? m + " Mbps (saved to widget)" : "test failed";
      ok.addAction("OK");
      await ok.present();
    }

    if (i === 3) {
      const h = new Alert();
      h.title = "Shortcut setup";
      h.message =
        "Shortcuts > Automation > Wi-Fi (connected):\n1. Get Network Details (Network Name)\n2. Get IP Address (Local, IPv4)\n3. Text: {\"ssid\":\"<name>\",\"localIP\":\"<ip>\",\"type\":\"wifi\"}\n4. Run Script > NetDash, Parameter = that Text.\nWidgets then show SSID, LAN IP and gateway guess.";
      h.addAction("OK");
      await h.present();
    }
  }
}

await main();
Script.complete();
