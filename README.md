# NetDash

NetDash is a dot-matrix network widget for the iPhone Home Screen. Check your public IP, DNS resolver and response time, see the latest VPN estimate, or open Scriptable to review network changes and copy a diagnostic report.

**v3.0.0 is the final release.** This repository is archived. The script, documentation and previous releases remain available.

[Download NetDash.js](https://github.com/Nagarjun04/NetDash/releases/download/v3.0.0/NetDash.js) · [Install or upgrade](#install-or-upgrade) · [Release notes](https://github.com/Nagarjun04/NetDash/releases/tag/v3.0.0)

![Dot Deck preview with a 32 ms response, a 125 Mbps speed result and four passing checks](docs/widget.svg)

*Dot Deck, the default medium layout. All previews use simulated network readings and the Vermilion theme.*

## What changed from v2

| Feature | [v2.0.0](https://github.com/Nagarjun04/NetDash/releases/tag/v2.0.0) | v3.0.0 |
| --- | --- | --- |
| Display | Text, icons and cards | Custom 5×7 dot lettering, paired-dot waveforms and a textured background |
| Medium | One layout | Dot Deck for network details or Dot Count for a larger latency reading |
| Small | Public IP, provider and check indicators | Large response time, VPN estimate, status, waveform and a dotted check bar |
| Large | Network details, statistics and five recent events | Three panels for IP and latency, network details and four checks. Events remain in the app. |
| Themes | `glyph`, `mono`, `matrix` | `vermilion` replaces `glyph` as the default. `mono` and `matrix` remain available. |
| VPN label | `OFF?` without a baseline | `DIRECT` on medium and large, `NET` on small, or `OFF` in the report when no VPN is detected |

The network probes, VPN scoring, 450 ms warning threshold, alert cooldowns and saved data formats carry over from v2.

## Install or upgrade

You need an iPhone with internet access and [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (currently iOS 17 or later). No API keys or extra libraries are required.

1. Open the [v3.0.0 source](https://raw.githubusercontent.com/Nagarjun04/NetDash/v3.0.0/NetDash.js) and copy the entire script.
2. Create a script named **NetDash** in Scriptable, paste the code and save it. If upgrading, replace the contents of your existing NetDash script.
3. Run NetDash and choose a preview. The two medium options are **Preview Medium (Dot Deck)** and **Preview Medium (Dot Count)**.
4. [Add a Scriptable widget](https://support.apple.com/en-us/118610) to your Home Screen. Choose small, medium or large. Touch and hold the widget, select **Edit Widget**, choose **NetDash** and leave the parameter empty.

**Upgrading from v2?** Keep the script name so your widgets and Shortcuts can find it. Your history, home baseline, Shortcut input, speed result, event log and alert timers carry over. Save any custom settings from `CFG` before replacing the script, then reapply them.

The menu and copied report display `NET.GLYPH v5`. This is the built-in label in the script distributed as NetDash v3.0.0.

## Choose a layout

![Dot Count preview featuring a large 32 ms response time beside network details](docs/count.svg)

*Dot Count puts latency first. See the [small](docs/small.svg) and [large](docs/large.svg) previews for the other sizes.*

The preview menu only changes the current preview. To keep Dot Count on the Home Screen, change `layout: "deck"` to `layout: "count"` in `CFG` and save. This setting only affects medium widgets. Set `theme` to `"vermilion"`, `"mono"` or `"matrix"` for any size.

The shield, pause and network symbols are part of the image. The optional `tapUrl` applies to the whole widget.

## Read the results

- **Latency** — `PING MS` measures a Cloudflare HTTPS request. Taller waveform columns indicate slower responses. NetDash keeps 24 samples by default. `AVG` is the mean and `J` or `JIT` is the average absolute difference between successive positive readings.
- **Loss** — `L` or `LOSS` reflects nonpositive entries in saved history. Failed IP lookups can reuse cached readings, so this figure cannot measure packet loss.
- **Network** — `CHG` counts observed public IP changes. `LOC` estimates the public IP’s location. DNS tags identify a recognized public resolver (`PUB`), the same organization as your public IP (`OWN`), another provider (`ISP`) or an unknown resolver (`?`).
- **Status** — `SAFE` means all checks passed. `WARN` means at least one warning and no failures. Any failure produces `RISK`. The dotted bar on small, Dot Deck and large reflects the share of passing checks.

| Check | What to look for |
| --- | --- |
| `PRT` · `TLS` | Apple’s captive portal probe and the Cloudflare HTTPS request. An unexpected portal response may indicate a Wi-Fi sign-in page. |
| `DNS` · `V6` | A possible home resolver leak or visible IPv6 while VPN appears on. A VPN may itself carry IPv6. |
| `LAT` · `WIF` | A response over 450 ms or a different Wi-Fi name while VPN appears off. These can affect the overall rating even when only four checks are visible. |

**VPN status is an estimate.** Cloudflare WARP, a provider keyword, a different network number (ASN) from home or a Shortcut reporting `"vpn": true` can each trigger it. Switching to cellular can cause a false positive. Neither `SAFE` nor `VPN ON` guarantees tunnel coverage.

NetDash requests a refresh after three minutes. [iOS schedules widget updates](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date), so changes between runs can be missed. If the public IP lookup fails, NetDash reuses the last reading. Only Dot Deck marks it `CACHE`. With no previous reading, the widget shows an offline state.

## Optional setup

### Wi-Fi details

1. Create a Shortcuts automation that runs when you join Wi-Fi.
2. Use **Get Network Details** for the network name and **Get IP Address** for the local IPv4 address.
3. In a **Text** action, replace the placeholders with the action outputs, keeping the quotes.

   ```json
   {"ssid":"<name>","localIP":"<ip>","type":"wifi"}
   ```

4. Add Scriptable’s **Run Script** action, select **NetDash** and pass the text as its parameter. Run it once.

The last values remain in use until replaced. Send `{"type":"cell"}` when switching to cellular. Dot Deck can show `?1` after the LAN address because its font lacks the separator character. The suffix represents a guessed gateway ending in `.1`.

### In Scriptable

- **Set home baseline (VPN OFF)** saves the network number, country, DNS organization and available Wi-Fi name. Run it on home Wi-Fi with a fresh reading and the VPN off.
- **Run speed test (~5 MB)** downloads a sample from Cloudflare. `SPD 125M 14M` means 125 Mbps measured 14 minutes ago. Regular refreshes skip this download.
- **View event log** shows up to 15 of the 20 events stored by default. **Copy diagnostic report** includes VPN reasoning, full addresses, protocol details, latency statistics and all checks.
- Allow notifications for **VPN Dropped**, **VPN IP Changed** and **Captive Portal**. Each has a separate switch in `CFG` and a 15-minute cooldown by default.

## Privacy and storage

NetDash contacts Cloudflare, ipify and IPinfo over HTTPS. It sends public and resolver IPs to IPinfo for organization and location lookups. The IP-API DNS lookup and Apple portal check use unencrypted HTTP.

Scriptable stores the readings locally. Redact IP addresses, location and Wi-Fi names before sharing a report or screenshot. **Reset saved data → Reset All** clears all six local files, including the baseline, Shortcut input and data shared with v2.

[All releases](https://github.com/Nagarjun04/NetDash/releases) · [Compare v2.0.0 and v3.0.0](https://github.com/Nagarjun04/NetDash/compare/v2.0.0...v3.0.0)
