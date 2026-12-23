/* Sachverhalte für S27. A, B: erstes und zweites Merkmal, je [trifft zu, trifft nicht zu] als Fortsetzung von
   „Die Person …“ (Einzahl); k: dasselbe in der Mehrzahl für „40 % …“. Einleitungen und Zahlen stehen in texts.json. */
(function (g) {
  'use strict';
  const LA = g.LA = g.LA || {};
  LA.s27 = {
    schule: { namen: ['B', 'F'], legende: ['kommt mit dem Bus', 'frühstückt zu Hause'], A: ['kommt mit dem Bus', 'kommt nicht mit dem Bus'], B: ['frühstückt zu Hause', 'frühstückt nicht zu Hause'], k: ['kommen mit dem Bus', 'frühstücken zu Hause'] },
    musik: { namen: ['I', 'V'], legende: ['spielt ein Instrument', 'ist im Sportverein'], A: ['spielt ein Instrument', 'spielt kein Instrument'], B: ['ist im Sportverein', 'ist nicht im Sportverein'], k: ['spielen ein Instrument', 'sind im Sportverein'] },
    kino: { namen: ['O', 'P'], legende: ['hat online gebucht', 'kauft Popcorn'], A: ['hat online gebucht', 'hat nicht online gebucht'], B: ['kauft Popcorn', 'kauft kein Popcorn'], k: ['haben online gebucht', 'kaufen Popcorn'] },
    buecherei: { namen: ['M', 'H'], legende: ['ist minderjährig', 'leiht Hörbücher'], A: ['ist minderjährig', 'ist volljährig'], B: ['leiht Hörbücher', 'leiht keine Hörbücher'], k: ['sind minderjährig', 'leihen Hörbücher'] }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
