# Hostinger production

## Farbpalette und Quizdarstellung – 13.12.2026

Release `91082553a5e5-20261213202006` ist auf Production aktiv. Es enthält die Farbseite, die vereinheitlichte Palette, die neue Rundenauswahl und die Anpassungen an Schrift, Abständen und Antwortmarkierungen. 68 lokale Tests, CSS- und BEM-Prüfungen sowie die serverseitige Freigabe waren erfolgreich. Versionsdatei, Footer-Link, Farbseite und die ausgelieferten Styles wurden über HTTPS geprüft.

Der Code-Rollout benötigte keine Datenbankmigration. Das vorherige Dateirelease für einen Rücksprung ist `73bb60c53c13-20261114153204`.

## Quizdarstellung, Adminpflege und Bildperformance – 14.11.2026

Release `73bb60c53c13-20261114153204`, Commit `73bb60c53c138fdc6e9fdaec05fa9587c3353103`, auf https://quiz-hero.de aktiviert und per HTTPS bestätigt. Enthält die seit dem letzten Release vorbereiteten Adminverbesserungen, Bildvorschauen/Cache/Vorladen sowie die kompakte Fähigkeitenleiste mit Info-Icon und Punkteanimation. Das Quiz-Modal zeigt nur einsetzbare, unverbrauchte Fähigkeiten; der Header aktualisiert den Punktestand ohne Animation.

68 lokale Frontendtests, CSS-/BEM-Prüfung und serverseitiger Build mit PHP-Lint, SEO, Migrationsprüfung und HTTPS-Freigabe erfolgreich. Ausgelieferte Module und Styles für Info-Icon, Verfügbarkeitsfilter, grüne Punkte und dunkelgraues +0 bestätigt. GD/WebP verfügbar; Sammellauf bereitete 177 Bilder vor. Keine echten Spielabschlüsse oder Accounts zu Testzwecken erzeugt.

Vorabbackup: `private/backups/before-heroes-20261114153116/` mit Datenbank, Konfiguration, Uploads und Manifest. Keine Migration und kein Import lokaler Daten; Schema bleibt 028. Vorheriges Dateirelease `b60be48625bc-20261101153903` bleibt für einen Rücksprung erhalten. Thumbnails sind abgeleitete Dateien im gemeinsamen Uploadcache; Originale bleiben erhalten. Ein Dateirücksprung stellt keine Datenbank wieder her. Die hier nachgepflegte Dokumentation ist kein erneutes Code-Deployment.

## Zufallsfunde für Helden – 01.11.2026

Release `b60be48625bc-20261101153903`, Commit `b60be48625bcf0b7c91aec26e654a5e8e392e46e`, auf https://quiz-hero.de aktiv. Migration 028 vor Aktivierung angewendet. Anschließend ausschließlich die vorhandene Winterseherin auf `random_drop`, aktiv, 5000 Hundertstelprozent (= 50 %) gesetzt. Keine aktive Leistungsregel überschrieben, kein neuer Held und keine persönliche Freischaltung angelegt. Pflege: **Helden → Winterseherin → Verfügbarkeit: Zufallsfund**.

Vollständiges Datenbank-/Konfigurations-/Uploadbackup: `private/backups/before-random-finds-20261101153651/`. Vorheriges Dateirelease `8b933c187c67-20261031204504` bleibt erhalten. Die Migration ist additiv; bei Rücksprung vergibt alter Code keine Zufallsfunde und kennt die neue Adminpflege nicht. Fundkonfiguration separat berücksichtigen, bestehende Rechte nicht löschen. Details: [Betrieb und Migration](ZUFALLSFUNDE-BETRIEB.md).

Erneut 58 Frontendtests und 337 isolierte Integrationstests erfolgreich. Serverbuild mit PHP-Lint, CSS-/Asset-/SEO-Build, Migrationsprüfung, atomarer Aktivierung und HTTP-Freigabe erfolgreich. Über HTTPS aktive Version, Startseite, Admin, Konto, Souvenirs, öffentliche Daten-API und Winterseherin-Bild bestätigt; ausgelieferte Module enthalten Fundchance-Eingabe, Kommahinweis und Fundtexte. Keine echte Productionrunde oder Testfreischaltung erzeugt.

Vor/nach Deployment unverändert: 6 Kategorien, 297 Fragen, 6 Accounts, 16 Ergebnisse und 4 persönliche Heldenfreischaltungen. Kategorien und Fragen zusätzlich per Hash unverändert; keine betroffene aktive Heldenauswahl zurückgesetzt. Lokale Wegwerfdatenbank nach erfolgreicher Prüfung entfernt.

## E-Mail-Bestätigung ohne automatische Anmeldung – 31.10.2026

Release `8b933c187c67-20261031204504`, Commit `8b933c187c67b9dd5ffc5e33fda58c0b52bcaae8`, auf https://quiz-hero.de veröffentlicht und über Versionsdatei, ausgelieferte Browsermodule sowie aktiven PHP-Handler bestätigt. Der Bestätigungslink setzt nur den Bestätigungsstatus; er erstellt keine Sitzung und liefert kein angemeldetes Profil oder Sitzungstoken. Danach bleibt die Loginmaske mit Erfolgsmeldung sichtbar. Bestehende Sitzungen bleiben erhalten. [Ablauf für Nutzer](ACCOUNT-SICHERHEIT.md).

Geprüft: 58 Frontendtests und 303 Integrationstests in einer isolierten Wegwerfdatenbank. Darunter Bestätigung ohne neue Sitzung, Passwortpflicht beim folgenden Login, Einmalverwendung und unveränderte Sitzung bei Bestätigung eines anderen Accounts. Isolierter Browsercheck mit simulierter Bestätigungsantwort: Login sichtbar, Token aus URL entfernt, kein Profil gespeichert. Keine echten Bestätigungsmails oder Accounts auf Production zu Testzwecken erzeugt. Serverbuild, PHP-Lint, Migrationsprüfung, atomare Aktivierung und HTTP-Freigabe erfolgreich.

Keine Migration oder Änderung bestehender Passwörter und Sitzungen. Bereits ausgestellte, gültige Links verwenden ebenfalls die neue Logik. Vorheriges Dateirelease `97ff6254492f-20261031202004` bleibt als Rücksprung vorhanden; ein Rücksprung würde das bisherige automatische Einloggen wieder aktivieren. Keine Datenbankwiederherstellung für diese Codeänderung erforderlich. Die vorherige Dokumentationsbereinigung ist mit ausgeliefert; der technische Migrationsstand bleibt 027.

## Heldenfähigkeiten und Belohnungsbaukasten – Rollout am 31.10.2026

Release **`97ff6254492f-20261031202004`**, Commit `97ff6254492f3666554c25e726f89659eb6b1e12`, erfolgreich auf https://quiz-hero.de aktiviert und per HTTPS bestätigt. Migrationen **022–027** nach vollständigem Backup angewendet. Lokale Helden-/Fähigkeits-/Belohnungskonfiguration gezielt übertragen, keine lokalen Accounts, Ergebnisse oder persönlichen Vergaben importiert. Keine doppelten Testhelden erzeugt.

- Backup: `private/backups/before-heroes-20261031201513/`, einschließlich Datenbank, Konfiguration, Uploadarchiv und Manifest. Vorheriges Dateirelease bleibt vorhanden.
- Lokal 57 Frontendtests, 301 isolierte Integrationstests, PHP-Lint, CSS-/BEM- und Produktionsbuild erfolgreich. Serverbuild und atomare Aktivierung einschließlich eigenständiger HTTPS-Freigabe erfolgreich.
- 31 Bilddateien direkt auf dem aktiven Server per SHA-256 bestätigt, darunter alle fünf neuen Fähigkeitsmotive. Öffentliche PNGs und alle Hauptseiten HTTP 200. Keine unterstellte Bytegleichheit nach CDN-Bildoptimierung.
- 27 Helden, fünf Fähigkeiten, fünf Belohnungsdefinitionen und Zuordnungen abgeglichen. Startfähigkeit Heldenblick (0 Runden) im mobilen Livebrowser bestätigt; gesperrte Fähigkeiten bleiben verborgen. Produktions-Testreset gesperrt, „Lokal testen“ unsichtbar.
- Kategorien/Fragen/Quizweltverknüpfungen per Hash unverändert; weiter 6 Kategorien, 297 Fragen, 5 Accounts, 11 Ergebnisse. Eine nicht mehr zulässige Heldenauswahl durch die neue Verfügbarkeit auf Standardheld umgestellt, keine Berechtigung entfernt.

Vollständige Regeln der Konfigurationsübertragung, Prüfumfang, vorherige abgebrochene Archivvorbereitung und Rücksprunggrenzen: [Helden-Rollout](HELDEN-ROLLOUT-2026-10-31.md). `/version.json` bleibt die maßgebliche Quelle für das aktuell aktive Release. Dokumentationsnachpflege auf `master` ist kein neuer Production-Code-Deploy.

## Quizwelt-Formulare – Folgerelease am 23.10.2026

Release `d4d6af0000a0-20261023153242`, Commit `d4d6af0000a0649af193b594639ed0319fa6b8d6`, erfolgreich aktiviert. Geerbte Quizwelten sind in bestehenden und neuen Fragen angekreuzt und gesperrt; zusätzliche direkte Zuordnungen bleiben wählbar. Keine Migration, Schema bleibt bis 021.

- Vollständiges Vorabbackup: `private/backups/before-souvenirs-20261023153206/`. Vorheriges Release bleibt erhalten.
- 41 lokale Frontendtests und Browserprüfung von Auswahl, Kategorienwechsel und Verwerfen erfolgreich. Serverbuild mit Vertragstests, PHP-Lint, SEO-Export, Migrationsprüfung und HTTPS-Freigabe erfolgreich. Ausgeliefertes Adminmodul einschließlich Cacheversion und nativer Checkbox-Sperre per HTTPS bestätigt; Startseite, Admin und öffentliche API HTTP 200.
- Ein erster Worker-Aufruf überschnitt sich mit Hostingers Gitabruf und konnte den neuen Commit noch nicht archivieren. Nach abgeschlossenem Abruf lief der unveränderte Worker erfolgreich; bis zur Freigabe blieb das vorherige Release aktiv. Keine Production-Testdaten geschrieben.

## Quizwelten – Rollout am 23.10.2026

Release `69aca6949c36-20261023151957`, Commit `69aca6949c36db89c3c6923534462ebb208e8f5e`, aktiviert und per HTTPS geprüft. `/version.json` bleibt die maßgebliche Quelle für den aktiven Stand.

- Veröffentlicht: Quizweltpflege, Kategorie-Vererbung, direkte Ergänzungen an Fragen, Herkunftsanzeige, Import und Bestätigung vor dem Entfernen von Kategorie-Zuordnungen. Die Startseite bleibt ohne Quizweltfilter.
- Vollständiges Backup vor Migration: `private/backups/before-souvenirs-20261023151709/` mit SQL-Dump, Konfiguration, Uploadarchiv und Manifest. Frühere abgebrochene Backupanläufe enthalten keinen vollständigen Dump und sind kein Wiederherstellungspunkt. Das erfolgreiche Backup nutzte wie der bestehende Worker `php -d disable_functions=`; ohne diese CLI-Option war `proc_open` gesperrt.
- Migrationen 020/021 vor Codeaktivierung angewendet. Vollständige Backendabhängigkeiten privat bereitgestellt; Windows-Archivrechte vor dem erfolgreichen Entpacken korrigiert. Fragenzeilen per Hash unverändert; 6 Kategorien, 297 Fragen, 5 Accounts und 11 Ergebnisse vor/nach Migration unverändert. Keine Seeds, Resets oder Produktions-Testabschlüsse ausgeführt.
- Italien-Vorgaben für Rom, Neapel, Florenz, Amalfi-Küste und Siena gesetzt. Öffentliche API bestätigt Italien-Vererbung bei allen 233 veröffentlichten Fragen dieser aktiven Stadtkategorien. Testkategorie bleibt unzugeordnet; Siena wird durch die Migration nicht aktiviert.
- Lokal 40 Frontendtests, 204 isolierte Integrationstests, CSS-/BEM-Prüfung und Build erfolgreich. Serverbuild mit Vertragstests, PHP-Lint, SEO-Export aus Production, Migrationsprüfung und HTTPS-Freigabe erfolgreich. Startseite, Admin, Konto, Login, Reisepass und Souvenirs HTTP 200; Admin-Script und neues Vorschau-Modul ausgeliefert. Produktionsbrowser zeigt alle verfügbaren Kategorien ohne Weltfilter und ohne horizontalen Überlauf bei 1440 Pixeln.
- Vorheriges Dateirelease `cb23f51a0cc4-20261022131903` bleibt erhalten. Ein Dateirücksprung stellt keine Datenbank wieder her. Grenzen und Wiederherstellungshinweise: [Quizwelten](QUIZWELTEN.md). Admin-Schreibpfade wurden isoliert getestet; keine echten Productiondaten zur Funktionsprüfung geändert.

Production URL: https://quiz-hero.de. Hostinger Git deployment remains on branch `hostinger`. The adopted application design is developed on `master`; publishing it requires a reviewed merge into `hostinger`.

## Quizdarstellung und CSS-Pflege – Folgerelease 22.10.2026

Release **`cb23f51a0cc4-20261022131903`**, Commit `cb23f51a0cc4df6ee9f179cb1d3bc4d4d3fd8df3`, erfolgreich aktiviert. Maßgeblich für den jeweils aktiven Stand bleibt `/version.json`.

- Veröffentlicht: Schwierigkeitstags und Punkte vor den Antworten, zweiter Versuch mit 1-Punkt-Hinweis, reiner Fragenzähler im Header, passende Hoverfarben, modulare CSS-Struktur und eindeutige zentrale Tokens. Siena-Bild als vorbereitete Datei enthalten; keine Kategorie angelegt.
- Backup: `private/backups/before-souvenirs-20261022131540/`, einschließlich SQL-Dump, Konfiguration, Uploads und Manifest. Vorheriges Dateirelease `8b84553884fa-20261022101348` bleibt für Rücksprung erhalten.
- Keine Migration oder Datenänderung nötig; Schema bleibt bis 019. Bestehende Fragen, Accounts, Fortschritte und Uploads wurden nicht importiert oder zurückgesetzt.
- Lokal: 34 Frontendtests, CSS-/BEM-Prüfung, Build und 24 Browserkombinationen erfolgreich. Server: Vertragstests, PHP-Lint, SEO-Export aus der Produktionsdatenbank, Release-/Migrationsprüfung und HTTPS-Prüfung erfolgreich.
- Live: Startseite, Konto, Login, Admin, Reisepass, Souvenirs und öffentliche API HTTP 200; CSS-/JS-Änderungen sowie Release-Cacheversionen bestätigt. Tag/Punkte/Zähler und Bildposition im Produktionsbrowser ohne Speichern einer Runde geprüft.
- Siena-Original auf dem Server hat denselben SHA-256 wie lokal: `4b82bc607e27188599f881c9c9197a63ffb141c5f200022f433c0a6581478a45`. Die über Hostingers CDN gelieferte PNG ist byteweise anders (`26966b08b0110a9faf52b5f121f98859cf6e2378c417f84b440de6b037c87455`), plausibel durch Bildoptimierung. HTTP 200, PNG-Format, 1536 × 1024 Pixel und das korrekte menschenleere vereinfachte Motiv wurden separat geprüft; kein bytegleicher HTTPS-Transport behauptet.

Details und Prüfgrenzen: [Abschlussprüfung](QUIZ-ABSCHLUSSPRUEFUNG-2026-10-22.md). Nachträgliche reine Dokumentationspflege auf `master` verändert den aktiven Code-Commit auf `hostinger` nicht.

## Souvenirs und Heldenbelohnungen – vorheriger Rollout am 22.10.2026

Basisrelease `aec5d3a61f20-20261022100902`, Commit `aec5d3a61f209eae347bd08c6e2108e7ad139c44`, erfolgreich aktiviert und per HTTPS geprüft. Ein anschließendes Folgerelease ergänzt die Cacheversionierung von `reisepass.html` und `souvenirs.html`; dafür gibt es einen gezielten Regressionstest. Der tatsächlich aktive Commit und die Release-ID stehen immer unter `/version.json`.

- Vorabbackup: `private/backups/before-souvenirs-20261022100619/` mit vollständigem SQL-Dump, privater Konfiguration, Uploadarchiv und SHA-256-Manifest. Vorheriges Dateirelease bleibt erhalten. Keine Sicherungsdateien im Webroot.
- Migrationen **014–019** vor Codeaktivierung ausdrücklich angewendet. Acht aktive Souvenirdefinitionen für Rom, Neapel, Florenz und Amalfi-Küste; Avatar-Katalog mit 27 Einträgen einschließlich Astra. Bestandszahlen vor/nach Migration unverändert. Keine lokalen Fragen oder Accounts nach Production importiert.
- Alle acht Souvenir-PNGs und Astra im Release enthalten, serverseitig per SHA-256 gegen die lokalen Originale abgeglichen und öffentlich mit HTTP 200 / `image/png` geprüft. Gemeinsame bestehende Uploads bleiben erhalten.
- Deployment lief über Hostinger-Gitbranch und Cronworker, einschließlich serverseitiger Frontendtests, PHP-Lint, SEO-Export aus der Produktionsdatenbank, Migrationsprüfung und atomarer Aktivierung.
- Livecheck: Startseite, öffentliche API, Konto, Login, Admin und beide privaten Seiten erreichbar; alte Adresse `passport.html` leitet mit Queryparametern auf `reisepass.html`. Gastansicht zeigt keine persönliche Sammlung. Test-Reset bleibt auf Production gesperrt.
- Kein künstlicher Spielabschluss, Reset oder Belohnungs-Backfill an echten Productionaccounts für die Prüfung ausgeführt. Persönliche Vergaben erfolgen regulär bei Rundenabschluss beziehungsweise geschütztem Abgleich.

Beim vorbereitenden privaten Migrationspaket fehlten zunächst Bootstrap-Abhängigkeiten; der Start scheiterte vor jeder Migration. Vollständige Abhängigkeiten und passende Arbeitsverzeichnisrechte ergänzen, danach lief 014–019 erfolgreich. Für spätere Migrationen immer den vollständigen Quellstand außerhalb des Webroots mit privatem Konfigurationsverweis bereitstellen, nicht nur `migrate.php` und `bootstrap.php`. Windows-Tararchive mit `--no-same-owner --no-same-permissions --no-overwrite-dir` in ein zuvor schreibbares privates Arbeitsverzeichnis entpacken. Zugangsdateien und Dumps nicht ausgeben.

Ein Rücksprung auf Code vor 017/018 berücksichtigt Aktivierung/Löschmarkierungen und neue Profilbilder nicht vollständig. Bei Problemen bevorzugt vorwärts korrigieren beziehungsweise konsistent aus Backup wiederherstellen; ein Dateirücksprung allein setzt Datenbank und neu vergebenen Fortschritt nicht zurück. Details der Regeln: [Souvenir.md](Souvenir.md); lokale Vorabprüfung: [Prüfbericht](SOUVENIRS-ABSCHLUSSPRUEFUNG.md).

The existing website root `/home/u199598707/domains/quiz-hero-stage.matzeverse.de` is retained intentionally: `quiz-hero.de` is its Hostinger alias. Both names share the same release, uploads and database. This is not an isolated staging environment. The former staging hostname redirects to production; create a separate database and website before using it for development again.

`deployment/hostinger.json` controls the build origin and environment. Production builds require `ALLOW_PRODUCTION_BUILD=true`; the Hostinger build hook sets this only after validating the reviewed production target. Set the private server configuration's `SITE_URL` to the same origin. Credentials remain outside Git.

Source deployment never imports quiz JSON or restores a database. Questions, accounts and uploaded media remain in the existing database and shared uploads. The content worker generates SEO pages from the live database separately.

Mail: `info@quiz-hero.de` is the intended mailbox. DNS contains Hostinger MX, SPF, DKIM and DMARC. Website transactional mail additionally requires server-side SMTP configuration; mailbox existence alone does not configure the application. Never commit SMTP passwords.

Validation: production build, contract tests, PHP lint, HTTPS release/API checks, canonical URLs, redirects and sitemap. Before rollout back up the private runtime configuration and take a database backup; keep the previous release available for rollback.

Release vom 18. Oktober 2026 nach dem Reisepass: kompaktere Quizansicht, klarere Profil-/Anmeldeablaeufe und Adminverbesserungen mit Tag-Chips, automatischen Kategorie-IDs sowie zentralem Bildaustausch. Keine neuen Migrationen; Schema bis 013 bleibt bestehen. Vorab 100 isolierte Integrationstests, 28 Vertragstests, PHP-Lint, CSS-/BEM-Pruefung und Produktionsbuild erfolgreich. Sicherung vor dem Rollout: `private/backups/before-design-20261018211030/` (Datenbank und private Konfiguration). Details zum Bildaustausch: [Mediathek](MEDIA.md).

During the initial DNS migration only, the worker can be run with `QUIZ_HERO_VERIFY_IP=46.202.158.83` to verify the Hostinger origin despite stale recursive DNS caches. TLS verification stays enabled. This variable is not stored in cron; subsequent automatic deployments verify public DNS normally.
