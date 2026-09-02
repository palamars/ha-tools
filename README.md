# Home Assistant add-ons

Public Home Assistant add-on repository maintained by palamars.

## Available add-ons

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
