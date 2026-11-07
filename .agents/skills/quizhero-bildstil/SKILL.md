---
name: quizhero-bildstil
description: Eigene Fotos in QuizHero-Fragenbilder mit selektivem Low-Poly-Stil umwandeln. Bei QuizHero-Bildstil, Foto-Stilisierung oder Fragenbildern aus Fotovorlagen verwenden, nicht fuer UI-Gestaltung oder neue Quizfragen.
---

# QuizHero-Bildstil

## Ziel und Prioritaeten

Erzeuge aus dem Nutzerfoto eine detailreiche Illustration mit selektivem Low-Poly-Stil. Die Eigenart des Fotos bleibt erhalten: Perspektive, Bildaufbau, Farben, Licht, Wetter und raeumliche Tiefe. Referenzen vermitteln Gestaltungstechniken, keine verbindliche Farbpalette, Komposition oder einheitliche Stimmung. Es gibt keine Hauptreferenz und keine Pflicht zur optischen Gleichheit aller Bilder.

Lies die [Stilregeln](references/stilregeln.md). Nutze den [Referenzkatalog](references/bildreferenzen.md) zur Auswahl passender Beispiele; lade nicht automatisch alle Bilder.

## Ablauf

1. Originalfoto betrachten. Lokale Bilddateien zuerst mit dem verfuegbaren Bildbetrachter laden. Nur bei fachlich relevanten fehlenden Angaben nachfragen.
2. Nach Bedarf wenige Referenzen waehlen, meist zwei bis vier, fuer konkrete Aspekte wie Architekturdetail, Himmel oder Wasser. Die Auswahl ist keine Pflichtanzahl. Ausgewaehlte Bilder tatsaechlich betrachten. Ohne passenden Vergleich nach den Stilregeln arbeiten, statt ein fremdes Motiv aufzuzwingen.
3. Eingebaute Bildgenerierung verwenden und deren Bildgenerierungs-Skill beachten. Eingabebilder eindeutig zuordnen: Originalfoto = Bearbeitungsziel und Motivquelle; weitere Bilder = ausschliesslich lose Gestaltungsreferenzen. Referenzen als Bildinputs ueber die unterstuetzte Werkzeugfunktion uebergeben, nicht nur als Dateinamen im Prompt.
4. Auftrag auf das Foto zuschneiden: erhaltene Merkmale, gewuenschte Facettierung und zu entfernende Passanten benennen. Keine Motive, Bauwerke, Farben oder Lichtstimmungen aus den Referenzen kopieren. Aktuelle Nutzerwuensche haben Vorrang.
5. Ergebnis gegen Original und Stilregeln pruefen. Noetige Korrekturen gezielt ausfuehren, Originalmerkmale dabei erneut festhalten. Nach hoechstens zwei Korrekturrunden verbleibende Probleme zeigen und benennen. Bei Kontingent-, Authentifizierungs- oder Werkzeugproblemen stoppen und melden.
6. Ergebnis inline zeigen und im Projekt speichern. Standardziel fuer Entwuerfe: `output/quizhero-bildstil/` im Projektroot. Nur bei entsprechendem Zielauftrag nach `public/images/italien/<ort>/` speichern. Vorhandene Dateien nicht ohne Auftrag ersetzen. Keine Fragenzuordnung, kein Import und keine Veroeffentlichung ohne entsprechenden Auftrag.

## Ausgabe und Kosten

- Fragenbild-Standard: PNG, Querformat 3:2, Zielgroesse 1536 x 1024 Pixel. Bei wesentlich anderem Originalformat das Hauptmotiv erhalten; keinen destruktiven Zuschnitt oder erfundene Erweiterungen stillschweigend vornehmen. Unvereinbare Formatwuensche kurz klaeren.
- Tatsaechliche Dateiabmessungen pruefen und Werkzeugabweichungen nennen. Exakte Groessen nur proportional und ohne Motivverlust exportieren; Aufloesung nicht allein aufgrund des Prompts behaupten.
- Ausschliesslich eingebaute Bildgenerierung im vorhandenen ChatGPT-/Codex-Zugang nutzen. Keine separat abgerechnete KI-API, API-Schluessel, Zusatzcredits, automatische Aufladung oder kostenpflichtigen Fallbacks einrichten oder nutzen. Keine Kostenfreiheitszusage ohne gepruefte Abrechnungseinstellungen.
- Im Abschluss Datei, verwendete Referenzaspekte und wesentliche Abweichungen knapp nennen. Verwendeten Prompt als gleichnamige `.md`-Begleitdatei beim Entwurf sichern, ohne private Originalfotos zu duplizieren.

## Sichtpruefung

- Motiv, Perspektive, Proportionen, wichtige Bauteile und raeumliche Staffelung gegen das Original vergleichen. Keine Referenzkomposition kopiert?
- Himmel und vorhandenes Wasser erkennbar facettiert, Architektur weiterhin lesbar? Organisch gemischte kleine und mittlere Facetten mit ruhigen Bereichen und zusammenhaengenden Wolkenformen? Wasser mit natuerlichen Wellen und unterbrochenen Reflexionen statt gleichmaessigem Mosaik?
- Individuelle Farben, Tageszeit, Wetter und Tiefe erhalten? Kein pauschaler Goldfilter, gleiche Abendstimmung oder einheitlich flache Darstellung?
- Keine lebenden Personen, Geisterkonturen oder menschenfoermigen Reste? Statuen, Reliefs und Figuren in Kunstwerken erhalten?
- Keine zusaetzlichen Titel, Logos oder Wasserzeichen? Bauliche Inschriften nicht frei erfunden?
- Ausgabe visuell und technisch geprueft und generative Abweichungen ehrlich benannt?
