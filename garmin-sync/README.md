# Garmin-Sync für den Tri Planer

Garmin bietet Privatpersonen keine offene Schnittstelle. Dieses kleine Python-Programm
meldet sich mit deinem Garmin-Konto an (inoffizielle Bibliothek
[`garminconnect`](https://github.com/cyberjar09/python-garminconnect)) und liefert der App
deine Daten: Readiness, Body Battery, Schlaf, HRV, Ruhepuls, Schritte, Stress, Trainingsstatus,
VO2max und die Aktivitäten der letzten 14 Tage.

> ⚠️ Deine Zugangsdaten und Daten bleiben bei dir: `.env`, `.tokens/` und `garmin.json`
> sind in `.gitignore` und dürfen **nie** ins (öffentliche) Repository.

## Einrichten

```bash
cd garmin-sync
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # E-Mail, Passwort und APP_TOKEN eintragen
python sync.py            # erster Login, fragt ggf. nach dem MFA-Code
```

Danach liegen die Login-Tokens in `.tokens/`. Das Passwort in `.env` kannst du dann wieder löschen.

## Variante A: Datei importieren (am einfachsten)

`python sync.py` erzeugt `garmin.json`. In der App unter **Ich → garmin.json importieren** laden.

## Variante B: Automatisch per Sync-Server

```bash
python server.py          # http://<rechner>:8787/snapshot
```

In der App unter **Ich**: Sync-Server-URL und `APP_TOKEN` eintragen. Die App lädt dann bei jedem Öffnen
automatisch. Der Server fragt Garmin höchstens alle `REFRESH_MINUTES` ab.

Wo der Server laufen kann:
- **Zuhause** (Raspberry Pi, NAS, PC). Von unterwegs erreichbar z. B. über Tailscale oder Cloudflare Tunnel (HTTPS).
- **Kleiner Cloud-Server** (z. B. Fly.io, Render, Hetzner). Dort `.env` als Secrets setzen
  und `ALLOWED_ORIGIN` auf die Adresse der App setzen.

Die App läuft über HTTPS, deshalb muss auch der Server per HTTPS erreichbar sein (Ausnahme: `localhost`).
