# QuizHero-Importformat

UTF-8 ohne BOM, ein Objekt mit ausschließlich `questions`, maximal 200 Einträge. Jede neue Frage enthält genau die folgenden Importfelder. Sie werden durch den bestehenden Import in der Datenbank gespeichert; keine Analyse-, Konfidenz-, Zeitstempel- oder Agentenmetadaten ergänzen.

| Importfeld | Vorgabe | Speicherung |
|---|---|---|
| `categoryId` | Vorhandene Kategorie-ID | `quiz_questions.category_id` |
| `worldIds` | Direkte Ergänzungen als bekannte IDs, höchstens 30; `[]` nur bei geerbter Weltzuordnung | `quiz_question_worlds`; Vererbung über `quiz_category_worlds` |
| `question` | Nicht leer, höchstens 1000 Zeichen | `quiz_questions.question` |
| `answers` | Genau vier unterschiedliche Texte, je höchstens 255 Zeichen | `quiz_questions.answers_json` |
| `correct` | Ganzzahl 0–3 | `quiz_questions.correct_index` |
| `difficulty` | `easy`, `medium`, `hero` | `quiz_questions.difficulty` |
| `tags` | Ein bis fünf sinnvolle Tags, vorhandene bevorzugen; keine Schreibvarianten | `quiz_questions.tags_json` |
| `imageUrl` | Leer oder geprüfter vorhandener Bildpfad, höchstens 500 Zeichen | `quiz_questions.image_url` |
| `imageAlt` | Tatsächliche Bildbeschreibung oder kurzer vorläufiger Motivhinweis, höchstens 500 Zeichen | `quiz_questions.editorial_json.imageAlt` |
| `backgroundKnowledge` | Leer oder kurze belegte Erklärung, höchstens 2000 Zeichen | `quiz_questions.background_knowledge` |
| `sourceUrl` | Gelesene passende HTTP(S)-Quelle ohne Zugangsdaten, höchstens 1000 Zeichen | `quiz_questions.editorial_json.sourceUrl` |
| `reviewedBy` | `""` | `quiz_questions.editorial_json.reviewedBy` |
| `reviewedAt` | `""`; erst menschliche Prüfung setzt ein gültiges, nicht zukünftiges `YYYY-MM-DD` | `quiz_questions.editorial_json.reviewedAt` |
| `sortOrder` | `100`, sofern nicht anders gewünscht; Ganzzahl 0–100000 | `quiz_questions.sort_order` |
| `active` | Immer `false` ausdrücklich angeben; Importstandard bei fehlendem Feld wäre aktiv | `quiz_questions.active` |
| `reviewed` | Immer `false` | `quiz_questions.reviewed` |

`worldIds` bezeichnet direkte Ergänzungen, nicht die Vereinigung aus geerbten und direkten Welten. Historischen Italien-Fallback nicht verwenden. Keine IDs erfinden. Technisch tolerierte Altformen wie `tag`, `category`, `image`, `background`, `meta` nicht ausgeben. Auch keine Exportfelder wie `id`, `contentVersion`, `directWorldIds`, `inheritedWorldIds`, `createdAt` oder `updatedAt` kopieren: Diese sind keine Eingaben für neue Fragen.

Vollständiges Formatbeispiel, kein recherchierter Fragensatz. Die absichtlich ungültige Beispielquelle muss vor einer echten Ausgabe ersetzt werden:

```json
{
  "questions": [
    {
      "categoryId": "rom",
      "worldIds": [],
      "question": "Welches Bauwerk in Rom ist auf dem Bild zu sehen?",
      "answers": ["Engelsburg", "Kolosseum", "Pantheon", "Marcellustheater"],
      "correct": 0,
      "difficulty": "easy",
      "tags": ["Rom", "Architektur"],
      "imageUrl": "",
      "imageAlt": "Rom, Engelsburg, Gesamtansicht vom Tiber mit Engelsbrücke",
      "backgroundKnowledge": "",
      "sourceUrl": "https://recherchierte-quelle.invalid",
      "reviewedBy": "",
      "reviewedAt": "",
      "sortOrder": 100,
      "active": false,
      "reviewed": false
    }
  ]
}
```

Maßgeblich bei späteren Projektänderungen: `src/backend/content/validation.php`, `questions.php`, `worlds.php` und `public/js/admin/import-validation.js`. Bestehende Altdateien sind keine Formatvorlage.
