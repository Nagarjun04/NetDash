# NetDash

NetDash is a network widget for the iPhone Home Screen. Check your public IP, DNS resolver and response times, see why NetDash thinks your VPN is on, and review recent network changes in Scriptable.

[Download NetDash.js](https://github.com/Nagarjun04/NetDash/releases/download/v2.0.0/NetDash.js) · [Install or upgrade](#install-or-upgrade) · [Release notes](https://github.com/Nagarjun04/NetDash/releases/tag/v2.0.0)

![Medium NetDash widget showing Home Wi-Fi, a 32 ms response, a saved 125 Mbps download and four passing checks](docs/widget.svg)

*Illustrated medium widget with sample data in the default Glyph theme. [Small preview](docs/small.svg) · [Large preview](docs/large.svg)*

## What’s new in v2.0.0

| Feature | [v1.0.0](https://github.com/Nagarjun04/NetDash/releases/tag/v1.0.0) | v2.0.0 |
| --- | --- | --- |
| Layout | Medium terminal view | Small, medium and large layouts with icons and dot charts |
| Appearance | Green on black | `glyph`, `mono` and `matrix` themes, plus an optional tap URL |
| Response time | 20 readings saved, 8 graphed | 24 saved by default, with average, jitter and a larger history chart |
| Warnings | Above 500 ms, with `SECURE`, `CAUTION` and `RISK` labels | Above 450 ms, with `SAFE`, `WARN` and `RISK` labels |
| Alerts | Possible VPN drops and IP changes while VPN appears on | Adds captive portal alerts, individual switches and a 15-minute cooldown per alert type |
| Diagnostics | IP change counter and check symbols | Event log, VPN reasoning, Cloudflare data center, TLS and HTTP details, and a copyable report |

NetDash also recognizes more VPN and hosting provider names, adds Control D and Mullvad to its public DNS list, and accepts `ip` as an alternative to `localIP` from Shortcuts.

## Install or upgrade

You need an iPhone with internet access and [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (currently iOS 17 or later). No API key or extra library is required.

1. Open the [v2.0.0 script](https://raw.githubusercontent.com/Nagarjun04/NetDash/v2.0.0/NetDash.js) and copy the complete file.
2. In Scriptable, create a script named **NetDash** or replace the contents of your existing NetDash script. Save it.
3. Run the script and choose **Preview Small**, **Preview Medium** or **Preview Large**.
4. [Add a Scriptable widget](https://support.apple.com/en-us/118610) in your preferred size. Touch and hold it, choose **Edit Widget**, select **NetDash** and leave the parameter empty.

**Upgrading from v1?** Keep the same script name so existing widgets and Shortcuts can still find it. The two releases share local files for network history, the home baseline, Shortcuts input and the latest speed result. Copy any custom `CFG` settings you want to keep before replacing the script. The old global `fontSize` option is gone.

**Version label** — The menu and copied report display `NET.GLYPH v4`. This is the built-in label in the script distributed as NetDash v2.0.0.

## Choose a size

| Size | What you’ll see |
| --- | --- |
| [Small](docs/small.svg) | VPN estimate, overall status, public IP, provider, current response time, 12 chart columns and four check indicators. |
| [Medium](docs/widget.svg) | 18 chart columns, average and jitter, public IP age and change count (`Δ`), location, DNS, IPv6, Wi-Fi details, and the last speed result when available. |
| [Large](docs/large.svg) | Full public IP, provider and network number (ASN), DNS organization, protocol details, 24 chart columns, latency statistics, detailed checks and the five latest events. |

The clock shows when the sample was taken. If the public IP lookup fails, NetDash reuses the last saved reading. Only the medium layout marks it `CACHE`. With no saved reading, all sizes show `OFFLINE`.

## Understand the results

**VPN** is an estimate. A matching provider name, a change from your home ASN, active Cloudflare WARP or a Shortcut reporting `"vpn": true` can each trigger `ON`. Switching to cellular can change your ASN and cause a false positive. Otherwise the label is `OFF` with a home baseline or `OFF?` without one. Run NetDash to see the reasons behind the estimate.

**SAFE** means the checks passed, **WARN** means at least one warning and no failures, and **RISK** means at least one failure. `SAFE` can appear with VPN off. These checks cannot verify tunnel coverage or rule out leaks.

| Check | What it means |
| --- | --- |
| `PRT` · `TLS` | Apple’s portal probe looks for `Success`. A different response may mean Wi-Fi sign-in is needed. The HTTPS check uses the Cloudflare request. |
| `DNS` | `pub` indicates a recognized resolver, `own` a matching network organization, `isp` another provider and `?` an unknown resolver. A possible leak is flagged if VPN appears on and the resolver organization matches home but differs from the current network. |
| `V6` | An IPv6 address seen by ipify while VPN appears on triggers a warning. The VPN may itself support IPv6. |
| `LAT` · `WIF` | Extra warnings for a request over 450 ms or a different Wi-Fi name while VPN appears off. These affect overall status even when the small layout only shows the four main checks. |

The chart measures Cloudflare HTTPS request time. Jitter is the average absolute difference between consecutive positive readings. The large view’s `loss` figure counts nonpositive entries in saved history. Failed IP lookups usually reuse cached data, so this percentage cannot measure packet loss.

## Optional setup

### Wi-Fi name and local address

1. In Shortcuts, create an automation for joining Wi-Fi.
2. Use **Get Network Details** for the network name and **Get IP Address** for the local IPv4 address.
3. Add a **Text** action. Replace the placeholders below with the action outputs, keeping the quotes.

   ```json
   {"ssid":"<name>","localIP":"<ip>","type":"wifi"}
   ```

4. Add Scriptable’s **Run Script** action, choose **NetDash** and pass the text as its parameter. Run once.

`NO SC` means no Shortcut data is available. The medium header shows its age beside `sc`. After six hours the network label changes color, but the data stays in use until replaced. Pass `{"type":"cell"}` when switching to cellular. The gateway is a guess ending in `.1`.

### Home baseline and speed test

- On home Wi-Fi with VPN off, run the automation if configured. Confirm the reading is fresh and choose **Set home baseline (VPN OFF)**. This saves the ASN, country, DNS organization and available Wi-Fi name.
- Choose **Run speed test (~5 MB)** for a manual Cloudflare download. The medium widget and report show the saved result in Mbps. Regular refreshes skip the download.

### Appearance and alerts

Edit `CFG` at the top of the script to choose `glyph` (dark with color accents), `mono` (grayscale with red failures) or `matrix` (green). Set `tapUrl` to open a URL when you tap the widget.

Allow Scriptable notifications for **VPN Dropped**, **VPN IP Changed** and **Captive Portal**. Each can be disabled separately. All IP changes are logged, but an IP change notification requires a positive VPN estimate. NetDash requests a refresh after three minutes. [iOS controls the actual schedule](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date), so events between runs can be missed.

## History and privacy

**View event log** shows the most recent 15 of 20 stored events by default. **Copy diagnostic report** puts network details, VPN reasoning, speed and checks on the clipboard. Redact IP addresses, Wi-Fi names and location before sharing reports or screenshots.

NetDash contacts Cloudflare, ipify and IPinfo over HTTPS. It sends public and resolver IPs to IPinfo for organization and location lookups. IP-API’s DNS lookup and Apple’s portal check use **unencrypted HTTP**.

Scriptable stores data locally. **Reset saved data → Reset All** clears network history, the home baseline, Shortcut input, speed result, events and alert timestamps, including data shared with v1.
