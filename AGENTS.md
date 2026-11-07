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

Wenn der Nutzer neue Quizfragen, einen Fragensatz oder eine importierbare Fragen-JSON anfordert:

1. Lies automatisch `chatGPTAgents/chatGPT_agent_quizhero_question_rules.md` und befolge die dort beschriebene Recherche-, Qualitäts-, Dubletten- und Importlogik. Der Nutzer muss diese Datei im Prompt nicht nennen.
2. Prüfe den Auftrag vor der Recherche auf fachlich relevante Unklarheiten, insbesondere unklare Kategorie, Themenabgrenzung, gewünschte Fragenart, Quellenvorgaben oder widersprüchliche Anforderungen. Frage aktiv und möglichst gebündelt nach, bevor davon abhängige Fragen erstellt werden. Eindeutig ableitbare Details und Standardwerte erfordern keine Rückfrage.
   Enthält der Auftrag keine fachlichen Quellen-URLs, arbeite automatisch im offenen Recherchemodus und recherchiere selbst geeignete Quellen nach den Qualitätsregeln der Agentendokumentation. Dafür ist keine zusätzliche Freigabe nötig.
   Übergibt der Nutzer eine oder mehrere URLs ausdrücklich als Quellen für das Thema, aktiviere den geschlossenen Quellenmodus: Erzeuge Fragen ausschließlich aus den Inhalten dieser URLs, recherchiere keine zusätzlichen fachlichen Quellen und folge keinen dort verlinkten weiterführenden Seiten. Lokale und produktive QuizHero-Daten dürfen weiterhin ausschließlich für Kategorie-, Tag- und Dublettenprüfungen verwendet werden.
3. Prüfe vor der Generierung den lokalen Fragenbestand und den aktuellen Produktionsbestand read-only. Nutze mindestens `https://quiz-hero.de/api/index.php?action=public-data`.
4. Prüfe selbstständig, ob der Produktions-Adminbereich erreichbar und bereits angemeldet ist. Wenn kein authentifizierter Zugriff besteht, öffne `https://quiz-hero.de/admin/` in Chrome und teile dem Nutzer mit, dass er sich dort anmelden und anschließend kurz Bescheid geben soll. Frage nicht nach Benutzername oder Passwort und gib Zugangsdaten niemals selbst ein. Wenn Chrome nicht steuerbar oder Produktion nicht erreichbar ist, melde diesen fehlenden Zugriff ebenfalls selbstständig. Fahre mit der Fragenerstellung erst fort, nachdem der Nutzer den Zugang hergestellt oder den Admincheck ausdrücklich übersprungen hat.
5. Wenn der Nutzer sinngemäß `Kein Check im Adminbereich` antwortet, überspringe den authentifizierten Admincheck. Arbeite dann mit der öffentlichen Produktions-API und dem lokalen Bestand weiter und nenne im Prüfbericht, dass inaktive Produktionsfragen nicht geprüft werden konnten.
6. Wenn keine Anzahl genannt ist, erstelle höchstens 20 fachlich belastbare Fragen. Gib weniger aus, wenn sich nicht genügend eindeutig belegte, nicht doppelte Fakten finden lassen.
7. Speichere das Ergebnis als importierbare JSON-Datei nach dem aktuellen Adminschema. Verwende einen verständlichen Dateinamen unter `imports/`, zum Beispiel `questions-rom-kolosseum.json`.
8. Führe `node scripts/validate-question-data.js <datei> --category=<categoryId>` aus und behebe strukturelle Fehler. Bewerte mögliche semantische Dubletten inhaltlich.
9. Importiere oder veröffentliche nichts. Ändere keine vorhandenen Fragen, sofern der Nutzer dies nicht ausdrücklich verlangt.
10. Berichte knapp über Anzahl, Quellenprüfung, verworfene Kandidaten, Validator-Ergebnis, Umfang des Produktionsabgleichs und verbleibende Unsicherheiten.

Kurze Aufträge wie `20 Quizfragen: Rom – Kolosseum` oder `Neue Fragen für Neapel` reichen aus.

Für einen geschlossenen Quellensatz reicht beispielsweise: `15 Quizfragen: Rom – Kolosseum. Quellen: <URL1> <URL2>`.

Die Antwort `Kein Check im Adminbereich` ist eine gültige Entscheidung und darf nicht erneut hinterfragt werden.
