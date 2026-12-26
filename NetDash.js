const CFG = {
  refreshMins: 3,
  layout: "deck",
  theme: "vermilion",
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
  vermilion: {
    chassis: "#181818",
    meshDot: "#252525",
    screen: "#0d0d0d",
    screenEdge: "#272727",
    fg: "#f4f4f2",
    dim: "#70706e",
    unlit: "#242424",
    accent: "#ea5127",
    accentDark: "#b33818",
    ok: "#ea5127",
    warn: "#f09c27",
    bad: "#ff2e2e",
    btnBg: "#202020",
    btnEdge: "#565656",
    btnFg: "#f4f4f2",
    pillFg: "#f7f7f5",
  },
  mono: {
    chassis: "#141414",
    meshDot: "#222222",
    screen: "#080808",
    screenEdge: "#2a2a2a",
    fg: "#ffffff",
    dim: "#737373",
    unlit: "#222222",
    accent: "#ffffff",
    accentDark: "#999999",
    ok: "#ffffff",
    warn: "#d4d4d4",
    bad: "#ff2e2e",
    btnBg: "#1a1a1a",
    btnEdge: "#555555",
    btnFg: "#ffffff",
    pillFg: "#080808",
  },
  matrix: {
    chassis: "#081209",
    meshDot: "#102412",
    screen: "#040a05",
    screenEdge: "#1b3b1e",
    fg: "#00ff41",
    dim: "#2e8b3e",
    unlit: "#0f2613",
    accent: "#00ff41",
    accentDark: "#1b6e2c",
    ok: "#00ff41",
    warn: "#ffb000",
    bad: "#ff4d4d",
    btnBg: "#0b1a0c",
    btnEdge: "#2e8b3e",
    btnFg: "#00ff41",
    pillFg: "#040a05",
  },
};

const T = THEMES[CFG.theme] || THEMES.vermilion;
const C = hex => new Color(hex || T.fg);

const FONT5X7 = {
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  "B": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  "C": ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  "D": ["11100", "10010", "10001", "10001", "10001", "10010", "11100"],
  "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  "F": ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  "G": ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  "I": ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  "J": ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  "K": ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  "M": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  "Q": ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  "U": ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  "W": ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  "X": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  "Y": ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  "Z": ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ",": ["00000", "00000", "00000", "00000", "00110", "00100", "01000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "/": ["00001", "00001", "00010", "00100", "01000", "10000", "10000"],
  "_": ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "~": ["00000", "00000", "01001", "10110", "00000", "00000", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "#": ["01010", "11111", "01010", "01010", "11111", "01010", "00000"],
};

const NARROW_COLS = { ".": 2, ":": 2, ",": 2, "!": 1, "I": 3, " ": 3, "/": 5 };

function charCols(ch) {
  const up = ch.toUpperCase();
  const rows = FONT5X7[up] || FONT5X7["?"];
  if (up === ".") return { rows: rows.map(r => r.slice(1, 3)), w: 2 };
  if (up === ":") return { rows: rows.map(r => r.slice(1, 3)), w: 2 };
  if (up === "!") return { rows: rows.map(r => r.slice(2, 3)), w: 1 };
  if (up === "I") return { rows: rows.map(r => r.slice(1, 4)), w: 3 };
  if (up === " ") return { rows: rows.map(() => "   "), w: 3 };
  return { rows, w: 5 };
}

function measureDotText(text, step, gapCols = 1) {
  const s = String(text || "");
  let totalCols = 0;
  for (let i = 0; i < s.length; i++) {
    totalCols += charCols(s[i]).w;
    if (i < s.length - 1) totalCols += gapCols;
  }
  return totalCols * step;
}

function drawDotText(dc, text, x, y, step, dotRatio, colorHex, opts = {}) {
  const s = String(text || "");
  const gapCols = opts.gapCols !== undefined ? opts.gapCols : 1;
  const maxWidth = opts.maxWidth || 9999;
  const align = opts.align || "left";
  const dotSize = step * dotRatio;

  let display = s;
  if (measureDotText(display, step, gapCols) > maxWidth) {
    while (display.length > 1 && measureDotText(display + "..", step, gapCols) > maxWidth) {
      display = display.slice(0, -1);
    }
    display = display.trimEnd() + "..";
  }

  const w = measureDotText(display, step, gapCols);
  let cx = x;
  if (align === "right") cx = x - w;
  else if (align === "center") cx = x - w / 2;

  dc.setFillColor(C(colorHex));
  const off = (step - dotSize) / 2;

  for (let i = 0; i < display.length; i++) {
    const { rows, w: cw } = charCols(display[i]);
    for (let r = 0; r < 7; r++) {
      const line = rows[r];
      for (let c = 0; c < cw; c++) {
        if (line[c] === "1") {
          dc.fillEllipse(new Rect(cx + c * step + off, y + r * step + off, dotSize, dotSize));
        }
      }
    }
    cx += (cw + gapCols) * step;
  }
  return w;
}

function fillRounded(dc, x, y, w, h, r, hex) {
  const p = new Path();
  p.addRoundedRect(new Rect(x, y, w, h), r, r);
  dc.addPath(p);
  dc.setFillColor(C(hex));
  dc.fillPath();
}

function strokeRounded(dc, x, y, w, h, r, hex, lw) {
  const p = new Path();
  p.addRoundedRect(new Rect(x, y, w, h), r, r);
  dc.addPath(p);
  dc.setStrokeColor(C(hex));
  dc.setLineWidth(lw);
  dc.strokePath();
}

function drawMeshChassis(dc, W, H) {
  dc.setFillColor(C(T.chassis));
  dc.fillRect(new Rect(0, 0, W, H));

  const pitch = 7.5;
  const r = 1.1;
  dc.setFillColor(C(T.meshDot));
  for (let y = pitch * 0.5; y < H; y += pitch) {
    for (let x = pitch * 0.5; x < W; x += pitch) {
      dc.fillEllipse(new Rect(x - r, y - r, r * 2, r * 2));
    }
  }
}

function drawLedWaveform(dc, x, y, w, h, hist, activeRatio, opts = {}) {
  const groups = opts.groups || 24;
  const maxRows = opts.rows || 5;
  const groupW = w / groups;
  const pairGap = groupW * 0.14;
  const colStep = (groupW - pairGap) / 2;
  const rowStep = h / maxRows;
  const dot = Math.min(colStep, rowStep) * 0.68;

  const samples = (hist || []).slice(-groups);
  const valid = samples.filter(v => v > 0);
  const maxV = valid.length ? Math.max(...valid, 100) : 100;
  const activeCount = Math.round(groups * Math.max(0.12, Math.min(1, activeRatio)));

  for (let g = 0; g < groups; g++) {
    const idx = g - (groups - samples.length);
    const val = idx >= 0 ? samples[idx] : null;
    let litRows = 2;
    let isErr = false;
    if (val !== null) {
      if (val <= 0) {
        litRows = maxRows;
        isErr = true;
      } else
        litRows = Math.max(2, Math.min(maxRows, Math.round(1.5 + (val / maxV) * (maxRows - 1.5))));
    }
    const isActive = g < activeCount;
    const gx = x + g * groupW;

    for (let r = 0; r < maxRows; r++) {
      const cy = y + (maxRows - 1 - r) * rowStep + (rowStep - dot) / 2;
      let col = null;
      if (r < litRows) {
        if (isErr) col = T.bad;
        else if (isActive) col = opts.accentColor || T.accent;
        else col = T.dim;
      }
      if (!col) continue;
      dc.setFillColor(C(col));

      dc.fillEllipse(new Rect(gx, cy, dot, dot));
      dc.fillEllipse(new Rect(gx + colStep * 0.85, cy, dot, dot));
    }
  }
}

function drawDottedBar(dc, x, y, w, ratio, activeColor) {
  const step = 4.6;
  const dot = 2.5;
  const count = Math.floor(w / step);
  const clamped = Math.max(0.05, Math.min(1, ratio));
  const split = Math.round(count * clamped);

  for (let i = 0; i < count; i++) {
    dc.setFillColor(C(i < split ? activeColor : T.unlit));
    dc.fillEllipse(new Rect(x + i * step, y, dot, dot));
  }

  const tx = x + Math.min(count - 1, split) * step;
  dc.setFillColor(C(T.fg));
  for (let k = -1; k <= 1; k++) {
    dc.fillEllipse(new Rect(tx, y + k * 3.1, dot, dot));
  }
}

function drawSymbolCentered(dc, name, cx, cy, size, colorHex) {
  const sym = SFSymbol.named(name);
  if (!sym) return;
  sym.applyFont(Font.systemFont(size, "bold"));
  const img = sym.image;

  const tdc = new DrawContext();
  tdc.size = new Size(size * 2, size * 2);
  tdc.opaque = false;
  tdc.respectScreenScale = true;
  tdc.drawImageInRect(img, new Rect(0, 0, size * 2, size * 2));
  const rect = new Rect(cx - size / 2, cy - size / 2, size, size);
  dc.drawImageInRect(img, rect);
}

function drawShieldIcon(dc, cx, cy, s, colorHex, filled) {
  const p = new Path();
  p.move(new Point(cx, cy - s * 0.52));
  p.addLine(new Point(cx + s * 0.44, cy - s * 0.34));
  p.addLine(new Point(cx + s * 0.38, cy + s * 0.14));
  p.addLine(new Point(cx, cy + s * 0.54));
  p.addLine(new Point(cx - s * 0.38, cy + s * 0.14));
  p.addLine(new Point(cx - s * 0.44, cy - s * 0.34));
  p.closeSubpath();
  dc.addPath(p);
  if (filled) {
    dc.setFillColor(C(colorHex));
    dc.fillPath();
  } else {
    dc.setStrokeColor(C(colorHex));
    dc.setLineWidth(2.6);
    dc.strokePath();
  }
}

function drawWifiIcon(dc, cx, cy, s, colorHex, isCell) {
  if (isCell) {
    dc.setFillColor(C(colorHex));
    for (let i = 0; i < 3; i++) {
      const bh = s * (0.28 + i * 0.24);
      const bx = cx - s * 0.4 + i * s * 0.32;
      fillRounded(dc, bx, cy + s * 0.38 - bh, s * 0.2, bh, 1.5, colorHex);
    }
    return;
  }
  dc.setStrokeColor(C(colorHex));
  dc.setLineWidth(2.5);
  [0.52, 0.31].forEach(rad => {
    const p = new Path();
    const r = s * rad;

    for (let a = -138; a <= -42; a += 8) {
      const radA = a * Math.PI / 180;
      const px = cx + Math.cos(radA) * r;
      const py = cy + s * 0.3 + Math.sin(radA) * r;
      if (a === -138) p.move(new Point(px, py));
      else p.addLine(new Point(px, py));
    }
    dc.addPath(p);
    dc.strokePath();
  });
  dc.setFillColor(C(colorHex));
  dc.fillEllipse(new Rect(cx - s * 0.1, cy + s * 0.2, s * 0.2, s * 0.2));
}

function drawCircleBtn(dc, cx, cy, r, fillHex, edgeHex, lw) {
  dc.setFillColor(C(fillHex));
  dc.fillEllipse(new Rect(cx - r, cy - r, r * 2, r * 2));
  if (edgeHex) {
    dc.setStrokeColor(C(edgeHex));
    dc.setLineWidth(lw || 1.6);
    dc.strokeEllipse(new Rect(cx - r, cy - r, r * 2, r * 2));
  }
}

function drawPauseBars(dc, cx, cy, h, colorHex) {
  const bw = h * 0.24,
    gap = h * 0.2;
  fillRounded(dc, cx - gap / 2 - bw, cy - h / 2, bw, h, bw * 0.35, colorHex);
  fillRounded(dc, cx + gap / 2, cy - h / 2, bw, h, bw * 0.35, colorHex);
}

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
  if (s < 60) return s + "S";
  const m = Math.round(s / 60);
  if (m < 60) return m + "M";
  const h = Math.round(m / 60);
  return h < 48 ? h + "H" : Math.round(h / 24) + "D";
};

const shortIP = ip => {
  if (!ip) return "?";
  if (!ip.includes(":")) return ip;
  const p = ip.split(":").filter(Boolean);
  return p.length <= 3 ? ip : p[0] + ":" + p[1] + ".." + p[p.length - 1];
};

const timeHHMM = ts =>
  new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

function logEvent(type, detail) {
  const log = readJSON(F.LOG) || [];
  log.unshift({ ts: Date.now(), type, detail });
  writeJSON(F.LOG, log.slice(0, CFG.maxLog));
}

async function notifyOnce(key, title, body) {
  const alerts = readJSON(F.ALERTS) || {};
  if (Date.now() - (alerts[key] || 0) < CFG.alertCooldownMins * 60000) return;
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

  if (needDns && di && !di.error) d.dnsOrg = di.org || d.ednsGeo || "";
  else if (prev && prev.dnsIp === d.dnsIp) d.dnsOrg = prev.dnsOrg || d.ednsGeo || "";
  else d.dnsOrg = d.ednsGeo || "";

  return d;
}

function latencyStats(hist) {
  const v = (hist || []).filter(x => x > 0);
  if (!v.length) return { min: 0, avg: 0, max: 0, jitter: 0, loss: 0 };
  const min = Math.min(...v),
    max = Math.max(...v);

  const avg = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
  let jSum = 0;
  for (let i = 1; i < v.length; i++) jSum += Math.abs(v[i] - v[i - 1]);
  const jitter = v.length > 1 ? Math.round(jSum / (v.length - 1)) : 0;

  const total = (hist || []).length;
  const loss = total ? Math.round(((total - v.length) / total) * 100) : 0;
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
    why.push("VPN/HOST ASN");
  }
  if (base) {
    if (base.asn && d.asn && base.asn !== d.asn) {
      score += 2;
      why.push("ASN!=HOME");
    }
    if (base.country && d.country && base.country !== d.country) {
      score += 1;
      why.push("LOC!=HOME");
    }
  }
  if (sh && sh.vpn === true) {
    score += 3;
    why.push("SC VPN");
  }

  out.vpnOn = score >= 2;
  out.vpnWhy = why.join(" / ") || "DIRECT";

  const checks = [];
  if (d.portal === null) checks.push({ n: "PRT", s: "warn", m: "ERR" });
  else checks.push({ n: "PRT", s: d.portal ? "ok" : "fail", m: d.portal ? "OK" : "CAPTIVE" });
  checks.push({
    n: "TLS",
    s: d.latency === null ? "fail" : "ok",
    m: d.latency === null ? "BLOCKED" : (d.tls || "OK")
  });

  const dorg = (d.dnsOrg || "").toLowerCase();
  const isPub = CFG.knownDns.some(k => dorg.includes(k));
  out.dnsTag = d.dnsIp ? (isPub ? "PUB" : (dorg && org && dorg === org ? "OWN" : "ISP")) : "?";
  if (
    out.vpnOn &&
    base &&
    base.dnsOrg &&
    d.dnsOrg &&
    d.dnsOrg === base.dnsOrg &&
    d.dnsOrg !== d.org
  )
    checks.push({ n: "DNS", s: "fail", m: "LEAK" });
  else checks.push({ n: "DNS", s: d.dnsIp ? "ok" : "warn", m: d.dnsIp ? out.dnsTag : "?" });

  if (d.v6 && out.vpnOn) checks.push({ n: "V6", s: "warn", m: "EXPOSED" });
  else checks.push({ n: "V6", s: "ok", m: d.v6 ? "ON" : "OFF" });

  if (!d.latency) checks.push({ n: "LAT", s: "fail", m: "TIMEOUT" });
  else if (d.latency > 450) checks.push({ n: "LAT", s: "warn", m: "HIGH" });
  if (!out.vpnOn && sh && base && base.ssid && sh.ssid && sh.ssid !== base.ssid)
    checks.push({ n: "WIF", s: "warn", m: "UNTRUSTED" });

  out.checks = checks;
  const okCount = checks.filter(c => c.s === "ok").length;
  out.healthRatio = checks.length ? okCount / checks.length : 0;

  const fails = checks.filter(c => c.s === "fail").length;
  const warns = checks.filter(c => c.s === "warn").length;
  out.secLevel = fails > 0 ? "RISK" : warns > 0 ? "WARN" : "SAFE";
  out.secColor = fails > 0 ? T.bad : warns > 0 ? T.warn : T.accent;

  if (sh) {
    const age = Date.now() - sh.ts;
    out.stale = age > 6 * 3600e3;
    out.ssid = sh.ssid || "";
    out.type = sh.type || (sh.ssid ? "wifi" : "cell");
    out.lan = sh.localIP || sh.ip || "";
    if (out.type === "wifi" && out.lan && /^\d+\.\d+\.\d+\.\d+$/.test(out.lan))
      out.gw = out.lan.split(".").slice(0, 3).join(".") + ".1";
    out.scAge = age;
  }

  out.stats = latencyStats(d.hist);
  return out;
}

function drawCheckDots(dc, x, y, checks, maxW) {
  const step = 2.05;
  const dotR = 3.2;
  let cx = x;
  const list = (checks || []).slice(0, 6);
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    const col = c.s === "ok" ? T.accent : c.s === "warn" ? T.warn : T.bad;
    const textCol = c.s === "ok" ? T.dim : col;
    dc.setFillColor(C(col));
    dc.fillEllipse(new Rect(cx, y + 3.5, dotR * 2, dotR * 2));
    cx += dotR * 2 + 5;
    const tw = drawDotText(dc, c.n, cx, y, step, 0.78, textCol);
    cx += tw + 14;
    if (cx > x + maxW - 30) break;
  }
}

function drawVertDots(dc, x, y1, y2, hex) {
  dc.setFillColor(C(hex));
  for (let y = y1; y < y2; y += 6) {
    dc.fillEllipse(new Rect(x, y, 2, 2));
  }
}

function renderMediumDeck(d, a) {
  const W = 680,
    H = 320;
  const dc = new DrawContext();
  dc.size = new Size(W, H);
  dc.opaque = true;
  dc.respectScreenScale = true;

  drawMeshChassis(dc, W, H);

  const sx = 20,
    sy = 16,
    sw = W - 40,
    sh = 224;
  fillRounded(dc, sx, sy, sw, sh, 18, T.screen);
  strokeRounded(dc, sx, sy, sw, sh, 18, T.screenEdge, 1.5);

  const liveCol = d.offline ? T.bad : a.secLevel === "RISK" ? T.bad : (a.secColor || T.accent);

  if (d.offline) {
    drawDotText(dc, "OFFLINE", sx + 26, sy + 52, 6.2, 0.78, T.bad);
    drawDotText(dc, "NO ROUTE TO HOST", sx + 26, sy + 124, 3.2, 0.72, T.dim);
  } else {
    const spd = readJSON(F.SPEED);
    const st = a.stats || {};
    const isp = (d.org || "UNKNOWN").replace(/^AS\d+\s*/, "").trim();
    const loc = [d.city, d.country].filter(Boolean).join(", ") || "?";
    const metaRight = [timeHHMM(d.ts), d.cached ? "CACHE" : null].filter(Boolean).join(" ");
    const latStr = d.latency ? d.latency + "MS" : "ERR";

    dc.setFillColor(C(liveCol));
    dc.fillEllipse(new Rect(sx + 18, sy + 19, 8, 8));
    const headLeft = [isp.slice(0, 18), d.colo, (d.tls || "").replace("TLSv", "T")]
      .filter(Boolean)
      .join(" ");
    drawDotText(dc, headLeft, sx + 32, sy + 15, 2.35, 0.76, T.dim, { maxWidth: 380 });
    const lw = drawDotText(
      dc,
      latStr,
      sx + sw - 18,
      sy + 15,
      2.6,
      0.8,
      !d.latency || d.latency > 450 ? T.bad : liveCol,
      { align: "right" }
    );
    drawDotText(dc, metaRight, sx + sw - 30 - lw, sy + 16, 2.2, 0.72, T.dim, { align: "right" });

    for (let x = sx + 18; x < sx + sw - 18; x += 6) {
      dc.setFillColor(C(T.unlit));
      dc.fillEllipse(new Rect(x, sy + 37, 1.8, 1.8));
    }

    const midX = sx + 356;
    drawVertDots(dc, midX, sy + 46, sy + 166, T.unlit);

    drawDotText(dc, shortIP(d.ip), sx + 18, sy + 48, 3.8, 0.8, T.fg, { maxWidth: 325 });
    const ipAge = ageStr(Date.now() - (d.ipSince || d.ts)) + " " + (d.ipChanges || 0) + "CHG";
    drawDotText(dc, ipAge, sx + 18, sy + 82, 2.0, 0.74, T.dim, { maxWidth: 325 });

    drawDotText(dc, "LOC " + loc.slice(0, 20), sx + 18, sy + 104, 2.25, 0.75, T.fg, {
      maxWidth: 325
    });

    const dnsCol = a.checks && a.checks.some(c => c.n === "DNS" && c.s === "fail") ? T.bad : T.dim;
    const dnsStr = "DNS " + (shortIP(d.dnsIp) || "?") + " " + a.dnsTag;
    drawDotText(dc, dnsStr, sx + 18, sy + 126, 2.25, 0.75, dnsCol, { maxWidth: 325 });

    const netStr = a.lan
      ? "LAN " + a.lan + (a.gw ? ">" + a.gw.split(".").pop() : "")
      : (a.type === "cell"
        ? "NET CELLULAR"
        : "NET NO SHORTCUT");
    drawDotText(dc, netStr, sx + 18, sy + 148, 2.25, 0.75, a.stale ? T.warn : T.dim, {
      maxWidth: 325
    });

    const rx = midX + 16;
    const rw = sx + sw - 18 - rx;
    const activeRatio = a.vpnOn
      ? Math.max(0.35, a.healthRatio)
      : Math.max(0.2, a.healthRatio * 0.75);
    drawLedWaveform(dc, rx, sy + 48, rw, 44, d.hist, activeRatio, {
      groups: 16,
      rows: 5,
      accentColor: liveCol,
    });

    const statLine = st.avg ? `AVG ${st.avg} J${st.jitter} L${st.loss}%` : "NO SAMPLES";
    drawDotText(dc, statLine, rx, sy + 104, 2.15, 0.76, T.fg, { maxWidth: rw });

    const v6Col = d.v6 && a.vpnOn ? T.warn : T.dim;
    const v6Line = d.v6 ? (d.v6 === d.ip ? "V6=PUB" : "V6 ON") : "V6 OFF";
    drawDotText(dc, v6Line, rx, sy + 126, 2.15, 0.75, v6Col, { maxWidth: 110 });
    if (d.asn) {
      drawDotText(dc, d.asn, sx + sw - 18, sy + 126, 2.15, 0.75, T.dim, { align: "right" });
    }

    const spdLine = spd ? `SPD ${spd.mbps}M ${ageStr(Date.now() - spd.ts)}` : "SPD --";
    drawDotText(dc, spdLine, rx, sy + 148, 2.15, 0.75, spd ? T.accent : T.dim, { maxWidth: rw });

    drawDottedBar(dc, sx + 18, sy + 178, sw - 36, a.healthRatio, liveCol);

    drawCheckDots(dc, sx + 18, sy + 196, a.checks, sw - 36);
  }

  const by = 250,
    bh = 56,
    btnR = bh / 2;
  const leftCx = 20 + btnR;
  const rightCx = W - 20 - btnR;

  drawCircleBtn(
    dc,
    leftCx,
    by + btnR,
    btnR,
    T.btnBg,
    a.vpnOn ? T.accent : T.btnEdge,
    a.vpnOn ? 2.4 : 1.6
  );
  drawShieldIcon(dc, leftCx, by + btnR, 24, a.vpnOn ? T.accent : T.btnFg, a.vpnOn);

  drawCircleBtn(dc, rightCx, by + btnR, btnR, T.btnBg, a.stale ? T.warn : T.btnEdge, 1.6);
  drawWifiIcon(dc, rightCx, by + btnR, 24, a.type ? T.btnFg : T.dim, a.type === "cell");

  const px = leftCx + btnR + 14;
  const pw = rightCx - btnR - 14 - px;
  const pillColor = d.offline
    ? T.bad
    : a.secLevel === "RISK"
      ? T.bad
      : a.secLevel === "WARN"
        ? T.warn
        : T.accent;
  fillRounded(dc, px, by, pw, bh, btnR, pillColor);

  const netTag = a.type ? (a.type === "wifi" ? (a.ssid || "WIFI").slice(0, 8) : "CELL") : "";
  const pillParts = d.offline
    ? ["OFFLINE"]
    : [a.vpnOn ? "VPN ON" : "DIRECT", a.secLevel, netTag].filter(Boolean);
  drawDotText(dc, pillParts.join("  "), px + pw / 2, by + 18, 2.85, 0.84, T.pillFg, {
    align: "center",
    maxWidth: pw - 28
  });

  return dc.getImage();
}

function renderMediumCount(d, a) {
  const W = 680,
    H = 320;
  const dc = new DrawContext();
  dc.size = new Size(W, H);
  dc.opaque = true;
  dc.respectScreenScale = true;

  drawMeshChassis(dc, W, H);

  const sx = 20,
    sy = 16,
    sw = W - 40,
    sh = H - 32;
  fillRounded(dc, sx, sy, sw, sh, 22, T.screen);
  strokeRounded(dc, sx, sy, sw, sh, 22, T.screenEdge, 1.5);

  const liveCol = d.offline ? T.bad : a.secLevel === "RISK" ? T.bad : (a.secColor || T.accent);
  const spd = readJSON(F.SPEED);
  const st = a.stats || {};

  dc.setFillColor(C(liveCol));
  dc.fillEllipse(new Rect(sx + 20, sy + 20, 12, 12));
  const label = d.offline
    ? "OFFLINE"
    : ["PING MS", d.colo, d.tls ? d.tls.replace("TLSv", "T") : ""].filter(Boolean).join(" ");
  drawDotText(dc, label, sx + 40, sy + 18, 2.6, 0.74, T.dim, { maxWidth: 290 });

  const bigNum = d.offline ? "ERR" : (d.latency ? String(d.latency) : "--");
  drawDotText(dc, bigNum, sx + 20, sy + 54, 12.2, 0.8, T.fg, { gapCols: 1, maxWidth: 310 });

  drawLedWaveform(dc, sx + 20, sy + 162, 300, 38, d.hist, a.healthRatio || 0.4, {
    groups: 16,
    rows: 5,
    accentColor: liveCol,
  });

  const sLine = st.avg
    ? `AVG ${st.avg} J${st.jitter} L${st.loss}%` + (spd ? ` ${spd.mbps}M` : "")
    : "NO SAMPLES";
  drawDotText(dc, sLine, sx + 20, sy + 212, 2.15, 0.76, T.dim, { maxWidth: 310 });

  drawCheckDots(dc, sx + 20, sy + 244, a.checks, 315);

  drawVertDots(dc, sx + 344, sy + 20, sy + sh - 20, T.unlit);

  const rx = sx + 362;
  const rw = sx + sw - 20 - rx;
  if (!d.offline) {
    const isp = (d.org || "?").replace(/^AS\d+\s*/, "");
    const loc = [d.city, d.country].filter(Boolean).join(", ") || "?";
    const netLine = a.type ? (a.type === "wifi" ? (a.ssid || "WIFI") : "CELL") : "NO SC";

    drawDotText(
      dc,
      (a.vpnOn ? "VPN ON" : "DIRECT") + " " + a.secLevel,
      rx,
      sy + 18,
      2.75,
      0.8,
      liveCol,
      { maxWidth: rw }
    );
    drawDotText(dc, shortIP(d.ip), rx, sy + 48, 2.9, 0.8, T.fg, { maxWidth: rw });
    drawDotText(dc, isp.slice(0, 18), rx, sy + 76, 2.2, 0.74, T.dim, { maxWidth: rw });
    drawDotText(dc, "LOC " + loc.slice(0, 15), rx, sy + 99, 2.2, 0.74, T.dim, { maxWidth: rw });
    drawDotText(
      dc,
      "DNS " + (shortIP(d.dnsIp) || "?") + " " + a.dnsTag,
      rx,
      sy + 122,
      2.15,
      0.74,
      T.dim,
      { maxWidth: rw }
    );
    drawDotText(
      dc,
      (a.lan ? "LAN " + a.lan : netLine),
      rx,
      sy + 145,
      2.15,
      0.74,
      a.stale ? T.warn : T.dim,
      { maxWidth: rw }
    );
    drawDotText(
      dc,
      timeHHMM(d.ts) + "  " + (d.v6 ? "V6" : "NO V6") + "  " + (d.ipChanges || 0) + "CHG",
      rx,
      sy + 168,
      2.0,
      0.72,
      d.v6 && a.vpnOn ? T.warn : T.dim,
      { maxWidth: rw }
    );
  }

  const btnY = sy + sh - 46;
  const r = 27;
  drawCircleBtn(dc, rx + 28, btnY, r, T.btnBg, a.vpnOn ? T.accent : T.btnEdge, 2);
  drawShieldIcon(dc, rx + 28, btnY, 22, a.vpnOn ? T.accent : T.btnFg, a.vpnOn);

  drawCircleBtn(dc, rx + 102, btnY, r, liveCol, null, 0);
  drawPauseBars(dc, rx + 102, btnY, 20, T.pillFg);

  drawCircleBtn(dc, rx + 176, btnY, r, T.btnBg, T.btnEdge, 2);
  drawWifiIcon(dc, rx + 176, btnY, 22, a.type ? T.btnFg : T.dim, a.type === "cell");

  return dc.getImage();
}

function renderSmall(d, a) {
  const W = 320,
    H = 320;
  const dc = new DrawContext();
  dc.size = new Size(W, H);
  dc.opaque = true;
  dc.respectScreenScale = true;

  drawMeshChassis(dc, W, H);
  fillRounded(dc, 20, 20, W - 40, H - 40, 22, T.screen);
  strokeRounded(dc, 20, 20, W - 40, H - 40, 22, T.screenEdge, 1.5);

  const liveCol = d.offline ? T.bad : a.secLevel === "RISK" ? T.bad : (a.secColor || T.accent);
  dc.setFillColor(C(liveCol));
  dc.fillEllipse(new Rect(42, 42, 12, 12));
  drawDotText(dc, d.offline ? "OFF" : (a.vpnOn ? "VPN" : "NET"), 62, 38, 3.0, 0.72, T.dim);
  drawDotText(dc, a.secLevel || "ERR", W - 42, 38, 3.0, 0.76, liveCol, { align: "right" });

  const bigNum = d.offline ? "ERR" : (d.latency ? String(d.latency) : "--");
  drawDotText(dc, bigNum, W / 2, 88, 12, 0.78, T.fg, { align: "center", maxWidth: 230 });
  drawDotText(dc, d.offline ? "NO ROUTE" : "MS PING", W / 2, 184, 2.6, 0.7, T.dim, {
    align: "center"
  });

  drawLedWaveform(dc, 42, 220, W - 84, 34, d.hist, a.healthRatio || 0.4, {
    groups: 12,
    rows: 4,
    accentColor: liveCol,
  });
  drawDottedBar(dc, 42, 268, W - 84, a.healthRatio || 0.1, liveCol);

  return dc.getImage();
}

function renderLarge(d, a) {
  const W = 680,
    H = 700;
  const dc = new DrawContext();
  dc.size = new Size(W, H);
  dc.opaque = true;
  dc.respectScreenScale = true;

  drawMeshChassis(dc, W, H);

  fillRounded(dc, 24, 24, W - 48, 220, 22, T.screen);
  strokeRounded(dc, 24, 24, W - 48, 220, 22, T.screenEdge, 1.5);

  const liveCol = d.offline ? T.bad : a.secLevel === "RISK" ? T.bad : (a.secColor || T.accent);
  if (d.offline) {
    drawDotText(dc, "OFFLINE", 48, 66, 7.5, 0.78, T.bad);
  } else {
    const isp = (d.org || "UNKNOWN").replace(/^AS\d+\s*/, "");
    drawDotText(
      dc,
      [isp.slice(0, 16), d.colo].filter(Boolean).join(" "),
      48,
      46,
      3.1,
      0.72,
      T.dim,
      { maxWidth: 420 }
    );
    drawDotText(dc, (d.latency || "--") + "MS", W - 48, 46, 3.1, 0.76, liveCol, { align: "right" });
    drawDotText(dc, shortIP(d.ip), 48, 82, 5.4, 0.78, T.fg, { maxWidth: W - 96 });
    drawLedWaveform(dc, 48, 144, W - 96, 56, d.hist, a.healthRatio, {
      groups: 26,
      rows: 6,
      accentColor: liveCol
    });
    drawDottedBar(dc, 48, 214, W - 96, a.healthRatio, liveCol);
  }

  fillRounded(dc, 24, 264, W - 48, 170, 22, T.screen);
  strokeRounded(dc, 24, 264, W - 48, 170, 22, T.screenEdge, 1.5);
  const st = a.stats || {};
  const spd = readJSON(F.SPEED);
  drawDotText(dc, "DNS  " + (shortIP(d.dnsIp) || "?") + " " + a.dnsTag, 48, 290, 3.0, 0.74, T.fg, {
    maxWidth: W - 96
  });
  drawDotText(
    dc,
    "LOC  " + ([d.city, d.country].filter(Boolean).join(" ") || "?"),
    48,
    326,
    3.0,
    0.72,
    T.dim,
    { maxWidth: W - 96 }
  );
  drawDotText(
    dc,
    "NET  " +
      (a.type ? (a.type === "wifi" ? (a.ssid || "WIFI") : "CELL") : "NO SC") +
      (a.lan ? " " + a.lan : ""),
    48,
    362,
    3.0,
    0.72,
    T.dim,
    { maxWidth: W - 96 }
  );
  drawDotText(
    dc,
    `AVG ${st.avg || 0}  JIT ${st.jitter || 0}  LOSS ${st.loss || 0}%` +
      (spd ? `  ${spd.mbps}M` : ""),
    48,
    398,
    2.7,
    0.72,
    liveCol,
    { maxWidth: W - 96 }
  );

  fillRounded(dc, 24, 454, W - 48, 134, 22, T.screen);
  strokeRounded(dc, 24, 454, W - 48, 134, 22, T.screenEdge, 1.5);
  drawDotText(dc, "CHECKS", 48, 474, 2.6, 0.72, T.dim);
  const checksStr = (a.checks || []).map(c => c.n + ":" + (c.s === "ok" ? "OK" : c.m)).slice(0, 4);
  checksStr.forEach((line, i) => {
    const col =
      (a.checks[i] && a.checks[i].s === "fail")
        ? T.bad
        : (a.checks[i] && a.checks[i].s === "warn")
          ? T.warn
          : T.fg;
    const xPos = i % 2 === 0 ? 48 : 356;
    const yPos = 506 + Math.floor(i / 2) * 32;
    drawDotText(dc, line, xPos, yPos, 2.7, 0.74, col, { maxWidth: 280 });
  });

  const by = 608,
    bh = 70,
    btnR = bh / 2;
  drawCircleBtn(
    dc,
    24 + btnR,
    by + btnR,
    btnR,
    T.btnBg,
    a.vpnOn ? T.accent : T.btnEdge,
    a.vpnOn ? 2.6 : 1.8
  );
  drawShieldIcon(dc, 24 + btnR, by + btnR, 28, a.vpnOn ? T.accent : T.btnFg, a.vpnOn);

  drawCircleBtn(dc, W - 24 - btnR, by + btnR, btnR, T.btnBg, T.btnEdge, 1.8);
  drawWifiIcon(dc, W - 24 - btnR, by + btnR, 28, a.type ? T.btnFg : T.dim, a.type === "cell");

  const px = 24 + bh + 18;
  const pw = W - 24 - bh - 18 - px;
  fillRounded(dc, px, by, pw, bh, btnR, liveCol);
  drawDotText(
    dc,
    (a.vpnOn ? "VPN ON" : "DIRECT") + "  " + a.secLevel,
    px + pw / 2,
    by + 23,
    3.4,
    0.82,
    T.pillFg,
    { align: "center" }
  );

  return dc.getImage();
}

function buildWidget(d, a, family) {
  const w = new ListWidget();
  w.setPadding(0, 0, 0, 0);
  w.backgroundColor = C(T.chassis);
  w.refreshAfterDate = new Date(Date.now() + CFG.refreshMins * 60000);
  if (CFG.tapUrl) w.url = CFG.tapUrl;

  const fam = family || config.widgetFamily || "medium";
  if (fam === "small") w.backgroundImage = renderSmall(d, a);
  else if (fam === "large") w.backgroundImage = renderLarge(d, a);
  else
    w.backgroundImage = CFG.layout === "count" ? renderMediumCount(d, a) : renderMediumDeck(d, a);
  return w;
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
    "NET.GLYPH v5 Report — " + new Date(d.ts).toISOString(),
    "VPN: " + (a.vpnOn ? "ON" : "OFF") + " (" + a.vpnWhy + ")",
    "SEC: " + a.secLevel,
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
    "CHECKS: " + (a.checks || []).map(c => `${c.n}=${c.s}(${c.m})`).join(", "),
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
      if (!prevSh || prevSh.ssid !== o.ssid || prevSh.type !== o.type)
        logEvent("NET", (o.type || "net") + " " + (o.ssid || o.localIP || ""));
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
      if (CFG.alertOnVpnDrop)
        await notifyOnce(
          "vpn_drop",
          "VPN Dropped",
          "Real IP exposed: " + d.ip + " (" + (d.org || "") + ")"
        );
    }

    if (prev && prev.ip && prev.ip !== d.ip) {
      logEvent("IP CHG", shortIP(prev.ip) + " -> " + shortIP(d.ip));
      if (CFG.alertOnIpChange && a.vpnOn)
        await notifyOnce("ip_chg", "VPN IP Changed", prev.ip + " -> " + d.ip);
    }

    if (d.portal === false && (!prev || prev.portal !== false)) {
      logEvent("PORTAL", "captive detected");
      if (CFG.alertOnPortal)
        await notifyOnce(
          "portal",
          "Captive Portal",
          "Network may intercept traffic or need sign-in."
        );
    }

    writeJSON(F.STATE, d);
  }

  if (config.runsInWidget) {
    Script.setWidget(buildWidget(d, a));
    return;
  }

  const al = new Alert();
  al.title = "NET.GLYPH v5";
  al.message = d.offline
    ? "Status: Offline"
    : `VPN: ${a.vpnOn ? "ON" : "OFF"} (${a.vpnWhy})\nSEC: ${a.secLevel} · ${d.colo || "?"} ${d.tls || ""}\nPUB: ${d.ip}\nDNS: ${d.dnsIp || "?"} (${a.dnsTag})`;

  const actions = [
    "Preview Medium (Dot Deck)",
    "Preview Medium (Dot Count)",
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
  if (idx === 0) {
    CFG.layout = "deck";
    await buildWidget(d, a, "medium").presentMedium();
  } else if (idx === 1) {
    CFG.layout = "count";
    await buildWidget(d, a, "medium").presentMedium();
  } else if (idx === 2) await buildWidget(d, a, "small").presentSmall();
  else if (idx === 3) await buildWidget(d, a, "large").presentLarge();
  else if (idx === 4) {
    const m = await speedTest();
    const ok = new Alert();
    ok.title = "Speed Test";
    ok.message = m ? `${m} Mbps download\nSaved to widget.` : "Test failed or timed out.";
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 5 && !d.offline) {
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
    ok.message = `ASN: ${d.asn || "?"}\nCountry: ${d.country || "?"}\nDNS: ${d.dnsOrg || "?"}`;
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 6) {
    const logs = readJSON(F.LOG) || [];
    const ok = new Alert();
    ok.title = "Event Log (" + logs.length + ")";
    ok.message = logs.length
      ? logs
          .slice(0, 15)
          .map(e => `${timeHHMM(e.ts)} [${e.type}] ${e.detail}`)
          .join("\n")
      : "No events yet.";
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 7 && !d.offline) {
    Pasteboard.copyString(buildReport(d, a));
    const ok = new Alert();
    ok.title = "Copied";
    ok.message = "Diagnostic report copied to clipboard.";
    ok.addAction("OK");
    await ok.present();
  } else if (idx === 8) {
    const h = new Alert();
    h.title = "Shortcut Setup";
    h.message =
      "Shortcuts › Automation › Wi-Fi (connected):\n1. Get Network Details (Network Name)\n2. Get IP Address (Local, IPv4)\n3. Text: {\"ssid\":\"<name>\",\"localIP\":\"<ip>\",\"type\":\"wifi\"}\n4. Run Script › NetDash, Parameter = that Text.";
    h.addAction("OK");
    await h.present();
  } else if (idx === 9) {
    const c = new Alert();
    c.title = "Reset NetDash Data?";
    c.addDestructiveAction("Reset All");
    c.addCancelAction("Cancel");
    if (await c.present() === 0) Object.values(F).forEach(delFile);
  }
}

await main();
Script.complete();
