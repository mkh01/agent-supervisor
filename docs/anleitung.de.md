# Agent Supervisor: ausführliche Anleitung

[Kurzfassung auf Englisch](../README.md)

Lokales Dashboard für Claude Code, unter Windows getestet mit Node.js 24 und Claude Code 2.1.358. Ubuntu und macOS sind experimentell. Benötigt Node.js ab 22.18. Der Server benötigt keine npm-Installation.

## Loslegen

1. Starte `npm start` im Ordner der App (unter Windows auch per Doppelklick auf `start.cmd`) und öffne bei Bedarf [Agent Supervisor](http://127.0.0.1:47832/).
2. Klicke auf eine Session, dann auf einen Agenten. Die rechte Spalte zeigt Status, Werkzeuge und Eingriffsmöglichkeiten. Der Pfeil führt zu den Warnungen aller Sessions zurück.
3. Probiere oben rechts **Simulation** aus. Unter **Fehlerschleife → Agent ansehen** kannst du den vorgeschlagenen Text senden oder die Runde stoppen. **Zurücksetzen** stellt den Ausgangszustand wieder her. Der zweite Agent wartet auf eine simulierte Dateiänderung.
4. **Claude starten** bietet die Nachbarordner der App oder die Ordner unter `AGENT_SUPERVISOR_PROJECTS`, einen lokalen Anzeigenamen, Modellwahl und Interviewmodus. Neue Sessions laufen standardmäßig ohne Fenster. **Session verwalten → Im Terminal öffnen** zeigt sie bei Bedarf im Terminal, das Fenster darf danach wieder zu. Unter **Anzeige** kannst du stattdessen einen Tab oder ein eigenes Fenster wählen. Claude pausiert Sessions ohne Fenster nach etwa einer Stunde ohne Arbeit und beim Neustart des Computers. **Claude starten → Pausierte Sessions** setzt sie fort. Die App startet das offizielle Claude Code. In weiteren Ordnern lädt sie den lokalen Mod nur für diese Session. Bei neuen Projekten öffnet sich einmal ein Terminal für die Vertrauensabfrage.
5. Bei Problemen prüft `npm run doctor` die Einrichtung und nennt den nächsten Schritt.
6. Mit `npm stop` beendest du nur den lokalen Supervisor. Claude läuft weiter. Bei ausbleibender Freigabe fragt Claude im Terminal weiter. Mit `npm test` laufen die lokalen Tests.

## Sprache

Die Oberfläche startet je nach Browser auf Deutsch oder Englisch. Der Knopf **EN** oder **DE** oben wechselt die Sprache. Ungesendete Entwürfe bleiben dabei erhalten. Assistenten und neue Interview-Sessions antworten in der gewählten Sprache. Chats, Sessiontitel und bereits laufende Begleitungen bleiben unverändert.

## Claude-Assistent für mehrere Sessions

Öffne **Claude-Assistent** oben in der Live-Ansicht und wähle eine bis vier Sessions aus. A, B, C und D entsprechen der Reihenfolge der Auswahl. Der lokale Vergleich kostet keine Tokens. Er vergleicht aktive Aufgabentitel und erfolgreiche Dateiwerkzeuge der letzten zwei Stunden anhand der relativen Pfade im selben Projekt. Shell-Befehle, externe Prozesse, andere Arbeitskopien und sinngleiche Aufgaben können dabei unentdeckt bleiben.

**Prüfen**, **Vorschläge** und **Fragen** starten je eine Anfrage über das offizielle Claude Code im Druckmodus mit deiner Claude-Anmeldung. Du kannst einen Fokus ergänzen, nachfragen und eine Empfehlung als Entwurf für den richtigen Chat oder einen lesenden Subagenten übernehmen. Den Versand oder Start bestätigst du selbst. Der Chat bleibt pro Auswahl und Reihenfolge im Arbeitsspeicher. Bis zu fünf vorherige Frage-Antwort-Paare fließen gekürzt in die nächste Prüfung ein. Chat leeren entfernt diesen Verlauf aus dem Supervisor.

Der Assistent erhält ausgewählte Titel, Aufträge, die letzten Berichte, bis zu 40 Teamaufgaben pro Session mit bis zu zehn Berichtsauszügen, Werkzeughinweise, Warnungen und Abo-Prozentwerte. **Projekt lesen** erlaubt zusätzlich die Werkzeuge Read, Glob und Grep im gemeinsamen Projektverzeichnis, sodass Claude z. B. Backlog, Tests oder Quellcode nachlesen kann. Bei verschiedenen Projektordnern bleibt diese Option aus. Die Auszüge sowie nachgelesene Daten werden von Anthropic verarbeitet. Vertrauliche Projekte nur mit entsprechender Freigabe prüfen. Eine Prüfung ist keine vollständige Prüfung des Quellcodes. Der Modus nutzt die [offizielle CLI](https://code.claude.com/docs/en/cli-reference) mit eingeschränkten Werkzeugen, ohne eigene Sessiondatei oder API-Schlüssel. [Abrechnung über das Claude-Abo](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan).

**Begleiten** braucht eine direkte Verbindung für alle ausgewählten Hauptagenten und ein separates Ziel pro Session. Wähle Dauer, Anzahl neuer Aufträge je Session und Grenze für beide Claude-Limits. Beschreibe erlaubte Bereiche möglichst genau. Die Ziele im Formular bestimmen den Auftrag unabhängig vom bisherigen Chat. Nach einer abgeschlossenen Runde prüft Claude die zugewiesenen Teams und gegebenenfalls das Projekt. Nur ein eindeutig adressierter Hauptauftrag darf automatisch weitergehen. Prüfungen erfolgen nacheinander. Die bestehenden Hauptagenten können parallel arbeiten. Inaktive Shells ohne Abschlussmeldung erhalten keinen Auftrag. Erkannte Überschneidungen, fehlende Sessions oder manuelle Eingriffe können die Begleitung beenden. Im selben Projekt kann keine Codex-Automatik parallel laufen.

Die Begleitung erteilt keine Werkzeugfreigaben. Die bestehenden Claude-Rechte gelten weiter. Die Aufteilung ist keine Dateisperre. Die Zeit- und Verbrauchsgrenzen verhindern neue Aufträge, laufende Arbeiten können darüber hinausgehen. **Begleitung beenden** verhindert weitere Übergaben. PC und Supervisor müssen laufen. Die Begleitung startet nach einem Serverneustart nicht automatisch wieder.

## Assistent mit Codex

Öffne **Assistent** in der Live-Session oder im Chat des Hauptagenten. Der Assistent nutzt die lokal installierte Codex CLI mit deiner ChatGPT-Anmeldung. Die Prüfung verbraucht Codex-Kontingent. Ein an Claude gesendeter Auftrag verbraucht zusätzlich Claude-Kontingent. Bei fehlender ChatGPT-Anmeldung bricht der Assistent ab. [Dokumentation zu Codex exec](https://developers.openai.com/codex/noninteractive/)

- **Jetzt prüfen** bewertet den aktuellen Stand. Eine Empfehlung lässt sich als Entwurf in den Chat übernehmen. Du sendest selbst.
- **Nach Abschluss** wartet bis zu acht Stunden auf eine fertige Antwort und prüft sie einmal. Ist die Runde bereits fertig, beginnt die Prüfung nach einer kurzen Ruhezeit.
- **Weiterarbeiten** prüft nach dem Abschluss und übergibt je Runde höchstens einen konkreten Folgeauftrag an den verbundenen Hauptagenten. Gib ein enges Ziel an und wähle bei Bedarf einen Plan. Beispiel für ein Ziel ist „Nur offene lokale Tests der Menünavigation aus dem Backlog ergänzen. Keine anderen Bereiche ändern.“ Pro Projektordner darf nur eine Automatik aktiv sein. Die anderen Claude-Sessions laufen unabhängig weiter.

**Daten und Grenzen.** Öffnen und Vorschau sind lokal. Ab dem Start erhält OpenAI bei jeder Prüfung Fokus, Sessiontitel, den letzten Auftrag, die letzte Antwort, Auszüge von bis zu acht kürzlich aktiven Subagenten, Warnungstitel, bisherige Folgeaufträge und ggf. einen Auszug des ausgewählten Markdown-Plans. Die Vorschau zeigt eine Momentaufnahme. Erkennung vertraulicher Inhalte ist unvollständig. Nur für freigegebene Projekte nutzen. Codex läuft in einem temporären Verzeichnis im Lesemodus ohne Shell, Websuche, Apps oder Unteragenten. Die Bewertung basiert auf Berichten, sie verifiziert den Code nicht selbst.

**Automatik.** Stell eine Laufzeit bis acht Stunden, höchstens acht Folgeaufträge und eine Claude-Grenze ein. Das erste erreichte 5-Stunden- oder Wochenlimit stoppt neue Aufträge. Dasselbe gilt für fehlende oder über 15 Minuten alte Limitdaten, offene menschliche Entscheidungen, erkannte Fehlerschleifen und manuelle Eingriffe. Es gibt keine automatischen Freigaben. Der Supervisor übergibt den Auftrag mit Vorgaben für lokale reversible Arbeit über die normale Claude-Eingabe. Die bestehenden Claude-Rechte bleiben gültig. Diese Vorgaben sind Anweisungen, keine technische Isolation. Bei parallelen Sessions können sich Änderungen überschneiden.

**Beenden** verhindert weitere Übergaben. Bereits laufende Aufträge können über Zeit und Budget hinaus weiterarbeiten. Zum Abbrechen separat die Stoppfunktion verwenden. Der Browser darf geschlossen werden. Der PC muss wach bleiben, der Server und Claude müssen laufen. Die Übersicht der Aufträge bleibt nur im Speicher bis zum nächsten Assistentenlauf, Sessionende oder Serverneustart.

## Ansicht und Teilaufgaben

Die Projektzeile klappt einen Ordner auf oder zu. Über **⋯** lassen sich Projekte und Sessions ausblenden und Sessions lokal umbenennen. **Ausgeblendet** holt sie zurück. Ausblenden filtert auch Warnungen und Tokens, während der Abo-Verbrauch für das ganze Konto gilt. Versteckte Sessions laufen weiter. Der Browser speichert Anzeigenamen, Ansicht und Lesestatus lokal.

**Session schließen** zeigt alle betroffenen Runden. Mit dem aktuellen Mod bricht **Stoppen und schließen** nach Bestätigung nur die angezeigten Runden ab und fordert bei Leerlauf `/exit` an. Offene Supervisor-Fragen können ab Mod 0.4.1 ohne Antwort abgebrochen werden. Ändert sich die Runde oder Frage, bleibt die Session offen. Externe Prozesse können weiterlaufen. Bei älteren Sessions ohne Steuerung führt **In Claude öffnen** über die vorhandene Remote-Control-Verbindung zur konkreten Session. Dort die Rückfrage beantworten oder die Runde stoppen und bei freier Eingabe `/reload-plugins` zum Verbinden oder `/exit` zum Schließen eingeben. **Antwort fertig** kennzeichnet das Ende einer Antwortrunde. Die Session bleibt für Rückfragen offen. **Neu** zählt Agenten mit ungelesenen Antworten ab dem ersten Besuch. Lesen am unteren Ende des aktiven Chats markiert die jeweilige Antwort.

**Hierarchie und Liste** zeigen unter dem Hauptagenten zuerst laufende und wartende Agenten, die neuesten zuerst. Danach folgt die letzte Aktivität absteigend. In der Hierarchie zieht ein aktives Teammitglied seinen ganzen Zweig nach oben. Die Liste sortiert alle Subagenten gemeinsam.

**Subagent starten** nimmt auch ohne Vorschlag einen eigenen Auftrag an. Mit Mod 0.4.0 geht das auch im Leerlauf. Bei noch offenen Rückfragen oder Freigaben diese zuerst klären. Der Subagent erhält seinen eigenen Auftrag. Nötigen Kontext darin angeben.

**Parallel möglich** erscheint nur bei einer direkt verbundenen, laufenden Hauptrunde. Der Supervisor prüft lokal die letzten 40 Werkzeugaufrufe und bietet höchstens einen konkreten Leseauftrag auf einmal an.

- Eine Quelldatei wurde bearbeitet und eine namensgleiche Testdatei gelesen, aber noch nicht geändert. Der Vorschlag gleicht die Tests mit dem aktuellen Code ab.
- Derselbe erkannte Testbefehl ist zweimal in Folge fehlgeschlagen und vor dem letzten Lauf wurden bis zu drei Codedateien geändert. Der Vorschlag prüft mögliche Zusammenhänge. Die Ursache ist damit noch offen.

Bei laufenden Subagenten oder bereits erkannter Delegation in dieser Runde bleiben die Vorschläge aus. Du kannst einen Vorschlag verwerfen oder öffnen und bearbeiten. Erst **Subagent starten** startet einen echten Hintergrundagenten und verbraucht reguläre Claude-Tokens. Es gilt ein Limit von 20 Runden für die neuen Helfer. Prüfaufträge erhalten nur Lese- und Suchwerkzeuge. Für manuelle Bauaufgaben in Git-Projekten ist auch eine separate Arbeitskopie mit Edit und Write möglich. Die Übernahme ist ein getrennter Schritt.

Zum Ausprobieren **Simulation → Dashboard erstellen → Dashboard.test.tsx abgleichen → Start simulieren** wählen. Änderungen der Demo bleiben von der Live-Ansicht getrennt.

## Antworten im Überblick

Klicke links auf **9 neu** oder oberhalb der Hierarchie auf **Antworten**. Die Zahl zählt Agenten mit neuen Antworten. Die Liste zeigt offene Eingaben zuerst, dann den Hauptagenten und die übrigen Berichte nach Zeit. **Alle** schließt gelesene Beiträge ein. Eine Vorschau ist ein lokaler Textauszug. Aufklappen zeigt den letzten Beitrag und darunter gegebenenfalls frühere ungelesene Beiträge. **Chat** wechselt direkt zum betreffenden Agenten. Der Zurück-Pfeil führt wieder zur Liste.

Die Übersicht allein ändert den Lesestatus nicht. Über das Häkchen oder **Alle als gelesen markieren** bestätigst du nur die geladenen Beiträge der ausgewählten Session. Später eingetroffene Antworten bleiben neu. Fragen und Freigaben bleiben offen. Die Übersicht verwendet keine zusätzlichen Claude-Tokens.

## Nachrichten

Das Sprechblasensymbol öffnet den Chat zur letzten Aktivität. **Chat** über der Hierarchie öffnet den Hauptagenten. Der Chat nutzt die ganze Breite. **Kompakt** verkleinert ihn, die Wahl bleibt gespeichert. Antworten erscheinen gegliedert und farbig: Grün für Erledigtes, Gelb für Warnungen, Rot für Fehler, Blau für Hinweise, Violett für Fragen. Tippe `/` im Chat des Hauptagenten oder klicke auf **Befehle und Skills**, um Skills, Plugin-Skills und viele Claude-Befehle zu nutzen. Pfeiltasten wählen, Enter übernimmt, Esc schließt. Befehle mit eigenem Menü wie `/config` oder `/model` gehen nur im Terminal. Ältere Sessions brauchen vorher einmal `/reload-plugins`. Der Verlauf zeigt bis zu 60 protokollierte Beiträge und verfügbare Abschlussberichte. Er ist ein Auszug aus den lokalen Claude-Protokollen. Bis zu 15 vom Supervisor übergebene Nachrichten pro Agent werden im Arbeitsspeicher ergänzt. **Vorschlag** fügt einen Entwurf ein. Senden per Knopf oder Strg + Enter verbraucht gegebenenfalls reguläre Claude-Tokens.

**Interviewmodus** ergänzt beim Start eine Anweisung für knappe Ergebnisse und eine Frage mit empfohlenen Optionen. Im bestehenden Chat lässt sich die Anweisung auch an neu gesendete Nachrichten hängen. Eine klare Auswahlfrage mit Alternativen bietet anklickbare Kennungen an. Nummerierte Hinweise bleiben Text. Bei mehreren erkannten Einzelfragen kannst du sie getrennt beantworten und einen gemeinsamen Entwurf erstellen. Die Hinweise des Agenten werden dabei getrennt angezeigt. Erst **Senden** übergibt den Entwurf an Claude. Claude entscheidet über die tatsächliche Form seiner Antwort.

Mit dem aktualisierten Mod können neue native Auswahlfragen bei geöffneter Live-Ansicht im Chat beantwortet werden. Auch ein Hintergrund-Tab meldet die sichtbaren Sessions alle 25 Sekunden lokal für Auswahlfragen an. Bei pausiertem Browser verfällt diese Meldung nach 75 Sekunden. Werkzeugfreigaben benötigen weiterhin eine sichtbare Live-Ansicht. **Auswahl senden** übergibt die Antworten auf die konkrete Frage, auch bei Mehrfachauswahl. Eigener Text ersetzt die Auswahl zur jeweiligen Frage. Bei Sessions ohne Fenster bleiben Fragen und Freigaben offen, solange das Dashboard geöffnet ist. Sonst nach drei Minuten, bei Verbindungsverlust oder schon geöffneten Terminalfragen in Claude selbst fortfahren.

- **Steuerung verbunden** erlaubt Nachrichten an die konkrete Session und deren Unteragenten sowie Freigaben und Stopp bei verfügbaren Anfragen und Runden. Eine Nachricht an einen fertigen Agenten kann ihn wieder aktivieren.
- **Nachrichten über Hauptagent** verwendet eine andere verbundene Claude-Session im selben Projekt und die offizielle lokale Session-Nachricht. Für einen Unteragenten geht eine Bitte um Weiterleitung an seinen Hauptagenten. Die Bestätigung gilt nur für die Übergabe an den Hauptagenten.
- **Nur Beobachtung** bietet Verlauf und Diagnose. Für ältere Sessions in Projekten mit fest installiertem Mod bei freier Eingabe im betreffenden Terminal einmal `/reload-plugins` verwenden. Der Mod kann eine vor dem Laden gestartete Runde eventuell erst ab der nächsten Runde stoppen.

## Updates

Bei einer neuen Version fragt `npm start` im Terminal, und oben im Dashboard erscheint **Jetzt aktualisieren**. Ohne deine Zustimmung wird nichts installiert. Claude-Sessions laufen weiter, die Seite lädt danach neu. `npm run update` startet das Update direkt.

Voraussetzung ist ein Ordner aus `git clone`. Bei eigenen Änderungen an Dateien der App bricht das Update ab und ändert nichts. Startet die neue Version nicht, wird die alte wiederhergestellt. In schon offenen Sessions danach einmal `/reload-plugins` eingeben. Die App fragt beim Start und alle 12 Stunden bei GitHub nach neuen Versionen und sendet dabei keine Daten über dich oder deine Sessions. `AGENT_SUPERVISOR_UPDATE_CHECK=off` schaltet die Abfrage ab.

## Daten und Grenzen

- Der Server lauscht auf 127.0.0.1:47832. Nur auf einem vertrauenswürdigen Einzelplatzrechner betreiben. Der Browserzugriff ist lokal, ohne Benutzeranmeldung. Lokale Programme mit Zugriff auf das Benutzerkonto können die Anwendung ebenfalls bedienen. Keine Portweiterleitung einrichten. Den Ordner `runtime` mit Verbindungsschlüsseln und letztem Abo-Messwert privat halten.
- Der Server stellt den lokal installierten Mods seine Verbindungsdaten unter `%LOCALAPPDATA%\AgentSupervisor` oder `~/.agent-supervisor` bereit.
- Laufende Sessions stammen aus den JSON-Metadaten unter `~/.claude/sessions` und einem PID-Check. Die zugehörigen lokalen JSONL-Protokolle liefern Modell, Werkzeugaufrufe und Verbrauch. Das lokale Dateiformat kann sich ändern. Bei fehlender Zuordnung erscheinen unvollständige Angaben.
- Ohne Mod ist die Aktivität von Unteragenten eine Schätzung anhand der letzten zwei Minuten. Ein längeres Werkzeug kann deshalb als unklar erscheinen. Agenten werden bei fehlender Elterninformation dem Hauptagenten zugeordnet. Lange Laufzeiten und mögliche Blockaden sind Prüfhinweise. Keine automatische Unterbrechung.
- Die Summe enthält Eingabe, Cache-Schreiben und Ausgabe, gruppiert nach Nachrichten-ID pro Protokoll. Cache-Lesen steht gesondert in den Token-Details. Die Werte sind keine Rechnung. Abo-Daten stammen aus der letzten verfügbaren Messung des Mods und gelten kontoweit. Nach dem Reset verschwinden abgelaufene Fenster.
- Regeln prüfen drei Fehler, fünf wiederholte Aktionen in fünf Minuten, drei Minuten ohne Signal, 45 Minuten Laufzeit, offene Eingaben und 90 Prozent Abo-Nutzung. Die Simulation ist ein zurücksetzbares Standbild mit denselben Regeln und interaktiven Zustandsänderungen. Sie sendet keine Claude-Befehle.
- Der optionale [Claude-Code-Mod](https://code.claude.com/docs/en/plugins/mods/overview) nutzt die [offizielle Schnittstelle](https://code.claude.com/docs/en/plugins/mods/api). Freigaben gelten einmalig und nur bei einer offenen PermissionRequest. Planmodus und große Anfragen über 16.000 Zeichen bleiben in Claude. Falls das Dashboard nicht aktiv ist, greift die normale Terminalabfrage. Stopp betrifft nur die angezeigte Runde. Laufende externe Prozesse oder bereits erfolgte Änderungen können bestehen bleiben.
- Keine direkte Anmeldung, kein Lesen von OAuth-Zugangsdaten durch den Supervisor und keine eigene externe Telemetrie. Die regelbasierte Überwachung arbeitet lokal. Die optionalen Assistenten nutzen nach dem Start je nach Auswahl Codex oder Claude Code. Claude Code selbst behält die bestehenden Einstellungen.

## Untersuchte Projekte

| Projekt | Entscheidung |
| --- | --- |
| [Agents at Work](https://github.com/natansalvadorligabo/agents-at-work) | Lokalen Mod, Agentenliste, Runden und Freigabeablauf untersucht. Eigene Ansicht und eigener Mod, da im lokalen Klon keine Lizenzdatei vorlag. |
| [Mission Control](https://github.com/CosmonautJones/mission-control) | Adapter und Freigabekonzept geprüft. Projektweite Installation und Audit-Datenbank entfallen. |
| [Agent Ops Dashboard](https://github.com/Pa8dy/Agent-Ops-Dashboard) | Zielerkennung, inkrementelles Lesen, Zählung und Wiederholungslogik aus server.js angepasst. MIT, siehe [LICENSE-Agent-Ops.txt](../LICENSE-Agent-Ops.txt). |
| [claudewatch](https://github.com/blackwell-systems/claudewatch) | Drei aufeinanderfolgende Fehler als Schwelle, kein zusätzliches Go-Programm. |
| [reinwatch](https://github.com/sofumel/reinwatch) | session.measure und session.usage für die Abo-Fenster geprüft. Keine Hochrechnung bei dünner Messreihe. |
| [Claude Code Watchdog](https://github.com/matteoantoci/claude-code-watchdog) | Empfehlungen und Schweregrade geprüft. Laufende Zweitmodell-Prüfung entfällt. |
| [Next Steps Supervisor](https://github.com/DannyMac180/skills/tree/main/modsmith/templates/next-steps-supervisor) | Prüfbare nächste Schritte als Korrekturvorschläge übernommen. Kein automatischer Gesprächs-Fork. |

Lokale Symbole aus Lucide Static 1.96.0, siehe [LICENSE-Lucide.txt](../LICENSE-Lucide.txt). Pixelagenten und Logo sind eigene SVG-Grafiken.
