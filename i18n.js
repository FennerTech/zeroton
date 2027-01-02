/**
 * ZeroToN — Internationalization (DE / EN)
 * All UI strings, rarity names, onboarding hints, and detailed explanations for all 31 special number rules.
 */
(function (global) {
  'use strict';

  const translations = {
    de: {
      meta: {
        title: 'ZERO TO N — Globaler Endlos-Zähler',
        langName: 'Deutsch',
      },
      header: {
        nameTag: 'NAME',
        nameLabel: 'Spielername ändern',
        namePlaceholder: 'Dein Spielername...',
        nameTooltip: 'Klicke hier, um deinen einzigartigen Spielernamen festzulegen (danach 1x alle 7 Tage änderbar)',
        nameSaved: 'Gespeichert',
        nameTakenTitle: 'Name bereits vergeben',
        nameTakenBody: 'Der Name „{name}“ wird schon verwendet. Falls es dein eigenes Konto von einem anderen Gerät ist, nutze deinen Transfer-Code unter „Fortschritt“.',
        nameBlockedTitle: 'Name nicht zulässig',
        nameBlockedBody: 'Bitte wähle einen freundlichen Spielernamen ohne Beleidigungen, extreme Begriffe oder Web-Links.',
        nameCooldownTitle: 'Namenswechsel pausiert (7-Tage-Limit)',
        nameCooldownBody: 'Du kannst deinen Benutzernamen 1x alle 7 Tage ändern. Nächster Wechsel möglich in {time}.',
        nameLockedTitle: 'Name durch Moderation gesperrt',
        nameLockedBody: 'Dein Spielername wurde von der Moderation festgelegt und kann derzeit nicht geändert werden.',
        nameHintTitle: '✨ Wähle deinen Spielernamen!',
        nameHintText: 'Gib dir einen eigenen, einzigartigen Namen statt „Zero-XXXX“ – ganz ohne Login! (Freiwillig; nach der ersten Wahl 1x alle 7 Tage änderbar.)',
        nameHintCta: '✎ Namen eingeben',
        nameHintDismiss: 'Später',
        langSwitchAria: 'Sprache umschalten',
        helpBtn: 'Hilfe',
        helpBtnTitle: 'Spielanleitung, Symbole & Meldungen erklären',
        themeMobileBtn: 'Theme',
        themeSwitchAria: 'Farbschema wählen',
        themes: {
          cyan: 'Neon Cyan',
          amber: 'Amber Glow',
          emerald: 'Smaragd',
          violet: 'Ultraviolett',
          light: 'Helles Design',
          matrix: 'Matrix Code (Prestige)',
          plasma: 'Plasma Surge (Prestige)',
          solar: 'Solar Gold (Prestige)',
          rhodium: 'Rhodium Prism (Prestige)',
        },
        themeLockedTitle: 'Prestige-Theme noch gesperrt',
        themeUnlockedTitle: 'PRESTIGE-THEME FREIGESCHALTET!',
        themeUnlockReq: {
          matrix: 'Freischaltung: Triff eine „Binär-Optik“-Zahl (z. B. 100, 101, 1.001).',
          plasma: 'Freischaltung: Erziele deinen ersten Kombi-Jackpot (x2 oder höher).',
          solar: 'Freischaltung: Erreiche 100 eigene Klicks.',
          rhodium: 'Freischaltung: Fange deinen ersten Rhodium-Stern (24 Std.).',
        },
      },
      hero: {
        globalCounterLabel: 'GLOBALER ZÄHLER',
        yourClicks: 'Deine Klicks',
        yourHallEntries: 'Deine Treffer',
        totalMilestones: 'Ruhmeshalle',
        clickButton: '+1 ZÄHLEN',
        clickHint: 'Klicken oder Leertaste drücken',
        cooldownWait: 'BEREIT IN',
        celebrationWait: 'JUBEL-PAUSE',
        actingAsPlayerB: 'TEST-MODUS: Klickt als Spieler B',
        mysteryActive: 'Mystery-Zahl aktiv',
        activityLabel: 'Aktiv',
        streakDaySingular: 'Tag',
        streakDayPlural: 'Tage',
        activeDaysTotalSuffix: 'gesamt',
        radarSignal: 'Spannung voraus — eine besondere Zahl liegt in ≤ 5 Klicks!',
        radarImminent: 'Ganz nah — eine besondere Zahl liegt nur noch 1–2 Klicks entfernt!',
        tempoUnit: '/Min',
        overdriveLabel: 'OVERDRIVE',
        eventPillPrefix: 'Event:',
        standbyPaused: 'Pausiert (Standby) – Klicke zum Fortsetzen',
        connectionLive: 'Live verbunden',
        errorOfflineTitle: 'Verbindung unterbrochen',
        errorOfflineBody: 'Aktuell keine Verbindung zur Datenbank. Bitte prüfe deine Internetverbindung und versuche es erneut.',
        errorQuotaTitle: 'Hohe Auslastung erreicht',
        errorQuotaBody: 'Die maximale Anzahl gleichzeitiger Verbindungen oder das Tageslimit wurde kurzzeitig erreicht. Bitte versuche es gleich noch einmal.',
        errorPermissionTitle: 'Datenbank-Regeln prüfen',
        errorPermissionBody: 'Der Schreibzugriff wurde von Firebase abgelehnt. Bitte prüfe die Sicherheitsregeln (firebase-rules.json).',
        errorGenericTitle: 'Synchronisationsfehler',
        errorGenericBody: 'Die Anfrage konnte gerade nicht gespeichert werden. Bitte versuche es erneut.',
      },
      stars: {
        iron: 'Eisen-Stern',
        copper: 'Kupfer-Stern',
        silver: 'Silber-Stern',
        gold: 'Gold-Stern',
        rhodium: 'Rhodium-Stern',
        shortIron: 'Eisen',
        shortCopper: 'Kupfer',
        shortSilver: 'Silber',
        shortGold: 'Gold',
        shortRhodium: 'Rhodium',
        scheduleLabel: 'ZEIT-STERNE · TAGES-ZYKLUS & 24H-RHODIUM',
        scheduleOpenTabHint: 'Tages-Zyklus startet jeden Tag (00:00 MEZ/MESZ) neu · Rhodium sammelt tagesübergreifend 24 Std. (auch im Hintergrund-Tab).',
        rhodiumTotalTag: '24h gesamt',
        rhodiumTooltip: 'Rhodium-Stern (nach 24 Std. Nutzungszeit insgesamt, tagesübergreifend · 10 Min. klickbar)',
        soundOnLabel: 'Ton & 3-2-1 an',
        soundOffLabel: 'Ton aus',
        soundToggleTitle: 'Klick-Töne, Seltenheits-Akkorde und 3-2-1-Stern-Signal umschalten',
        fxOnLabel: 'Effekte an',
        fxOffLabel: 'Effekte aus',
        fxToggleTitle: 'Partikel- und Konfetti-Effekte bei Sonderzahlen umschalten',
        mascotsOnLabel: 'Cameos an',
        mascotsOffLabel: 'Cameos aus',
        mascotsToggleTitle: 'Seltene Nova- & Piko-Cameos (Desktop & Tablet) ein- oder ausschalten',
        nextBadge: 'NÄCHSTER',
        liveBadge: 'JETZT!',
        caughtShort: 'Gefangen',
        missedShort: 'Verpasst',
        catchAction: 'JETZT FANGEN!',
        caughtTitle: 'ZEIT-STERN GEFANGEN!',
        caughtBody: 'wurde deiner Rangliste gutgeschrieben.',
        missedTitle: 'Zeit-Stern verblasst',
        missedBody: 'Das 1-Minuten-Fenster ist abgelaufen.',
        missedRhodiumBody: 'Das 10-Minuten-Fenster für den Rhodium-Stern ist abgelaufen.',
        tooltipSuffix: 'nach',
        hoursShort: 'Std.',
      },
      celebration: {
        title: 'SONDERZAHL GETROFFEN!',
        comboBadge: 'KOMBI-JACKPOT',
        cooldownNote: 'Jubel-Pause aktiv',
        batonOverwrote99: 'Staffelstab-Regel: Dein vorheriger 99-Eintrag wurde durch die wertvollere 00-Marke ersetzt.',
        batonTrimmed99Combo: 'Staffelstab-Regel: {num} verliert „Fast da (99)“, bleibt aber als ×{count}-Kombi in der Ruhmeshalle erhalten!',
        batonTrimmed99Single: 'Staffelstab-Regel: {num} verliert „Fast da (99)“, bleibt aber mit seiner anderen Kategorie in der Ruhmeshalle erhalten!',
        batonBlocked01: 'Staffelstab-Regel: „Neustart (01)“ wurde blockiert, da du direkt zuvor die 00-Marke geholt hast.',
        close: 'Schließen',
      },
      batonNotice: {
        blocked01Title: 'Staffelstab-Regel aktiv',
        blocked01Body: 'Die 01-Marke („Neustart“) wird nur vergeben, wenn ein anderer Spieler klickt als bei der 00-Marke zuvor.',
      },
      rarities: {
        all: 'Alle',
        bronze: 'Bronze',
        silver: 'Silber',
        gold: 'Gold',
        legendary: 'Legendär',
        'bronze-silver': 'Bronze / Silber',
        'silver-gold': 'Silber / Gold',
        'gold-legendary': 'Gold / Legendär',
      },
      tabs: {
        hallOfFame: 'Ruhmeshalle',
        leaderboard: 'Rangliste',
        rules: 'Regelwerk (31)',
        progress: 'Fortschritt',
      },
      hallOfFame: {
        filterLabel: 'Seltenheit filtern',
        infoTip: 'Tipp: Klicke auf eine Kategorie (ⓘ), um zu erfahren, was die Zahl besonders macht.',
        empty: 'Noch keine Sonderzahlen in der Ruhmeshalle. Klicke dich zur ersten Marke!',
        emptyFilter: 'Keine Einträge für diese Seltenheitsstufe vorhanden.',
        loadOlderBtn: 'Ältere Einträge laden',
        loadingOlder: 'Lade ältere Einträge …',
        comboTag: 'KOMBI-JACKPOT',
        byPlayer: 'von',
        pinSignature: 'Als Signatur anpinnen',
        pinnedSignature: 'Signatur aktiv',
        shareTextBtn: 'Teilen',
        sharePngBtn: 'PNG',
        shareCopiedTitle: 'In Zwischenablage kopiert!',
        shareCopiedBody: 'Dein Treffer-Text ist bereit zum Teilen.',
        sharePngDoneTitle: 'Trophäen-Karte gespeichert!',
        sharePngDoneBody: 'Deine PNG-Grafik wurde heruntergeladen.',
        engraveBtn: 'Gravur',
        engraveEditBtn: 'Gravur bearbeiten',
        engravePrompt: 'Kurze Meilenstein-Gravur eingeben (max. 40 Zeichen, leer zum Löschen):',
        engraveSavedTitle: 'Meilenstein-Gravur gespeichert',
        engraveClearedBody: 'Die Gravur wurde entfernt.',
        engraveBlockedTitle: 'Gravur nicht zulässig',
        engraveBlockedBody: 'Bitte formuliere deine Gravur freundlich und ohne Links oder unangemessene Begriffe.',
        signatureToastTitle: 'Signatur-Zahl aktualisiert',
        signatureToastSet: 'wird jetzt neben deinem Namen in der Rangliste angezeigt.',
        signatureToastCleared: 'Deine Signatur-Zahl wurde entfernt.',
        comboRecordLabel: 'KOMBI-REKORD',
        weeklyHighlightLabel: 'TREFFER DER WOCHE',
        atNumber: 'bei',
        colNumber: 'Zahl',
        colPlayer: 'Spieler',
        colRules: 'Kategorien',
        colRarity: 'Seltenheit',
        colTime: 'Zeit',
      },
      leaderboard: {
        empty: 'Noch kein Spieler hat die 42-Klicks-Qualifikation erreicht. Sei der Erste!',
        emptyWeekly: 'Diese Woche hat noch kein qualifizierter Spieler geklickt – hol dir Platz #1!',
        modeAria: 'Ranglisten-Zeitraum wählen',
        modeAll: 'Gesamt',
        modeWeekly: 'Diese Woche',
        weekBadge: 'KW {week} · Reset Mo 00:00 MEZ/MESZ',
        rankingRule: 'Strenge Rangfolge: 1. Sonderzahlen · 2. Aktive Tage · 3. Rhodium → Gold → Silber → Kupfer → Eisen-Sterne · 4. Klicks · Qualifikation einmalig ab 42 Klicks · Top 50 (+ eigene Platzierung).',
        qualTitle: '🎯 RANGLISTEN-QUALIFIKATION (42 KLICKS)',
        qualDesc: 'Noch {remaining} Klick(s), bis du dauerhaft in der globalen Rangliste (Gesamt & Diese Woche) aufgenommen wirst!',
        qualToastTitle: '🏆 RANGLISTE FREIGESCHALTET!',
        qualToastBody: 'Mit 42 Klicks bist du ab sofort offiziell in der globalen Rangliste (Gesamt & Diese Woche) dabei!',
        colRank: '#',
        colPlayer: 'Spieler',
        colMilestones: 'Sonderzahlen',
        colDays: 'Tage',
        colStars: 'Zeit-Sterne',
        colClicks: 'Klicks',
        youBadge: 'DU',
        weeklyChampBadge: 'Woche',
        rivalLead: '👑 Du führst die Rangliste auf Platz #1 an!',
        rivalLeadWeekly: '👑 Du führst diese Woche auf Platz #1 an!',
        rivalNeedHof: '⚔️ Platz #{rank} · Nur noch {diff} Sonderzahl(en) bis Platz #{targetRank} ({name})!',
        rivalNeedDays: '⚔️ Platz #{rank} · Gleichstand bei Sonderzahlen — noch {diff} aktive(r) Tag(e) bis Platz #{targetRank} ({name})!',
        rivalNeedStar: '⚔️ Platz #{rank} · Gleichstand bei Sonderzahlen — 1 {star} bis Platz #{targetRank} ({name})!',
        rivalNeedClicks: '⚔️ Platz #{rank} · Kopf-an-Kopf mit Platz #{targetRank} ({name}) — ein Klick entscheidet!',
        outsideTopNote: 'Deine aktuelle Platzierung außerhalb der Top 50',
        outsideTopNoteWeekly: 'Deine Wochen-Platzierung außerhalb der Top 50',
        noStarsYet: '—',
      },
      rulesView: {
        intro: 'Alle 31 Sonderzahlen-Kategorien. Klicke auf eine Karte, um die genaue Erklärung mit Beispielen anzuzeigen. Trifft eine Zahl mehrere Regeln gleichzeitig, entsteht ein Kombi-Jackpot.',
        batonInfo: 'Staffelstab-Regel (Anti-Monopol): „Neustart“ (01) zählt nur bei Spielerwechsel nach 00. Wer sowohl 99 als auch direkt danach 00 holt, ersetzt seinen 99-Eintrag durch 00.',
        moreInfo: 'Erklärung anzeigen',
        codexTitle: 'DEIN 31ER-SAMMEL-KODEX',
        codexDiscovered: 'entdeckt',
        cardDiscovered: 'Entdeckt',
        cardUndiscovered: 'Noch offen',
      },
      progressView: {
        questsTitle: 'TAGES-AUFGABEN',
        questsSubtitle: 'Entspannte tägliche Mini-Ziele (Reset um 00:00 Uhr MEZ/MESZ).',
        questsCompletedTotal: 'Erledigte Aufgaben gesamt:',
        questClicksTitle: 'Klick-Sprint',
        questClicksDesc: 'Mache heute 25 Klicks am Zähler.',
        questHitTitle: 'Zahlenjäger',
        questHitDesc: 'Triff heute mindestens 1 Sonderzahl.',
        questStarTitle: 'Zeit-Wächter',
        questStarDesc: 'Fange heute mindestens 1 Zeit-Stern.',
        questDone: 'Erledigt ✓',
        statsTitle: 'DEIN STATISTIK-PROFIL',
        statHitRate: 'Trefferquote',
        statHitRateVal: '1 alle {n} Klicks',
        statHitRateNone: 'Noch kein Treffer',
        statBestCombo: 'Größter Kombi-Jackpot',
        statStreak: 'Tages-Serie (Rekord)',
        statTotalDays: 'Aktive Tage gesamt',
        statActiveTime: 'Gesamte aktive Zeit',
        statWorldShare: 'Anteil an Welt-Klicks',
        statBestRarity: 'Seltenster Treffer',
        statAssists: 'Vorlagen (Assists)',
        statLuckyHits: 'Glückstreffer',
        statMascots: 'Nova & Piko gefangen',
        statMascotsCrewBadge: '🏅 Datenschrauber-Crew',
        statNone: '—',
        assistToastTitle: '🤝 STARKE VORLAGE!',
        assistToastBody: 'Knapp daneben ist Teamgeist — du hast den Weg für {n} geebnet!',
        luckyTitle: 'GLÜCKSZAHL DES TAGES (00–99)',
        luckySubtitle: 'Wähle einmal täglich deine Wunsch-Endziffer (mindestens 30 Klicks voraus). Triffst du sie heute, gibt es Glücks-Funken!',
        luckyInputPlaceholder: '00–99',
        luckyLockBtn: 'Für heute festlegen',
        luckyActiveLabel: 'Heute aktiv:',
        luckyHitsLabel: 'Glückstreffer gesamt:',
        luckySetToastTitle: 'Glückszahl festgelegt!',
        luckySetToastBody: 'Deine heutige Wunsch-Endung ist ••{end}. Viel Glück!',
        luckyTooCloseTitle: 'Zu nah am aktuellen Stand',
        luckyTooCloseBody: 'Deine Glückszahl muss mindestens {min} Klicks voraus liegen (••{end} wäre schon in {ahead} Klicks dran). Wähle eine weiter entfernte Endziffer!',
        luckyInvalidTitle: 'Ungültige Endziffer',
        luckyInvalidBody: 'Bitte gib eine zweistellige Zahl von 00 bis 99 ein.',
        luckyHitToastTitle: '🍀 GLÜCKSTREFFER!',
        luckyHitToastBody: 'Deine Tages-Endung ••{end} wurde bei {n} getroffen!',
        eventTitle: 'AKTIVES SAISON-EVENT',
        eventBadgeEarned: 'Event-Abzeichen erhalten ✓',
        eventBadgeHint: 'Mache heute 1 Klick, um das limitierte Event-Abzeichen zu sichern!',
        eventCollectionLabel: 'Gesammelte Event-Abzeichen:',
        eventUnlockedTitle: 'EVENT-ABZEICHEN FREIGESCHALTET!',
        backupTitle: 'PROFIL-BACKUP & GERÄTE-TRANSFER',
        backupSubtitle: 'Sichere deine Identität ohne Login als Transfer-Code oder JSON-Datei für einen Gerätewechsel.',
        backupCopyBtn: 'Transfer-Code kopieren',
        backupDownloadBtn: 'JSON herunterladen',
        backupImportPlaceholder: 'Transfer-Code (ZTN1-...) einfügen',
        backupImportBtn: 'Wiederherstellen',
        backupCopiedTitle: 'Transfer-Code kopiert!',
        backupCopiedBody: 'Bewahre den Code sicher auf, um dein Profil auf einem anderen Gerät zu laden.',
        backupExportDoneTitle: 'Backup-Datei gespeichert',
        backupExportDoneBody: 'Dein Profil-Backup wurde als JSON heruntergeladen.',
        backupImportOkTitle: 'Profil wiederhergestellt!',
        backupImportOkBody: 'Dein Name, deine Sterne, Themes und Fortschritte wurden geladen.',
        backupImportErrTitle: 'Ungültiger Transfer-Code',
        backupImportErrBody: 'Bitte prüfe den Code (muss mit ZTN1- beginnen).',
        events: {
          new_year: { name: 'Neujahrs-Start', desc: 'Willkommen im neuen Jahr am endlosen Zähler!' },
          pi_day: { name: 'Pi-Day (3.14)', desc: 'Feiere den internationalen Tag der Kreiszahl π!' },
          may_4th: { name: 'May the 4th', desc: 'Möge der Datenstrom mit dir sein!' },
          programmers_day: { name: 'Tag der Programmierer (256)', desc: 'Am 256. Tag des Jahres (2⁸) feiern wir Code & Bits!' },
          halloween: { name: 'Cyber-Halloween', desc: 'Geisterhafte Zahlen im Neon-Datenstrom!' },
          winter: { name: 'Winter-Chronik', desc: 'Gemütliche Klicks zur Weihnachts- & Winterzeit.' },
          launch_days: { name: 'ZeroToN Launch-Event', desc: 'Exklusives Gründer-Abzeichen zum Start von ZeroToN!' },
          nye: { name: 'Silvester-Countdown', desc: 'Die letzten Stunden des Jahres am globalen Zähler!' },
        },
        erasTitle: 'WELT-ÄREN · GEMEINSCHAFTS-CHRONIK',
        erasSubtitle: 'Historische Groß-Marken des gemeinsamen Zählers. Alle Mitwirkenden erhalten das jeweilige Ära-Abzeichen.',
        eraReachedBy: 'Erreicht durch',
        eraParticipants: 'Mitwirkende',
        eraBadgeOwned: 'Ära-Abzeichen erhalten ✓',
        eraInProgress: 'Aktiv · Fortschritt:',
        eraUnlockedToastTitle: 'NEUE WELT-ÄRA ERREICHT!',
        eraUnlockedToastBody: 'Der globale Zähler hat die Ära {n} betreten!',
        milestoneToastTitle: 'PERSÖNLICHER KLICK-MEILENSTEIN!',
        milestoneFacts: {
          25: '25 Klicks geschafft – ein Vierteljahrhundert am Zähler!',
          100: '100 eigene Klicks! Damit ist auch das Prestige-Theme „Solar Gold“ freigeschaltet.',
          250: '250 Klicks – echte Ausdauer im Datenstrom!',
          500: '500 Klicks – ein halbes Tausend ganz allein beigesteuert!',
          1000: '1.000 eigene Klicks – willkommen im Club der Tausender!',
          2500: '2.500 Klicks – dein Finger kennt keinen Cooldown!',
          5000: '5.000 Klicks – legendäre Hingabe für ZeroToN!',
          10000: '10.000 Klicks – du bist eine lebende Zähler-Legende!',
        },
        questDoneToastTitle: 'TAGES-AUFGABE ERLEDIGT!',
      },
      ruleInfo: {
        kicker: 'ZAHLEN-WISSEN',
        examplesLabel: 'Beispiele',
        hitContextLabel: 'Getroffene Zahl',
        chipAriaSuffix: '— Klicken für Erklärung',
        close: 'Schließen',
      },
      helpModal: {
        kicker: 'SPIELANLEITUNG & LEGENDE',
        title: 'So funktioniert ZeroToN',
        escHint: 'Esc oder Klick außerhalb zum Schließen',
        doneBtn: 'Verstanden',
        closeAria: 'Anleitung schließen',
        goalTitle: 'Sinn & Ziel des Spiels',
        goalParagraphs: [
          'ZeroToN ist ein weltweites Open-End-Browsergame: Alle Spieler auf der ganzen Welt zählen gemeinsam an einem einzigen endlosen Zähler von 0 Richtung Unendlichkeit (N) – völlig kostenlos und ohne Registrierung.',
          'Dein Ziel: Triff mit dem richtigen Timing möglichst viele der 31 besonderen Zahlen-Kategorien (z. B. Palindrome, Zweierpotenzen, Quadratzahlen oder Kombi-Jackpots), sammle seltene Zeit-Sterne durch Geduld, verewige dich in der Ruhmeshalle und klettere in der Rangliste nach oben!',
        ],
        backupCallout: {
          title: '💾 Wichtig: Spielstand & Namen sichern (ohne Login)',
          paragraphs: [
            'ZeroToN funktioniert ohne Passwort und Registrierung – dein Spielername und dein Fortschritt sind lokal an diesen Browser geknüpft. Wenn du deine Browserdaten löschst oder das Gerät wechselst, startet automatisch ein neues Profil und dein bisheriger Name bleibt zum Schutz vor Nachahmung gesperrt.',
            'Tipp: Sichere dir am besten frühzeitig unter „Fortschritt“ (ganz unten) deinen persönlichen Transfer-Code (ZTN1-...) oder die JSON-Backup-Datei. Damit stellst du dein Profil und deinen Namen jederzeit wieder her – oder spielst nahtlos auf PC und Smartphone mit demselben Account weiter!',
          ],
          cta: '→ Jetzt zum Profil-Backup',
        },
        sections: [
          {
            title: '1. Kopfzeile & Einstellungen',
            items: [
              {
                badge: 'NAME … ✎',
                desc: 'Dein persönlicher Spielername (max. 20 Zeichen). Klicke ins Feld, ändere ihn und bestätige mit Enter oder Klick daneben. Jeder Name ist weltweit einzigartig und wird auf unangemessene Begriffe geprüft. Die erste Wahl ab „Zero-XXXX“ ist sofort frei – danach ist 1 Namenswechsel alle 7 Tage möglich. Für ein zweites Gerät nutze deinen Transfer-Code unter „Fortschritt“.',
              },
              {
                badge: '● Farbkreise (Themes)',
                desc: 'Links vom Strich wählst du frei aus 5 Farbschemata (inkl. Hellem Design). Rechts vom Strich liegen 4 freischaltbare Prestige-Themes (Matrix, Plasma, Solar, Rhodium). Auf dem Smartphone öffnet der kompakte „Theme“-Button rechts neben DE | EN die Farbauswahl. Ein Klick auf einen gesperrten Kreis zeigt dir, wie du ihn freischaltest.',
              },
              {
                badge: 'DE | EN',
                desc: 'Schaltet die gesamte Oberfläche, die Zahl in Worten und alle Einträge der Ruhmeshalle sofort zwischen Deutsch und Englisch um.',
              },
              {
                badge: '? Hilfe',
                desc: 'Öffnet jederzeit diese Anleitung mit der Übersicht aller Symbole, Buttons und Meldungen.',
              },
            ],
          },
          {
            title: '2. Status-Symbole über dem Zähler',
            items: [
              {
                badge: '⏱ Aktiv 00:00:00',
                desc: 'Zeigt deine heutige Seitenaktivität im Tages-Zyklus (Reset um 00:00 Uhr MEZ/MESZ). Der Timer läuft automatisch mit, solange die Seite geöffnet ist – auch im Hintergrund-Tab.',
              },
              {
                badge: '🔥 X Tage',
                desc: 'Deine persönliche Tages-Serie (Daily Streak): Wie viele Tage in Folge du mindestens einen Klick am Zähler gemacht hast.',
              },
              {
                badge: '📅 X Tage gesamt',
                desc: 'Deine aktiven Tage insgesamt (alle Tage, an denen du mindestens 1x geklickt hast). Im Gegensatz zur Tages-Serie geht dieser Zähler bei einer Pause nie verloren – und dient in der Rangliste als erster Gleichstands-Entscheider!',
              },
              {
                badge: '⚡ X/Min (+ OVERDRIVE)',
                desc: 'Das aktuelle weltweite Klick-Tempo pro Minute. Ab 20 Klicks/Min schaltet der Zähler-Rahmen in den leuchtenden Overdrive-Modus.',
              },
              {
                badge: '🚀 Saison-Event',
                desc: 'Zeigt ein aktives Kalender-Event an (z. B. Launch-Event, Pi-Day, Halloween). Ein einziger Klick während des Events sichert dir dauerhaft das limitierte Event-Abzeichen.',
              },
              {
                badge: '● Mystery-Zahl aktiv',
                desc: 'Im Hintergrund ist immer eine geheime Zielzahl aktiv (200 bis 500 Klicks voraus). Niemand kennt sie – wer sie zufällig trifft, erhält den Mystery-Bonus und lost sofort die nächste Zahl aus.',
              },
              {
                badge: '📡 Radar (≤ 5 Klicks)',
                desc: 'Erscheint automatisch über dem Klick-Button, sobald eine reguläre Sonderzahl nur noch 1 bis 5 Klicks entfernt liegt (geheime Mystery-Zahlen werden nicht verraten).',
              },
              {
                badge: '⏸ Pausiert (Standby)',
                desc: 'Um die kostenlose Datenbank zu schonen, pausiert die Live-Verbindung nach 3 Minuten ohne Aktivität oder im Hintergrund-Tab. Ein Klick auf das Banner oder die Seite verbindet sofort wieder nahtlos.',
              },
            ],
          },
          {
            title: '3. Klicken, Cooldowns & Fairness-Regeln',
            items: [
              {
                badge: '+1 ZÄHLEN / Leertaste',
                desc: 'Erhöht den globalen Zähler um +1. Zum Schutz gegen Autoklicker gilt ein Limit von 1 Klick pro Sekunde (sichtbar am Fortschrittsring und -balken).',
              },
              {
                badge: '5s Jubel-Pause',
                desc: 'Wenn du eine besondere Zahl triffst, erscheint unten deine Treffer-Meldung und dein Klick-Button pausiert für 5 Sekunden, damit auch andere Spieler eine faire Chance auf Folge-Zahlen haben.',
              },
              {
                badge: 'KOMBI-JACKPOT (x2+)',
                desc: 'Erfüllt eine Zahl mehrere der 31 Regeln gleichzeitig (z. B. 1.024 = Quadratzahl + Zweierpotenz), erhält sie ein Kombi-Abzeichen und die höchste beteiligte Seltenheitsstufe.',
              },
              {
                badge: '⚡ Staffelstab-Regel',
                desc: 'Anti-Monopol bei Hunderter-Übergängen: „Neustart“ (endet auf 01) wird nur vergeben, wenn ein ANDERER Spieler klickt als bei der 00 davor. Holt derselbe Spieler erst 99 und direkt danach 00, verliert die 99 ihre „Fast da“-Kategorie (ein reiner 99-Eintrag wird durch 00 ersetzt; hatte die 99 weitere Kategorien wie z. B. 1.999, bleibt sie als Kombi erhalten!).',
              },
              {
                badge: '🤝 Vorlagen (Assists)',
                desc: 'Klickst du genau 1 Zahl vor einer Gold- oder Legendär-Marke und bereitest so den Treffer vor, wird dir im Profil eine Vorlage gutgeschrieben.',
              },
            ],
          },
          {
            title: '4. Zeit-Sterne, Effekte & Ton',
            items: [
              {
                badge: '★ Tages-Sterne (1h–12h)',
                desc: 'Eisen (1 Std.), Kupfer (3 Std.), Silber (6 Std.) und Gold (12 Std.) gehören zum Tages-Zyklus: Dieser startet jeden Tag (00:00 Uhr MEZ/MESZ) neu, sobald du die Seite öffnest (oder über Mitternacht aktiv bleibst). Jeder Tages-Stern bleibt genau 1 Minute lang klickbar!',
              },
              {
                badge: '★ Rhodium (24h gesamt)',
                desc: 'Sonderregelung für den seltensten Stern: Rhodium zählt deine offene Seitenzeit (aktiv oder im Hintergrund) tagesübergreifend! Sobald 24 Stunden erreicht sind, erscheint der Rhodium-Stern für faire 10 Minuten (oder bis du ihn anklickst) – danach startet der 24h-Zähler für den nächsten Rhodium-Stern neu.',
              },
              {
                badge: '✨ Effekte an / aus',
                desc: 'Schaltet die Neon-Partikel- und Konfetti-Animationen bei Treffern ein oder aus.',
              },
              {
                badge: '🔊 Ton & 3-2-1 an / aus',
                desc: 'Aktiviert dezente Klick-Töne, Seltenheits-Akkorde und das 3-2-1-Akustiksignal kurz vor Erscheinen eines Zeit-Sterns – ideal, falls du gerade in einem anderen Browser-Tab unterwegs bist.',
              },
            ],
          },
          {
            title: '5. Die 4 Bereiche (Tabs)',
            items: [
              {
                badge: 'Rangliste (Gesamt | Woche)',
                desc: 'Umschaltbar zwischen der Ewigen Rangliste („Gesamt“) und „Diese Woche“ (fairer Neustart für alle jeden Montag um 00:00 Uhr MEZ/MESZ). Wer zum ersten Mal spielt, qualifiziert sich einmalig ab 42 Klicks dauerhaft für die Rangliste. In beiden Ansichten gilt dieselbe Rangfolge: 1. Sonderzahlen → 2. Aktive Tage → 3. Zeit-Sterne (Rhodium → Gold → Silber → Kupfer → Eisen) → 4. Klicks. Zeigt Top 50 + eigene Position, nächsten Rivalen (⚔️) und Wochen-Champion (👑 Woche).',
              },
              {
                badge: 'Ruhmeshalle',
                desc: 'Chronik aller getroffenen Sonderzahlen (filterbar nach Bronze, Silber, Gold, Legendär). Klicke auf ein Kategorie-Feld (ⓘ) für die mathematische Erklärung. Bei eigenen Treffern kannst du Text teilen (📋), eine Trophäen-Grafik speichern (🖼 PNG), eine Zahl als Signatur anpinnen (📌) oder bei Gold/Legendär eine kurze Gravur (✍) hinterlassen.',
              },
              {
                badge: 'Regelwerk (31)',
                desc: 'Alle 31 Sonderzahlen-Kategorien zum Nachschlagen inkl. deinem persönlichen 31er-Sammel-Kodex. Klicke auf jede Karte für die genaue Erklärung mit Beispielen.',
              },
              {
                badge: 'Fortschritt',
                desc: 'Deine 3 entspannten Tages-Aufgaben (Reset um 00:00 Uhr MEZ/MESZ), deine tägliche Glückszahl (Endziffer 00–99, mindestens 30 Klicks voraus), dein Statistik-Profil, die Gemeinschafts-Welt-Ären sowie dein Profil-Backup (ZTN1-Transfer-Code / JSON) für den Gerätewechsel zwischen PC und Smartphone.',
              },
            ],
          },
          {
            title: '6. Hinweise & System-Meldungen',
            items: [
              {
                badge: 'Meldungen unten (×)',
                desc: 'Alle Hinweise (z. B. vergebener Name, gesperrtes Prestige-Theme, Staffelstab-Regel, Glückstreffer oder Verbindungs-Infos) erscheinen übersichtlich am unteren Bildschirmrand, verdecken nichts Wichtiges und lassen sich jederzeit per × oder Esc sofort schließen.',
              },
              {
                badge: '⏰ Tages- & Wochenwechsel (MEZ/MESZ)',
                desc: 'Alle Tages- und Wochenwechsel im Spiel (Tages-Serie, Aktive Tage, Tages-Aufgaben, Glückszahl, Saison-Events und Wochen-Rangliste) richten sich weltweit einheitlich nach der Mitteleuropäischen Zeit (MEZ/MESZ, Europe/Berlin) inkl. automatischer Umstellung zwischen Winter- und Sommerzeit.',
              },
              {
                badge: 'Fußzeile, Version & Datenschutz',
                desc: 'Ganz unten in der Fußzeile findest du das Impressum, die jederzeit änderbaren Datenschutzeinstellungen, den kleinen Versions-Button (z. B. v1.20) für die neuesten Änderungen (inkl. Historie) sowie (bei deiner Zustimmung) den optionalen Fennertech-Besucherzähler.',
              },
            ],
          },
          {
            title: '7. Datenschrauber-Cameos: Nova & Piko',
            isMascotSection: true,
            items: [
              {
                badge: '✨ Nova & 🤖 Piko',
                desc: 'Auf Desktop & Tablet schweben die beiden Maskottchen des Datenschrauber-Kanals selten und einzeln quer über den Bildschirm (zufällig etwa 1× pro Stunde, nie auf Smartphones, im Hintergrund-Tab oder über offenen Fenstern). Du kannst sie jederzeit unter dem +1-Button („Cameos an/aus“) deaktivieren.',
              },
              {
                badge: '⚡ Temporärer Vorteil (+15 Min.)',
                desc: 'Klickst du eine echte zufällige Erscheinung von Nova oder Piko während ihres 11–14-Sekunden-Flugs rechtzeitig an, erhältst du einmalig einen temporären Zeit-Stern-Turbo: Dein aktueller Tages-Sterne-Timer (1h–12h) UND dein 24h-Rhodium-Timer springen sofort um +15 Minuten nach vorn! Deine Fänge zählen im Statistik-Profil – fängst du beide mindestens 1×, schaltest du das Abzeichen „Datenschrauber-Crew“ frei.',
              },
            ],
          },
        ],
      },
      mascots: {
        actorAria: {
          nova: 'Nova fangen (+15 Min. Zeit-Stern-Turbo)',
          piko: 'Piko fangen (+15 Min. Zeit-Stern-Turbo)',
        },
        quotes: {
          nova: [
            'Datenstrom stabil! Weiterzählen Richtung Unendlichkeit!',
            'Schöne Reflexe! Die Matrix hat deine Klicks bemerkt.',
            'Piko meint, die nächste Sonderzahl versteckt sich gleich ums Eck!',
            'Grüße vom Datenschrauber-Kanal – bleib im Rhythmus!',
          ],
          piko: [
            'Piep-Biep! Turbo-Modul aktiviert – 15 Minuten geschenkt!',
            '01001000 01001001! Das war Roboter-Deutsch für: Stark geklickt!',
            'Achtung, Zähler glüht! Ich lade schnell deine Zeit-Sterne vor!',
            'Nova sagt, ich darf nicht auf +1 drücken … also feuere ich dich an!',
          ],
        },
        bubbleRewardTag: '⚡ +15 Min. Zeit-Sterne & Rhodium!',
        bubbleRewardCrew: '⚡ +15 Min. Zeit-Sterne & 🏅 Crew-Abzeichen!',
        bubbleTestTag: '🧪 Test-Vorschau · Keine Belohnung',
        catchToastTitle: '{icon} {name} gefangen! (+15 Min. Zeit-Stern-Turbo)',
        catchToastBody: 'Temporärer Vorteil aktiv: Dein Tages-Sterne-Timer (1h–12h) und dein 24h-Rhodium-Timer wurden einmalig um +15 Minuten vorgespult!',
        catchToastCrewSuffix: ' Außerdem neu freigeschaltet: 🏅 Datenschrauber-Crew!',
        testToastTitle: '🧪 Test-Vorschau ({name})',
        testToastBody: 'Nur Animations-Vorschau: Im Test-Modus gibt es keinen Zeit-Bonus, keine Statistik-Punkte und keine Belohnung.',
        testNovaBtn: '✨ NOVA TESTEN',
        testPikoBtn: '🤖 PIKO TESTEN',
        testNote: 'Klicke zum Ausprobieren (schließt die Hilfe kurz): Test-Vorschau zeigt Animation, Effekt & Sprechblase – komplett ohne Belohnung und ohne Statistik-Eintrag.',
        mobileNote: 'Hinweis: Auf Smartphones (≤ 680 px) sind Nova & Piko automatisch deaktiviert, damit die mobile Bedienung frei bleibt.',
      },
      changelog: {
        version: 'v1.20',
        versionBtnTitle: 'Letzte Verbesserung & Versionshinweis anzeigen',
        kicker: 'VERSIONSHINWEIS',
        title: 'Was ist neu in ZeroToN?',
        updatedLabel: 'Aktualisiert am',
        date: '02.01.2027',
        headline: 'Rangliste jetzt direkt auf Platz 1 der Tabs',
        changes: [
          'Die globale Rangliste (Gesamt & Diese Woche) steht jetzt als erster Standard-Tab direkt im Fokus, die Ruhmeshalle folgt direkt daneben auf Position 2.',
        ],
        historyShow: 'Ältere Versionen anzeigen ({count}) ▾',
        historyHide: 'Ältere Versionen ausblenden ▴',
        history: [
          {
            version: 'v1.19',
            date: '02.01.2027',
            headline: 'Exakte Sprach-Erkennung, ?lang-Direktlinks & Versions-Historie',
            changes: [
              'Präzisere automatische Sprach-Erkennung: Nur noch deutschsprachige Browser (de, de-DE, de-AT, de-CH) starten auf Deutsch – alle anderen Länder weltweit starten zuverlässig auf Englisch (ohne Zeitzonen- oder Zweitsprachen-Fehlzuordnung).',
              'Neue Direkt-Sprachlinks per URL-Parameter: Über ?lang=en oder ?lang=de lässt sich ZeroToN gezielt in Englisch oder Deutsch öffnen.',
              'Noch saubererer Sprachwechsel: Auch offene Hinweis-Toasts und dynamische Beschriftungen werden beim Umschalten ohne Mischtext aktualisiert.',
              'Neu: Aufklappbare Versions-Historie direkt in diesem Fenster, damit ältere Updates (ab v1.18) dauerhaft nachlesbar bleiben.',
            ],
          },
          {
            version: 'v1.18',
            date: '01.01.2027',
            headline: 'Community-Feinschliff: Aktive Tage, Staffelstab, Glückszahl & Vorschau',
            changes: [
              'Bugfix bei „Aktive Tage“: Neue Spieler starten beim allerersten Klick jetzt exakt bei 1 Tag (statt versehentlich 2).',
              'Klarere Staffelstab-Meldung: Behält eine 99er-Zahl weitere Kategorien (z. B. 1.999), zeigt der Hinweis jetzt genau an, dass sie als Kombi in der Ruhmeshalle bleibt.',
              'Fairere Glückszahl des Tages (00–99): Gewählte Endziffern müssen nun mindestens 30 Klicks voraus liegen.',
              'Zurückhaltenderer Namens-Hinweis („Später“ wird gemerkt und fragt nur einmal beim ersten Meilenstein wieder nach) + englische Standard-Linkvorschau (und de.html für deutsche Posts).',
            ],
            thanksPrefix: 'Vielen Dank an ',
            thanksLinkText: 'Adam',
            thanksUrl: 'https://x.com/adamdotenv',
            thanksSuffix: ' für das großartige Feedback!',
          },
        ],
        close: 'Schließen',
      },
      consent: {
        title: 'Datenschutz & lokale Speicherung',
        text: 'ZeroToN speichert technisch notwendige Spieldaten (Spielstand, anonyme Spieler-ID, Name, Sprache, Theme) lokal im Browser (localStorage). Mit deiner freiwilligen Einwilligung laden wir zusätzlich den externen Besucherzähler von besucherzaehler-kostenlos.de (Art. 6 Abs. 1 lit. a DSGVO / § 25 Abs. 1 TDDDG). Du kannst deine Auswahl jederzeit in den Datenschutzeinstellungen ändern oder widerrufen.',
        moreLink: 'Impressum & Datenschutz',
        acceptEssential: 'Nur notwendige',
        acceptAll: 'Alle akzeptieren (inkl. Besucherzähler)',
      },
      dev: {
        toggleLabel: 'DEV-TEST',
        badge: 'LOKALER PROTOTYP',
        setCounterLabel: 'Zähler direkt setzen',
        setCounterPlaceholder: 'z. B. 98, 1023, 1336',
        setCounterBtn: 'Setzen',
        quickPresets: 'Schnellwahl:',
        playerBLabel: 'Als Spieler B klicken',
        playerBHint: 'Simuliert einen zweiten Spieler zum Testen der Staffelstab-Regel (99 / 100 / 101).',
        mysteryInfo: 'Aktuelle geheime Mystery-Zahl:',
        jumpMysteryBtn: 'Auf Mystery - 1 springen',
        starsLabel: 'Zeit-Sterne testen (60s-Fenster)',
        jumpRhodiumBtn: 'Timer auf 23:59:55',
        seedPlayersBtn: '+105 Test-Spieler (Top-100 Test)',
        seedDone: '105 Test-Spieler zur Rangliste hinzugefügt.',
        starSpawned: 'Stern gestartet:',
        timerJumped: 'Aktivitäts-Timer auf 23:59:55 gesetzt.',
        resetBtn: 'Spielstand komplett zurücksetzen',
        resetConfirm: 'Wirklich den gesamten lokalen Spielstand (Zähler, Ruhmeshalle, Rangliste) zurücksetzen?',
        counterUpdated: 'Zähler gesetzt auf',
        resetDone: 'Lokaler Spielstand wurde zurückgesetzt.',
      },
      promo: {
        kicker: 'YOUTUBE-KANAL',
        title: 'Datenschrauber – Willkommen in der Matrix!',
        desc: 'Chiptune 2.0, Synthwave, Post-Punk & Darkwave: Begleite Nova und ihren kleinen Roboter Piko auf ihren audiovisuellen Reisen durch den Datenstrom.',
        cta: 'Zum YouTube-Kanal ↗',
        imgAlt: 'Datenschrauber YouTube-Kanal – Nova und Piko auf audiovisuellen Reisen durch den Datenstrom',
      },
      sister: {
        kicker: '✦ WEITERES SPIEL VON DATENSCHRAUBER',
        title: 'NEON CHRONOS',
        desc: 'Der ewige Echtzeit-Sekundenzähler mit 200 Zeit- & Kalender-Modulen, Sternen-Shop & Chronos-Werk – jede Sekunde zählt!',
        cta: 'NEON CHRONOS STARTEN ↗',
        imgAlt: 'NEON CHRONOS – Vorschau des Echtzeit-Sekundenzählers von Datenschrauber',
      },
      footer: {
        tagline: 'Minimalistischer Open-End-Zähler · Global Live',
        imprintLink: 'Impressum & Datenschutz',
        privacySettings: 'Datenschutzeinstellungen',
        vcLabel: 'FENNERTECH-BESUCHER',
        vcOnline: 'Online',
        vcToday: 'Heute',
        vcYesterday: 'Gestern',
        vcTotal: 'Gesamt',
        vcSince: 'Seit',
        vcLocalNote: 'Lokal-Vorschau (zählt erst online auf fennertech.github.io)',
        vcRevokedTitle: 'Besucherzähler deaktiviert',
        vcRevokedBody: 'Deine Einwilligung wurde widerrufen. Es werden keine Daten an den Besucherzähler geladen.',
        vcEnabledTitle: 'Einwilligung gespeichert',
        vcEnabledBody: 'Der Besucherzähler ist nun aktiviert (jederzeit widerrufbar).',
      },
      rules: {
        r01: {
          name: 'Hunderter-Marken',
          desc: 'Endet auf 00 (ab 100, z. B. 100, 200, 1.000).',
          explain: 'Jede runde Hunderter-Zahl markiert einen klassischen Meilenstein auf dem Weg nach oben – immer dann, wenn die letzten beiden Ziffern „00“ sind (ab 100).',
          examples: '100, 200, 300, 1.000, 2.500',
        },
        r02: {
          name: 'Halbzeit-Marken',
          desc: 'Endet auf 50 (ab 50, z. B. 50, 150, 250).',
          explain: 'Die exakte Mitte zwischen zwei Hunderter-Marken: Alle Zahlen ab 50, die auf „50“ enden, feiern den halben Weg zum nächsten Hunderter.',
          examples: '50, 150, 250, 1.050',
        },
        r03: {
          name: 'Kult-Endungen',
          desc: 'Endet auf 42 oder 64 (z. B. 42, 64, 142, 164).',
          explain: 'Eine Hommage an zwei berühmte Zahlen der Geek- und Computerkultur: 42 ist die legendäre „Antwort auf das Leben, das Universum und den ganzen Rest“ (Per Anhalter durch die Galaxis), und 64 steht für klassische 64-Bit-Architektur sowie den Kult-Heimcomputer C64.',
          examples: '42, 64, 142, 164, 1.042',
        },
        r04: {
          name: 'Fast-da-Zahlen',
          desc: 'Endet auf 99 (Staffelstab-Regel aktiv).',
          explain: 'Nur einen einzigen Klick vor dem nächsten runden Hunderter! Durch die Staffelstab-Regel zählt dieser Eintrag aber nur als Vorlage: Holst du direkt danach selbst die 00-Marke, wird dein 99-Eintrag automatisch durch die wertvollere 00 ersetzt.',
          examples: '99, 199, 299, 999',
        },
        r05: {
          name: 'Neustart-Zahlen',
          desc: 'Endet auf 01 ab 101 (Staffelstab-Regel aktiv).',
          explain: 'Der erste Schritt in ein neues Hundert! Dank der Staffelstab-Regel wird „Neustart“ nur vergeben, wenn ein anderer Spieler klickt als derjenige, der unmittelbar zuvor die 00-Marke geholt hat.',
          examples: '101, 201, 301, 1.001',
        },
        r06: {
          name: 'End-Schnapszahlen',
          desc: 'Letzte 3 Ziffern identisch (ab 4 Endziffern: Silber).',
          explain: 'Wenn die letzten drei Ziffern einer Zahl alle gleich sind (z. B. 777 am Ende), entsteht eine markante End-Schnapszahl. Bei vier oder mehr identischen Endziffern (z. B. 12.222) steigt die Seltenheit auf Silber.',
          examples: '111, 2.777, 14.333, 25.555',
        },
        r07: {
          name: 'Halbe & volle Tausender',
          desc: 'Alle 500er- und 1.000er-Marken (500, 1.000, 1.500 …).',
          explain: 'Große Etappenziele im globalen Zähler: Jedes Vielfache von 500 markiert einen halben oder vollen Tausender-Schritt und bringt sofort die Silber-Stufe.',
          examples: '500, 1.000, 1.500, 2.000, 5.000',
        },
        r08: {
          name: 'Zahlen-Treppen',
          desc: 'Mind. 3 direkt auf- oder absteigende Ziffern am Ende.',
          explain: 'Die letzten drei (oder mehr) Ziffern bilden eine lückenlose aufsteigende (+1) oder absteigende (−1) Folge – wie Stufen einer Treppe, z. B. 1-2-3 oder 8-7-6.',
          examples: '123, 321, 4.567, 9.876',
        },
        r09: {
          name: 'Doppel-Paare',
          desc: 'Muster AABB am Ende mit A ≠ B (z. B. 1.122, 4.488).',
          explain: 'Die letzten vier Ziffern bestehen aus zwei direkt aufeinanderfolgenden, unterschiedlichen Ziffernpaaren nach dem Schema AABB (etwa 11-22 oder 44-88).',
          examples: '1.122, 3.377, 4.488, 12.233',
        },
        r10: {
          name: 'Wechsel-Muster',
          desc: 'Muster ABAB am Ende mit A ≠ B (z. B. 1.212, 3.434).',
          explain: 'Ein rhythmischer Ziffernwechsel: Die letzten vier Ziffern wiederholen ein Zweierpaar nach dem Schema ABAB, wobei A und B verschieden sind (z. B. 12-12 oder 34-34).',
          examples: '1.212, 3.434, 5.656, 10.101',
        },
        r11: {
          name: 'Dreieckszahlen',
          desc: 'Formel n·(n+1)/2 ab 55 (z. B. 55, 120, 5.050).',
          explain: 'Dreieckszahlen sind die Summen aller natürlichen Zahlen von 1 bis k (1+2+3+…+k). Ihren Namen verdanken sie der Geometrie: So viele Kugeln lassen sich exakt zu einem gleichseitigen Dreieck stapeln (z. B. 1+2+…+10 = 55).',
          examples: '55, 66, 78, 91, 105, 120, 5.050',
        },
        r12: {
          name: 'Markante Uhrzeiten',
          desc: 'Prägnante Uhrzeit-Zahlen: 700, 1.200, 1.800, 2.000, 2.222, 2.359.',
          explain: 'Passend zum Chronometer-Stil von ZeroToN: Sechs ikonische digitale Uhrzeiten ohne Doppelpunkt – vom frühen Morgen (07:00) über Mittag (12:00), Feierabend (18:00), Primetime (20:00) und Schnapszeit (22:22) bis kurz vor Mitternacht (23:59).',
          examples: '700 (07:00), 1.200 (12:00), 1.800 (18:00), 2.000, 2.222, 2.359 (23:59)',
        },
        r13: {
          name: 'Palindrome',
          desc: 'Ab 3 Stellen vorwärts wie rückwärts identisch (ab 5 Stellen: Gold).',
          explain: 'Ein Zahlen-Palindrom liest sich von links nach rechts genau gleich wie von rechts nach links – völlig symmetrisch wie „121“ oder „12.321“. Ab 5 Ziffern werden Palindrome deutlich seltener und erreichen Gold.',
          examples: '121, 343, 1.221, 12.321, 45.654',
        },
        r14: {
          name: 'Mystery-Zahlen',
          desc: 'Geheim ausgeloste Zielzahl alle 200 bis 500 Klicks.',
          explain: 'Im Hintergrund existiert stets eine geheime Zielzahl im zufälligen Abstand von 200 bis 500 Klicks. Niemand kennt sie vorher – wer sie zufällig trifft, räumt den Mystery-Bonus ab und lost sofort die nächste Geheimzahl aus!',
          examples: 'Zufällig +200 bis +500 Klicks voraus',
        },
        r15: {
          name: 'Binär-Optik',
          desc: 'Ab 3 Stellen, besteht ausschließlich aus 0 und 1.',
          explain: 'Diese Zahlen bestehen im Dezimalsystem nur aus den Ziffern 0 und 1 und sehen damit aus wie reiner Computercode (Binärzahlen) – obwohl es normale Zählerstände sind.',
          examples: '100, 101, 110, 111, 1.001, 10.101',
        },
        r16: {
          name: 'Quadratzahlen',
          desc: 'Quadratzahlen n² ab 100 (z. B. 100, 121, 1.024, 2.500).',
          explain: 'Eine Quadratzahl entsteht, wenn eine ganze Zahl mit sich selbst multipliziert wird (n × n). Geometrisch entspricht sie der Fläche eines perfekten Quadrats – z. B. 10×10 = 100 oder 32×32 = 1.024.',
          examples: '100 (10²), 121 (11²), 144 (12²), 1.024 (32²), 2.500 (50²)',
        },
        r17: {
          name: 'Kopfsteh-Zahlen',
          desc: 'Um 180° gedreht identisch (Ziffern 0/1/6/8/9, z. B. 69, 808, 1.881).',
          explain: 'Auch „strobogrammatische Zahlen“ genannt: Dreht man sie wie auf einem alten Taschenrechner-Display um 180° auf den Kopf, liest man exakt dieselbe Zahl! Dabei bleiben 0, 1 und 8 gleich, während aus 6 eine 9 wird (und umgekehrt).',
          examples: '11, 69, 88, 96, 101, 808, 1.881, 6.969',
        },
        r18: {
          name: 'Nullen-Ketten',
          desc: 'Mindestens 3 Nullen in Folge im Inneren, umschlossen von Ziffern ≠ 0.',
          explain: 'Ein „Leerraum aus Nullen“ mitten in der Zahl: Mindestens drei aufeinanderfolgende Nullen werden links und rechts von Ziffern ungleich 0 eingerahmt (wie ein Tunnel aus Nullen, z. B. 10.001).',
          examples: '10.001, 10.009, 20.005, 100.001',
        },
        r19: {
          name: 'Jahreszahlen-Zeitreise',
          desc: 'Ikonische Jahre: 1969, 1984, 1989, 1999, 2000, 2026, 2027, 2077, 2100.',
          explain: 'Berühmte Jahre aus Geschichte, Popkultur und Zukunft: 1969 (Mondlandung), 1984 (George Orwell), 1989 (Mauerfall & World Wide Web), 1999/2000 (Jahrtausendwende), 2026/2027 (Gegenwart), 2077 (Sci-Fi-Kult) und 2100 (nächstes Jahrhundert).',
          examples: '1969, 1984, 1989, 1999, 2000, 2026, 2027, 2077, 2100',
        },
        r20: {
          name: 'Kubikzahlen',
          desc: 'Kubikzahlen n³ ab 125 (ab 1.000: Legendär).',
          explain: 'Eine Kubikzahl entsteht, wenn eine ganze Zahl dreimal mit sich selbst multipliziert wird (n × n × n) – das Volumen eines perfekten Würfels (z. B. 5×5×5 = 125, 10×10×10 = 1.000). Ab 1.000 sind sie extrem selten und Legendär.',
          examples: '125 (5³), 216 (6³), 343 (7³), 729 (9³), 1.000 (10³), 1.728 (12³)',
        },
        r21: {
          name: 'Spiegel-Hälften',
          desc: 'Ab 6 Stellen mit gerader Länge, erste Hälfte = zweite Hälfte.',
          explain: 'Die Zahl lässt sich genau in der Mitte teilen, und die erste Ziffernhälfte wiederholt sich exakt als zweite Hälfte – ein doppeltes Echo wie „123“ + „123“ = 123.123. Ab 8 Stellen steigt die Stufe auf Legendär.',
          examples: '101.101, 123.123, 456.456, 12.341.234',
        },
        r22: {
          name: 'Reine Schnapszahlen',
          desc: 'Ab 3 Stellen, alle Ziffern identisch (z. B. 111, 5.555, 77.777).',
          explain: 'Mathematisch „Repdigits“ (von repeated digits): Jede einzelne Ziffer der gesamten Zahl ist identisch. Je größer die Zahl wird, desto gigantischer sind die Abstände dazwischen.',
          examples: '111, 222, 999, 1.111, 5.555, 77.777',
        },
        r23: {
          name: 'Zweierpotenzen',
          desc: 'Potenzen 2ⁿ ab 128 (128, 256, 512, 1.024, 2.048 …).',
          explain: 'Das Fundament der gesamten Informatik! Jede Zweierpotenz entsteht durch fortlaufendes Verdoppeln (2ⁿ). Sie begegnen uns ständig bei Speichergrößen (256 GB, 1.024 Byte = 1 KiB) und im Spiel „2048“.',
          examples: '128 (2⁷), 256 (2⁸), 512 (2⁹), 1.024 (2¹⁰), 2.048 (2¹¹), 4.096 (2¹²)',
        },
        r24: {
          name: 'Informatik-Grenzwerte',
          desc: 'Werte 2ⁿ − 1 ab 127 (127, 255, 511, 1.023, 65.535 …).',
          explain: 'Der maximale Wert, den n Bits speichern können (im Binärsystem bestehen sie ausschließlich aus Einsen: 255 = 11111111₂). Beispiele: 127 (max. 8-Bit-Signed-Int), 255 (RGB-Farbkanal), 65.535 (max. 16-Bit-Portnummer).',
          examples: '127, 255, 511, 1.023, 4.095, 32.767, 65.535',
        },
        r25: {
          name: 'Fibonacci-Zahlen',
          desc: 'Fibonacci-Folge ab 89 (89, 144, 233, 377, 610, 1.597 …).',
          explain: 'Eine der berühmtesten Zahlenfolgen der Natur: Jede neue Zahl ist genau die Summe der beiden vorherigen (z. B. 89 + 144 = 233, 144 + 233 = 377). Sie tritt in Sonnenblumenkernen, Tannenzapfen und Schneckenhäusern auf.',
          examples: '89, 144, 233, 377, 610, 987, 1.597, 6.765',
        },
        r26: {
          name: 'Fakultäten',
          desc: 'Fakultäten n! ab 120 (120, 720, 5.040, 40.320 …).',
          explain: 'Die Fakultät n! ist das Produkt aller ganzen Zahlen von 1 bis n (z. B. 5! = 1×2×3×4×5 = 120). Sie gibt an, auf wie viele verschiedene Arten man n Objekte anordnen kann – und wächst explosionsartig schnell!',
          examples: '120 (5!), 720 (6!), 5.040 (7!), 40.320 (8!), 362.880 (9!)',
        },
        r27: {
          name: 'Armstrong-Zahlen',
          desc: 'Narzisstische Zahlen ab 153 (153, 370, 371, 407, 1.634 …).',
          explain: 'Auch „narzisstische Zahlen“ genannt: Wenn man jede einzelne Ziffer mit der Gesamtanzahl der Stellen potenziert und addiert, erhält man exakt die ursprüngliche Zahl zurück! Beispiel: 153 hat 3 Stellen und 1³ + 5³ + 3³ = 1 + 125 + 27 = 153.',
          examples: '153, 370, 371, 407, 1.634, 8.208, 9.474',
        },
        r28: {
          name: 'Vollkommene Zahlen',
          desc: 'Perfekte Zahlen: 28, 496, 8.128, 33.550.336.',
          explain: 'Eine Zahl heißt vollkommen (perfekt), wenn sie exakt so groß ist wie die Summe aller ihrer echten Teiler (ohne sich selbst). Beispiel 28: Ihre Teiler sind 1, 2, 4, 7 und 14 – und 1 + 2 + 4 + 7 + 14 = 28! Sie sind extrem selten: Bis 30 Millionen gibt es nach 6 nur noch 28, 496 und 8.128.',
          examples: '28, 496, 8.128, 33.550.336',
        },
        r29: {
          name: 'Naturkonstanten',
          desc: 'Ziffernfolgen von π, φ & e: 314, 1.618, 2.718, 3.141, 31.415, 27.182.',
          explain: 'Die Anfangsziffern der drei berühmtesten Konstanten der Mathematik und Physik: Kreiszahl Pi (π ≈ 3,14159…), Goldener Schnitt Phi (φ ≈ 1,61803…) und die Eulersche Zahl (e ≈ 2,71828…).',
          examples: '314 (π), 1.618 (φ), 2.718 (e), 3.141 (π), 27.182 (e), 31.415 (π)',
        },
        r30: {
          name: 'Taschenrechner-Wörter',
          desc: 'Display-Wörter: 707 (LOL), 710 (OIL), 7.353 (ESEL), 38.317 (LIEBE), 77.345 (SHELL).',
          explain: 'Der Klassiker aus der Schulzeit: Dreht man diese Zahlen auf einer 7-Segment-Taschenrechneranzeige auf den Kopf (180°), werden aus den Ziffern lesbare Wörter wie LOL, OIL, ESEL, LIEBE oder SHELL.',
          examples: '707 (LOL), 710 (OIL), 7.353 (ESEL), 38.317 (LIEBE), 77.345 (SHELL)',
        },
        r31: {
          name: 'Feste Sonderzahlen',
          desc: 'Handverlesene Kultzahlen: 1.337, 2.026, 4.242, 6.464, 9.001.',
          explain: 'Die geheime Schatzkammer von ZeroToN: 1.337 (Leetspeak „LEET“), 2.026 (das Geburtsjahr von ZeroToN), 4.242 & 6.464 (doppelte Kultzahlen) sowie 9.001 („It’s over 9000!“).',
          examples: '1.337, 2.026, 4.242, 6.464, 9.001',
        },
      },
    },

    en: {
      meta: {
        title: 'ZERO TO N — Global Endless Counter',
        langName: 'English',
      },
      header: {
        nameTag: 'NAME',
        nameLabel: 'Change player name',
        namePlaceholder: 'Your player name...',
        nameTooltip: 'Click here to set your unique player name (editable once every 7 days afterward)',
        nameSaved: 'Saved',
        nameTakenTitle: 'Name Already Taken',
        nameTakenBody: 'The name "{name}" is already in use. If that’s your own account from another device, use your Transfer Code under "Progress".',
        nameBlockedTitle: 'Name Not Allowed',
        nameBlockedBody: 'Please choose a friendly player name without offensive terms or website links.',
        nameCooldownTitle: 'Name Change Cooldown (7-Day Limit)',
        nameCooldownBody: 'You can change your player name once every 7 days. Next change available in {time}.',
        nameLockedTitle: 'Name Locked by Moderation',
        nameLockedBody: 'Your player name was set by moderation and cannot be changed right now.',
        nameHintTitle: '✨ Pick Your Player Name!',
        nameHintText: 'Stand out in the Hall of Fame & Leaderboard with your own unique nickname instead of "Zero-XXXX" — no login needed! (Optional; editable once every 7 days afterward.)',
        nameHintCta: '✎ Enter Name',
        nameHintDismiss: 'Later',
        langSwitchAria: 'Switch language',
        helpBtn: 'Help',
        helpBtnTitle: 'Game guide, symbols & notifications explained',
        themeMobileBtn: 'Theme',
        themeSwitchAria: 'Choose color theme',
        themes: {
          cyan: 'Neon Cyan',
          amber: 'Amber Glow',
          emerald: 'Emerald',
          violet: 'Ultraviolet',
          light: 'Daylight',
          matrix: 'Matrix Code (Prestige)',
          plasma: 'Plasma Surge (Prestige)',
          solar: 'Solar Gold (Prestige)',
          rhodium: 'Rhodium Prism (Prestige)',
        },
        themeLockedTitle: 'Prestige Theme Locked',
        themeUnlockedTitle: 'PRESTIGE THEME UNLOCKED!',
        themeUnlockReq: {
          matrix: 'Unlock: Hit any "Binary Look" number (e.g. 100, 101, 1,001).',
          plasma: 'Unlock: Score your first Combo Jackpot (x2 or higher).',
          solar: 'Unlock: Reach 100 personal clicks.',
          rhodium: 'Unlock: Catch your first Rhodium Star (24h).',
        },
      },
      hero: {
        globalCounterLabel: 'GLOBAL COUNTER',
        yourClicks: 'Your Clicks',
        yourHallEntries: 'Your Hits',
        totalMilestones: 'Hall of Fame',
        clickButton: '+1 COUNT',
        clickHint: 'Click or press Spacebar',
        cooldownWait: 'READY IN',
        celebrationWait: 'CELEBRATION PAUSE',
        actingAsPlayerB: 'TEST MODE: Clicking as Player B',
        mysteryActive: 'Mystery target active',
        activityLabel: 'Active',
        streakDaySingular: 'day',
        streakDayPlural: 'days',
        activeDaysTotalSuffix: 'total',
        radarSignal: 'Energy ahead — a special number is within ≤ 5 clicks!',
        radarImminent: 'Right around the corner — a special number is 1–2 clicks away!',
        tempoUnit: '/min',
        overdriveLabel: 'OVERDRIVE',
        eventPillPrefix: 'Event:',
        standbyPaused: 'Paused (Standby) — Click to resume',
        connectionLive: 'Live connected',
        errorOfflineTitle: 'Connection Interrupted',
        errorOfflineBody: 'Currently unable to reach the database. Please check your internet connection and try again.',
        errorQuotaTitle: 'High Traffic Limit Reached',
        errorQuotaBody: 'The simultaneous connection or quota limit was briefly reached. Please try again in a moment.',
        errorPermissionTitle: 'Check Database Rules',
        errorPermissionBody: 'Write access was rejected by Firebase. Please check your security rules (firebase-rules.json).',
        errorGenericTitle: 'Sync Error',
        errorGenericBody: 'The request could not be saved right now. Please try again.',
      },
      stars: {
        iron: 'Iron Star',
        copper: 'Copper Star',
        silver: 'Silver Star',
        gold: 'Gold Star',
        rhodium: 'Rhodium Star',
        shortIron: 'Iron',
        shortCopper: 'Copper',
        shortSilver: 'Silver',
        shortGold: 'Gold',
        shortRhodium: 'Rhodium',
        scheduleLabel: 'TIME STARS · DAILY CYCLE & 24H RHODIUM',
        scheduleOpenTabHint: 'Daily cycle resets each day (00:00 CET/CEST) · Rhodium accumulates 24h across days (even in a background tab).',
        rhodiumTotalTag: '24h total',
        rhodiumTooltip: 'Rhodium Star (after 24h cumulative open-page time across days · 10 min catch window)',
        soundOnLabel: 'Audio & 3-2-1 on',
        soundOffLabel: 'Audio muted',
        soundToggleTitle: 'Toggle click audio, rarity chords, and 3-2-1 Time Star alert',
        fxOnLabel: 'FX on',
        fxOffLabel: 'FX off',
        fxToggleTitle: 'Toggle particle and confetti effects on special numbers',
        mascotsOnLabel: 'Cameos on',
        mascotsOffLabel: 'Cameos off',
        mascotsToggleTitle: 'Toggle rare Nova & Piko cameos (Desktop & Tablet)',
        nextBadge: 'NEXT',
        liveBadge: 'NOW!',
        caughtShort: 'Caught',
        missedShort: 'Missed',
        catchAction: 'CATCH NOW!',
        caughtTitle: 'TIME STAR CAUGHT!',
        caughtBody: 'has been added to your Leaderboard profile.',
        missedTitle: 'Time Star faded',
        missedBody: 'The 1-minute catch window expired.',
        missedRhodiumBody: 'The 10-minute catch window for the Rhodium Star expired.',
        tooltipSuffix: 'after',
        hoursShort: 'h',
      },
      celebration: {
        title: 'SPECIAL NUMBER HIT!',
        comboBadge: 'COMBO JACKPOT',
        cooldownNote: 'Celebration cooldown active',
        batonOverwrote99: 'Baton Rule: Your previous 99 entry was replaced by the higher-value 00 mark.',
        batonTrimmed99Combo: 'Baton Rule: {num} loses "Almost There (99)" and stays in the Hall of Fame as a x{count} combo!',
        batonTrimmed99Single: 'Baton Rule: {num} loses "Almost There (99)" and stays in the Hall of Fame under its other category!',
        batonBlocked01: 'Baton Rule: "Fresh Start (01)" was skipped because you claimed the 00 mark right before.',
        close: 'Close',
      },
      batonNotice: {
        blocked01Title: 'Baton Rule Active',
        blocked01Body: 'The 01 mark ("Fresh Start") is only awarded when a different player clicks after the 00 mark.',
      },
      rarities: {
        all: 'All',
        bronze: 'Bronze',
        silver: 'Silver',
        gold: 'Gold',
        legendary: 'Legendary',
        'bronze-silver': 'Bronze / Silver',
        'silver-gold': 'Silver / Gold',
        'gold-legendary': 'Gold / Legendary',
      },
      tabs: {
        hallOfFame: 'Hall of Fame',
        leaderboard: 'Leaderboard',
        rules: 'Rules (31)',
        progress: 'Progress',
      },
      hallOfFame: {
        filterLabel: 'Filter rarity',
        infoTip: 'Tip: Click any category badge (ⓘ) to learn what makes that number special.',
        empty: 'No special numbers in the Hall of Fame yet. Click your way to the first milestone!',
        emptyFilter: 'No entries found for this rarity tier.',
        loadOlderBtn: 'Load older entries',
        loadingOlder: 'Loading older entries …',
        comboTag: 'COMBO JACKPOT',
        byPlayer: 'by',
        pinSignature: 'Pin as signature',
        pinnedSignature: 'Signature active',
        shareTextBtn: 'Share',
        sharePngBtn: 'PNG',
        shareCopiedTitle: 'Copied to clipboard!',
        shareCopiedBody: 'Your trophy text is ready to share.',
        sharePngDoneTitle: 'Trophy card saved!',
        sharePngDoneBody: 'Your PNG trophy card has been downloaded.',
        engraveBtn: 'Engrave',
        engraveEditBtn: 'Edit engraving',
        engravePrompt: 'Enter a short milestone engraving (max 40 chars, empty to remove):',
        engraveSavedTitle: 'Milestone engraving saved',
        engraveClearedBody: 'The engraving was removed.',
        engraveBlockedTitle: 'Engraving Not Allowed',
        engraveBlockedBody: 'Please keep your engraving friendly and free of links or inappropriate terms.',
        signatureToastTitle: 'Signature Number Updated',
        signatureToastSet: 'is now displayed next to your name on the Leaderboard.',
        signatureToastCleared: 'Your signature number was cleared.',
        comboRecordLabel: 'COMBO RECORD',
        weeklyHighlightLabel: 'HIT OF THE WEEK',
        atNumber: 'at',
        colNumber: 'Number',
        colPlayer: 'Player',
        colRules: 'Categories',
        colRarity: 'Rarity',
        colTime: 'Time',
      },
      leaderboard: {
        empty: 'No player has reached the 42-click qualification yet. Be the first!',
        emptyWeekly: 'No qualified player has clicked this week yet — claim #1!',
        modeAria: 'Choose leaderboard timeframe',
        modeAll: 'All-Time',
        modeWeekly: 'This Week',
        weekBadge: 'Week {week} · Resets Mon 00:00 CET/CEST',
        rankingRule: 'Strict ranking: 1. Special Numbers · 2. Active Days · 3. Rhodium → Gold → Silver → Copper → Iron Stars · 4. Clicks · One-time qualification at 42 clicks · Top 50 (+ your rank).',
        qualTitle: '🎯 LEADERBOARD QUALIFICATION (42 CLICKS)',
        qualDesc: '{remaining} more click(s) to permanently unlock your spot on the global Leaderboard (All-Time & This Week)!',
        qualToastTitle: '🏆 LEADERBOARD UNLOCKED!',
        qualToastBody: 'With 42 clicks you are now officially ranked on the global Leaderboard (All-Time & This Week)!',
        colRank: '#',
        colPlayer: 'Player',
        colMilestones: 'Special Numbers',
        colDays: 'Days',
        colStars: 'Time Stars',
        colClicks: 'Clicks',
        youBadge: 'YOU',
        weeklyChampBadge: 'Week',
        rivalLead: '👑 You hold Rank #1 on the Leaderboard!',
        rivalLeadWeekly: '👑 You hold Rank #1 for This Week!',
        rivalNeedHof: '⚔️ Rank #{rank} · Only {diff} more special number(s) to pass #{targetRank} ({name})!',
        rivalNeedDays: '⚔️ Rank #{rank} · Tied on special numbers — {diff} more active day(s) to pass #{targetRank} ({name})!',
        rivalNeedStar: '⚔️ Rank #{rank} · Tied on special numbers — 1 {star} to pass #{targetRank} ({name})!',
        rivalNeedClicks: '⚔️ Rank #{rank} · Neck-and-neck with #{targetRank} ({name}) — one click decides!',
        outsideTopNote: 'Your current rank outside the Top 50',
        outsideTopNoteWeekly: 'Your weekly rank outside the Top 50',
        noStarsYet: '—',
      },
      rulesView: {
        intro: 'All 31 special number categories. Click any card to view its full explanation and examples. Matching multiple rules at once triggers a Combo Jackpot.',
        batonInfo: 'Baton Rule (Anti-Monopoly): "Fresh Start" (01) only counts when a different player follows 00. Claiming 99 and then immediately 00 replaces your 99 entry with 00.',
        moreInfo: 'View explanation',
        codexTitle: 'YOUR 31-RULE COLLECTOR CODEX',
        codexDiscovered: 'discovered',
        cardDiscovered: 'Discovered',
        cardUndiscovered: 'Undiscovered',
      },
      progressView: {
        questsTitle: 'DAILY MINI-QUESTS',
        questsSubtitle: 'Relaxed daily targets (resets at 00:00 CET/CEST).',
        questsCompletedTotal: 'Total quests completed:',
        questClicksTitle: 'Click Sprint',
        questClicksDesc: 'Make 25 clicks on the counter today.',
        questHitTitle: 'Number Hunter',
        questHitDesc: 'Hit at least 1 special number today.',
        questStarTitle: 'Time Watcher',
        questStarDesc: 'Catch at least 1 Time Star today.',
        questDone: 'Done ✓',
        statsTitle: 'YOUR STATS PROFILE',
        statHitRate: 'Hit Rate',
        statHitRateVal: '1 every {n} clicks',
        statHitRateNone: 'No hit yet',
        statBestCombo: 'Best Combo Jackpot',
        statStreak: 'Daily Streak (Best)',
        statTotalDays: 'Total Active Days',
        statActiveTime: 'Total Active Time',
        statWorldShare: 'Share of World Clicks',
        statBestRarity: 'Rarest Hit',
        statAssists: 'Assists (Setups)',
        statLuckyHits: 'Lucky Hits',
        statMascots: 'Nova & Piko Caught',
        statMascotsCrewBadge: '🏅 Datenschrauber Crew',
        statNone: '—',
        assistToastTitle: '🤝 GREAT ASSIST!',
        assistToastBody: 'So close — you set up the counter right before {n}!',
        luckyTitle: 'LUCKY NUMBER OF THE DAY (00–99)',
        luckySubtitle: 'Pick your personal 2-digit ending once per day (at least 30 clicks ahead). Hit it today for bonus lucky sparks!',
        luckyInputPlaceholder: '00–99',
        luckyLockBtn: 'Lock for today',
        luckyActiveLabel: 'Active today:',
        luckyHitsLabel: 'Total lucky hits:',
        luckySetToastTitle: 'Lucky Number Locked!',
        luckySetToastBody: 'Today’s lucky ending is ••{end}. Good luck!',
        luckyTooCloseTitle: 'Too Close to the Counter',
        luckyTooCloseBody: 'Your Lucky Number must be at least {min} clicks ahead (••{end} is only {ahead} clicks away). Pick a farther ending!',
        luckyInvalidTitle: 'Invalid Ending',
        luckyInvalidBody: 'Please enter a 2-digit number from 00 to 99.',
        luckyHitToastTitle: '🍀 LUCKY HIT!',
        luckyHitToastBody: 'Your daily ending ••{end} hit at {n}!',
        eventTitle: 'ACTIVE SEASONAL EVENT',
        eventBadgeEarned: 'Event badge earned ✓',
        eventBadgeHint: 'Make 1 click today to claim this limited event badge!',
        eventCollectionLabel: 'Collected Event Badges:',
        eventUnlockedTitle: 'EVENT BADGE UNLOCKED!',
        backupTitle: 'PROFILE BACKUP & DEVICE TRANSFER',
        backupSubtitle: 'Back up your no-login identity as a transfer code or JSON file to move across devices.',
        backupCopyBtn: 'Copy Transfer Code',
        backupDownloadBtn: 'Download JSON',
        backupImportPlaceholder: 'Paste Transfer Code (ZTN1-...)',
        backupImportBtn: 'Restore',
        backupCopiedTitle: 'Transfer Code Copied!',
        backupCopiedBody: 'Keep this code safe to restore your profile on another device.',
        backupExportDoneTitle: 'Backup File Saved',
        backupExportDoneBody: 'Your profile backup was downloaded as JSON.',
        backupImportOkTitle: 'Profile Restored!',
        backupImportOkBody: 'Your name, stars, themes, and progress have been loaded.',
        backupImportErrTitle: 'Invalid Transfer Code',
        backupImportErrBody: 'Please verify the code (must start with ZTN1-).',
        events: {
          new_year: { name: 'New Year’s Zero', desc: 'Welcome the new year on the endless counter!' },
          pi_day: { name: 'Pi Day (3.14)', desc: 'Celebrating the international day of π!' },
          may_4th: { name: 'May the 4th', desc: 'May the data stream be with you!' },
          programmers_day: { name: 'Programmers’ Day (256)', desc: 'On the 256th day of the year (2⁸), we celebrate code & bits!' },
          halloween: { name: 'Cyber Halloween', desc: 'Spooky numbers drifting through the neon stream!' },
          winter: { name: 'Winter Chronicle', desc: 'Cozy holiday counting in the winter glow.' },
          launch_days: { name: 'ZeroToN Launch Event', desc: 'Exclusive founder badge celebrating ZeroToN’s launch!' },
          nye: { name: 'New Year’s Eve', desc: 'Counting down the final hours of the year!' },
        },
        erasTitle: 'WORLD ERAS · COMMUNITY CHRONICLE',
        erasSubtitle: 'Historic milestones of the shared counter. Every participant earns the Era badge.',
        eraReachedBy: 'Reached by',
        eraParticipants: 'Participants',
        eraBadgeOwned: 'Era badge earned ✓',
        eraInProgress: 'Active · Progress:',
        eraUnlockedToastTitle: 'NEW WORLD ERA REACHED!',
        eraUnlockedToastBody: 'The global counter has entered the {n} Era!',
        milestoneToastTitle: 'PERSONAL CLICK MILESTONE!',
        milestoneFacts: {
          25: '25 clicks logged — off to a flying start!',
          100: '100 personal clicks! You also unlocked the "Solar Gold" Prestige Theme.',
          250: '250 clicks — steady hands in the data stream!',
          500: '500 clicks — half a thousand contributed single-handedly!',
          1000: '1,000 personal clicks — welcome to the Thousand Club!',
          2500: '2,500 clicks — unstoppable momentum!',
          5000: '5,000 clicks — legendary dedication to ZeroToN!',
          10000: '10,000 clicks — you are a living counter legend!',
        },
        questDoneToastTitle: 'DAILY QUEST COMPLETE!',
      },
      ruleInfo: {
        kicker: 'NUMBER LORE',
        examplesLabel: 'Examples',
        hitContextLabel: 'Matched Number',
        chipAriaSuffix: '— Click for explanation',
        close: 'Close',
      },
      helpModal: {
        kicker: 'GAME GUIDE & LEGEND',
        title: 'How ZeroToN Works',
        escHint: 'Press Esc or click outside to close',
        doneBtn: 'Got it',
        closeAria: 'Close guide',
        goalTitle: 'Purpose & Goal of the Game',
        goalParagraphs: [
          'ZeroToN is a minimalist worldwide open-end browser game: players across the globe count upward together on a single shared endless counter from 0 toward infinity (N) — completely free and with no login required.',
          'Your goal: Time your clicks to hit as many of the 31 special number categories as possible (such as Palindromes, Powers of Two, Square Numbers, or Combo Jackpots), catch rare Time Stars through patience, immortalize your hits in the Hall of Fame, and climb the global Leaderboard!',
        ],
        backupCallout: {
          title: '💾 Important: Back Up Your Profile & Name (No Login)',
          paragraphs: [
            'ZeroToN works without passwords or registration — your unique player name and progress are linked to this browser. If you clear your browser data or switch devices, a fresh profile starts automatically and your previous name stays locked to prevent impersonation.',
            'Tip: Save your personal Transfer Code (ZTN1-...) or JSON backup file early under "Progress" (at the bottom). You can restore your exact profile and name anytime — or seamlessly play with the same account on both PC and smartphone!',
          ],
          cta: '→ Go to Profile Backup',
        },
        sections: [
          {
            title: '1. Header & Controls',
            items: [
              {
                badge: 'NAME … ✎',
                desc: 'Your personal player name (up to 20 characters). Click the field, type a name, and press Enter or click outside to save. Every name is globally unique and checked for inappropriate terms. Your first change from "Zero-XXXX" is immediate; afterward you can change your name once every 7 days. To use the same profile on a second device, transfer it via your Transfer Code under "Progress".',
              },
              {
                badge: '● Color Dots (Themes)',
                desc: 'Pick from 5 free base themes (including Daylight mode) on the left. To the right of the divider are 4 unlockable Prestige Themes (Matrix, Plasma, Solar, Rhodium). On smartphones, tap the compact "Theme" button next to DE | EN to open the color palette. Click a locked dot to see its unlock requirement.',
              },
              {
                badge: 'DE | EN',
                desc: 'Switches the entire UI, number-in-words display, and every Hall of Fame entry immediately between German and English.',
              },
              {
                badge: '? Help',
                desc: 'Opens this scrollable guide anytime to explain all symbols, buttons, and messages.',
              },
            ],
          },
          {
            title: '2. Status Symbols Above the Counter',
            items: [
              {
                badge: '⏱ Active 00:00:00',
                desc: 'Shows today’s open-page activity time in the daily Time Stars cycle (resets at 00:00 CET/CEST). It keeps ticking as long as the page stays open — even in a background tab.',
              },
              {
                badge: '🔥 X days',
                desc: 'Your personal Daily Streak: how many consecutive days you have logged at least one click.',
              },
              {
                badge: '📅 X days total',
                desc: 'Your total active days (every calendar day with at least 1 click). Unlike your Daily Streak, this count is never lost after a break — and serves as the first tiebreaker on the Leaderboard!',
              },
              {
                badge: '⚡ X/min (+ OVERDRIVE)',
                desc: 'Live global counting speed per minute. At 20+ clicks/min, the counter frame glows in Overdrive mode.',
              },
              {
                badge: '🚀 Seasonal Event',
                desc: 'Shows an active calendar event (e.g. Launch Event, Pi Day, Halloween). Making a single click during the event permanently unlocks its limited badge.',
              },
              {
                badge: '● Mystery target active',
                desc: 'A secret bonus number is always hidden 200 to 500 clicks ahead. Nobody knows it — whoever hits it claims the Mystery bonus and immediately rolls the next secret target.',
              },
              {
                badge: '📡 Radar (≤ 5 clicks)',
                desc: 'Appears automatically above the button whenever a regular special number is 1 to 5 clicks away (secret Mystery targets stay hidden).',
              },
              {
                badge: '⏸ Paused (Standby)',
                desc: 'To conserve free database connections, the live stream pauses automatically when switching tabs or after 3 minutes of inactivity. Click the banner or anywhere on the page to reconnect seamlessly.',
              },
            ],
          },
          {
            title: '3. Clicking, Cooldowns & Fairness Rules',
            items: [
              {
                badge: '+1 COUNT / Spacebar',
                desc: 'Increments the global counter by +1. To keep things fair against autoclickers, clicks are limited to 1 per second (shown via the ring and progress bar).',
              },
              {
                badge: '5s Celebration Pause',
                desc: 'Hitting a special number displays your celebration card at the bottom and pauses your button for 5 seconds so other players get a fair shot at following numbers.',
              },
              {
                badge: 'COMBO JACKPOT (x2+)',
                desc: 'When a single number satisfies multiple rules at once (e.g. 1,024 = Square Number + Power of Two), it earns a Combo badge and the highest involved rarity tier.',
              },
              {
                badge: '⚡ Baton Rule',
                desc: 'Anti-monopoly rule at century marks: "Fresh Start" (ending in 01) only counts if a DIFFERENT player clicks after 00. If the SAME player hits 99 and immediately hits 00 next, the 99 loses its "Almost There" tag (a standalone 99 entry is replaced by 00; if the 99 also matched other categories like 1,999, it stays in the Hall of Fame as a combo!).',
              },
              {
                badge: '🤝 Assists',
                desc: 'Clicking 1 step before a Gold or Legendary number sets up the milestone and credits an Assist to your stats profile.',
              },
            ],
          },
          {
            title: '4. Time Stars, FX & Audio',
            items: [
              {
                badge: '★ Daily Stars (1h–12h)',
                desc: 'Iron (1h), Copper (3h), Silver (6h), and Gold (12h) follow a daily cycle that starts fresh each calendar day (00:00 CET/CEST) when you visit or stay open past midnight. Each daily star stays clickable for exactly 1 minute!',
              },
              {
                badge: '★ Rhodium (24h total)',
                desc: 'Special rule for the rarest star: Rhodium accumulates your open-page time (foreground or background) across multiple days! Once you reach 24 hours total, the Rhodium Star stays clickable for a generous 10 minutes (or until clicked), then resets to 00:00:00 for the next Rhodium Star.',
              },
              {
                badge: '✨ FX on / off',
                desc: 'Toggles neon particle and confetti bursts on special hits.',
              },
              {
                badge: '🔊 Audio & 3-2-1 on / off',
                desc: 'Toggles tactile click ticks, rarity chords, and the 3-2-1 acoustic beep right before a Time Star appears — handy when you are browsing another tab.',
              },
            ],
          },
          {
            title: '5. The 4 Tabs',
            items: [
              {
                badge: 'Leaderboard (All-Time | Week)',
                desc: 'Switch anytime between the eternal "All-Time" board and "This Week" (a fresh start for everyone every Monday at 00:00 CET/CEST). First-time players permanently qualify for the Leaderboard once they reach 42 total clicks. Both views use the exact same strict order: 1) Special Numbers → 2) Active Days → 3) Time Stars (Rhodium → Gold → Silver → Copper → Iron) → 4) Clicks. Includes Top 50 + your own rank, Next Rival tracker (⚔️), and Weekly Champion (👑 Week).',
              },
              {
                badge: 'Hall of Fame',
                desc: 'Chronological log of special hits (filterable by Bronze, Silver, Gold, Legendary). Click any category chip (ⓘ) for its mathematical explanation. On your own hits you can copy share text (📋), download a trophy card (🖼 PNG), pin a Signature number (📌), or add a short Engraving (✍) on Gold/Legendary hits.',
              },
              {
                badge: 'Rules (31)',
                desc: 'Complete reference of all 31 special number categories plus your personal 31-Rule Collector Codex. Click any card for detailed explanations and examples.',
              },
              {
                badge: 'Progress',
                desc: 'Your 3 daily mini-quests (reset at 00:00 CET/CEST), personal Lucky Number of the Day (ending 00–99, at least 30 clicks ahead), Statistics Profile, Community World Eras, and Profile Backup (ZTN1 Transfer Code / JSON) to move your profile between PC and smartphone.',
              },
            ],
          },
          {
            title: '6. Notifications & System Messages',
            items: [
              {
                badge: 'Bottom Toasts (×)',
                desc: 'All notices (such as name already taken, locked Prestige Theme, Baton Rule, Lucky Hit, or connection updates) appear neatly at the bottom of the screen so they never block the header or counter, and can be dismissed immediately with × or Esc.',
              },
              {
                badge: '⏰ Daily & Weekly Reset (CET/CEST)',
                desc: 'All daily and weekly rollovers (Daily Streak, Active Days, Daily Quests, Lucky Number, Seasonal Events, and Weekly Leaderboard) follow Central European Time (CET/CEST, Europe/Berlin) including automatic winter/summer DST switches.',
              },
              {
                badge: 'Footer, Version & Privacy',
                desc: 'At the very bottom footer you can open the Legal Notice & Privacy page, adjust your Privacy Settings anytime, click the subtle version button (e.g. v1.20) to read the latest update notes and version history, and view the optional Fennertech visitor counter if enabled.',
              },
            ],
          },
          {
            title: '7. Datenschrauber Cameos: Nova & Piko',
            isMascotSection: true,
            items: [
              {
                badge: '✨ Nova & 🤖 Piko',
                desc: 'On Desktop & Tablet, the two Datenschrauber mascots make rare solo cameo flights across the screen (roughly once per hour; automatically disabled on smartphones, hidden tabs, or over open dialogs). You can toggle them anytime under the +1 button ("Cameos on/off").',
              },
              {
                badge: '⚡ Temporary Boost (+15 min)',
                desc: 'Clicking a real random appearance of Nova or Piko during their 11–14 second crossing grants a one-time temporary Time-Star Turbo: both your daily Time Stars timer (1h–12h) AND your 24h Rhodium timer jump forward by +15 minutes! Catches are tracked in your Stats Profile — catch both at least once to unlock the "Datenschrauber Crew" badge.',
              },
            ],
          },
        ],
      },
      mascots: {
        actorAria: {
          nova: 'Catch Nova (+15 min Time-Star Turbo)',
          piko: 'Catch Piko (+15 min Time-Star Turbo)',
        },
        quotes: {
          nova: [
            'Data stream stable! Keep counting toward infinity!',
            'Sharp reflexes! The Matrix just noticed your clicks.',
            'Piko swears the next special number is hiding right around the corner!',
            'Greetings from the Datenschrauber channel — stay in the flow!',
          ],
          piko: [
            'Beep-boop! Turbo module engaged — 15 bonus minutes coming right up!',
            '01001000 01001001! That’s robot for: Nice catch!',
            'Counter running hot! Pre-charging your Time Stars right now!',
            'Nova won’t let me press +1 myself… so I’m cheering you on instead!',
          ],
        },
        bubbleRewardTag: '⚡ +15 min Time Stars & Rhodium!',
        bubbleRewardCrew: '⚡ +15 min Time Stars & 🏅 Crew Badge!',
        bubbleTestTag: '🧪 Test preview · No reward',
        catchToastTitle: '{icon} Caught {name}! (+15 min Time-Star Turbo)',
        catchToastBody: 'Temporary boost active: Your daily Time Stars timer (1h–12h) and 24h Rhodium timer jumped forward by +15 minutes!',
        catchToastCrewSuffix: ' Also unlocked: 🏅 Datenschrauber Crew!',
        testToastTitle: '🧪 Test Preview ({name})',
        testToastBody: 'Animation preview only: Test mode grants no time boost, no stats increment, and no rewards.',
        testNovaBtn: '✨ TEST NOVA',
        testPikoBtn: '🤖 TEST PIKO',
        testNote: 'Click to preview (briefly closes Help): Test preview shows animation, FX & speech bubble — strictly without rewards or stats.',
        mobileNote: 'Note: Nova & Piko are automatically disabled on smartphones (≤ 680px) to keep mobile play uncluttered.',
      },
      changelog: {
        version: 'v1.20',
        versionBtnTitle: 'View latest update & release notes',
        kicker: 'RELEASE NOTES',
        title: 'What’s New in ZeroToN?',
        updatedLabel: 'Updated on',
        date: 'Jan 2, 2027',
        headline: 'Leaderboard Now First in Tab Order',
        changes: [
          'Moved the global Leaderboard (All-Time & This Week) to Tab #1 as the default view, with the Hall of Fame right next to it in Tab #2.',
        ],
        historyShow: 'Show older versions ({count}) ▾',
        historyHide: 'Hide older versions ▴',
        history: [
          {
            version: 'v1.19',
            date: 'Jan 2, 2027',
            headline: 'Strict Language Detection, ?lang Direct Links & Version History',
            changes: [
              'Stricter automatic language detection: only German-language browsers (de, de-DE, de-AT, de-CH) start in German — all other languages worldwide default cleanly to English (no timezone or secondary-language false positives).',
              'Direct language URL parameters: share ?lang=en or ?lang=de to open ZeroToN directly in English or German with highest priority.',
              'Cleaner live language switching: open notification toasts and dynamic UI labels now update cleanly without mixed-language text.',
              'New collapsible Version History right inside this window so past release notes (starting with v1.18) remain archived.',
            ],
          },
          {
            version: 'v1.18',
            date: 'Jan 1, 2027',
            headline: 'Community Polish: Active Days, Baton Rule, Lucky Number & Previews',
            changes: [
              'Fixed an Active Days bug so brand-new players start at exactly 1 active day on their first click instead of 2.',
              'Clearer Baton Rule message: when a 99 number keeps other categories (such as 1,999), the notice now clarifies that it stays in the Hall of Fame as a combo.',
              'Fairer Lucky Number of the Day (00–99): chosen endings must now be at least 30 clicks ahead of the current counter.',
              'Less intrusive player name reminder ("Later" is remembered across reloads and politely asks once again at a milestone) + English default link preview metadata (plus de.html for German shares).',
            ],
            thanksPrefix: 'Special thanks to ',
            thanksLinkText: 'Adam',
            thanksUrl: 'https://x.com/adamdotenv',
            thanksSuffix: ' for the great feedback!',
          },
        ],
        close: 'Close',
      },
      consent: {
        title: 'Privacy & Local Storage',
        text: 'ZeroToN stores strictly necessary game data (game state, anonymous player ID, name, language, theme) locally in your browser (localStorage). With your voluntary consent, we also load the external visitor counter from besucherzaehler-kostenlos.de (Art. 6 (1)(a) GDPR / § 25 (1) TDDDG). You can change or revoke your choice anytime in Privacy Settings.',
        moreLink: 'Legal Notice & Privacy',
        acceptEssential: 'Essential Only',
        acceptAll: 'Accept All (incl. Visitor Counter)',
      },
      dev: {
        toggleLabel: 'DEV-TEST',
        badge: 'LOCAL PROTOTYPE',
        setCounterLabel: 'Set counter directly',
        setCounterPlaceholder: 'e.g. 98, 1023, 1336',
        setCounterBtn: 'Apply',
        quickPresets: 'Quick jumps:',
        playerBLabel: 'Click as Player B',
        playerBHint: 'Simulates a second player to test the Baton Rule (99 / 100 / 101) solo.',
        mysteryInfo: 'Current secret Mystery target:',
        jumpMysteryBtn: 'Jump to Mystery - 1',
        starsLabel: 'Test Time Stars (60s window)',
        jumpRhodiumBtn: 'Set timer to 23:59:55',
        seedPlayersBtn: '+105 Test Players (Top-100 test)',
        seedDone: 'Added 105 test players to the Leaderboard.',
        starSpawned: 'Spawned star:',
        timerJumped: 'Activity timer set to 23:59:55.',
        resetBtn: 'Reset all local game data',
        resetConfirm: 'Really reset the entire local game state (counter, Hall of Fame, leaderboard)?',
        counterUpdated: 'Counter set to',
        resetDone: 'Local game state has been reset.',
      },
      promo: {
        kicker: 'YOUTUBE CHANNEL',
        title: 'Datenschrauber — Welcome to the Matrix!',
        desc: 'Chiptune 2.0, Synthwave, Post-Punk & Darkwave: Join Nova and her little robot companion Piko on their audiovisual journeys through the data stream.',
        cta: 'Visit YouTube Channel ↗',
        imgAlt: 'Datenschrauber YouTube Channel — Nova and Piko on audiovisual journeys through the data stream',
      },
      sister: {
        kicker: '✦ ANOTHER GAME BY DATENSCHRAUBER',
        title: 'NEON CHRONOS',
        desc: 'The eternal real-time second counter with 200 time & calendar modules, Star Shop & Chronos Works – every second counts!',
        cta: 'OPEN NEON CHRONOS ↗',
        imgAlt: 'NEON CHRONOS — preview of the real-time second counter by Datenschrauber',
      },
      footer: {
        tagline: 'Minimalist Open-End Counter · Global Live',
        imprintLink: 'Legal Notice & Privacy',
        privacySettings: 'Privacy Settings',
        vcLabel: 'FENNERTECH VISITORS',
        vcOnline: 'Online',
        vcToday: 'Today',
        vcYesterday: 'Yesterday',
        vcTotal: 'Total',
        vcSince: 'Since',
        vcLocalNote: 'Local preview (counts live on fennertech.github.io)',
        vcRevokedTitle: 'Visitor Counter Disabled',
        vcRevokedBody: 'Your consent has been revoked. The visitor counter will no longer be loaded.',
        vcEnabledTitle: 'Consent Saved',
        vcEnabledBody: 'The visitor counter is now enabled (revocable anytime).',
      },
      rules: {
        r01: {
          name: 'Century Marks',
          desc: 'Ends in 00 (from 100 upwards, e.g. 100, 200, 1,000).',
          explain: 'Every clean hundred marks a classic milestone on the climb upward — triggered whenever a number from 100 onwards ends in "00".',
          examples: '100, 200, 300, 1,000, 2,500',
        },
        r02: {
          name: 'Halfway Marks',
          desc: 'Ends in 50 (from 50 upwards, e.g. 50, 150, 250).',
          explain: 'The exact midpoint between two centuries: every number from 50 upwards ending in "50" celebrates being halfway to the next hundred.',
          examples: '50, 150, 250, 1,050',
        },
        r03: {
          name: 'Cult Endings',
          desc: 'Ends in 42 or 64 (e.g. 42, 64, 142, 164).',
          explain: 'A tribute to two iconic geek and computing numbers: 42 is the famous "Answer to the Ultimate Question of Life, the Universe, and Everything" (Hitchhiker’s Guide), and 64 honors 64-bit computing and the legendary Commodore 64.',
          examples: '42, 64, 142, 164, 1,042',
        },
        r04: {
          name: 'Almost There',
          desc: 'Ends in 99 (Baton Rule active).',
          explain: 'Just one single click shy of the next century! Under the Baton Rule, it acts as a setup pass: if you immediately claim the 00 mark right afterward yourself, your 99 entry is automatically replaced by the higher-value 00 mark.',
          examples: '99, 199, 299, 999',
        },
        r05: {
          name: 'Fresh Start',
          desc: 'Ends in 01 from 101 (Baton Rule active).',
          explain: 'The very first step into a new hundred! Under the Baton Rule, "Fresh Start" is only awarded when a different player clicks than the one who just claimed the preceding 00 mark.',
          examples: '101, 201, 301, 1,001',
        },
        r06: {
          name: 'Triple Tail',
          desc: 'Last 3 digits identical (4+ identical trailing digits: Silver).',
          explain: 'Whenever the last three digits of a number are all identical (like ending in 777), it creates a distinct repeating tail. With four or more identical trailing digits (e.g. 25,555), the tier upgrades to Silver.',
          examples: '111, 2,777, 14,333, 25,555',
        },
        r07: {
          name: 'Major Milestones',
          desc: 'All 500 and 1,000 marks (500, 1,000, 1,500 …).',
          explain: 'Major checkpoints along the global counter: every multiple of 500 marks a half-thousand or full-thousand summit and earns Silver tier.',
          examples: '500, 1,000, 1,500, 2,000, 5,000',
        },
        r08: {
          name: 'Digit Stairs',
          desc: 'At least 3 directly ascending or descending digits at the end.',
          explain: 'The final three (or more) digits step strictly upward by +1 or downward by −1 without gaps — just like climbing or descending stairs (e.g. 1-2-3 or 8-7-6).',
          examples: '123, 321, 4,567, 9,876',
        },
        r09: {
          name: 'Double Pairs',
          desc: 'Pattern AABB at the end with A ≠ B (e.g. 1,122, 4,488).',
          explain: 'The last four digits form two consecutive distinct pairs following the AABB pattern (such as 11-22 or 44-88).',
          examples: '1,122, 3,377, 4,488, 12,233',
        },
        r10: {
          name: 'Alternating Tail',
          desc: 'Pattern ABAB at the end with A ≠ B (e.g. 1,212, 3,434).',
          explain: 'A rhythmic alternating ending where the last four digits repeat a two-digit pair as ABAB with A ≠ B (like 12-12 or 34-34).',
          examples: '1,212, 3,434, 5,656, 10,101',
        },
        r11: {
          name: 'Triangular Numbers',
          desc: 'Formula n·(n+1)/2 from 55 upwards (e.g. 55, 120, 5,050).',
          explain: 'Triangular numbers are the sum of all integers from 1 to k (1+2+3+…+k). They are named after geometry: that exact count of dots can be stacked into a perfect equilateral triangle (e.g. 1+2+…+10 = 55).',
          examples: '55, 66, 78, 91, 105, 120, 5,050',
        },
        r12: {
          name: 'Clock Times',
          desc: 'Distinctive clock numbers: 700, 1,200, 1,800, 2,000, 2,222, 2,359.',
          explain: 'Fitting ZeroToN’s chronometer aesthetic: six iconic 24-hour digital clock readings without the colon — from 07:00 morning and 12:00 noon through 18:00, 20:00, and 22:22 to 23:59 just before midnight.',
          examples: '700 (07:00), 1,200 (12:00), 1,800 (18:00), 2,000, 2,222, 2,359 (23:59)',
        },
        r13: {
          name: 'Palindromes',
          desc: 'From 3 digits, reads the same forwards and backwards (5+ digits: Gold).',
          explain: 'A numeric palindrome reads identically left-to-right and right-to-left, like a mirror (e.g. 121 or 12,321). Starting at 5 digits, palindromes grow much rarer and award Gold.',
          examples: '121, 343, 1,221, 12,321, 45,654',
        },
        r14: {
          name: 'Mystery Numbers',
          desc: 'Secretly drawn target 200 to 500 clicks ahead.',
          explain: 'A hidden target number is always active somewhere between 200 and 500 clicks ahead. Nobody knows it in advance — hitting it unlocks the Mystery bonus and immediately rolls the next secret target!',
          examples: 'Secretly rolled +200 to +500 clicks ahead',
        },
        r15: {
          name: 'Binary Look',
          desc: 'From 3 digits, consists exclusively of 0 and 1.',
          explain: 'Numbers made solely of the digits 0 and 1 in base-10 — resembling raw binary machine code even though they are ordinary decimal counter values.',
          examples: '100, 101, 110, 111, 1,001, 10,101',
        },
        r16: {
          name: 'Square Numbers',
          desc: 'Perfect squares n² from 100 upwards (e.g. 100, 121, 1,024).',
          explain: 'A perfect square is the product of an integer multiplied by itself (n × n). Geometrically, it represents the area of an exact square — such as 10×10 = 100 or 32×32 = 1,024.',
          examples: '100 (10²), 121 (11²), 144 (12²), 1,024 (32²), 2,500 (50²)',
        },
        r17: {
          name: 'Strobogrammatic Numbers',
          desc: 'Identical when rotated 180° using digits 0/1/6/8/9.',
          explain: 'Rotate these numbers 180° upside down (like on a digital 7-segment display) and they still read the exact same number! The digits 0, 1, and 8 stay identical, while 6 and 9 swap into each other.',
          examples: '11, 69, 88, 96, 101, 808, 1,881, 6,969',
        },
        r18: {
          name: 'Inner Zero Void',
          desc: 'At least 3 consecutive interior zeros framed by non-zero digits.',
          explain: 'A hollow core of zeros inside a number: at least three consecutive zeros bookended on both sides by non-zero digits (such as 10,001 or 20,005).',
          examples: '10,001, 10,009, 20,005, 100,001',
        },
        r19: {
          name: 'Historic Years',
          desc: 'Fixed list: 1969, 1984, 1989, 1999, 2000, 2026, 2027, 2077, 2100.',
          explain: 'Landmark years from history, tech, and sci-fi: 1969 (Moon landing), 1984 (Orwell), 1989 (Fall of the Berlin Wall & the Web), 1999/2000 (Y2K millennium), 2026/2027 (present era), 2077 (cyberpunk lore), and 2100.',
          examples: '1969, 1984, 1989, 1999, 2000, 2026, 2027, 2077, 2100',
        },
        r20: {
          name: 'Cube Numbers',
          desc: 'Perfect cubes n³ from 125 upwards (from 1,000: Legendary).',
          explain: 'A perfect cube is an integer multiplied by itself three times (n × n × n) — the volume of a 3D cube (e.g. 5³ = 125, 10³ = 1,000). From 1,000 upwards, cubes spread far apart and become Legendary.',
          examples: '125 (5³), 216 (6³), 343 (7³), 729 (9³), 1,000 (10³), 1,728 (12³)',
        },
        r21: {
          name: 'Twin Halves',
          desc: 'From 6 digits with even length, first half equals second half.',
          explain: 'Split the number right down the middle and both halves are completely identical — a mirrored echo like "123" + "123" = 123,123. At 8+ digits, it upgrades to Legendary.',
          examples: '101,101, 123,123, 456,456, 12,341,234',
        },
        r22: {
          name: 'Pure Repdigits',
          desc: 'From 3 digits, every single digit is identical (e.g. 111, 5,555).',
          explain: 'Short for "repeated digits": every single digit across the entire number is the same. The higher the counter climbs, the rarer these pure sequences become.',
          examples: '111, 222, 999, 1,111, 5,555, 77,777',
        },
        r23: {
          name: 'Powers of Two',
          desc: 'Powers 2ⁿ from 128 upwards (128, 256, 512, 1,024, 2,048 …).',
          explain: 'The backbone of digital computing! Every power of two comes from doubling repeatedly (2ⁿ) — familiar from memory sizes (256 GB, 1,024 bytes = 1 KiB) and the classic puzzle game 2048.',
          examples: '128 (2⁷), 256 (2⁸), 512 (2⁹), 1,024 (2¹⁰), 2,048 (2¹¹), 4,096 (2¹²)',
        },
        r24: {
          name: 'Bit Limits',
          desc: 'Values 2ⁿ − 1 from 127 upwards (127, 255, 511, 1,023, 65,535 …).',
          explain: 'The maximum unsigned integer representable by n bits (all 1s in binary, e.g. 255 = 11111111₂). Famous limits include 127 (max 8-bit signed int), 255 (RGB channel max), and 65,535 (max 16-bit TCP/UDP port).',
          examples: '127, 255, 511, 1,023, 4,095, 32,767, 65,535',
        },
        r25: {
          name: 'Fibonacci Numbers',
          desc: 'Fibonacci sequence from 89 upwards (89, 144, 233, 377, 610 …).',
          explain: 'One of nature’s most celebrated sequences: each number is the exact sum of the two preceding ones (89 + 144 = 233, 144 + 233 = 377). It appears in sunflower spirals, pinecones, and shells.',
          examples: '89, 144, 233, 377, 610, 987, 1,597, 6,765',
        },
        r26: {
          name: 'Factorials',
          desc: 'Factorials n! from 120 upwards (120, 720, 5,040, 40,320 …).',
          explain: 'The factorial n! is the product of all whole numbers from 1 to n (e.g. 5! = 1×2×3×4×5 = 120). It counts the total ways to arrange n distinct items — and explodes in size!',
          examples: '120 (5!), 720 (6!), 5,040 (7!), 40,320 (8!), 362,880 (9!)',
        },
        r27: {
          name: 'Armstrong Numbers',
          desc: 'Narcissistic numbers from 153 upwards (153, 370, 371, 407, 1,634 …).',
          explain: 'Also called narcissistic numbers: raise each digit to the power of the total number of digits and sum them up, and you get the exact same number back! Example: 153 has 3 digits, and 1³ + 5³ + 3³ = 1 + 125 + 27 = 153.',
          examples: '153, 370, 371, 407, 1,634, 8,208, 9,474',
        },
        r28: {
          name: 'Perfect Numbers',
          desc: 'Mathematically perfect numbers: 28, 496, 8,128, 33,550,336.',
          explain: 'A number is mathematically "perfect" when it equals the exact sum of all its proper divisors (excluding itself). For 28, the divisors are 1, 2, 4, 7, and 14 — and 1 + 2 + 4 + 7 + 14 = 28! They are astoundingly rare: up to 30 million, only 6, 28, 496, and 8,128 exist.',
          examples: '28, 496, 8,128, 33,550,336',
        },
        r29: {
          name: 'Math Constants',
          desc: 'Digit prefixes of π, φ & e: 314, 1,618, 2,718, 3,141, 31,415, 27,182.',
          explain: 'Opening digit sequences of the three most famous constants in mathematics and physics: Pi (π ≈ 3.14159…), the Golden Ratio Phi (φ ≈ 1.61803…), and Euler’s number (e ≈ 2.71828…).',
          examples: '314 (π), 1,618 (φ), 2,718 (e), 3,141 (π), 27,182 (e), 31,415 (π)',
        },
        r30: {
          name: 'Calculator Words',
          desc: 'Classic upside-down words: 707 (LOL), 710 (OIL), 7,353 (ESEL), 38,317 (LIEBE), 77,345 (SHELL).',
          explain: 'A nostalgic school-day classic: flip these numbers 180° upside down on a 7-segment calculator screen and the digits spell recognizable words like LOL, OIL, ESEL, LIEBE, or SHELL.',
          examples: '707 (LOL), 710 (OIL), 7,353 (ESEL), 38,317 (LIEBE), 77,345 (SHELL)',
        },
        r31: {
          name: 'Special Vault Numbers',
          desc: 'Handpicked vault numbers: 1,337, 2,026, 4,242, 6,464, 9,001.',
          explain: 'ZeroToN’s curated vault of internet and cultural legends: 1,337 (Leetspeak "LEET"), 2,026 (ZeroToN’s launch year), 4,242 & 6,464 (double cult classics), and 9,001 ("It’s over 9000!").',
          examples: '1,337, 2,026, 4,242, 6,464, 9,001',
        },
      },
    },
  };

  let currentLang = 'en';

  /**
   * Reads optional ?lang=en or ?lang=de from URL query string (highest priority).
   */
  function getUrlLanguage(searchOverride) {
    try {
      const search =
        typeof searchOverride === 'string'
          ? searchOverride
          : typeof global !== 'undefined' && global.location && typeof global.location.search === 'string'
            ? global.location.search
            : '';
      if (!search) return null;
      if (typeof URLSearchParams === 'function') {
        const val = String(new URLSearchParams(search).get('lang') || '')
          .trim()
          .toLowerCase();
        if (val === 'de' || val === 'en') return val;
      } else {
        const m = search.match(/[?&]lang=([a-z]{2})(?:&|$)/i);
        if (m) {
          const val = m[1].toLowerCase();
          if (val === 'de' || val === 'en') return val;
        }
      }
    } catch (_err) {
      // ignore malformed URL
    }
    return null;
  }

  /**
   * Detects initial browser language strictly from the primary browser language:
   * - ONLY German browser locales (de, de-DE, de-AT, de-CH, ...) -> 'de'
   * - ALL other locales worldwide (en-US, fr-FR, pl-PL, nl-NL, es-ES, ja-JP, empty/unknown) -> 'en'
   */
  function detectBrowserLanguage(languagesOverride, primaryOverride) {
    let primary = '';
    const langsList =
      languagesOverride !== undefined
        ? languagesOverride
        : typeof navigator !== 'undefined' && Array.isArray(navigator.languages)
          ? navigator.languages
          : null;

    if (Array.isArray(langsList)) {
      for (let i = 0; i < langsList.length; i++) {
        const candidate = String(langsList[i] || '').trim();
        if (candidate) {
          primary = candidate;
          break;
        }
      }
    }

    if (!primary) {
      const fallbackNav =
        primaryOverride !== undefined
          ? primaryOverride
          : typeof navigator !== 'undefined'
            ? navigator.language || navigator.userLanguage || ''
            : '';
      primary = String(fallbackNav || '').trim();
    }

    if (/^de(?:$|[-_])/i.test(primary)) {
      return 'de';
    }
    return 'en';
  }

  function setLanguage(lang) {
    currentLang = lang === 'de' ? 'de' : 'en';
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = currentLang;
    }
    return currentLang;
  }

  function getLanguage() {
    return currentLang;
  }

  function t(path, langOverride) {
    const lang = langOverride || currentLang;
    const dict = translations[lang] || translations.en;
    const parts = path.split('.');
    let node = dict;
    for (let i = 0; i < parts.length; i++) {
      if (node && Object.prototype.hasOwnProperty.call(node, parts[i])) {
        node = node[parts[i]];
      } else {
        return path;
      }
    }
    return node;
  }

  // ---------------------------------------------------------------------------
  // Number to Words (German Long Scale & English Short Scale — supports up to 10^30)
  // ---------------------------------------------------------------------------

  const DE_ONES = [
    '',
    'eins',
    'zwei',
    'drei',
    'vier',
    'fünf',
    'sechs',
    'sieben',
    'acht',
    'neun',
    'zehn',
    'elf',
    'zwölf',
    'dreizehn',
    'vierzehn',
    'fünfzehn',
    'sechzehn',
    'siebzehn',
    'achtzehn',
    'neunzehn',
  ];

  const DE_TENS = [
    '',
    '',
    'zwanzig',
    'dreißig',
    'vierzig',
    'fünfzig',
    'sechzig',
    'siebzig',
    'achtzig',
    'neunzig',
  ];

  // German Long Scale groups for 10^(3 * idx), idx >= 2
  const DE_SCALES = [
    null,
    null,
    ['Million', 'Millionen'],
    ['Milliarde', 'Milliarden'],
    ['Billion', 'Billionen'],
    ['Billiarde', 'Billiarden'],
    ['Trillion', 'Trillionen'],
    ['Trilliarde', 'Trilliarden'],
    ['Quadrillion', 'Quadrillionen'],
    ['Quadrilliarde', 'Quadrilliarden'],
  ];

  const EN_ONES = [
    '',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];

  const EN_TENS = [
    '',
    '',
    'twenty',
    'thirty',
    'forty',
    'fifty',
    'sixty',
    'seventy',
    'eighty',
    'ninety',
  ];

  // English Short Scale groups for 10^(3 * idx)
  const EN_SCALES = [
    '',
    'thousand',
    'million',
    'billion',
    'trillion',
    'quadrillion',
    'quintillion',
    'sextillion',
    'septillion',
    'octillion',
  ];

  function chunkToGerman(n, mode) {
    // mode: 'standalone' (1 -> eins), 'thousand' (1 -> ein), 'scale' (1 -> eine, 101 -> einhunderteine)
    let out = '';
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;

    if (hundreds > 0) {
      out += (hundreds === 1 ? 'ein' : DE_ONES[hundreds]) + 'hundert';
    }

    if (rem > 0) {
      if (rem === 1) {
        if (mode === 'scale') out += 'eine';
        else if (mode === 'thousand') out += 'ein';
        else out += 'eins';
      } else if (rem < 20) {
        out += DE_ONES[rem];
      } else {
        const u = rem % 10;
        const t = Math.floor(rem / 10);
        if (u === 0) {
          out += DE_TENS[t];
        } else {
          out += (u === 1 ? 'ein' : DE_ONES[u]) + 'und' + DE_TENS[t];
        }
      }
    }

    return out;
  }

  function numberToGermanWords(bigVal) {
    if (bigVal === 0n) return 'null';

    const chunks = [];
    let cur = bigVal;
    while (cur > 0n) {
      chunks.push(Number(cur % 1000n));
      cur /= 1000n;
    }

    if (chunks.length > DE_SCALES.length) {
      return formatNumber(Number(bigVal), 'de');
    }

    const parts = [];
    for (let i = chunks.length - 1; i >= 2; i--) {
      const c = chunks[i];
      if (c === 0) continue;
      const [singular, plural] = DE_SCALES[i];
      if (c === 1) {
        parts.push('eine ' + singular);
      } else {
        parts.push(chunkToGerman(c, 'scale') + ' ' + plural);
      }
    }

    // Thousands + remainder (< 1,000,000) form one lowercase compound word in German
    const thousands = chunks[1] || 0;
    const underThousand = chunks[0] || 0;
    let tail = '';
    if (thousands > 0) {
      tail += chunkToGerman(thousands, 'thousand') + 'tausend';
    }
    if (underThousand > 0) {
      tail += chunkToGerman(underThousand, 'standalone');
    }
    if (tail) {
      parts.push(tail);
    }

    return parts.join(' ');
  }

  function chunkToEnglish(n) {
    const parts = [];
    const hundreds = Math.floor(n / 100);
    const rem = n % 100;

    if (hundreds > 0) {
      parts.push(EN_ONES[hundreds] + ' hundred');
    }
    if (rem > 0) {
      if (rem < 20) {
        parts.push(EN_ONES[rem]);
      } else {
        const u = rem % 10;
        const t = Math.floor(rem / 10);
        parts.push(u === 0 ? EN_TENS[t] : EN_TENS[t] + '-' + EN_ONES[u]);
      }
    }
    return parts.join(' ');
  }

  function numberToEnglishWords(bigVal) {
    if (bigVal === 0n) return 'zero';

    const chunks = [];
    let cur = bigVal;
    while (cur > 0n) {
      chunks.push(Number(cur % 1000n));
      cur /= 1000n;
    }

    if (chunks.length > EN_SCALES.length) {
      return formatNumber(Number(bigVal), 'en');
    }

    const parts = [];
    for (let i = chunks.length - 1; i >= 0; i--) {
      const c = chunks[i];
      if (c === 0) continue;
      const chunkText = chunkToEnglish(c);
      const scale = EN_SCALES[i];
      parts.push(scale ? chunkText + ' ' + scale : chunkText);
    }

    return parts.join(' ');
  }

  function numberToWords(value, langOverride) {
    const lang = langOverride || currentLang;
    let bigVal;
    try {
      if (typeof value === 'bigint') {
        bigVal = value < 0n ? 0n : value;
      } else {
        const num = Math.floor(Number(value) || 0);
        bigVal = BigInt(Math.max(0, num));
      }
    } catch (_err) {
      return '';
    }
    return lang === 'de' ? numberToGermanWords(bigVal) : numberToEnglishWords(bigVal);
  }

  function formatNumber(value, langOverride) {
    const lang = langOverride || currentLang;
    const locale = lang === 'de' ? 'de-DE' : 'en-US';
    return new Intl.NumberFormat(locale).format(Number(value) || 0);
  }

  function formatTime(isoString, langOverride) {
    if (!isoString) return '';
    const lang = langOverride || currentLang;
    const locale = lang === 'de' ? 'de-DE' : 'en-US';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);
  }

  const I18n = {
    translations,
    getUrlLanguage,
    detectBrowserLanguage,
    setLanguage,
    getLanguage,
    t,
    formatNumber,
    numberToWords,
    formatTime,
  };

  global.ZeroToN = global.ZeroToN || {};
  global.ZeroToN.I18n = I18n;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = I18n;
  }
})(typeof window !== 'undefined' ? window : globalThis);
