# Bauen und veröffentlichen

## Zum Testen bauen
Actions → „Windows-Version bauen“ → Run workflow. Nach einigen Minuten liegt unten beim Lauf `Vertexhearth-Windows` zum Herunterladen.

## Veröffentlichen
Releases → Draft a new release → neuen Tag anlegen (z. B. `v3.10.0`) → Publish release.
Die `.exe`-Dateien werden nach dem Bau angehängt.

Die Update-Suche im Programm funktioniert nur, wenn das Projekt **Public** ist.

## Neue Version
Version in `package.json` und `VERSION` in `src/index.html` erhöhen, `NOTES.md` anpassen, neuen Tag veröffentlichen.

## Lokal starten
    npm ci
    npm start
