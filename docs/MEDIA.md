# Mediathek

**Production-Stand 14.11.2026:** Die hier bislang als lokal beschriebenen Änderungen sind mit Release `73bb60c53c13-20261114153204` veröffentlicht. Die lokalen Prüfberichte unten bleiben als Entwicklungsnachweis erhalten.

## Kleine Bildvorschauen (lokal umgesetzt, noch nicht veröffentlicht)

Galerien in der Mediathek, Heldenauswahl und Belohnungssammlung laden automatisch kleine Vorschauen mit maximal 320 Pixeln Kantenlänge. Die große Mediathek-Ansicht verwendet weiterhin das Original. PNG-Originale bleiben unverändert; die Vorschau wird als WebP mit erhaltener Transparenz gespeichert, sofern sie kleiner ist. Andernfalls bleibt das Original im Einsatz.

Neue Uploads erzeugen ihre Vorschau automatisch. Beim Austausch entstehen neue Dateien; historisch benötigte Originale und Vorschauen bleiben erhalten. Wird ein unbenutztes Bild über die Mediathek gelöscht, werden seine Vorschauen mit entfernt. Die Vorschauen erscheinen nicht als zusätzliche Bilder in der Mediathek.

Betrieb: PHP benötigt GD mit WebP-Unterstützung (im Dockerfile enthalten). Bestehende Bilder einmal mit `docker compose exec --user www-data app php scripts/build-thumbnails.php` vorbereiten. Der Cache muss für den PHP-Webserverbenutzer schreibbar sein; den Sammellauf nicht als root ausführen. Ohne Vorlauf entsteht die Vorschau beim ersten Abruf; weitere Abrufe nutzen den Cache. Ohne GD oder bei Bildern über 16 Megapixeln wird das Original ausgeliefert. Keine Datenbankmigration nötig.

**Vorschaubild manuell erneuern:** In der Mediathek ein Bild auswählen und in den Bilddetails „Vorschaubild neu erzeugen“ anklicken. Das gilt auch für Souvenir- und Fähigkeitsmotive; im Reiter Profilbilder steht die Aktion beim ausgewählten Profilbild. Sie ersetzt nur die Vorschau, lässt das Original und seine Verwendungen unverändert und lädt die Kachel über einen neuen Cache-Schlüssel. Dieser bleibt für die Mediathek gespeichert, auch nach Neuladen der Seite. Ist das Original bereits kleiner, erscheint ein entsprechender Hinweis. Fehlende Server-Unterstützung oder Schreibrechte werden als Fehler gemeldet. Die Aktion benötigt eine Admin-Anmeldung und den normalen CSRF-Schutz. Lokal umgesetzt, noch nicht veröffentlicht.

Lokal geprüft: beschädigte Vorschau ersetzt, veraltete Original-Fallback-Markierung umgangen, Original unverändert, Cache-Schlüssel gespeichert und Vorschau im Browser erneuert. Anfrage ohne CSRF und ungültiger Pfad werden abgewiesen. Bildtests auch als Webserverbenutzer sowie alle 62 Frontend-Tests bestanden.

Bestandsbilder mit Leerzeichen oder Umlauten im Dateinamen werden ebenfalls unterstützt. Eine zu enge Pfadprüfung hatte solche Dateien zunächst von der Vorschau-Erzeugung ausgeschlossen; das ist lokal korrigiert. Die Prüfung auf erlaubte Bilddateien innerhalb des Bilderverzeichnisses bleibt erhalten.

Der Cache liegt unter `public/images/uploads/.thumbnails/` und bleibt auf Production im gemeinsamen Upload-Verzeichnis über Deployments erhalten. Er lässt sich bei Bedarf neu erzeugen; Originale bleiben die maßgebliche Quelle. Auf Production vor Veröffentlichung GD/WebP prüfen und den Sammellauf aus dem vollständigen Projektbestand starten.

## Bild-Cache und Vorladen (lokal umgesetzt)

### Reiterwechsel: behobener Engpass (lokal, 14.11.2026)

Lokaler Browser-Test mit teilweise warmem Bild-Cache: Bildliste ca. 5,2 Sekunden, Fähigkeiten ca. 5,4 Sekunden, Souvenirs ca. 6,4 Sekunden. Ein erneuter Wechsel zu Fähigkeiten benötigte ca. 6,4 Sekunden trotz null neuer Thumbnail-Übertragungen. Profilbilder lagen bei ca. 0,14 Sekunden. Das sind einzelne lokale Messungen, keine Produktionswerte.

Ursache: Bilder-, Souvenir- und Fähigkeiten-Reiter laden bei jedem Wechsel denselben vollständigen Medienkatalog neu. Dieser prüft Originaldateien und berechnet ihre Prüfsummen erneut. Ein zusätzlicher rein lesender Profillauf maß ca. 6 Sekunden für 105 Medieneinträge mit ca. 101 MB Originalen; Datenbankabfragen für Verwendungen und Historie zusammen nur ca. 17 Millisekunden. Windows/Docker-Dateizugriffe können die Kosten verstärken; ein Produktionsvergleich wurde nicht durchgeführt.

**Lokal behoben:** Die Bildreiter teilen sich die geladene Liste für bis zu eine Minute, einschließlich noch laufender Abfragen. Nach erfolgreichen Änderungen oder Uploads wird sie verworfen und beim nächsten Bedarf neu geladen. Ein schneller Reiterwechsel kann keine ältere Antwort über die aktuelle Ansicht schreiben. Ein Seitenneuladen holt die Liste ebenfalls neu.

Der Server speichert Bildmaße, Typ und Prüfsumme unveränderter Dateien zwischen. Dateigröße, Änderungszeit und Statusänderungszeit erkennen reguläre Dateiwechsel; Verwendungen und Löschschutz kommen weiterhin frisch aus der Datenbank. Vor einem tatsächlichen Austausch wird die Prüfsumme ausdrücklich erneut aus dem Original gelesen, auch beim gemeinsamen Upload-Verzeichnis auf Production. Der Thumbnail-Cache wird bei der Bildsuche nicht mehr vollständig durchlaufen.

Vergleich im lokalen Browser mit vorbereitetem Server-Cache: erste Katalogabfrage ca. **0,48 Sekunden**, Reiterwechsel ca. **33–56 Millisekunden** ohne weitere Katalogabfragen. Beim allerersten Aufbau des Metadaten-Caches müssen Originale einmal geprüft werden; dieser Aufbau kann weiterhin mehrere Sekunden dauern. Keine Produktionsmessung oder Veröffentlichung erfolgt.

Betrieb: Der Metadaten-Cache liegt als nicht öffentliche Datei `quizhero-media-<Projektkennung>.json` im PHP-System-Temporärverzeichnis. Er enthält nur Dateieigenschaften, keine Kontodaten, und kann ohne Datenverlust entfernt werden; danach entsteht er neu. Ist er nicht schreibbar, funktioniert die Bildverwaltung weiterhin mit vollständiger Dateiprüfung. Keine Datenbankmigration notwendig. Lokal geprüft: alle 65 Frontend-Tests, PHP-Metadaten- und Bildtests, Upload/Austausch/Löschen über die echte Admin-Oberfläche; temporäre Testbilder anschließend entfernt.

Admin- und Nutzeransichten verwenden gemeinsame Bild-URLs: Hochgeladene Originale und ihre Vorschauen dürfen ein Jahr im Browser bleiben, weil jeder Austausch einen neuen Dateinamen erhält. Dateien deshalb nicht manuell unter demselben Upload-Namen überschreiben. Projektbilder erhalten in den dynamischen Ansichten die Release-Version in der URL und dürfen 30 Tage gespeichert werden. Ein neues Deployment erneuert diesen Schlüssel. Nicht versionierte Projektbilder behalten einen Tag Cache; lokale Projektbilder werden zur Entwicklung revalidiert, damit Dateiänderungen sichtbar bleiben. Nur öffentliche Bilder werden so gespeichert, keine Konto- oder Admin-API-Antworten. Der Browser kann seinen Cache jederzeit räumen.

Im Quiz wird genau das Bild der unmittelbar nächsten Frage mit niedriger Priorität vorgeladen, sobald das aktuelle Bild fertig geladen ist. Bei Fragen ohne Bild beginnt das Vorladen direkt. Kein Vorladen bei Datensparmodus oder gemeldeter 2G-Verbindung; Vorladefehler beeinflussen das Quiz nicht. Bei Rundenende oder Abbruch wird die vorgemerkte Anfrage freigegeben; bereits übertragene Daten können im Browser-Cache bleiben. Bilder und Reihenfolge der Runde ändern sich dadurch nicht.

Lokal geprüft am 14.11.2026: 178 vorhandene Bilder vorbereitet; Transparenz, Seitenverhältnis, unveränderte Originale, Austausch, Cache und Entfernen der Vorschauen geprüft. Browserabruf liefert 320-Pixel-WebP und unterstützt Cache-Bestätigung (304). Alle 62 Frontend-Tests bestanden, einschließlich Vorlade-Reihenfolge, Datensparmodus und Freigabe veralteter Anfragen. Im Browser niedrige Vorladepriorität und identische URL für Vorladen/Anzeigen bestätigt; Cache-Header und Release-Versionierung lokal geprüft. PHP-Bildtests und Apache-Konfigurationsprüfung bestanden. Keine Veröffentlichung auf Production erfolgt.

Stand: 31.10.2026 · veröffentlicht.

Die Mediathek verwaltet Bilddateien. Regeln, Namen und Verfügbarkeit von Helden werden im Bereich **Helden** gepflegt, damit Bildverwaltung und Spiellogik klar getrennt bleiben.

| Reiter | Inhalt und Pflege |
|---|---|
| **Bilder** | Allgemeine Fragebilder mit Vorschau und Verwendungen. Ein Austausch aktualisiert die bestehenden Zuordnungen. |
| **Profilbilder** | Heldenbilder hochladen, austauschen oder löschen. Neue Uploads zunächst unter **Helden** benennen und freigeben. |
| **Souvenir-Bilder** | Motive für Reisestempel und Reisemarken. Zuordnung unter **Belohnungen**. |
| **Heldenfähigkeiten** | Fähigkeitsmotive. Zuordnung unter **Helden → Fähigkeiten bearbeiten**. |

Uploads unterstützen PNG, JPG und WebP bis 6 MB. Profilbilder sollten quadratisch sein. Die gemeinsame Kartenansicht zeigt Motive übersichtlich; der Bildaustausch wird ausdrücklich gespeichert.

Lokal ergänzt am 14.11.2026: Neben „Bild zur Frage“ und „Kategorie-Bild“ zeigt dasselbe Info-Icon Dateiname, Pfad und die jeweils passenden Uploadhinweise im gemeinsamen Standarddialog. Unter dem Kategoriebild entfällt der bisherige Informationskasten. „In der Mediathek ansehen“ öffnet einen neuen Tab mit dem ausgewählten Bild; ungespeicherte Formulareingaben bleiben erhalten. Bei noch nicht hochgeladenen Kategoriebildern steht „Noch nicht gespeichert“, ohne Mediathek-Link. Der direkte Bildaufruf benötigt die normale Adminanmeldung; ist das Bild nicht mehr vorhanden, erscheint eine Meldung. Gemeinsamer Dialog und Wechsel zwischen Frage-/Kategorieinformationen lokal im Browser geprüft; 65 Frontend-Tests und BEM-Prüfung bestanden. Noch nicht veröffentlicht.

## Was passiert bei Änderungen an Helden?

- **Frei und aktiv:** für alle auswählbar. **Belohnung und aktiv:** erst nach persönlicher Freischaltung auswählbar. **Zufallsfund und aktiv** ist ebenfalls erst nach persönlichem Fund auswählbar; die Fundchance pflegst du unter Helden.
- **Deaktiviert:** nicht mehr auswählbar; betroffene aktuelle Profile wechseln zum Standardhelden. Verdiente Rechte bleiben erhalten. Erneutes Aktivieren stellt die alte Auswahl nicht automatisch wieder her.
- **Gelöscht:** verschwindet aus der Auswahl; betroffene Profile erhalten den Standardhelden. Die zugehörigen persönlichen Freischaltungen werden entfernt.
- **Frei wird Belohnung:** Wer keine Freischaltung besitzt, erhält ebenfalls den Standardhelden als Ersatz.

Der Standardheld bleibt aktiv, frei verfügbar und vor Löschung geschützt. Sein Name und Bild lassen sich bearbeiten. Bereits verwendete historische Bildstände werden für bestehende Auszeichnungen geschützt.

Weiterlesen: [Heldenpflege und Fähigkeiten](Heldenfähigkeit.md), [Belohnungen](HELDENBELOHNUNGEN.md), [Souvenirs](Souvenir.md), [Bildmotive der Fähigkeiten](HELDENFAEHIGKEITEN-BILDER.md). Technische Details: [archivierte Bildverwaltung](archive/2026-10-31/MEDIA.md).
