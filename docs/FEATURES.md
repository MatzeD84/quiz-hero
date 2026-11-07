# Quiz-Hero – Funktionen im Überblick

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
