# Meta Instant Form (Lead-Formular) · Oberland MV

Zum direkten Reinkopieren in den Werbeanzeigenmanager → *Formular erstellen*.
Stelle: Verfahrensmechaniker (m/w/d) für Kunststoff- und Kautschuktechnologie
Fachrichtung Formteile · Bad Wurzach

---

## Vor dem Ausfüllen: Einstellungen

- **Formulartyp: „Höhere Absicht"** – der Prüfschritt vor dem Absenden filtert
  Fehlklicks heraus (Qualität statt Menge). Keinen Einmal-Passcode für die
  Telefonnummer verlangen – das bricht zu viele Bewerbungen ab.
- **„Flexible Formularauslieferung" ausschalten** – sonst darf Meta Fragen
  entfernen, und die K.-o.-Fragen wären weg.
- Kampagne in der Sonderkategorie **„Beschäftigung"** anlegen (Pflicht für
  Stellenanzeigen).

---

## Formularname (nur intern sichtbar)

```
Oberland MV – Verfahrensmechaniker (m/w/d) – Screening
```

## Intro

### Überschrift

```
Verfahrensmechaniker (m/w/d) in Bad Wurzach gesucht
```

### Beschreibung

```
Wir suchen dich als Verfahrensmechaniker (m/w/d) für Kunststoff- und Kautschuktechnologie Fachrichtung Formteile – Vollzeit im 3-Schicht-System.

• 30 Tage Urlaub
• Sicherer Arbeitsplatz in einer zukunftssicheren Branche
• Attraktive Vergütung plus VWL & betriebliche Altersvorsorge
• Dienstrad-Leasing & kostenlose Parkplätze

Kästen für ganz Europa – gefertigt von dir. Beantworte 3 kurze Fragen mit Ja oder Nein.
```

---

## Fragen

### Benutzerdefinierte Fragen – alle „Multiple Choice", Antworten `Ja` / `Nein`

Nur K.-o.-Kriterien – Dinge, die für die Stelle zwingend nötig sind:

**Frage 1 – Ausbildung (Beruf + Fachrichtung in einem Stück)**

```
Hast du eine abgeschlossene Ausbildung als Verfahrensmechaniker (m/w/d) für Kunststoff- und Kautschuktechnologie Fachrichtung Formteile?
```

**Frage 2 – Deutschkenntnisse**

```
Hast du gute Deutschkenntnisse?
```

**Frage 3 – 3-Schicht-System** (die Stelle ist laut Oberland fest im 3-Schicht-System eingeplant)

```
Bist du bereit, im 3-Schicht-System zu arbeiten?
```

Antwortoptionen bei jeder Frage:

```
Ja
```

```
Nein
```

### Kontaktinformationen (Meta-Standardfelder anhaken)

- Vorname
- Nachname
- Telefonnummer
- E-Mail-Adresse

Kein weiteres Feld – kein Geburtsdatum, keine Adresse, kein Lebenslauf.

---

## Datenschutz

### Link zur Datenschutzerklärung

```
https://www.oberlandmv.com/datenschutzerklaerung/
```

### Link-Text

```
Datenschutzerklärung der Oberland M & V GmbH
```

### Benutzerdefinierter Hinweis – Titel

```
Wofür wir deine Daten brauchen
```

### Benutzerdefinierter Hinweis – Text (Kurzfassung)

```
Wir nutzen deine Angaben nur, um deine Bewerbung zu prüfen und dich telefonisch oder per E-Mail zu kontaktieren. Die drei Fragen klären vorab, ob die Voraussetzungen für die Stelle passen. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Deine Daten werden vertraulich behandelt, nicht an unbefugte Dritte weitergegeben und nach Abschluss des Bewerbungsverfahrens gelöscht. Widerruf jederzeit per E-Mail an bewerbung@oberlandmv.de.
```

---

## Ende (Danke-Seite)

### Überschrift

```
Danke – wir melden uns bei dir!
```

### Beschreibung

```
Wir prüfen deine Angaben und melden uns persönlich bei dir – in der Regel telefonisch für ein kurzes Kennenlernen.
```

### Button-Text

```
Zur Karriereseite
```

### Website-Link

```
https://saviold.github.io/Oberland/
```

---

## Optional: Absage-Ende bei „Nein" (bedingte Logik)

Falls im Formular die **bedingte Logik** angeboten wird: bei jeder der drei
Fragen die Antwort `Nein` auf ein zweites Ende leiten. Ob Meta den Lead in dem
Fall trotzdem speichert, im eigenen Werbekonto prüfen – die Antworten stehen
auf jeden Fall im Lead und lassen sich in der Lead Table nach `Nein` filtern.

### Überschrift

```
Danke für dein Interesse!
```

### Beschreibung

```
Für diese Stelle setzen wir die genannten Voraussetzungen fest voraus – aktuell passt das leider nicht. Wir wünschen dir alles Gute für deinen weiteren Weg.
```

---

## Wo die Leads landen

Leads aus dem Instant Form gehen **nicht** über die Karriereseite. Sie landen
in Meta (Business Suite → Instant Forms) und lösen den Lead-Table-Webhook der
Seite **nicht** aus. Damit beide Wege zusammenlaufen, in der Lead Table die
Facebook-Lead-Ads-Integration mit diesem Formular verbinden – sonst die Leads
als CSV exportieren.
