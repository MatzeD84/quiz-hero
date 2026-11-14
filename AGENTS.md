# QuizHero-Projektanweisungen

## Aenderungsumfang

- Nur den aktuell besprochenen Umfang bearbeiten. Keine eigenstaendigen Design- oder Verhaltensaenderungen an anderen Bereichen vornehmen. Bei gemeinsamen CSS-Regeln Auswirkungen auf bestehende Komponenten pruefen und deren Darstellung erhalten.

## Dokumentation

- Dokumentation gehoert zum Abschluss einer Aenderung und wird ohne gesonderte Aufforderung mitgepflegt.
- Abgeschlossene oder geaenderte Features in `docs/FEATURES.md` knapp und verstaendlich aktualisieren. Umgesetzte Funktionen, vorgemerkte Erweiterungen und unverbindliche Ideen klar unterscheiden.
- Entwicklungs-, Build-, Deployment-, Betriebs- und Wiederherstellungsprozesse in der passenden README oder Fachdokumentation unter `docs/` beschreiben. Bestehende Dokumentation aktualisieren und verlinken, statt widerspruechliche Doppelbeschreibungen anzulegen.
- Datenbankaenderungen mit Migration, betroffenen Tabellen/Feldern, Zweck und Auswirkungen auf bestehende Daten dokumentieren. Erforderliche Anwendungsschritte, Backup-/Ruecksprunggrenzen und bekannte Einschraenkungen festhalten; keine Zugangsdaten oder personenbezogenen Beispieldaten aufnehmen.
- Relevante Pruefungen und verbleibende Grenzen nachvollziehbar festhalten. Lokalen Implementierungsstand und tatsaechlich veroeffentlichten Stand nicht gleichsetzen. Umfang der Dokumentation an die Aenderung anpassen.
- `docs/hinweise.md` bleibt die persoenliche Erinnerung des Nutzers und wird nur auf ausdruecklichen Wunsch bearbeitet.

## CSS und Design-Tokens

- Farben ausschliesslich in zentralen Custom Properties unter `styles/abstracts/tokens.css` und `styles/themes/app-tokens.css` definieren. Komponenten verwenden semantische Rollen wie `--color-answer-correct-bg`; keine direkten Hex-, RGB- oder benannten Farbwerte. Einmalige Transparenzen duerfen lokal mit `color-mix()` aus diesen Rollen abgeleitet werden; keine Prozentwert-Tokenfamilien anlegen.
- Wiederverwendete Abstaende, Gaps, Schriftfamilien/-groessen/-gewichte, Radien, Rahmenbreiten/-stile, Schatten, Z-Ebenen, Dauer und Easing von Transitionen/Animationen aus den vorhandenen Tokens beziehen. Vor neuen Tokens die bestehenden pruefen.
- Kompakte Skalen beibehalten: maximal 10 Schriftgroessen, 10 Abstaende und drei Eckradien plus Pill/Kreis. Aehnliche Werte vereinheitlichen. Seltene optische Korrekturen duerfen literal in der Komponente stehen; dafuer keine neuen Tokens erzeugen.
- Eindeutige Rollen benennen, keine historischen Farbnamen wie `carrot` fuer eine Petrolfarbe. Skalierte Groessen duerfen nummerierte Skalentokens verwenden. Komponentenbezogene Geometrie darf lokale Custom Properties erhalten.
- Primitive CSS-Werte wie `0`, `auto`, `none`, `100%`, `currentColor` und einmalige Layoutberechnungen nicht mechanisch tokenisieren. Breakpointwerte bleiben in Media Queries literal, weil native Custom Properties dort nicht ausgewertet werden.
- Quellen unter `styles/` bearbeiten; `public/styles.css` ausschliesslich mit `node scripts/build-css.js` erzeugen. Dieser Build prueft automatisch die Token-Regeln. Bei Stylingaenderungen zusaetzlich `node scripts/check-bem.js` ausfuehren. Dokumentation: `styles/README.md`.

## Deaktivierte Buttons

- Deaktivierte Buttons bleiben sichtbar und nutzen den zentralen Token `--opacity-disabled` (0.45) und `cursor: not-allowed`; keine komponentenweisen Opazitaetswerte. Keine aktiven Hovereffekte bei deaktivierten Aktionen.
- Native Buttons mit `disabled` sperren. `aria-disabled="true"` allein blockiert keine Aktion: Verhalten ebenfalls absichern. Bei fehlender Browser-Unterstuetzung Begruendung und Alternative anzeigen.
- Ausnahme: Als richtig/falsch markierte Quizantworten bleiben nach dem Sperren deckend, damit die Ergebnisfarben gut lesbar bleiben.

## Fotos im QuizHero-Bildstil

- Bei der Umwandlung eigener Fotos in QuizHero-Fragenbilder den lokalen Skill `.agents/skills/quizhero-bildstil/SKILL.md` lesen und verwenden. Ablauf und Grenzen: `docs/QUIZHERO-BILDSTIL.md`.
- Referenzen sind lose Gestaltungshilfen fuer Low-Poly und Details. Farben, Licht, Perspektive, Tiefe und Eigenart des jeweiligen Fotos erhalten; keine einheitliche Gesamtoptik oder starre Hauptreferenz erzwingen.

## Quizfragen erstellen

Bei neuen Quizfragen, Fragensätzen oder importierbarer Fragen-JSON automatisch den lokalen Skill `.agents/skills/quizhero-fragen/SKILL.md` lesen und verwenden. Er regelt Recherche, read-only-Abgleich mit lokalem und aktuellem Produktionsbestand, Qualitätsprüfung, Bildmotive und JSON-Dateiausgabe im Chat. Der Nutzer muss den Skill nicht ausdrücklich nennen.

Eine belastbare Quelle je Frage genügt. Bildfragen bleiben bevorzugt; die Bilder bearbeitet der Nutzer. Import und Veröffentlichung sind nicht Bestandteil der Fragenerstellung. Die Entscheidung `Kein Check im Adminbereich` respektieren und nicht erneut hinterfragen.

Für Kategorie-, Tag-, Welt- und Dublettenprüfungen zuerst die vollständige lokale Docker-Datenbank einschließlich inaktiver Fragen read-only verwenden, sofern erreichbar. Bei nutzbarem vollständigem lokalen Bestand ist kein Produktions-Adminlogin zum Fortfahren erforderlich; öffentliche Produktion ergänzend prüfen und Grenzen des Produktionsabgleichs nennen. Einzelheiten und Fallback im Fragen-Skill.
