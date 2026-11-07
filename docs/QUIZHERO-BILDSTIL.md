# Eigene Fotos im QuizHero-Bildstil

Stand: 07.11.2026. Lokaler Arbeitsablauf mit erstem Fototest; keine Websiteaenderung und keine neuen Fragenbilder veroeffentlicht. Das Forum-Romanum-Testergebnis wurde vom Nutzer positiv bewertet.

## Verwendung

Im QuizHero-Projektchat ein eigenes Foto hochladen oder dessen lokalen Pfad angeben und zum Beispiel schreiben: „Bitte mit $quizhero-bildstil im QuizHero-Stil umsetzen.“ Das Foto gibt Motiv, Perspektive, Farben, Licht und Tiefe vor. Gewuenschte Abweichungen wie Abendlicht koennen ergaenzt werden.

Der [Skill](../.agents/skills/quizhero-bildstil/SKILL.md) enthaelt den Ablauf. Die [Stilregeln](../.agents/skills/quizhero-bildstil/references/stilregeln.md) beschreiben die Gestaltung; der [Referenzkatalog](../.agents/skills/quizhero-bildstil/references/bildreferenzen.md) erschliesst vierzehn Bildkopien aus Italien. Alle Beispiele sind lose Hilfen ohne Hauptreferenz. Farbigkeit, Wetter, Tiefe und Aussehen duerfen und sollen variieren.

Der Skill liegt projektlokal unter `.agents/skills/quizhero-bildstil/`. Falls die Oberflaeche ihn nicht automatisch erkennt, ausdruecklich auf `.agents/skills/quizhero-bildstil/SKILL.md` verweisen und diese Datei lesen lassen. Die Projektanweisungen in `AGENTS.md` verweisen ebenfalls darauf. Ein gewoehnlicher ChatGPT-Chat ohne lokalen Projektzugriff kann diese Pfade nicht lesen; dort Anleitung und ausgewaehlte Bilder zusaetzlich bereitstellen. Die Verfuegbarkeit des eingebauten Bildwerkzeugs ist Voraussetzung.

## Ergebnisse und Pflege

Referenzsammlung nach Nutzerfeedback auf vierzehn Beispiele erweitert: Hadriansvilla und Ponte Vecchio 2 ergaenzt, den bereits vorhandenen Trevi-Brunnen beibehalten. Stilregeln praezisiert: kleine und mittlere Facetten organisch mischen, Wolkenformen zusammenhaengend halten und Wasser mit natuerlichen Wellen kombinieren. Keine starre Dreiergruppe oder gemeinsame Farbpalette vorgeschrieben.

Zweites Testmotiv: [Forum Romanum](../output/quizhero-bildstil/rom-forum-romanum-test-01.md) aus einer Tagesaufnahme mit Hadriansvilla und Trevi-Brunnen als losen Referenzen. PNG mit 1536 x 1024 Pixeln geprueft, Besucher entfernt, Ruinen und Tiefenstaffelung visuell erhalten. Ergebnis heller und waermer als die Vorlage; kleine generative Architekturabweichungen. Vom Nutzer positiv bewertet.

Eine [dritte Engelsburg-Testvariante](../output/quizhero-bildstil/rom-engelsburg-abend-test-03.md) wurde auf Nutzerwunsch direkt aus dem Original mit Hadriansvilla, Ponte Vecchio 2 und Trevi-Brunnen als losen Stilreferenzen erstellt: abwechslungsreiche Facettengroessen, zusammenhaengende Wolkenformen sowie natuerliche Wellen zwischen polygonalen Wasserflaechen. PNG mit 1536 x 1024 Pixeln geprueft; Bewertung noch offen.

Nach dem ersten Engelsburg-Test praezisiert: Himmel und Wasser bevorzugt mit kleinen, feinen, kompakten Facetten umsetzen; grosse langgezogene Splitter vermeiden. Die [zweite Testvariante](../output/quizhero-bildstil/rom-engelsburg-abend-test-02.md) setzt dieses Nutzerfeedback um. Ihre Stilstaerke ist noch nicht vom Nutzer bestaetigt.

Entwuerfe samt verwendetem Prompt kommen standardmaessig nach `output/quizhero-bildstil/`. Neue Dateinamen verwenden und Originalfotos unveraendert lassen. Standard fuer Fragenbilder: PNG, 3:2, Zielgroesse 1536 x 1024; tatsaechliche Ausgabe pruefen und Abweichungen melden. Motivverlust durch erzwungenes Zuschneiden vermeiden.

Erst bei entsprechendem Auftrag Ergebnisse nach `public/images/italien/<ort>/` uebernehmen. Eine dort gespeicherte Datei ist noch keine zugeordnete oder veroeffentlichte Quizfrage. Die [Mediathek](MEDIA.md) beschreibt die Bildverwaltung.

Referenzkopien bleiben von spaeteren Aenderungen der Websitebilder unabhaengig. Bei bewusstem Austausch Katalog und Bildkopie gemeinsam aktualisieren. Keine feste Hauptreferenz oder gemeinsame Gesamtpalette einfuehren.

## Kosten und Grenzen

Ausschliesslich die verfuegbare eingebaute Bildgenerierung im vorhandenen ChatGPT-/Codex-Zugang nutzen. Kein separater KI-API-Zugang, keine Zusatzcredits oder automatische Aufladung. Bei Authentifizierungs-, Kontingent- oder Werkzeugproblemen stoppen und informieren. Abrechnungseinstellungen wurden bei der Vorbereitung nicht geprueft; dies ist keine Zusage unbegrenzter oder kostenloser Generierung.

Die Vorbereitung umfasst Sichtung der vierzehn Beispiele, Abgleich aller Referenzkopien mit den Originalen per SHA-256 sowie Pruefung von Skillname, Metadaten und 24 lokalen Verknuepfungen. Der mitgelieferte Python-Skillvalidator konnte wegen eines nicht ausfuehrbaren Python-Starters nicht laufen; die Strukturpruefung erfolgte ersatzweise mit Node.js. `git diff --check` meldete keine Whitespacefehler. Automatische Skill-Erkennung in einem neuen Chat wurde noch nicht erprobt.

Erster Generierungstest: Nutzerfoto von Engelsburg und Engelsbruecke zur blauen Stunde mit zwei losen Referenzen umgesetzt. PNG mit 1536 x 1024 Pixeln geprueft; Himmel und Wasser deutlich facettiert, Perspektive und Abendfarben visuell erhalten. Kleine Architekturdetails generativ vereinfacht. Entwurf und Prompt: [Testprotokoll](../output/quizhero-bildstil/rom-engelsburg-abend-test-01.md). Noch keine Nutzerfreigabe als zusaetzliche Stilreferenz.

Generative Bearbeitung kann kleine Bauformen, Inschriften und verdeckte Details veraendern; Ergebnisse gegen das Original sichten. Keine automatische Adminintegration und kein Training eines eigenen Bildmodells eingerichtet.
