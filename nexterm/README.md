# Nexterm Experimental

Home Assistant add-on wrapper for the official [Nexterm](https://github.com/gnmyt/Nexterm) All-In-One image.

Nexterm provides a centralized server list and remote access through SSH, SFTP, RDP, and VNC. It also has an official Android client which connects to the same server and uses the same saved hosts and credentials.

## Status

Nexterm itself is still beta software. This add-on is intended for evaluation alongside Termix; do not remove the existing installation until Nexterm has been tested with real mobile and reconnect scenarios.

Upstream version: **1.2.2-BETA**.

## First start

1. Install and start the add-on.
2. Open `http://HOME_ASSISTANT_IP:6989` or use **Open Web UI**.
3. Complete Nexterm's first-run account setup.
4. Add one non-critical SSH host before importing the rest.

The add-on intentionally exposes a direct TCP port instead of Home Assistant Ingress. The Nexterm Android application and an external reverse proxy need a stable direct URL.

## Persistent data and encryption

Nexterm data is stored in the Home Assistant add-on data directory mounted at `/app/data` and is included in cold add-on backups.

On the first start, the wrapper generates a unique 256-bit encryption key and stores it as `/app/data/.encryption_key` with restrictive permissions. The same key is reused after restarts and upgrades. Never delete or replace this file independently of the database: saved passwords, SSH private keys, and passphrases depend on it.

The key is never printed to the add-on log.

## Logs

Server startup messages are visible in the Home Assistant add-on log. Nexterm also stores engine logs under `/app/data/logs`.

## Initial mobile test

- Confirm that the command line stays visible above the Android on-screen keyboard.
- Test portrait and landscape rotation.
- Start a long command, close the browser/app for several minutes, then reconnect.
- Test password and private-key authentication.
- Test `Ctrl`, `Esc`, `Tab`, arrows, copy, and paste.
