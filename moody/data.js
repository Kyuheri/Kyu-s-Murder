/* Moody Crow – static data: texts, questions, mood wheel */

const UI = {
  en:{
    hello:"How are you doing today?",
    emotionTitle:"Emotion analysis", emotionDesc:"Name what you feel and observe it closely",
    behaviourTitle:"Behaviour analysis", behaviourDesc:"Walk through the chain that led to a behaviour",
    emotionShort:"Emotion", behaviourShort:"Behaviour",
    past:"Past entries", noEntries:"No entries yet. Your saved analyses will show up here.",
    today:"Today", yesterday:"Yesterday",
    todayFeel:"Today I feel", cards:"Cards", wheel:"Wheel", search:"Find a feeling…",
    specific:"or pick something more specific", results:"Results for", noMatch:"No matching feeling", nothing:"Nothing logged yet",
    whole:"Whole", zoom:"Zoom", tip:"Tap a word to log it · pinch with two fingers to zoom", intensity:"Intensity",
    observe:"Observe & describe", chain:"Chain analysis",
    write:"Write here…", save:"Save entry", saved:"Entry saved", done:"Done", export:"Export .txt",
    del:"Delete", delConfirm:"Tap again to delete", deleted:"Entry deleted",
    savedNative:"Saved to Documents/MoodyCrow on this phone", savedWeb:"Saved in the app on this device",
    settings:"Settings", appearance:"Appearance", light:"☀︎ Light", dark:"☾ Dark", language:"Language", questions:"Questions",
    sortOn:"Done", sortOff:"Reorder", hintNormal:"Switch off what you don't need. Your own questions stay until you delete them.",
    hintSort:"Use the arrows to move questions up or down.", custom:"custom", addOwn:"Add your own question",
    newQ:"e.g. What do I need right now?", newHint:"Hint (optional)", addBtn:"+ Add question",
    allOff:"All questions are switched off — turn some on in Settings.",
    storage:"Your entries",
    storageNative:"Entries are .txt files in Documents/MoodyCrow on this phone. Nothing leaves your device. On a new phone or after reinstalling, use “Import entries” and pick the .txt files from that folder.",
    storageWeb:"Entries are stored only in this app on this device. Nothing is sent anywhere. Export them now and then as a backup.",
    exportAll:"Export all entries", importAll:"Import entries", importedN:"{n} entries imported", importNone:"No new entries found", importFailed:"Import failed: ", savedDocs:"Saved to Documents/MoodyCrow", privacy:"Privacy policy", exported:"Exported", nothingToExport:"No entries yet",
    emptyForm:"Write something or log an emotion first",
    txtEmotion:"EMOTION ANALYSIS", txtBehaviour:"BEHAVIOUR ANALYSIS", txtEmotions:"Emotions logged",
    txtNone:"(none)", txtNoAnswer:"(no answer)",
    fileEmotion:"emotion-analysis", fileBehaviour:"behaviour-analysis", locale:"en-GB"
  },
  de:{
    hello:"Wie geht's dir heute?",
    emotionTitle:"Emotionsanalyse", emotionDesc:"Gefühle benennen und genau beobachten",
    behaviourTitle:"Verhaltensanalyse", behaviourDesc:"Die Kette hinter einem Verhalten durchgehen",
    emotionShort:"Emotion", behaviourShort:"Verhalten",
    past:"Frühere Einträge", noEntries:"Noch keine Einträge. Gespeicherte Analysen erscheinen hier.",
    today:"Heute", yesterday:"Gestern",
    todayFeel:"Heute fühle ich mich", cards:"Karten", wheel:"Rad", search:"Gefühl suchen…",
    specific:"oder etwas Genaueres wählen", results:"Ergebnisse für", noMatch:"Kein passendes Gefühl", nothing:"Noch nichts ausgewählt",
    whole:"Ganz", zoom:"Zoom", tip:"Tippe auf ein Wort zum Auswählen · mit zwei Fingern zoomen", intensity:"Intensität",
    observe:"Beobachten & beschreiben", chain:"Kettenanalyse",
    write:"Hier schreiben…", save:"Eintrag speichern", saved:"Eintrag gespeichert", done:"Fertig", export:"Als .txt exportieren",
    del:"Löschen", delConfirm:"Nochmal tippen zum Löschen", deleted:"Eintrag gelöscht",
    savedNative:"Gespeichert unter Dokumente/MoodyCrow auf diesem Handy", savedWeb:"In der App auf diesem Gerät gespeichert",
    settings:"Einstellungen", appearance:"Darstellung", light:"☀︎ Hell", dark:"☾ Dunkel", language:"Sprache", questions:"Fragen",
    sortOn:"Fertig", sortOff:"Sortieren", hintNormal:"Schalte aus, was du nicht brauchst. Eigene Fragen bleiben, bis du sie löschst.",
    hintSort:"Verschiebe die Fragen mit den Pfeilen nach oben oder unten.", custom:"eigene", addOwn:"Eigene Frage hinzufügen",
    newQ:"z. B. Was brauche ich gerade?", newHint:"Hinweis (optional)", addBtn:"+ Frage hinzufügen",
    allOff:"Alle Fragen sind ausgeschaltet – aktiviere welche in den Einstellungen.",
    storage:"Deine Einträge",
    storageNative:"Einträge sind .txt-Dateien unter Dokumente/MoodyCrow auf diesem Handy. Nichts verlässt dein Gerät. Auf einem neuen Handy oder nach einer Neuinstallation: „Einträge importieren“ und die .txt-Dateien aus diesem Ordner auswählen.",
    storageWeb:"Einträge werden nur in dieser App auf diesem Gerät gespeichert und nirgendwohin gesendet. Exportiere sie ab und zu als Sicherung.",
    exportAll:"Alle Einträge exportieren", importAll:"Einträge importieren", importedN:"{n} Einträge importiert", importNone:"Keine neuen Einträge gefunden", importFailed:"Import fehlgeschlagen: ", savedDocs:"Gespeichert unter Dokumente/MoodyCrow", privacy:"Datenschutzerklärung", exported:"Exportiert", nothingToExport:"Noch keine Einträge",
    emptyForm:"Schreib erst etwas oder wähle ein Gefühl aus",
    txtEmotion:"EMOTIONSANALYSE", txtBehaviour:"VERHALTENSANALYSE", txtEmotions:"Gefühle",
    txtNone:"(keine)", txtNoAnswer:"(keine Antwort)",
    fileEmotion:"emotionsanalyse", fileBehaviour:"verhaltensanalyse", locale:"de-DE"
  }
};

/* Built-in questions per form. ids must stay stable (settings refer to them). */
const DEFAULT_QUESTIONS = {
  emotion:{
    d1:{en:["Prompting event","What happened right before the emotion? Who, what, when, where."],
        de:["Auslösendes Ereignis","Was ist direkt vor dem Gefühl passiert? Wer, was, wann, wo?"]},
    d2:{en:["Interpretations","What thoughts, beliefs or assumptions did I have about the situation?"],
        de:["Interpretationen","Welche Gedanken, Bewertungen oder Annahmen hatte ich zur Situation?"]},
    d3:{en:["Vulnerability factors","What made me more vulnerable? Sleep, food, illness, stress, earlier events."],
        de:["Verletzlichkeitsfaktoren","Was hat mich anfälliger gemacht? Schlaf, Essen, Krankheit, Stress, frühere Ereignisse."]},
    d4:{en:["Body sensations","What did I notice in my body? Tension, heat, heartbeat, breathing."],
        de:["Körperempfindungen","Was habe ich im Körper bemerkt? Anspannung, Hitze, Herzschlag, Atmung."]},
    d5:{en:["Body language","What were my face, posture and voice like?"],
        de:["Körpersprache","Wie waren mein Gesichtsausdruck, meine Haltung und meine Stimme?"]},
    d6:{en:["Action urges","What did I feel like doing or saying?"],
        de:["Handlungsimpulse","Was hätte ich am liebsten getan oder gesagt?"]},
    d7:{en:["What I did or said","What did I actually do?"],
        de:["Was ich getan oder gesagt habe","Was habe ich tatsächlich getan?"]},
    d8:{en:["Aftereffects","How did the emotion affect me afterwards? Thoughts, other emotions, body, behaviour."],
        de:["Nachwirkungen","Wie hat mich das Gefühl danach beeinflusst? Gedanken, andere Gefühle, Körper, Verhalten."]}
  },
  behaviour:{
    b1:{en:["Problem behaviour","What exactly did I do, say, think or feel? Describe it as specifically as possible."],
        de:["Problemverhalten","Was genau habe ich getan, gesagt, gedacht oder gefühlt? So konkret wie möglich."]},
    b2:{en:["Prompting event","What happened right before, that started the chain?"],
        de:["Auslösendes Ereignis","Was ist direkt davor passiert und hat die Kette gestartet?"]},
    b3:{en:["Vulnerability factors","What made me more vulnerable? Sleep, food, illness, substances, stress, earlier events."],
        de:["Verletzlichkeitsfaktoren","Was hat mich anfälliger gemacht? Schlaf, Essen, Krankheit, Substanzen, Stress, frühere Ereignisse."]},
    b4:{en:["Links in the chain","Step by step: thoughts, feelings, body sensations and actions between the prompting event and the behaviour."],
        de:["Glieder der Kette","Schritt für Schritt: Gedanken, Gefühle, Körperempfindungen und Handlungen zwischen Auslöser und Verhalten."]},
    b5:{en:["Consequences","What happened afterwards? Short and long term, for me and for others."],
        de:["Konsequenzen","Was ist danach passiert? Kurz- und langfristig, für mich und für andere."]},
    b6:{en:["Skillful alternatives","At which links could I have used a skill, and which one?"],
        de:["Geschickte Alternativen","An welchen Stellen der Kette hätte ich welchen Skill einsetzen können?"]},
    b7:{en:["Prevention","How can I lower my vulnerability or avoid the prompting event next time?"],
        de:["Vorbeugung","Wie kann ich meine Verletzlichkeit senken oder den Auslöser beim nächsten Mal vermeiden?"]},
    b8:{en:["Repair","What can I do to repair harm or make things right?"],
        de:["Wiedergutmachung","Was kann ich tun, um Schaden wiedergutzumachen?"]}
  }
};

/* Mood wheel: 8 families based on the basic emotions of DBT emotion regulation.
   Own word selection (not copied from any published wheel). Internal keys are English; DE gives the German words.
   Order: clockwise from 12 o'clock. */
const WHEEL = [
  ["Happiness",{"Content":["Grateful","Serene"],"Cheerful":["Exuberant","Silly"],"Proud":["Self-assured","Validated"],"Enthusiastic":["Inspired","Energised"]}],
  ["Love",{"Tender":["In love","Attached"],"Connected":["Trusting","Belonging"],"Caring":["Compassionate","Protective"]}],
  ["Sadness",{"Lonely":["Left out","Abandoned"],"Grieving":["Longing","Wistful"],"Low":["Hopeless","Empty"],"Disappointed":["Let down","Disillusioned"]}],
  ["Fear",{"Nervous":["Tense","Shaky"],"Worried":["Brooding","Pessimistic"],"Panicked":["Frozen","Frantic"],"Overwhelmed":["Helpless","Defenceless"]}],
  ["Anger",{"Annoyed":["Impatient","Touchy"],"Frustrated":["Blocked","Powerless"],"Enraged":["Raging","Hostile"]}],
  ["Disgust",{"Disgusted":["Nauseous","Shuddering"],"Contemptuous":["Superior","Dismissive"]}],
  ["Envy & Jealousy",{"Envious":["Overlooked","Bitter"],"Jealous":["Possessive","Suspicious"],"Unsettled":["Threatened","Clingy"]}],
  ["Shame & Guilt",{"Ashamed":["Exposed","Embarrassed"],"Inadequate":["Flawed","Small"],"Guilty":["Remorseful","Responsible"]}]
];

const DE = {
  "Happiness":"Freude","Content":"Zufrieden","Grateful":"Dankbar","Serene":"Gelassen","Cheerful":"Fröhlich","Exuberant":"Ausgelassen",
  "Silly":"Albern","Proud":"Stolz","Self-assured":"Selbstbewusst","Validated":"Bestätigt","Enthusiastic":"Begeistert",
  "Inspired":"Inspiriert","Energised":"Voller Energie",
  "Love":"Liebe","Tender":"Zärtlich","In love":"Verliebt","Attached":"Anhänglich","Connected":"Verbunden","Trusting":"Vertrauensvoll",
  "Belonging":"Zugehörig","Caring":"Fürsorglich","Compassionate":"Mitfühlend","Protective":"Beschützend",
  "Sadness":"Traurigkeit","Lonely":"Einsam","Left out":"Ausgeschlossen","Abandoned":"Verlassen","Grieving":"Trauernd",
  "Longing":"Sehnsüchtig","Wistful":"Wehmütig","Low":"Niedergeschlagen","Hopeless":"Hoffnungslos","Empty":"Leer",
  "Disappointed":"Enttäuscht","Let down":"Im Stich gelassen","Disillusioned":"Ernüchtert",
  "Fear":"Angst","Nervous":"Nervös","Tense":"Angespannt","Shaky":"Zittrig","Worried":"Besorgt","Brooding":"Grübelnd",
  "Pessimistic":"Pessimistisch","Panicked":"Panisch","Frozen":"Erstarrt","Frantic":"Kopflos","Overwhelmed":"Überfordert",
  "Helpless":"Hilflos","Defenceless":"Ausgeliefert",
  "Anger":"Wut","Annoyed":"Genervt","Impatient":"Ungeduldig","Touchy":"Dünnhäutig","Frustrated":"Frustriert","Blocked":"Blockiert",
  "Powerless":"Machtlos","Enraged":"Zornig","Raging":"Rasend","Hostile":"Feindselig",
  "Disgust":"Ekel","Disgusted":"Angewidert","Nauseous":"Übel","Shuddering":"Schaudernd","Contemptuous":"Verächtlich",
  "Superior":"Überlegen","Dismissive":"Abweisend",
  "Envy & Jealousy":"Neid & Eifersucht","Envious":"Neidisch","Overlooked":"Zurückgesetzt","Bitter":"Verbittert",
  "Jealous":"Eifersüchtig","Possessive":"Besitzergreifend","Suspicious":"Misstrauisch","Unsettled":"Verunsichert",
  "Threatened":"Bedroht","Clingy":"Klammernd",
  "Shame & Guilt":"Scham & Schuld","Ashamed":"Beschämt","Exposed":"Bloßgestellt","Embarrassed":"Verlegen",
  "Inadequate":"Unzulänglich","Flawed":"Fehlerhaft","Small":"Klein","Guilty":"Schuldig","Remorseful":"Reuevoll",
  "Responsible":"Verantwortlich"
};

/* Colours per family: [core, middle ring, outer ring] */
const TONES = [45,330,212,262,2,85,300,20].map(h => [`hsl(${h},62%,76%)`, `hsl(${h},70%,91%)`, `hsl(${h},58%,83%)`]);
