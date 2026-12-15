# Tri Planer

Triathlon-Planer mit Lebensbereichen und Garmin-Daten. Läuft im Browser und lässt sich auf dem
iPhone über **Teilen → Zum Home-Bildschirm** wie eine App installieren.

| Bereich | Inhalt |
|---|---|
| **Heute** | Readiness, Body Battery, Schlaf, HRV mit Tagesempfehlung · Aufgaben · Habits · Fokus der Woche · Wochenziele |
| **Woche** | Umfang Schwimmen/Rad/Laufen/Kraft gegen dein Wochenziel, Tagesübersicht, Einheiten |
| **Lebensrad** | Lebensbereiche 1–10 bewerten, eigene Bereiche, Fokus der Woche |
| **Ziele** | Ziele (manuell oder automatisch aus Garmin, z. B. „3× Schwimmen pro Woche“), Habits mit Streaks |
| **Notizen** | Brain-Dump per Sprache oder Text, automatisch in Aufgaben, Ziele und Notizen sortiert |
| **Pace** | Zielzeit-Rechner für Sprint, Olympisch, 70.3 und Langdistanz |
| **Ich** | Garmin-Verbindung, Wettkampf-Countdown, Wochenstunden, Backup |

Ohne Garmin-Verbindung zeigt die App Beispieldaten.

## Entwickeln

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # Ergebnis in dist/
```

## Garmin

Siehe [`garmin-sync/README.md`](garmin-sync/README.md).

## Daten & Datenschutz

Ziele, Habits und Notizen werden nur lokal im Browser gespeichert (Backup unter **Ich**).
Garmin-Daten kommen von deinem eigenen Sync-Server und landen nie im Repository.
