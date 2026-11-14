# Qualitätsregeln für QuizHero-Fragen

## Quellen und Fakten

**Offene Recherche:** Ohne vorgegebene fachliche URLs selbst recherchieren. Offizielle Institutionen, Museen, Behörden und wissenschaftliche Quellen bevorzugen; danach seriöse Fachportale/Nachschlagewerke. Wikipedia kann beim Einstieg helfen. Such-Snippets, automatisch erzeugte Texte und SEO-/Reiseblogs genügen nicht als Hauptbeleg.

**Geschlossene Quellen:** Bei ausdrücklich vorgegebenen Quellen-URLs ausschließlich deren gelesene Inhalte verwenden. Keine zusätzliche Fachrecherche und keinen weiterführenden Links folgen, solange der Nutzer dies nicht ausdrücklich erlaubt. `sourceUrl` muss eine der vorgegebenen URLs sein. Nicht lesbare oder ungeeignete Seiten melden und nicht eigenmächtig ersetzen. Sind alle unbrauchbar, um andere Quellen oder Freigabe offener Recherche bitten. Projekt-/Produktionsdaten bleiben ausschließlich für Kategorie-, Tag-, Welt- und Dublettenprüfung erlaubt.

**Eine belastbare, konkret passende Quelle pro Frage genügt.** Keine zweite Quelle verpflichtend verlangen. Die gespeicherte `sourceUrl` muss die richtige Antwort und das gesamte Hintergrundwissen ausdrücklich oder eindeutig ableitbar belegen. Bei unklaren, widersprüchlichen oder strittigen Aussagen die Frage präzisieren oder verwerfen; keine ungeklärte Behauptung ausgeben. Im offenen Modus darf bei Bedarf zusätzlich recherchiert werden.

Keine erfundenen Quellen, ungeprüften URLs oder Platzhalterbelege ausgeben. Seiten tatsächlich lesen. Inhalte eigenständig formulieren; keine längeren Quellenpassagen übernehmen.

## Fragen entwerfen und kontrollieren

Jede Frage prüft genau einen klaren Wissensfakt. Notwendiger Kontext steht in der Frage. Keine Ja/Nein-, Mehrfach-, Trick- oder Geschmacksfragen, unnötigen Verneinungen, Besucherinformationen (Preise, Öffnungszeiten, Tickets) oder zeitabhängigen Angaben ohne eindeutigen Zeitbezug. Die Kategorie darf die Antwort nicht bereits verraten.

Genau vier unterschiedliche, nicht leere Antworten, davon genau eine richtig:

- drei plausible, im konkreten Kontext eindeutig falsche Distraktoren;
- gleiche semantische Art, ähnliche Genauigkeit und passende Grammatik;
- keine Synonyme, überlappenden Ober-/Unterbegriffe, Witzantworten, „alle“ oder „keine der genannten Antworten“;
- nach Normalisierung von Schreibweise und Satzzeichen weiterhin verschieden.

`easy` bedeutet Grundlagenwissen/Wiedererkennung, `medium` spezifisches Wissen, `hero` belegtes Detailwissen ohne sprachliche Tricks. `backgroundKnowledge` ordnet die Antwort in ein bis drei belegten Sätzen ein, statt die Frage zu wiederholen; sonst leer lassen.

Nach fachlicher Fertigstellung Antworten mischen und `correct` als nullbasierten Index 0–3 setzen. Ab acht Fragen dürfen die Häufigkeiten der vier Indizes höchstens um eins abweichen; keine fünf gleichen Positionen hintereinander. Bei mehreren Dateien pro Datei prüfen.

Jede fertige Frage erneut gegen Quelle, richtige Antwort, alle Distraktoren und Hintergrundwissen prüfen. Nicht genügend gute Fakten vorhanden: weniger Fragen liefern und die Abweichung nennen, nicht auffüllen.

## Dubletten vermeiden

Zuerst gegen die vollständige lokale Docker-Datenbank einschließlich inaktiver Fragen prüfen, ergänzend lokale Dateien, verfügbare Produktion, offene Importdateien und alle neuen Pakete einbeziehen, auch über Kategoriegrenzen hinweg. Zugriffsreihenfolge und Grenzen stehen in `SKILL.md` eine Ebene höher. Intern den Faktenschlüssel `Hauptobjekt | geprüfte Eigenschaft/Beziehung | richtige Antwort` bilden.

- Gleicher normalisierter Fragetext oder gleicher Wissensfakt: verwerfen, auch bei anderer Formulierung oder Antwortreihenfolge.
- Gleiche richtige Antwort mit stark überlappendem Inhalt: inhaltlich vergleichen; bei verbleibender Unsicherheit verwerfen.
- Gleiches Objekt oder gleiche Antwortmenge allein ist keine Dublette; verschiedene Eigenschaften bleiben erlaubt.

Der lokale Validator erkennt exakte und heuristische Kandidaten, keine verlässliche semantische Gleichheit. Er lädt die lokale Docker-Datenbank, Produktion und offene Importdateien nicht automatisch; diese Vergleiche muss der Agent zusätzlich durchführen.

## Bildfragen und kurze Motivhinweise

Die Bilder bearbeitet der Nutzer. Keine Bilder erzeugen, bearbeiten, herunterladen oder ungeprüft extern einbinden.

- Existiert ein passendes Projektbild und wurde es gesichtet: geprüften Pfad in `imageUrl` und eine kurze Beschreibung des tatsächlichen Inhalts in `imageAlt` setzen.
- Fehlt das Bild: `imageUrl` leer lassen; in `imageAlt` einen kurzen konkreten Motivwunsch speichern: Ort, Objekt und höchstens ein bis zwei relevante Bildhinweise. Objektname ausdrücklich erlaubt, etwa `Rom, Engelsburg, Gesamtansicht vom Tiber mit Engelsbrücke`.
- Keine nichtssagenden Angaben wie „Hier steht ein Bild“, keine erfundenen Bildpfade. Ein fehlendes Motiv darf eine geplante Erkennungsfrage noch nicht beantwortbar machen; sie bleibt inaktiv.
- Der Motivhinweis ist vorläufig und kein fertiger Alternativtext. Vor Veröffentlichung muss der Nutzer Bildbezug und Beschreibung am gewählten Bild prüfen. Keine Bildbriefing-Eigenschaft zusätzlich erfinden.

Der Import leitet den Typ aus `imageUrl` ab. Ohne Bildpfad ist eine geplante Bildfrage technisch zunächst eine Textfrage. Kein `type` ausgeben. Alle generierten Fragen bleiben bis zur menschlichen Endkontrolle inaktiv und ungeprüft.
