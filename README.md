# Stabskarte 1939

Rundenbasiertes Strategiespiel im Browser, ohne Bauschritt und ohne Abhängigkeiten.
Spielen: https://claude.ai/artifact/5fViUXCXDVbkycF64LXRRW (auch als Gast ohne Konto).

## Starten und prüfen
- Lokal: `python3 -m http.server` in diesem Ordner, dann http://localhost:8000 öffnen. Konto, Speichern in der Cloud und die KI-Spielleitung gibt es nur im Artifact, lokal rechnet das Regelwerk.
- Prüfen mit Node: `node pruefung.js 55` prüft Teil 55. Die Teile stehen in `pruefung.js` als `teil("…")`. Erwartet wird „Alles in Ordnung“.

## Aufbau
- `index.html` lädt alle Skripte der Reihe nach, sie teilen sich einen globalen Namensraum. `laden.js` lädt die Regeln in Node.
- Regeln: `regeln.js`, `wirtschaft.js`, `armee.js`, `politik.js` und weitere. Oberfläche: `oberflaeche.js`, `leitung.js`, `ansichten.js`, `provinzfenster.js`.
- [ENTWICKLUNG.md](ENTWICKLUNG.md) beschreibt Regeln für Änderungen und den Verlauf. Bitte zuerst lesen.

## Zusammenarbeit von Claude und ChatGPT
- Vorschläge kommen auf einem eigenen Branch als Pull Request, nicht direkt auf `main`. Kleine, einzeln geprüfte Änderungen.
- `main` entspricht der Fassung im Spiel. Änderungen kommen erst nach einer Prüfung ins Spiel.
- Feste Vorgaben: Die Karte bleibt der Hauptbildschirm. Spielen als Gast bleibt möglich. Alte Spielstände müssen laden. Jeder Knopf hat eine Wirkung. Alles ist auf Deutsch und am Handy bedienbar. Vorhandene Funktionen bleiben erhalten.
