/* Bauplan der Probe: je Gruppe acht Plätze. Ein Platz nennt das Thema und die Übungen [App, Übung, Gewicht].
   Die Gewichte folgen der Häufigkeit in den Pflichtteilen 2006/07 bis 2026/27 (metadaten/mathewettbewerb.json im Container, dort auch geprüft).
   Ein Platz mit mehreren Themen zieht zuerst das Thema. Stufe = Stufe der eingebundenen App. */
(typeof globalThis !== 'undefined' ? globalThis : this).PROBE_PLAN = {
  // Stufe 1 = Gruppe C (Hauptschulbereich)
  1: { stufe: 1, plaetze: [
    [['rechnen', 1, [['s1_rechnen', 'dezimal', 15], ['s1_rechnen', 'vorrang', 7], ['s1_rechnen', 'negativ', 7], ['s1_rechnen', 'brueche', 4]]]],
    [['groessen', 1, [['s9_groessen', 'umwandeln', 8], ['s9_groessen', 'ergaenzen', 3], ['s9_groessen', 'zeit', 3], ['s9_groessen', 'runden', 3], ['s9_groessen', 'vergleichen', 1]]]],
    [['prozent', 1, [['s2_prozent', 'prozentwert', 11], ['s2_prozent', 'prozentsatz', 7], ['s2_prozent', 'grundwert', 4]]]],
    [['anteile', 1, [['s2_prozent', 'anteil', 12], ['s2_prozent', 'bruchteil', 2]]]],
    [['zuordnungen', 1, [['s3_zuordnungen', 'proportional', 15], ['s3_zuordnungen', 'tabelle', 3]]]],
    [['flaechen', 1, [['s8_flaechen', 'rechteck', 8], ['s8_flaechen', 'zusammen', 10], ['s8_flaechen', 'koerper', 9], ['s8_flaechen', 'dreieck', 2]]]],
    [['winkel', 6, [['s4_winkel', 'geraden', 3], ['s4_winkel', 'dreiecke', 3], ['s4_winkel', 'vierecke', 6]]], ['dreiecke', 4, [['s11_dreiecke', 'planfigur', 6], ['s11_dreiecke', 'schritt', 8]]]],
    [['daten', 5, [['s10_daten', 'saeulen', 3], ['s10_daten', 'verlauf', 4], ['s10_daten', 'mittelwert', 3]]], ['symmetrie', 2, [['s5_symmetrie', 'achsen', 3], ['s5_symmetrie', 'auswahl', 2]]], ['terme', 2, [['s6_terme', 'einsetzen', 2], ['s6_terme', 'folgen', 2]]]]
  ] },
  // Stufe 2 = Gruppe B (Realschulbereich)
  2: { stufe: 2, plaetze: [
    [['rechnen', 1, [['s1_rechnen', 'dezimal', 8], ['s1_rechnen', 'vorrang', 6], ['s1_rechnen', 'negativ', 5], ['s1_rechnen', 'brueche', 7], ['s1_rechnen', 'vergleich', 2]]]],
    [['prozent', 1, [['s2_prozent', 'prozentwert', 15], ['s2_prozent', 'prozentsatz', 3], ['s2_prozent', 'grundwert', 3], ['s2_prozent', 'anteil', 5]]]],
    [['zuordnungen', 1, [['s3_zuordnungen', 'proportional', 15], ['s3_zuordnungen', 'antiproportional', 3], ['s3_zuordnungen', 'tabelle', 2], ['s3_zuordnungen', 'tempo', 3]]]],
    [['winkel', 1, [['s4_winkel', 'geraden', 7], ['s4_winkel', 'dreiecke', 9], ['s4_winkel', 'vierecke', 2], ['s4_winkel', 'kombi', 2]]]],
    [['dreiecke', 1, [['s11_dreiecke', 'planfigur', 8], ['s11_dreiecke', 'schritt', 9], ['s11_dreiecke', 'moeglich', 2]]]],
    [['terme', 1, [['s6_terme', 'einsetzen', 15], ['s6_terme', 'rueckwaerts', 11], ['s6_terme', 'folgen', 3]]]],
    [['flaechen', 1, [['s8_flaechen', 'rechteck', 5], ['s8_flaechen', 'dreieck', 5], ['s8_flaechen', 'zusammen', 6], ['s8_flaechen', 'koerper', 7]]]],
    [['daten', 6, [['s10_daten', 'saeulen', 2], ['s10_daten', 'verlauf', 8], ['s10_daten', 'mittelwert', 2]]], ['symmetrie', 4, [['s5_symmetrie', 'auswahl', 9], ['s5_symmetrie', 'achsen', 2]]], ['groessen', 2, [['s9_groessen', 'zeit', 3], ['s9_groessen', 'vergleichen', 1]]]]
  ] },
  // Stufe 3 = Gruppe A (Gymnasialbereich)
  3: { stufe: 3, plaetze: [
    [['rechnen', 1, [['s1_rechnen', 'vorrang', 4], ['s1_rechnen', 'negativ', 3], ['s1_rechnen', 'brueche', 7], ['s1_rechnen', 'komma', 1], ['s1_rechnen', 'dezimal', 1]]]],
    [['prozent', 1, [['s2_prozent', 'prozentwert', 12], ['s2_prozent', 'prozentsatz', 17], ['s2_prozent', 'grundwert', 11]]]],
    [['zuordnungen', 1, [['s3_zuordnungen', 'antiproportional', 13], ['s3_zuordnungen', 'tabelle', 11], ['s3_zuordnungen', 'proportional', 9], ['s3_zuordnungen', 'verhaeltnis', 2], ['s3_zuordnungen', 'tempo', 1]]]],
    [['winkel', 1, [['s4_winkel', 'geraden', 7], ['s4_winkel', 'dreiecke', 5], ['s4_winkel', 'kombi', 11]]]],
    [['symmetrie', 1, [['s5_symmetrie', 'auswahl', 15], ['s5_symmetrie', 'muster', 2]]]],
    [['terme', 1, [['s6_terme', 'einsetzen', 9], ['s6_terme', 'rueckwaerts', 8], ['s6_terme', 'aufstellen', 2], ['s6_terme', 'figur', 8]]]],
    [['wahrscheinlichkeit', 1, [['s7_wahrscheinlichkeit', 'gegen', 6], ['s7_wahrscheinlichkeit', 'zweimal', 7], ['s7_wahrscheinlichkeit', 'ohne', 10]]]],
    [['flaechen', 15, [['s8_flaechen', 'dreieck', 3], ['s8_flaechen', 'zusammen', 5], ['s8_flaechen', 'koordinaten', 5], ['s8_flaechen', 'koerper', 2]]], ['daten', 3, [['s10_daten', 'zuordnen', 3]]], ['dreiecke', 1, [['s11_dreiecke', 'moeglich', 1]]]]
  ] }
};
