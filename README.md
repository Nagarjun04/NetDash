# NetDash

NetDash puts your public IP, DNS resolver, provider and recent response times on your iPhone Home Screen. This terminal-style Scriptable widget also estimates VPN status and can alert you when it detects a possible VPN drop.

![Example NetDash widget showing Home Wi-Fi, a 32 ms response, a saved 125 Mbps download and four passing checks](docs/widget.svg)

*Example with a saved home network, Wi-Fi details from Shortcuts and a manual speed test.*

## Install

You need an iPhone with internet access and [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (currently iOS 17 or later). No API keys or extra libraries are required.

1. Open [NetDash.js](https://raw.githubusercontent.com/Nagarjun04/NetDash/main/NetDash.js) on your iPhone and copy the full script.
2. Create a script in Scriptable, name it **NetDash**, paste the code and save it.
3. Run it in Scriptable and select **Preview widget**.
4. [Add a widget to your Home Screen](https://support.apple.com/en-us/118610). Choose **Scriptable** and the **medium** size.
5. Touch and hold the widget, choose **Edit Widget** and select **NetDash** as the script. Leave the parameter empty.

`VPN OFF?` and `NET ? (shortcut)` are normal on a first run. You can [save a home baseline and add Wi-Fi details](#optional-setup) later.

## Read the widget

| Field | What it shows |
| --- | --- |
| `PUB` · `V6` | Public IP seen by Cloudflare and IPv6 seen by ipify. `= PUB` means both saw the same address. IPv6 is abbreviated. |
| `ISP` · `LOC` | Provider and approximate city and country for the public IP. These may reflect a VPN exit server. |
| `DNS` | Resolver IP tagged `public` for a recognized provider, `own-net` for the same organization as your public IP, or `isp` otherwise. `?` means unknown. |
| `IP` | Time on the current IP and total observed address changes. |
| `VPN` · `SEC` | Estimated VPN state and the combined result of the checks below. |
| `NET` · `LAN` · `GW` | Network name or type and local IP from Shortcuts. The `~` marks a guessed gateway using the Wi-Fi address with its last number changed to 1. |
| `LAT` | Cloudflare HTTPS request time in milliseconds, with a graph of up to eight readings. |
| `SPD` | Last successful manual download test in Mbps and its age. |

The clock shows the sample time. If the public IP lookup fails, NetDash shows the last sample marked `cache`, or `OFFLINE` if none exists.

## Optional setup

### Add Wi-Fi details

1. In Shortcuts, create a personal automation that runs when you join Wi-Fi.
2. Use **Get Network Details** for the Wi-Fi name and **Get IP Address** for the local IPv4 address.
3. Add a **Text** action with the example below. Replace `<name>` and `<ip>` with the two action outputs, keeping the quotes.

   ```json
   {"ssid":"<name>","localIP":"<ip>","type":"wifi"}
   ```

4. Add Scriptable’s **Run Script** action, choose **NetDash** and pass the text as its parameter. Run the automation once.

The next refresh shows the saved details and their age (`sc:`). After six hours, `NET` turns amber. Saved values stay in use until replaced. If the Wi-Fi name persists on cellular, pass `{"type":"cell"}` to the same action.

### Save your home network

On home Wi-Fi with your VPN off, run the Wi-Fi automation if configured. Check that the preview shows fresh data. Run NetDash in Scriptable and select **Set home baseline (VPN OFF!)**. This saves the network’s autonomous system number (ASN), country, DNS organization and available Wi-Fi name for comparison.

### Measure download speed

Choose **Run speed test (~5MB)** in Scriptable. NetDash downloads about 5 MB from Cloudflare and saves the result. Regular refreshes skip this download.

## Interpret the checks

**VPN is an estimate.** A provider name matching a VPN or hosting keyword, a different ASN from home, active Cloudflare WARP or a Shortcut reporting `"vpn": true` can each trigger `ON`. A country change alone is insufficient. Otherwise NetDash shows `OFF` with a baseline or `OFF?` without one.

For example, switching from home Wi-Fi to cellular can change your ASN and trigger `ON` even with no VPN running.

The `chk:` line uses `+` for pass, `!` for warning and `x` for failure. `SEC` shows **RISK** for any failure, **CAUTION** for warnings without failures and **SECURE** when all displayed checks pass.

| Check | What to look for |
| --- | --- |
| `portal` · `https` | Apple’s probe should return `Success` and Cloudflare’s HTTPS request should return data. An unexpected portal response may mean Wi-Fi sign-in is required. |
| `dns` | A warning means the resolver is unknown. A failure flags a possible DNS leak when VPN appears on and the resolver organization matches home but differs from the current network. |
| `ipv6` | A warning means ipify saw IPv6 while VPN appeared on. The VPN itself may carry IPv6. |
| `lat` · `wifi` | Extra warnings appear above 500 ms or when the reported Wi-Fi name differs from home while VPN appears off. |

**SECURE can appear with VPN OFF**, as in the example. The checks cannot verify tunnel coverage or rule out leaks.

## Refreshes and alerts

NetDash requests a refresh after three minutes. [iOS schedules widget updates](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date), so changes between runs can go unnoticed. Run the script in Scriptable for a fresh reading.

Allow notifications for Scriptable to receive these alerts. Both can display IP addresses.

- **VPN dropped** appears when the estimate changes from on to off.
- **IP changed** appears when the public IP changes and the new reading indicates VPN is on.

The `CFG` block at the top of the script controls the refresh request, font size, provider keywords and VPN drop alerts. Setting `alertOnVpnDrop` to `false` leaves IP change alerts enabled.

## Data and privacy

Scriptable stores the latest sample, up to 20 response times, the home baseline, Shortcut input and speed result in local JSON files.

NetDash contacts Cloudflare and ipify over HTTPS. The DNS lookup through IP-API and Apple’s portal check use **unencrypted HTTP**. NetDash sends public and resolver IPs to IPinfo when it needs organization or location details.

Your Wi-Fi name and LAN address stay local. Hide those details and your public IP before sharing screenshots.
