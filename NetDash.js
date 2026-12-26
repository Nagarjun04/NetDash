const CFG = {
  refreshMins: 3,
  theme: "glyph",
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
    "quadranet",
    "hetzner",
    "cloudflare",
    "wireguard",
    "tailscale",
    "warp",
    "fastly"
  ],
  knownDns: [
    "cloudflare",
    "google",
    "quad9",
    "opendns",
    "cisco",
    "adguard",
    "nextdns",
    "control d",
    "mullvad"
  ],
  alertOnVpnDrop: true,
  alertOnIpChange: true,
  alertOnPortal: true,
  alertCooldownMins: 15,
  maxHistory: 24,
  maxLog: 20,
  speedBytes: 5000000,
  tapUrl: "",
};

const THEMES = {
  glyph: {
    bgTop: "#050505",
    bgBot: "#0d0d0d",
    card: "#121212",
    border: "#262626",
    borderHi: "#484848",
    fg: "#f4f4f4",
    dim: "#737373",
    mute: "#363636",
    ok: "#00e676",
    warn: "#ffb300",
    bad: "#ff2e2e",
    accent: "#ffffff",
  },
  mono: {
    bgTop: "#000000",
    bgBot: "#0a0a0a",
    card: "#111111",
    border: "#2b2b2b",
    borderHi: "#5e5e5e",
    fg: "#ffffff",
    dim: "#808080",
    mute: "#2e2e2e",
    ok: "#ffffff",
    warn: "#d4d4d4",
    bad: "#ff2e2e",
    accent: "#ffffff",
  },
  matrix: {
    bgTop: "#020502",
    bgBot: "#081208",
    card: "#0a160a",
    border: "#19381d",
    borderHi: "#2e8b3e",
    fg: "#00ff41",
    dim: "#2e8b3e",
    mute: "#102813",
    ok: "#00ff41",
    warn: "#ffb000",
    bad: "#ff4d4d",
    accent: "#35e0d0",
  },
};

const T = THEMES[CFG.theme] || THEMES.glyph;
const C = hex => new Color(hex);
const mono = (s, bold) =>
  bold ? Font.boldMonospacedSystemFont(s) : Font.regularMonospacedSystemFont(s);
const sans = (s, bold) => bold ? Font.semiboldSystemFont(s) : Font.regularSystemFont(s);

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

const writeJSON = (n, o) => {
  try {
    fm.writeString(P(n), JSON.stringify(o));
  } catch (e) {}
};

const delFile = n => {
  try {
    if (fm.fileExists(P(n))) fm.remove(P(n));
  } catch (e) {}
};

const F = {
  STATE: "netdash_state.json",
  BASE: "netdash_baseline.json",
  SHORT: "netdash_shortcut.json",
  SPEED: "netdash_speed.json",
  LOG: "netdash_log.json",
  ALERTS: "netdash_alerts.json",
};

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
    if (i > 0) o[l.slice(0, i).trim()] = l.slice(i + 1).trim();
  });
  return o;
};

const ageStr = ms => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return s + "s";
  const m = Math.round(s / 60);
  if (m < 60) return m + "m";
  const h = Math.round(m / 60);
  return h < 48 ? h + "h" : Math.round(h / 24) + "d";
};

const cut = (s, n) => {
  s = String(s || "");
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
};

const shortIP = ip => {
  if (!ip) return "?";
  if (!ip.includes(":")) return ip;
  const p = ip.split(":").filter(Boolean);
  return p.length <= 3 ? ip : p[0] + ":" + p[1] + "…" + p[p.length - 1];
};

const timeHHMM = ts =>
  new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

function addGlyph(stack, symbolName, fallbackChar, size, color) {
  const sym = SFSymbol.named(symbolName);
  if (sym) {
    sym.applyFont(Font.systemFont(size, "medium"));
    const img = stack.addImage(sym.image);
    img.tintColor = C(color);
    img.imageSize = new Size(size, size);
    return img;
  }
  const t = stack.addText(fallbackChar);
  t.font = mono(size, true);
  t.textColor = C(color);
  t.lineLimit = 1;
  return t;
}

function logEvent(type, detail) {
  const log = readJSON(F.LOG) || [];
  log.unshift({ ts: Date.now(), type, detail });
  writeJSON(F.LOG, log.slice(0, CFG.maxLog));
}

async function notifyOnce(key, title, body) {
  const alerts = readJSON(F.ALERTS) || {};
  const last = alerts[key] || 0;
  if (Date.now() - last < CFG.alertCooldownMins * 60000) return;
  try {
    const n = new Notification();
    n.title = title;
    n.body = body;
    await n.schedule();
    alerts[key] = Date.now();
    writeJSON(F.ALERTS, alerts);
  } catch (e) {}
}

async function collect(prev) {
  const d = { ts: Date.now() };
  const traceP = (async () => {
    const t0 = Date.now();
    const x = await getText("https://cloudflare.com/cdn-cgi/trace", 4);
    return { x, ms: Date.now() - t0 };
  })();

  const [tr, edns, v6, portal] = await Promise.all([
    traceP,
    getJSON("http://edns.ip-api.com/json", 4),
    getText("https://api64.ipify.org", 3),
    getText("http://captive.apple.com/hotspot-detect.html", 3),
  ]);

  d.trace = parseTrace(tr.x);
  d.latency = tr.x ? tr.ms : null;
  d.ip = d.trace.ip || null;
  d.colo = d.trace.colo || "";
  d.tls = d.trace.tls || "";
  d.http = d.trace.http || "";
  d.warp = d.trace.warp || "off";
  d.dnsIp = edns && edns.dns ? edns.dns.ip : null;
  d.ednsGeo = edns && edns.dns ? edns.dns.geo || "" : "";
  d.v6 = v6 && v6.includes(":") ? v6.trim() : null;
  d.portal = portal === null ? null : portal.includes("Success");

  const needGeo = d.ip && !(prev && prev.ip === d.ip && prev.org);
  const needDns = d.dnsIp && !(prev && prev.dnsIp === d.dnsIp && prev.dnsOrg);

  const [info, di] = await Promise.all([
    needGeo ? getJSON("https://ipinfo.io/" + d.ip + "/json", 4) : null,
    needDns ? getJSON("https://ipinfo.io/" + d.dnsIp + "/json", 4) : null,
  ]);

  if (needGeo && info && !info.error) {
    d.city = info.city || "";
    d.region = info.region || "";
    d.country = info.country || d.trace.loc || "";
    d.org = info.org || "";
  } else if (prev && prev.ip === d.ip) {
    d.city = prev.city || "";
    d.region = prev.region || "";
    d.country = prev.country || d.trace.loc || "";
    d.org = prev.org || "";
  } else {
    d.city = "";
    d.region = "";
    d.country = d.trace.loc || "";
    d.org = "";
  }

  d.asn = ((d.org || "").match(/^AS\d+/) || [""])[0];

  if (needDns && di && !di.error) {
    d.dnsOrg = di.org || d.ednsGeo || "";
  } else if (prev && prev.dnsIp === d.dnsIp) {
    d.dnsOrg = prev.dnsOrg || d.ednsGeo || "";
  } else {
    d.dnsOrg = d.ednsGeo || "";
  }

  return d;
}

function latencyStats(hist) {
  const v = (hist || []).filter(x => x > 0);
  if (!v.length) return { min: 0, avg: 0, max: 0, jitter: 0, loss: 0 };
  const min = Math.min(...v);
  const max = Math.max(...v);
  const avg = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
  let jSum = 0;
  for (let i = 1; i < v.length; i++) jSum += Math.abs(v[i] - v[i - 1]);
  const jitter = v.length > 1 ? Math.round(jSum / (v.length - 1)) : 0;
  const total = (hist || []).length;
  const fails = total - v.length;
  const loss = total ? Math.round((fails / total) * 100) : 0;
  return { min, avg, max, jitter, loss };
}

function analyze(d, base, sh) {
  const out = {};
  const org = (d.org || "").toLowerCase();
  let score = 0;
  const why = [];

  if (d.warp === "on" || d.warp === "plus") {
    score += 3;
    why.push("WARP " + d.warp);
  }
  if (CFG.vpnKeywords.some(k => org.includes(k))) {
    score += 2;
    why.push("VPN/hosting ASN");
  }
  if (base) {
    if (base.asn && d.asn && base.asn !== d.asn) {
      score += 2;
      why.push("ASN ≠ home");
    }
    if (base.country && d.country && base.country !== d.country) {
      score += 1;
      why.push("country ≠ home");
    }
  }
  if (sh && sh.vpn === true) {
    score += 3;
    why.push("Shortcut VPN");
  }

  const vpnOn = score >= 2;
  out.vpnOn = vpnOn;
  out.vpnWhy = why.join(" · ") || "direct";
  out.vpn = vpnOn
    ? { label: "ON", col: T.ok, sym: "shield.fill" }
    : { label: base ? "OFF" : "OFF?", col: base ? T.warn : T.dim, sym: "shield.slash" };

  const checks = [];
  if (d.portal === null) checks.push({ n: "PRT", full: "Portal", s: "warn", m: "check failed" });
  else
    checks.push({
      n: "PRT",
      full: "Portal",
      s: d.portal ? "ok" : "fail",
      m: d.portal ? "clean" : "captive/MITM?"
    });

  checks.push({
    n: "TLS",
    full: "HTTPS",
    s: d.latency === null ? "fail" : "ok",
    m: d.latency === null ? "egress blocked" : (d.tls || "ok"),
  });

  const dorg = (d.dnsOrg || "").toLowerCase();
  const isPubDns = CFG.knownDns.some(k => dorg.includes(k));
  out.dnsTag = d.dnsIp ? (isPubDns ? "pub" : (dorg && org && dorg === org ? "own" : "isp")) : "?";

  if (vpnOn && base && base.dnsOrg && d.dnsOrg && d.dnsOrg === base.dnsOrg && d.dnsOrg !== d.org) {
    checks.push({ n: "DNS", full: "DNS", s: "fail", m: "LEAK (home ISP)" });
  } else {
    checks.push({
      n: "DNS",
      full: "DNS",
      s: d.dnsIp ? "ok" : "warn",
      m: d.dnsIp ? out.dnsTag : "unknown"
    });
  }

  if (d.v6 && vpnOn) checks.push({ n: "V6", full: "IPv6", s: "warn", m: "exposed on VPN" });
  else checks.push({ n: "V6", full: "IPv6", s: "ok", m: d.v6 ? "present" : "off" });

  if (d.latency && d.latency > 450)
    checks.push({ n: "LAT", full: "Latency", s: "warn", m: d.latency + "ms high" });
  else if (!d.latency) checks.push({ n: "LAT", full: "Latency", s: "fail", m: "timeout" });

  if (!vpnOn && sh && base && base.ssid && sh.ssid && sh.ssid !== base.ssid) {
    checks.push({ n: "WIF", full: "Wi-Fi", s: "warn", m: "untrusted, no VPN" });
  }

  out.checks = checks;

  const fails = checks.filter(c => c.s === "fail").length;
  const warns = checks.filter(c => c.s === "warn").length;
  const lvl = fails > 0 ? "RISK" : warns > 0 ? "WARN" : "SAFE";
  out.sec = {
    label: lvl,
    col: lvl === "SAFE" ? T.ok : lvl === "WARN" ? T.warn : T.bad,
    sym:
      lvl === "SAFE"
        ? "lock.fill"
        : lvl === "WARN"
          ? "exclamationmark.triangle.fill"
          : "xmark.shield.fill",
  };

  if (sh) {
    const age = Date.now() - sh.ts;
    out.stale = age > 6 * 3600e3;
    out.ssid = sh.ssid || "";
    out.type = sh.type || (sh.ssid ? "wifi" : "cell");
    out.lan = sh.localIP || sh.ip || "";
    if (out.type === "wifi" && out.lan && /^\d+\.\d+\.\d+\.\d+$/.test(out.lan)) {
      out.gw = out.lan.split(".").slice(0, 3).join(".") + ".1";
    }
    out.scAge = age;
  }

  out.stats = latencyStats(d.hist);
  return out;
}

function drawGlyphBars(hist, width, height, cols, rows) {
  const dc = new DrawContext();
  dc.size = new Size(width, height);
  dc.opaque = false;
  dc.respectScreenScale = true;

  const samples = (hist || []).slice(-cols);
  while (samples.length < cols) samples.unshift(null);

  const valid = samples.filter(v => v !== null && v > 0);
  const maxV = valid.length ? Math.max(...valid, 120) : 120;
  const gapX = width / cols;
  const gapY = height / rows;
  const dotSize = Math.max(2, Math.min(gapX, gapY) * 0.62);

  for (let i = 0; i < cols; i++) {
    const v = samples[i];
    let lit = 0;
    let color = T.mute;
    if (v === null) {
      lit = 0;
    } else if (v <= 0) {
      lit = rows;
      color = T.bad;
    } else {
      lit = Math.max(1, Math.min(rows, Math.round((v / maxV) * rows)));
      color = v > 450 ? T.bad : v > 220 ? T.warn : T.fg;
    }

    const x = i * gapX + (gapX - dotSize) / 2;
    for (let r = 0; r < rows; r++) {
      const y = (rows - 1 - r) * gapY + (gapY - dotSize) / 2;
      const isLit = v !== null && r < lit;
      if (v <= 0 && v !== null) {
        dc.setFillColor(C(r === 0 ? T.bad : T.mute));
      } else {
        dc.setFillColor(C(isLit ? color : T.mute));
      }
      dc.fillEllipse(new Rect(x, y, dotSize, dotSize));
    }
  }
  return dc.getImage();
}

function drawStatusDot(color, size) {
  const dc = new DrawContext();
  dc.size = new Size(size, size);
  dc.opaque = false;
  dc.respectScreenScale = true;
  dc.setFillColor(C(color));
  dc.fillEllipse(new Rect(size * 0.15, size * 0.15, size * 0.7, size * 0.7));
  return dc.getImage();
}

function makePill(parent, symName, fallback, label, color, opts = {}) {
  const p = parent.addStack();
  p.layoutHorizontally();
  p.centerAlignContent();
  p.spacing = 3;
  p.backgroundColor = C(T.card);
  p.borderColor = C(opts.border || T.border);
  p.borderWidth = 0.8;
  p.cornerRadius = opts.radius || 6;
  p.setPadding(opts.pv || 2.5, opts.ph || 5.5, opts.pv || 2.5, opts.ph || 5.5);

  if (symName) addGlyph(p, symName, fallback, opts.iconSize || 8.5, color);
  const t = p.addText(String(label));
  t.font = mono(opts.fontSize || 8.5, opts.bold !== false);
  t.textColor = C(color);
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.75;
  return p;
}

function glyphRow(parent, symName, fallback, value, opts = {}) {
  const r = parent.addStack();
  r.layoutHorizontally();
  r.centerAlignContent();
  r.spacing = 5;

  addGlyph(r, symName, fallback, opts.iconSize || 9, opts.iconCol || T.dim);
  const vt = r.addText(String(value));
  vt.font = mono(opts.fontSize || 9, !!opts.bold);
  vt.textColor = C(opts.col || T.fg);
  vt.lineLimit = 1;
  vt.minimumScaleFactor = 0.7;

  if (opts.tag) {
    r.addSpacer(2);
    const tg = r.addText(opts.tag);
    tg.font = mono((opts.fontSize || 9) - 1.5, false);
    tg.textColor = C(opts.tagCol || T.dim);
    tg.lineLimit = 1;
  }
  return r;
}

function makeCard(parent, pad = [7, 8, 7, 8]) {
  const c = parent.addStack();
  c.layoutVertically();
  c.backgroundColor = C(T.card);
  c.borderColor = C(T.border);
  c.borderWidth = 0.8;
  c.cornerRadius = 9;
  c.setPadding(pad[0], pad[1], pad[2], pad[3]);
  return c;
}

function applyBg(w) {
  const g = new LinearGradient();
  g.colors = [C(T.bgTop), C(T.bgBot)];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.refreshAfterDate = new Date(Date.now() + CFG.refreshMins * 60000);
  if (CFG.tapUrl) w.url = CFG.tapUrl;
}

function buildSmall(d, a) {
  const w = new ListWidget();
  applyBg(w);
  w.setPadding(10, 11, 10, 11);

  const hd = w.addStack();
  hd.layoutHorizontally();
  hd.centerAlignContent();
  const dot = hd.addImage(drawStatusDot(d.offline ? T.bad : a.sec.col, 8));
  dot.imageSize = new Size(8, 8);
  hd.addSpacer(4);
  const title = hd.addText(d.offline ? "OFFLINE" : "GLYPH");
  title.font = mono(9, true);
  title.textColor = C(T.fg);
  hd.addSpacer();
  const tm = hd.addText(timeHHMM(d.ts));
  tm.font = mono(8);
  tm.textColor = C(T.dim);
  w.addSpacer(6);

  if (d.offline) {
    glyphRow(w, "wifi.slash", "✕", "no route", { col: T.bad, iconCol: T.bad });
    return w;
  }

  const pills = w.addStack();
  pills.layoutHorizontally();
  pills.spacing = 4;
  makePill(pills, a.vpn.sym, "◈", a.vpn.label, a.vpn.col, { iconSize: 8, fontSize: 8 });
  makePill(pills, a.sec.sym, "◉", a.sec.label, a.sec.col, { iconSize: 8, fontSize: 8 });
  w.addSpacer(7);

  glyphRow(w, "globe", "◎", cut(shortIP(d.ip), 15), { fontSize: 9, bold: true });
  w.addSpacer(3);
  const isp = (d.org || "?").replace(/^AS\d+\s*/, "");
  glyphRow(w, "building.2", "▪", cut(isp, 15), { fontSize: 8, col: T.dim });
  w.addSpacer(6);

  const latBar = w.addStack();
  latBar.layoutHorizontally();
  latBar.centerAlignContent();
  const img = latBar.addImage(drawGlyphBars(d.hist, 78, 20, 12, 4));
  img.imageSize = new Size(78, 20);
  latBar.addSpacer();
  const ms = latBar.addText(d.latency ? d.latency + "ms" : "ERR");
  ms.font = mono(8.5, true);
  ms.textColor = C(!d.latency || d.latency > 450 ? T.bad : d.latency > 220 ? T.warn : T.fg);
  w.addSpacer(6);

  const cs = w.addStack();
  cs.layoutHorizontally();
  cs.spacing = 4;
  a.checks.slice(0, 4).forEach(c => {
    const col = c.s === "ok" ? T.ok : c.s === "warn" ? T.warn : T.bad;
    const ch = cs.addStack();
    ch.layoutHorizontally();
    ch.centerAlignContent();
    ch.spacing = 2;
    const dImg = ch.addImage(drawStatusDot(col, 5));
    dImg.imageSize = new Size(5, 5);
    const tx = ch.addText(c.n);
    tx.font = mono(7, true);
    tx.textColor = C(col);
    tx.lineLimit = 1;
  });
  return w;
}

function buildMedium(d, a) {
  const w = new ListWidget();
  applyBg(w);
  w.setPadding(9, 11, 9, 11);

  const hd = w.addStack();
  hd.layoutHorizontally();
  hd.centerAlignContent();
  hd.spacing = 5;
  const liveDot = hd.addImage(drawStatusDot(d.offline ? T.bad : a.sec.col, 8));
  liveDot.imageSize = new Size(8, 8);
  const t1 = hd.addText(d.offline ? "NET.GLYPH // OFFLINE" : "NET.GLYPH");
  t1.font = mono(9.5, true);
  t1.textColor = C(d.offline ? T.bad : T.fg);
  if (!d.offline && (d.colo || d.tls)) {
    const meta = [d.colo, d.tls.replace("TLSv", "TLS")].filter(Boolean).join("·");
    const mt = hd.addText(" " + meta);
    mt.font = mono(8);
    mt.textColor = C(T.dim);
    mt.lineLimit = 1;
  }
  hd.addSpacer();
  if (d.cached) {
    const ca = hd.addText("CACHE");
    ca.font = mono(7.5, true);
    ca.textColor = C(T.warn);
  }
  const clk = hd.addText(timeHHMM(d.ts) + (a.scAge != null ? " · sc " + ageStr(a.scAge) : ""));
  clk.font = mono(8);
  clk.textColor = C(T.dim);
  clk.lineLimit = 1;
  w.addSpacer(6);

  if (d.offline) {
    const box = makeCard(w);
    glyphRow(box, "wifi.slash", "✕", "No route to host — check Wi-Fi or cellular", {
      col: T.bad,
      iconCol: T.bad
    });
    return w;
  }

  const strip = w.addStack();
  strip.layoutHorizontally();
  strip.spacing = 5;
  makePill(strip, a.vpn.sym, "◈", "VPN " + a.vpn.label, a.vpn.col, {
    border: a.vpnOn ? T.borderHi : T.border
  });
  makePill(strip, a.sec.sym, "◉", a.sec.label, a.sec.col, {
    border: a.sec.label === "SAFE" ? T.border : a.sec.col
  });
  const netLabel = a.type ? (a.type === "wifi" ? cut(a.ssid || "WIFI", 10) : "CELL") : "NO SC";
  makePill(
    strip,
    a.type === "wifi" ? "wifi" : "antenna.radiowaves.left.and.right",
    "◒",
    netLabel,
    a.stale ? T.warn : (a.type ? T.fg : T.dim)
  );
  strip.addSpacer();
  const spd = readJSON(F.SPEED);
  const latStr = d.latency ? d.latency + "ms" : "ERR";
  makePill(
    strip,
    "bolt.fill",
    "▸",
    spd ? latStr + " · " + spd.mbps + "M" : latStr,
    !d.latency || d.latency > 450 ? T.bad : d.latency > 220 ? T.warn : T.fg
  );
  w.addSpacer(6);

  const body = w.addStack();
  body.layoutHorizontally();
  body.spacing = 6;

  const L = makeCard(body, [6, 8, 6, 8]);
  L.spacing = 3;
  const isp = (d.org || "?").replace(/^AS\d+\s*/, "");
  const loc = [d.city, d.country].filter(Boolean).join(", ") || "?";
  const v6txt = !d.v6 ? "none" : (d.v6 === d.ip ? "= PUB" : shortIP(d.v6));

  glyphRow(L, "globe", "◎", cut(shortIP(d.ip), 20), {
    fontSize: 9,
    bold: true,
    tag: ageStr(Date.now() - (d.ipSince || d.ts)),
  });
  glyphRow(L, "building.2", "▪", cut(isp, 21), { fontSize: 8.5, col: T.fg });
  glyphRow(L, "mappin.and.ellipse", "▸", cut(loc, 21), { fontSize: 8.5, col: T.dim });
  glyphRow(L, "server.rack", "▦", cut(shortIP(d.dnsIp) || "?", 15), {
    fontSize: 8.5,
    col: T.dim,
    tag: a.dnsTag,
    tagCol: a.dnsTag === "pub" ? T.ok : T.dim,
  });
  glyphRow(L, "6.circle", "₆", cut(v6txt, 17), {
    fontSize: 8,
    col: d.v6 && a.vpnOn ? T.warn : T.dim,
    tag: (d.ipChanges || 0) + "Δ",
  });

  const R = makeCard(body, [6, 8, 6, 8]);
  R.spacing = 3;

  const rt = R.addStack();
  rt.layoutHorizontally();
  rt.centerAlignContent();
  const rLab = rt.addText("LATENCY");
  rLab.font = mono(7.5, true);
  rLab.textColor = C(T.dim);
  rt.addSpacer();

  const st = a.stats;
  const jTxt = st.avg ? "avg " + st.avg + " · j" + st.jitter : "—";
  const jt = rt.addText(jTxt);
  jt.font = mono(7.5);
  jt.textColor = C(T.dim);

  const chart = R.addImage(drawGlyphBars(d.hist, 128, 28, 18, 5));
  chart.imageSize = new Size(128, 28);

  const lanTxt = a.lan ? a.lan + (a.gw ? " →" + a.gw.split(".").pop() : "") : "run shortcut";
  glyphRow(R, "point.3.connected.trianglepath.dotted", "⟁", cut(lanTxt, 19), {
    fontSize: 8,
    col: a.lan ? T.fg : T.dim,
  });

  w.addSpacer(5);

  const ft = w.addStack();
  ft.layoutHorizontally();
  ft.centerAlignContent();
  ft.spacing = 8;
  a.checks.forEach(c => {
    const col = c.s === "ok" ? T.ok : c.s === "warn" ? T.warn : T.bad;
    const item = ft.addStack();
    item.layoutHorizontally();
    item.centerAlignContent();
    item.spacing = 3;
    const dImg = item.addImage(drawStatusDot(col, 6));
    dImg.imageSize = new Size(6, 6);
    const lb = item.addText(c.n);
    lb.font = mono(7.5, true);
    lb.textColor = C(c.s === "ok" ? T.dim : col);
    lb.lineLimit = 1;
  });
  ft.addSpacer();
  if (spd) {
    const stxt = ft.addText("↓" + spd.mbps + "Mbps " + ageStr(Date.now() - spd.ts));
    stxt.font = mono(7.5);
    stxt.textColor = C(T.dim);
    stxt.lineLimit = 1;
  }
  return w;
}

function buildLarge(d, a) {
  const w = new ListWidget();
  applyBg(w);
  w.setPadding(12, 13, 12, 13);

  const hd = w.addStack();
  hd.layoutHorizontally();
  hd.centerAlignContent();
  hd.spacing = 6;
  const liveDot = hd.addImage(drawStatusDot(d.offline ? T.bad : a.sec.col, 9));
  liveDot.imageSize = new Size(9, 9);
  const title = hd.addText(d.offline ? "NET.GLYPH // OFFLINE" : "NET.GLYPH");
  title.font = mono(11, true);
  title.textColor = C(T.fg);
  const meta = [d.colo, d.tls, d.http].filter(Boolean).join(" · ");
  if (meta) {
    const m = hd.addText(meta);
    m.font = mono(8.5);
    m.textColor = C(T.dim);
    m.lineLimit = 1;
  }
  hd.addSpacer();
  const clk = hd.addText(timeHHMM(d.ts));
  clk.font = mono(9);
  clk.textColor = C(T.dim);
  w.addSpacer(8);

  if (d.offline) {
    const box = makeCard(w);
    glyphRow(box, "wifi.slash", "✕", "No route to host", {
      fontSize: 11,
      col: T.bad,
      iconCol: T.bad
    });
    return w;
  }

  const strip = w.addStack();
  strip.layoutHorizontally();
  strip.spacing = 6;
  makePill(strip, a.vpn.sym, "◈", "VPN " + a.vpn.label, a.vpn.col, {
    fontSize: 9,
    iconSize: 9.5,
    pv: 3.5,
    ph: 7
  });
  makePill(strip, a.sec.sym, "◉", a.sec.label, a.sec.col, {
    fontSize: 9,
    iconSize: 9.5,
    pv: 3.5,
    ph: 7
  });
  const netLabel = a.type ? (a.type === "wifi" ? cut(a.ssid || "WIFI", 14) : "CELLULAR") : "NO SC";
  makePill(
    strip,
    a.type === "wifi" ? "wifi" : "antenna.radiowaves.left.and.right",
    "◒",
    netLabel,
    a.stale ? T.warn : T.fg,
    { fontSize: 9, iconSize: 9.5, pv: 3.5, ph: 7 }
  );
  strip.addSpacer();
  w.addSpacer(8);

  const idCard = makeCard(w, [8, 10, 8, 10]);
  idCard.spacing = 4;
  const isp = (d.org || "?").replace(/^AS\d+\s*/, "");
  const loc = [d.city, d.region, d.country].filter(Boolean).join(", ") || "?";
  glyphRow(idCard, "globe", "◎", d.ip || "?", {
    fontSize: 10,
    bold: true,
    tag: "same " + ageStr(Date.now() - (d.ipSince || d.ts))
  });
  glyphRow(idCard, "building.2", "▪", cut(isp + (d.asn ? " (" + d.asn + ")" : ""), 38), {
    fontSize: 9
  });
  glyphRow(idCard, "mappin.and.ellipse", "▸", cut(loc, 38), { fontSize: 9, col: T.dim });
  glyphRow(idCard, "server.rack", "▦", cut((d.dnsIp || "?") + " · " + (d.dnsOrg || a.dnsTag), 38), {
    fontSize: 9,
    col: T.dim
  });
  if (a.lan || a.gw) {
    glyphRow(
      idCard,
      "point.3.connected.trianglepath.dotted",
      "⟁",
      "LAN " + (a.lan || "?") + (a.gw ? "  ·  GW " + a.gw : ""),
      { fontSize: 9, col: T.dim }
    );
  }
  w.addSpacer(7);

  const latCard = makeCard(w, [8, 10, 8, 10]);
  latCard.spacing = 4;

  const lh = latCard.addStack();
  lh.layoutHorizontally();
  lh.centerAlignContent();
  const lt = lh.addText("LATENCY MATRIX");
  lt.font = mono(8, true);
  lt.textColor = C(T.dim);
  lh.addSpacer();

  const st = a.stats;
  const stStr = st.avg
    ? `min ${st.min} · avg ${st.avg} · max ${st.max} · jit ${st.jitter}ms · loss ${st.loss}%`
    : "no samples";
  const stt = lh.addText(stStr);
  stt.font = mono(7.5);
  stt.textColor = C(T.dim);

  const bigChart = latCard.addImage(drawGlyphBars(d.hist, 290, 40, 24, 6));
  bigChart.imageSize = new Size(290, 40);
  w.addSpacer(7);

  const bot = w.addStack();
  bot.layoutHorizontally();
  bot.spacing = 7;

  const ckCard = makeCard(bot, [7, 9, 7, 9]);
  ckCard.spacing = 3;
  const ckh = ckCard.addText("CHECKS");
  ckh.font = mono(7.5, true);
  ckh.textColor = C(T.dim);
  a.checks.forEach(c => {
    const col = c.s === "ok" ? T.ok : c.s === "warn" ? T.warn : T.bad;
    const row = ckCard.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    row.spacing = 5;
    const dd = row.addImage(drawStatusDot(col, 6));
    dd.imageSize = new Size(6, 6);
    const lb = row.addText(c.full.padEnd(7) + " " + cut(c.m, 14));
    lb.font = mono(8);
    lb.textColor = C(c.s === "ok" ? T.fg : col);
    lb.lineLimit = 1;
  });

  const logCard = makeCard(bot, [7, 9, 7, 9]);
  logCard.spacing = 3;
  const lgH = logCard.addText("EVENTS");
  lgH.font = mono(7.5, true);
  lgH.textColor = C(T.dim);

  const logs = (readJSON(F.LOG) || []).slice(0, 5);
  if (!logs.length) {
    const em = logCard.addText("no events yet");
    em.font = mono(8);
    em.textColor = C(T.dim);
  } else {
    logs.forEach(ev => {
      const r = logCard.addText(timeHHMM(ev.ts) + " " + cut(ev.type + " " + ev.detail, 18));
      r.font = mono(7.5);
      r.textColor = C(ev.type.includes("DROP") || ev.type.includes("PORTAL") ? T.bad : T.dim);
      r.lineLimit = 1;
    });
  }

  return w;
}

function buildWidget(d, a, family) {
  const fam = family || config.widgetFamily || "medium";
  if (fam === "small") return buildSmall(d, a);
  if (fam === "large") return buildLarge(d, a);
  return buildMedium(d, a);
}

async function speedTest() {
  const t0 = Date.now();
  const r = new Request("https://speed.cloudflare.com/__down?bytes=" + CFG.speedBytes);
  r.timeoutInterval = 25;
  try {
    await r.load();
    const secs = Math.max(0.05, (Date.now() - t0) / 1000);
    const mbps = Math.round((CFG.speedBytes * 8) / secs / 1e6 * 10) / 10;
    const sh = readJSON(F.SHORT);
    const tag = sh ? (sh.type === "wifi" ? sh.ssid : "CELL") : "";
    writeJSON(F.SPEED, { mbps, ts: Date.now(), tag });
    logEvent("SPD", mbps + " Mbps" + (tag ? " (" + tag + ")" : ""));
    return mbps;
  } catch (e) {
    return null;
  }
}

function buildReport(d, a) {
  const spd = readJSON(F.SPEED);
  const st = a.stats || {};
  return [
    "NET.GLYPH v4 Report — " + new Date(d.ts).toISOString(),
    "VPN: " + (a.vpn ? a.vpn.label + " (" + a.vpnWhy + ")" : "?"),
    "SEC: " + (a.sec ? a.sec.label : "?"),
    "PUB: " + (d.ip || "?") + (d.v6 ? " | V6: " + d.v6 : ""),
    "ISP: " + (d.org || "?"),
    "LOC: " + [d.city, d.region, d.country].filter(Boolean).join(", "),
    "COLO: " + (d.colo || "?") + " | TLS: " + (d.tls || "?") + " | HTTP: " + (d.http || "?"),
    "DNS: " + (d.dnsIp || "?") + " (" + (d.dnsOrg || a.dnsTag) + ")",
    "NET: " +
      (a.type ? a.type + (a.ssid ? " " + a.ssid : "") : "no shortcut") +
      (a.lan ? " | LAN " + a.lan : "") +
      (a.gw ? " | GW " + a.gw : ""),
    "LAT: " +
      (d.latency || "?") +
      "ms | avg " +
      st.avg +
      " min " +
      st.min +
      " max " +
      st.max +
      " jit " +
      st.jitter +
      " loss " +
      st.loss +
      "%",
    spd ? "SPD: " + spd.mbps + " Mbps (" + ageStr(Date.now() - spd.ts) + " ago)" : "SPD: none",
    "CHECKS: " + (a.checks || []).map(c => `${c.full}=${c.s}(${c.m})`).join(", "),
  ].join("\n");
}

async function main() {

  const sp = args.shortcutParameter;
  if (sp) {
    try {
      const o = typeof sp === "string" ? JSON.parse(sp) : sp;
      const prevSh = readJSON(F.SHORT);
      o.ts = Date.now();
      writeJSON(F.SHORT, o);
      if (!prevSh || prevSh.ssid !== o.ssid || prevSh.type !== o.type) {
        logEvent("NET", (o.type || "net") + " " + (o.ssid || o.localIP || ""));
      }
    } catch (e) {
      console.log("bad shortcut param: " + e);
    }
    Script.complete();
    return;
  }

  const prev = readJSON(F.STATE);
  let d = await collect(prev);
  const base = readJSON(F.BASE);
  const sh = readJSON(F.SHORT);
  let a = {};

  if (!d.ip) {
    if (prev) {
      d = prev;
      d.cached = true;
      a = analyze(d, base, sh);
    } else {
      d = { offline: true, ts: Date.now() };
    }
  } else {
    d.ipSince = prev && prev.ip === d.ip ? (prev.ipSince || d.ts) : d.ts;
    d.ipChanges = (prev ? prev.ipChanges || 0 : 0) + (prev && prev.ip && prev.ip !== d.ip ? 1 : 0);
    d.hist = ((prev && prev.hist) || []).concat([d.latency || 0]).slice(-CFG.maxHistory);
    a = analyze(d, base, sh);
    d.vpnOn = a.vpnOn;

    if (prev && prev.vpnOn === true && !a.vpnOn) {
      logEvent("VPN DROP", d.ip);
      if (CFG.alertOnVpnDrop) {
        await notifyOnce(
          "vpn_drop",
          "VPN Dropped",
          "Real IP exposed: " + d.ip + " (" + (d.org || "") + ")"
        );
      }
    }

    if (prev && prev.ip && prev.ip !== d.ip) {
      logEvent("IP CHG", shortIP(prev.ip) + " → " + shortIP(d.ip));
      if (CFG.alertOnIpChange && a.vpnOn) {
        await notifyOnce("ip_chg", "VPN IP Changed", prev.ip + " → " + d.ip);
      }
    }

    if (d.portal === false && (!prev || prev.portal !== false)) {
      logEvent("PORTAL", "captive detected");
      if (CFG.alertOnPortal) {
        await notifyOnce(
          "portal",
          "Captive Portal",
          "Network may intercept traffic or need sign-in."
        );
      }
    }

    writeJSON(F.STATE, d);
  }

  if (config.runsInWidget) {
    Script.setWidget(buildWidget(d, a));
    return;
  }

  const al = new Alert();
  al.title = "NET.GLYPH v4";
  al.message = d.offline
    ? "Status: Offline"
    : `VPN: ${a.vpn.label} (${a.vpnWhy})\nSEC: ${a.sec.label} · ${d.colo || "?"} ${d.tls || ""}\nPUB: ${d.ip}\nDNS: ${d.dnsIp || "?"} (${a.dnsTag})`;

  const actions = [
    "Preview Medium",
    "Preview Small",
    "Preview Large",
    "Run speed test (~5 MB)",
    "Set home baseline (VPN OFF)",
    "View event log",
    "Copy diagnostic report",
    "Shortcut setup help",
    "Reset saved data",
  ];
  actions.forEach(x => al.addAction(x));
  al.addCancelAction("Close");

  const idx = await al.presentAlert();
  if (idx === 0) await buildWidget(d, a, "medium").presentMedium();
  else if (idx === 1) await buildWidget(d, a, "small").presentSmall();
  else if (idx === 2) await buildWidget(d, a, "large").presentLarge();
  else if (idx === 3) {
    const m = await speedTest();
    const ok = new Alert();
    ok.title = "Speed Test";
    ok.message = m ? `${m} Mbps download\nSaved to widget.` : "Test failed or timed out.";
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 4 && !d.offline) {
    writeJSON(F.BASE, {
      asn: d.asn,
      country: d.country,
      dnsOrg: d.dnsOrg,
      ssid: sh ? sh.ssid : "",
      ts: Date.now()
    });
    logEvent("BASE", d.asn + " " + (sh && sh.ssid ? sh.ssid : ""));
    const ok = new Alert();
    ok.title = "Baseline Saved";
    ok.message = `ASN: ${d.asn || "?"}\nCountry: ${d.country || "?"}\nDNS: ${d.dnsOrg || "?"}\nWi-Fi: ${sh && sh.ssid ? sh.ssid : "none"}`;
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 5) {
    const logs = readJSON(F.LOG) || [];
    const ok = new Alert();
    ok.title = "Event Log (" + logs.length + ")";
    ok.message = logs.length
      ? logs
          .slice(0, 15)
          .map(e => `${timeHHMM(e.ts)} [${e.type}] ${e.detail}`)
          .join("\n")
      : "No events logged yet.";
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 6 && !d.offline) {
    Pasteboard.copyString(buildReport(d, a));
    const ok = new Alert();
    ok.title = "Copied";
    ok.message = "Diagnostic report copied to clipboard.";
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 7) {
    const h = new Alert();
    h.title = "Shortcut Setup";
    h.message =
      "Shortcuts › Automation › Wi-Fi (connected):\n1. Get Network Details (Network Name)\n2. Get IP Address (Local, IPv4)\n3. Text: {\"ssid\":\"<name>\",\"localIP\":\"<ip>\",\"type\":\"wifi\"}\n4. Run Script › NetDash, Parameter = that Text.\n\nOptional: add \"vpn\":true when VPN connects.";
    h.addAction("OK");
    await h.present();
  } else if (idx === 8) {
    const confirm = new Alert();
    confirm.title = "Reset NetDash Data?";
    confirm.message = "Clears state, latency history, event log, speed test, and baseline.";
    confirm.addDestructiveAction("Reset All");
    confirm.addCancelAction("Cancel");
    if (await confirm.present() === 0) {
      Object.values(F).forEach(delFile);
    }
  }
}

await main();
Script.complete();
