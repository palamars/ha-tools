# Termix

This Home Assistant app runs the official [Termix](https://github.com/Termix-SSH/Termix) container as a managed app.

Termix provides a browser-based SSH terminal, an organized host list, reusable credentials, SSH keys, and SFTP file management.

## Scope

This package is intended for SSH and SFTP access. The optional `guacd` sidecar is not included, so RDP, VNC, and Telnet are unavailable.

## Storage and backup

Home Assistant maps the app's persistent data directory directly to `/app/data`. This stores the SQLite database, encrypted credentials, encryption keys, certificates, and session data.

The app uses cold backups so Home Assistant stops Termix while copying its SQLite data.

## Network

The web interface is exposed on TCP port 8080 by default. SSH connections originate from the Home Assistant machine toward the target hosts.

Do not expose the port directly to the public Internet. Prefer LAN or VPN access and enable HTTPS and two-factor authentication in Termix.

## Upstream image

The app uses:

```text
ghcr.io/lukegus/termix:2.7.1
```

Telemetry is disabled by default in this package.
