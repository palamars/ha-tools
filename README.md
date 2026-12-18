# Home Assistant add-ons

Public Home Assistant add-on repository maintained by palamars.

## Dashboard cards

### Outage Strip

A compact daily timeline for a calendar of planned power outages. The orange marker shows the current time in Kyiv. Tap an interval to see its start, end and duration. Tap it again to return to the current or next interval. An empty calendar does not confirm that power is available.

1. In Home Assistant 2026.11 or later open **Settings → Marketplace → Add from link** and enter `palamars/ha-tools`. Choose **Dashboard** if prompted. The Apps store below is for the separate server apps.
2. Install **HA Tools — Outage Strip** and reload the dashboard. If migrating from a manual install, remove the old dashboard resource pointing at `/local/outage-strip.js` before reloading.
3. Edit a dashboard, add **Outage Strip**, select the planned outage calendar and optionally set a title. Use one card per location.

Optional YAML example (replace the example entity):

```yaml
type: custom:outage-strip
entity: calendar.example_outage_schedule
title: Home
```

Every timed event in that calendar is treated as an outage. The card reads today's events from Home Assistant when opened, when the calendar state changes and every five minutes while displayed. It does not contact the grid operator directly.

## Available add-ons

### Nexterm Experimental

An experimental Home Assistant wrapper for the official [Nexterm](https://github.com/gnmyt/Nexterm) All-In-One container. Nexterm provides SSH, SFTP, RDP, and VNC access, a centralized host list, encrypted credential storage, and an official Android client.

Current add-on version: **1.2.2-beta.1** (upstream **1.2.2-BETA**).

The wrapper generates a unique encryption key on first start and keeps it with the Nexterm database in the Home Assistant app data directory. A direct port is exposed for the Android client and reverse proxies; Home Assistant Ingress is intentionally not enabled.

### Termix

A lightweight Home Assistant wrapper for the official [Termix](https://github.com/Termix-SSH/Termix) container. It provides a self-hosted SSH/SFTP web portal with a shared host list and encrypted credential storage.

Current version: **2.7.1**.

This package intentionally omits the optional `guacd` sidecar, so RDP, VNC, and Telnet are not available. SSH and SFTP work normally.

### InfluxDB MCP

Read-only MCP server for Home Assistant + InfluxDB v1 / InfluxQL.

Current version in this public repository: **0.5.0**.

## Add this repository to Home Assistant

Home Assistant → Settings → Apps/Add-ons → App/Add-on Store → ⋮ → Repositories → add:

```text
https://github.com/palamars/ha-tools
```

Then refresh the store and install the required app.

## Secrets

No real local values are stored in this repository.

Termix credentials, SSH keys, its SQLite database, and encryption material are stored in the Home Assistant app data directory.

Nexterm's database, logs, and generated encryption key are likewise stored in its own Home Assistant app data directory.

For InfluxDB MCP, configure sensitive values only in Home Assistant app options. OAuth access tokens are created at runtime in `/data/oauth_tokens.json`.

## InfluxDB MCP tools

- `health` — add-on and InfluxDB connectivity check.
- `show_databases` — list InfluxDB databases.
- `show_measurements` — list measurements.
- `show_field_keys` — list fields for a measurement.
- `show_tag_values` — list tag values.
- `find_series_by_entity` — find series by Home Assistant `entity_id`.
- `query_influx` — run read-only `SELECT` or `SHOW` InfluxQL.
- `energy_day_night` — calculate kWh split by day/night tariff.
- `energy_hourly_distribution` — calculate energy distribution by local hour.

`query_influx` blocks write/admin statements and multiple statements.
