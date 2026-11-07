# Quizwelten

Stand: 31.10.2026 · veröffentlicht. Die Verwaltung ist vorhanden; eine Weltwahl auf der Startseite ist bewusst noch nicht eingeblendet.

## Die Idee

Quizwelten ordnen Fragen einem übergeordneten Zusammenhang zu, etwa **Italien**, **Kunst** oder **Weltgeschichte**. Eine Frage hat weiterhin eine Kategorie und flexible Tags, kann aber mehreren Welten angehören. Beispiel: Rom als Kategorie, Architektur als Tag, Italien und Kunst als Welten. Die Frage bleibt dabei einmalig; Fortschritt wird nicht doppelt gezählt.

## Im Admin pflegen

Unter **Quizwelten** Welten anlegen, beschreiben und aktivieren oder deaktivieren. Kategorien können eine oder mehrere Welten vorgeben. Alle zugehörigen Fragen übernehmen diese Zuordnung automatisch, auch neu angelegte Fragen.

Im Fragenformular sind geerbte Welten angekreuzt, mit ihrer Herkunft gekennzeichnet und dort nicht abwählbar. Zusätzliche Welten lassen sich direkt an der Frage ergänzen. Änderungen an der Kategorie wirken auf ihre Fragen; ein Kategorienwechsel übernimmt die neuen Vorgaben und erhält direkte Ergänzungen.

Die Fragenliste zeigt die Zuordnung und bietet Weltfilter sowie **Ohne Zuordnung**. Beim Entfernen einer Kategoriezuordnung hilft eine Vorschau, Auswirkungen zu erkennen. Eine ausdrücklich gespeicherte Frage braucht mindestens eine direkte oder geerbte Welt. Bereits unzugeordnete Bestandsfragen bleiben sichtbar.

## Was sich für Spieler ändert

Momentan bleibt die Startseite kategorien- und themenbasiert. Es gibt keinen versteckten Italien-Filter. Reisepass, Fehlerübungen und Souvenirs bleiben ebenfalls kategorienbezogen; eine Welt ist keine zusätzliche Zugriffsschranke.

## Abhängige Filter in der Fragenliste

Lokal ergänzt am 07.11.2026, noch nicht veröffentlicht: Eine ausgewählte Quizwelt begrenzt die Kategorien auf zugeordnete Kategorien und solche mit direkt zugeordneten Fragen. Tags werden nur aus den Fragen der gewählten Welt und Kategorie angeboten. Ohne Kategorieauswahl gelten die Tags der gewählten Welt, ohne Weltwahl alle Welten. Die Textsuche verändert die Dropdown-Auswahl nicht.

Passende Auswahlen bleiben erhalten; ungültige Kategorien oder Tags springen auf „Alle“ zurück. „Ohne Zuordnung“ zeigt die Kategorien und Tags tatsächlich unzugeordneter Fragen. Diese Filter betreffen nur die Fragenliste, nicht die Zuordnung im Bearbeitungsformular. Keine Datenbankänderung erforderlich; 59 Frontendtests erfolgreich.

**Frage öffnen:** Lokal ergänzt am 07.11.2026: Nach einer Änderung von Kategorie, Tag, Quizwelt, Suche oder Sortierung öffnet der Editor automatisch die erste Frage der gefilterten Liste. Keine Treffer zeigen einen Leerzustand statt einer fremden Frage. Beim Datenneuladen bleibt die geöffnete Frage nur erhalten, wenn sie weiterhin zur Auswahl passt. Ungespeicherte Änderungen werden vor einem notwendigen Fragenwechsel abgefragt; bei Abbrechen bleiben Filter und Eingaben erhalten. Automatische Wechsel verschieben den Fokus beim Tippen nicht. Einzelne andere Treffer lassen sich weiterhin direkt anklicken. Bei einer Florenz-Frage bleibt Italien automatisch angekreuzt, gesperrt und mit „über Kategorie Florenz“ gekennzeichnet.

Prüfung: 59 Frontendtests sowie Browserprüfung mit simulierten Adminantworten für Kategorie-/Tagwechsel, gesperrte Vererbung, Abbrechen bei ungespeicherten Änderungen, Leerzustand und Rückkehr zu Treffern. Keine echten Fragen gespeichert und keine Datenbankänderung.

## Später möglich, noch nicht umgesetzt


- Eine gestaltete Weltwahl mit eigenen Motiven und Einstiegsseiten.
- Kategorienübergreifende Weltrunden.
- Weltbezogene Statistiken, Reisepassfilter und Belohnungen.
- Massenbearbeitung und Zuordnungsvorschläge.

Import- und Betriebsdetails: [technische Umsetzung und Migrationen](archive/2026-10-31/QUIZWELTEN.md). Weitere persönliche Ideen bleiben in [hinweise.md](hinweise.md).
