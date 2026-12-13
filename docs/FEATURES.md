# Quiz-Hero – Funktionen im Überblick

**Veröffentlicht am 13.12.2026** – Die Buchstaben A bis D und die Antwortsymbole im Quiz stehen auf kreisrunden Flächen.

**Veröffentlicht am 13.12.2026** – Vor dem Quiz zeigt ein großes Titelbild unter dem Header die gewählte Kategorie oder das Thema. Die vier Rundengrößen stehen auf Smartphones in zwei Reihen. Ein Tipp auf die gewünschte Anzahl startet die Runde.

**Veröffentlicht am 13.12.2026** – Kategorie- und Themenkarten sowie die Quizrunde haben einen dezenten Schatten ohne Rahmen. Die Antwortfelder behalten ihre Umrandung. Nach der Antwort hebt sich „Weiter“ als breite Hauptaktion vom kleineren Feedback-Link ab. Statusmeldungen verwenden getönte Flächen.

**Veröffentlicht am 13.12.2026** – Quizfragen erscheinen in Source Sans 3 mit 18 px und halbfetter Schrift. Lange Fragen verteilen sich gleichmäßiger auf die Zeilen. Zwischen den Antworten liegen 12 px, zwischen den Inhaltsblöcken 16 px.

**Veröffentlicht am 13.12.2026** – „Farben“ im Footer zeigt die neun Grundfarben, fünf hellen Flächen und zwei Schattenstärken aus dem aktuellen Stylesheet. Die Flächen für einfache, schwere und Hero-Fragen sowie richtige und falsche Antworten mischen jeweils 8 % der zugehörigen Grundfarbe mit 92 % Weiß. Ändert sich die Grundfarbe, passt sich die Fläche automatisch an.

**Veröffentlicht am 14.11.2026:** Nach dem endgültigen Ergebnis einer Frage werden die gewonnenen Punkte für 0,9 Sekunden mittig eingeblendet, einschließlich **+0**. Große weiße Zahlen auf einer kompakten Fläche bleiben auch über detailreichen Fragenbildern lesbar: dunkelgrün wie die richtige Antwort bei Punkten, dunkelgrau bei **+0**. Der Effekt entspricht der Fähigkeitsanimation; ein erster Fehlversuch mit weiterer Chance löst ihn noch nicht aus. Die tatsächlichen Punkte einschließlich Heldenfähigkeiten werden übernommen. Reduzierte Bewegung wird berücksichtigt. Der Punktestand im Quiz-Header aktualisiert sich direkt und ohne zusätzliche Animation.

**Veröffentlicht am 14.11.2026:** Schlanke Fähigkeitsleiste mit sofortigem Einsatz per Klick, violetten Sprechblasen für Hover/Tastaturfokus und kurzer Symbolanimation nach bestätigtem Erfolg. Die das dezente graue **Info-Icon**-Übersicht zeigt Erklärungen und Einsatzbuttons direkt; reduzierte Bewegung wird berücksichtigt. Nur aktuell einsetzbare, noch nicht verbrauchte Fähigkeiten stehen in der Leiste und im Quiz-Modal. [Heldenfähigkeiten](Heldenfähigkeit.md).

**Veröffentlicht am 14.11.2026:** Der Feedback-Container mit Schwierigkeit und Punktehinweis steht im Quiz jetzt über dem Fragetext, auch bei Fragen mit Bild.

**Veröffentlicht am 14.11.2026:** Kategoriebilder verwenden wie Fragenbilder das Info-Icon mit gemeinsamem Bildinformationen-Dialog und direktem Mediathek-Link. Dateiname und Pfad nehmen im Kategorieformular keinen zusätzlichen Platz mehr ein. [Mediathek](MEDIA.md).

**Veröffentlicht am 14.11.2026:** Kleine automatische WebP-Vorschauen für Mediathek-, Helden- und Belohnungsgalerien. Originale bleiben erhalten; Austausch und Löschen berücksichtigen den Vorschau-Cache. [Ablauf und Betrieb](MEDIA.md).

**Veröffentlicht am 14.11.2026:** In den Bilddetails der Mediathek lassen sich Vorschauen manuell neu erzeugen, einschließlich Profilbildern. Ein neuer Cache-Schlüssel aktualisiert die Kachel sofort; das Original bleibt unverändert. [Mediathek](MEDIA.md).

**Veröffentlicht am 14.11.2026:** Die Mediathek verwendet geladene Listen beim Reiterwechsel erneut und aktualisiert sie nach Änderungen. Zwischengespeicherte Dateieigenschaften vermeiden das ständige Einlesen aller Originale. Lokal gemessen: ca. 0,48 Sekunden für den vorbereiteten Katalog und 33–56 Millisekunden beim Reiterwechsel. [Ablauf und Messung](MEDIA.md#reiterwechsel-behobener-engpass-lokal-14112026).

**Veröffentlicht am 14.11.2026:** Nächstes Fragenbild im Hintergrund vorladen, mit Rücksicht auf Datensparmodus. Längerer Bild-Cache in Admin- und Nutzeransichten: Uploads ein Jahr, versionierte Projektbilder 30 Tage; Bildwechsel bleiben durch neue URLs aktuell. [Bild-Cache und Vorladen](MEDIA.md#bild-cache-und-vorladen-lokal-umgesetzt).

Stand: 01.11.2026. Der hier beschriebene Funktionsumfang ist veröffentlicht. Die erste Version von Helden, Fähigkeiten und Heldenbelohnungen einschließlich Zufallsfunden ist vorerst abgeschlossen.

| Bereich | Was bereits funktioniert | Erklärung |
|---|---|---|
| **Quiz** | Kategorie- und Themenrunden, zwei Antwortversuche, Bilder, Schwierigkeitstags und Punktehinweise. Im ersten Versuch einfach 2, schwer 3, Hero 5 Punkte; im zweiten normalerweise 1 Punkt. | [Gestaltung](DESIGN.md) |
| **Konto und Heldenwahl** | Registrierung, Anmeldung und Profilpflege; Heldenvorstellung vor Auswahl, Belohnungstag und gemeinsame Dialoge. | [Heldenbelohnungen](HELDENBELOHNUNGEN.md) |
| **Heldenfähigkeiten** | Fünf Effekte, bis zu drei je Held, Startfähigkeiten oder persönliches Erlernen, je einmal pro Questrunde. | [Regeln und Pflege](Heldenfähigkeit.md) |
| **Heldenbelohnungen** | Flexible Bedingungen für neue Helden; Gesamtfortschritt oder Einzelrunde, mit erklärtem Freischaltgrund. | [Regel-Baukasten](HELDENBELOHNUNGEN.md) |
| **Souvenirs** | Reisestempel, Reisemarken mit Fortschritt und Übersicht verdienter Helden auf einer eigenen Seite. | [Vergaberegeln](Souvenir.md) |
| **Reisepass** | Persönliche Reiseübersicht, Erfolgsquoten, nächste Runde und Fehlerübungen. | [Reisepass](QUIZ-REISEPASS.md) |
| **Quizwelten** | Mehrfachzuordnung und Kategorievererbung im Admin; öffentliche Weltwahl bewusst zurückgestellt. | [Quizwelten](QUIZWELTEN.md) |
| **Mediathek und Admin** | Fragen, Kategorien, Tags und Bilder verwalten; eigene Bildreiter für Profile, Souvenirs und Fähigkeiten. Speichern nur bei Änderungen. | [Mediathek](MEDIA.md) |
| **Freunde herausfordern** | Freiwillige Einladungslinks für eine neue Quizrunde teilen. | Bestehende Teilen-Aktion im Quizabschluss |

Die E-Mail-Bestätigung und Anmeldung sind getrennt: Ein Bestätigungslink allein gewährt keinen Kontozugriff. Ablauf: [Anmeldung und Sicherheit](ACCOUNT-SICHERHEIT.md).

Heldenbelohnungen heißen im Quizabschluss „Neuer Held freigeschaltet“. Die Aktion im Ergebnis und in der Sammlung lautet einheitlich „Held auswählen“.

**Zufallsfunde:** Dritte Helden-Verfügbarkeit mit 0,01–100 % Chance je richtiger Antwort, zwei Nachkommastellen und Anzeige der damaligen Chance beim Fund. Winterseherin ist mit 50 % eingerichtet, auch auf Production. [Regeln und Pflege](HELDENBELOHNUNGEN.md).

## Lokal umgesetzt, noch nicht veröffentlicht

Im Frageneditor öffnen sich Dateiname, Bildpfad und Uploadhinweis über ein Info-Icon neben „Bild zur Frage“ im gemeinsamen Dialog. Ein Link öffnet die Mediathek in einem neuen Tab und wählt das betreffende Bild direkt aus; ungespeicherte Fragen bleiben erhalten. Dialog und Bildauswahl mit simulierten Adminantworten im Browser geprüft; 59 Frontendtests sowie CSS-/BEM-Prüfung erfolgreich. Keine Datenbankänderung.

Die Schwierigkeit wird im Frageneditor über eine kompakte dreistufige Leiste gewählt: Einfach, Schwer, Hero. Ein, zwei oder drei gefüllte Balken zeigen die Stufe in den vorhandenen Schwierigkeitsfarben; Hero verwendet Lila. Ein Klick oder die Tastatur ändert die Auswahl. Laden und Verwerfen halten Leiste und gespeicherten Wert synchron. Gleiche Höhe wie die Anzeige der richtigen Antwort; keine Datenbankänderung. 59 Frontendtests und CSS-/BEM-Prüfung erfolgreich.

Im Fragenformular entfallen die doppelten Hinweistexte über den Quizwelt-Checkboxen. Die Herkunft bleibt an der Checkbox sichtbar; geerbte Zuordnungen sind weiterhin angekreuzt und gesperrt.

Die Anzeige der richtigen Antwort und die Schwierigkeitsauswahl haben dieselbe Höhe und sind oben bündig ausgerichtet; der Hilfetext streckt das Select-Feld nicht mehr. Änderung auf diese Formularzeile begrenzt, CSS-/Token- und BEM-Prüfung erfolgreich.

Am 14.11.2026 als Entwurf umgesetzt: Die richtige Antwort lässt sich direkt im jeweiligen Antwortfeld auswählen. Genau ein Haken wird grün; die übrigen Antworten zeigen ein X. Die Anzeige „Richtige Antwort“ darunter ist ausgegraut, deaktiviert und nicht fokussierbar. Vorhandene Auswahl, Änderungsstatus und Verwerfen bleiben synchron. Desktop-/Mobilansicht sowie Bedienung im Browser geprüft; 59 Frontendtests, CSS-/Token- und BEM-Prüfung erfolgreich. Keine Datenbankänderung.

Am 14.11.2026 entfernt: Das manuelle Prüfdatum im Admin-Fragenformular entfällt. Quellen-URL und „Geprüft“ bleiben verfügbar. Bereits gespeicherte Datumsangaben bleiben beim Bearbeiten erhalten; keine Datenbankänderung.

Fragen-Skill am 07.11.2026 ergänzt: Vollständige lokale Docker-Datenbank ist der erste lesende Bestand für Kategorie-, Tag-, Welt- und Dublettenprüfungen, einschließlich inaktiver Fragen. Bei nutzbarem lokalem Bestand blockiert ein fehlender Produktions-Adminlogin die Generierung nicht; öffentliche Produktion wird ergänzend geprüft, die fehlende Prüfung inaktiver Produktionsfragen bleibt ausgewiesen. Explizit verlangter vollständiger Produktionsabgleich und Fallback bei fehlender lokaler Datenbank sind im Skill beschrieben. Anleitungsänderung ohne Datenbankänderung.

Fragen-Skill am 07.11.2026 erstmals mit Gesù Nuovo getestet: zehn Fragen aus zwei vorgegebenen Seiten unter `imports/questions-neapel-gesu-nuovo.json`, davon sechs geplante Bildfragen mit Motivhinweisen. Auf Nutzerwunsch ersetzt der vollständige lokale Dockerbestand (297 Fragen einschließlich Prüfung auf inaktive Einträge) bei diesem Test den authentifizierten Produktionsabgleich; zusätzlich öffentliche Produktions-API geprüft. Validator: null Fehler, zehn erwartete Hinweise auf Kategorievererbung der Quizwelt Italien. Alle Fragen inaktiv und ungeprüft; kein Import. Die allgemeine Admincheck-Regel des Skills bleibt unverändert.

Am 07.11.2026 aktualisiert: [Fragen-Skill](../.agents/skills/quizhero-fragen/SKILL.md). Projekt-Skill analog zum Bildstil unter `.agents/skills/quizhero-fragen/`, mit separaten Qualitätsregeln und Importformat-Referenz; alter Einstieg bleibt als Verweis erhalten. Gekürzter Ablauf mit einer belastbaren Quelle je Frage, bevorzugten Bildfragen und kurzen Motivhinweisen in `imageAlt`. Ausgabe ausschließlich gespeicherter Importfelder einschließlich direkter Quizwelten; fertige JSON-Dateien werden im Chat verlinkt. Read-only-Datenbankabgleich über die bestehenden öffentlichen bzw. angemeldeten Admin-Endpunkte, ergänzt um offene Importpakete. Feldzuordnung und JSON-Beispiel gegen lokalen Importcode geprüft; Grenzen des Validators ausdrücklich dokumentiert. Reine Anleitungsänderung, keine Datenbank-/Websiteänderung und kein Import. Kein Live-Produktionscheck und keine fachliche Validierung des reinen Formatbeispiels durchgeführt.

Am 07.11.2026 vorbereitet: [Lokaler Bildstil-Skill](QUIZHERO-BILDSTIL.md) fuer eigene Fotos mit selektivem Low-Poly-Stil und vierzehn losen Gestaltungsreferenzen aus Italien. Individuelle Farben, Lichtstimmungen und Tiefe bleiben erhalten. Anleitung und Referenzdateien geprueft; erster Engelsburg-Fototest als PNG mit 1536 x 1024 Pixeln erstellt und gesichtet. Nutzerbewertung der Stilstaerke noch offen. Keine Websiteaenderung oder Veroeffentlichung.

Am 07.11.2026 ergänzt: In der Admin-Fragenliste begrenzt die Quizwelt die Kategorienauswahl; Tags stammen nur aus den Fragen der gewählten Welt und Kategorie. Ungültig gewordene Kategorie-/Tagauswahlen werden zurückgesetzt. Kategorien bleiben auch dann verfügbar, wenn nur einzelne Fragen direkt der Welt zugeordnet sind. 59 Frontendtests erfolgreich; keine Datenbankänderung.

Der Frageneditor öffnet nach Filter-, Such- oder Sortierungsänderungen automatisch den ersten Treffer. Ohne Treffer erscheint ein Leerzustand; bei ungespeicherten Änderungen kann der Wechsel samt Filteränderung abgebrochen werden. Browserprüfung der Wechsel erfolgreich; noch nicht veröffentlicht.

## Vorgemerkt, noch nicht umgesetzt

Am 01.11.2026 ergänzt: [24 neue Fähigkeitsideen und sechs bisher offene Fähigkeiten](HELDENFAEHIGKEITEN-IDEEN.md), nach Standard, stark und legendär geordnet. Reine Konzeption; kein neuer Effekt implementiert.

- Weitere Fähigkeiten und Lernbedingungen: siehe [Fähigkeitsideen](Heldenfähigkeit.md).
- Sammlung um neue Städte, Auszeichnungen und kosmetische Belohnungen erweitern: siehe [Souvenirs](Souvenir.md).
- Gestaltete öffentliche Weltwahl, Weltrunden und Weltstatistiken: siehe [Quizwelten](QUIZWELTEN.md).
- Private Freundschaften und interne Einladungen nach gegenseitiger Zustimmung.
- Admin-Auswertung von Quizaktivität und häufigen Stolperfragen.
- Zeitlich abgestimmte Lernwiederholungen, Tagesquiz, eigenständige Themenverwaltung und redaktionelles Änderungsprotokoll.
- Historische Rückblicke mit damaligen Fragen und Bildern sowie genauere Unterscheidung zwischen gesehenen und sicher gelösten Fragen.

Der frühere Planungsstand für Siena und andere Einzelideen bleibt in den jeweiligen Unterlagen nachvollziehbar. Die persönliche Sammlung [hinweise.md](hinweise.md) bleibt unverändert.

[Dokumentationswegweiser](README.md) · [Veröffentlichungsnachweis](HELDEN-ROLLOUT-2026-10-31.md) · [Frühere Entwicklungsnotizen](archive/2026-10-31/FEATURES.md)
