/* Sachverhalte für S21. A: erste Stufe, C: zweite Stufe, je [trifft zu, trifft nicht zu] als ganzer Satz (ohne Punkt);
   und: Fortsetzung nach „… und“/„… oder“. Zahlen und Aufgabentexte stehen in texts.json (sach.<name>, frage.<name>). */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  LA.s21 = {
    cafe: { namen: ['T', 'Z'], legende: ['Tee', 'Zucker'], A: ['Der Gast bestellt Tee', 'Der Gast bestellt Kaffee'], C: ['Der Gast nimmt Zucker', 'Der Gast nimmt keinen Zucker'], und: ['nimmt Zucker', 'nimmt keinen Zucker'] },
    verein: { namen: ['J', 'W'], legende: ['jugendlich', 'Wettkampf'], A: ['Das Mitglied ist jugendlich', 'Das Mitglied ist erwachsen'], C: ['Das Mitglied nimmt an Wettkämpfen teil', 'Das Mitglied nimmt nicht an Wettkämpfen teil'], und: ['nimmt an Wettkämpfen teil', 'nimmt nicht an Wettkämpfen teil'] },
    samen: { namen: ['S', 'K'], legende: ['Sonnenblume', 'keimt'], A: ['Der Samen ist von einer Sonnenblume', 'Der Samen ist von einer Mohnblume'], C: ['Der Samen keimt', 'Der Samen keimt nicht'], und: ['keimt', 'keimt nicht'] },
    quiz: { namen: ['S', 'R'], legende: ['Sportfrage', 'richtig beantwortet'], A: ['Die Frage ist eine Sportfrage', 'Die Frage ist eine Musikfrage'], C: ['Die Frage wird richtig beantwortet', 'Die Frage wird falsch beantwortet'], und: ['wird richtig beantwortet', 'wird falsch beantwortet'] },
    urne: { namen: ['A', 'B'], legende: ['erste Kugel rot', 'zweite Kugel rot'], A: ['Die erste Kugel ist rot', 'Die erste Kugel ist blau'], C: ['Die zweite Kugel ist rot', 'Die zweite Kugel ist blau'], und: ['die zweite Kugel ist rot', 'die zweite Kugel ist blau'] }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
