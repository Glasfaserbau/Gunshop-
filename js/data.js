/* Beispieldaten – durch echten Produktkatalog ersetzen (z. B. via JSON/API aus dem Shopsystem). */

const ICONS = {
  rifle: '<svg viewBox="0 0 200 60"><path d="M4 30h22l4-6h70l6-4h44l2 4h30l12 3v5l-12 2h-34l-4 4h-20l-6 3h-14l-8 10-14 2-2-6 6-8h-18l-4 6H44l-10-6-26-1-4-4z"/><rect x="104" y="12" width="40" height="7" rx="3"/><rect x="112" y="8" width="6" height="6"/><rect x="130" y="8" width="6" height="6"/></svg>',
  pistol: '<svg viewBox="0 0 200 140"><path d="M20 20h150l6 6v18l-6 4H92l-6 10-10 2 4 4-6 6h-8l2-12h-12l-14 60-34-2 2-14 18-46-8-6V26z"/><rect x="170" y="26" width="10" height="6" rx="2"/></svg>',
  shotgun: '<svg viewBox="0 0 200 60"><path d="M2 32l22-2 10-6h44l4-4h112v6H86l-2 6h20l2 4h-24l-8 14-12 2-2-6 6-10H42l-12 8-26-2z"/><rect x="86" y="27" width="110" height="3"/></svg>',
  scope: '<svg viewBox="0 0 200 70"><path d="M6 22h26l8-8h14v42H40l-8-8H6z"/><rect x="54" y="26" width="86" height="18" rx="4"/><path d="M140 14h14l8 8h32v26h-32l-8 8h-14z"/><rect x="88" y="12" width="14" height="14" rx="2"/><rect x="104" y="30" width="14" height="10" rx="2"/></svg>',
  ammo: '<svg viewBox="0 0 200 120"><g><path d="M30 110V50c0-14 6-30 12-40 6 10 12 26 12 40v60z"/><rect x="28" y="104" width="28" height="8" rx="2"/></g><g><path d="M74 110V50c0-14 6-30 12-40 6 10 12 26 12 40v60z"/><rect x="72" y="104" width="28" height="8" rx="2"/></g><g><path d="M118 110V50c0-14 6-30 12-40 6 10 12 26 12 40v60z"/><rect x="116" y="104" width="28" height="8" rx="2"/></g><g><path d="M162 110V50c0-14 6-30 12-40 6 10 12 26 12 40v60z" opacity=".7"/></g></svg>',
  knife: '<svg viewBox="0 0 200 60"><path d="M8 30c30-18 70-22 104-20v26H60c-20 0-40-2-52-6z"/><rect x="112" y="18" width="10" height="24" rx="2"/><path d="M122 22h64c8 0 10 6 10 8s-2 8-10 8h-64z"/></svg>',
  binocular: '<svg viewBox="0 0 200 130"><rect x="30" y="20" width="56" height="96" rx="18"/><rect x="114" y="20" width="56" height="96" rx="18"/><rect x="82" y="40" width="36" height="22" rx="6"/><rect x="92" y="10" width="16" height="30" rx="4"/></svg>',
  case: '<svg viewBox="0 0 200 100"><rect x="10" y="24" width="180" height="66" rx="10"/><path d="M76 24v-8a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v8h-10v-6H86v6z"/><rect x="36" y="48" width="14" height="10" rx="2" fill="rgba(0,0,0,.25)"/><rect x="150" y="48" width="14" height="10" rx="2" fill="rgba(0,0,0,.25)"/></svg>',
  ear: '<svg viewBox="0 0 200 130"><path d="M40 70a60 60 0 0 1 120 0" fill="none" stroke="#fff" stroke-width="12"/><rect x="18" y="60" width="44" height="62" rx="18"/><rect x="138" y="60" width="44" height="62" rx="18"/></svg>'
};

const GRAD = {
  jagd: 'linear-gradient(135deg,#3d4a2a,#1d2414)',
  sport: 'linear-gradient(135deg,#2c3440,#12161c)',
  optik: 'linear-gradient(135deg,#253645,#0e171f)',
  munition: 'linear-gradient(135deg,#6b4a1e,#2a1c0b)',
  zubehoer: 'linear-gradient(135deg,#4a3b36,#1c1614)',
  ordonnanz: 'linear-gradient(135deg,#7a1f1f,#2a0b0b)'
};

const CATEGORIES = [
  { id:'jagd', name:'Jagd', desc:'Repetierer, Kipplauf, Flinten', icon:'🦌' },
  { id:'sport', name:'Sport', desc:'Pistolen, Matchgewehre', icon:'🎯' },
  { id:'ordonnanz', name:'Ordonnanz', desc:'Stgw, Pistolen, Sammler', icon:'✚' },
  { id:'optik', name:'Optik', desc:'Zielfernrohre, Ferngläser', icon:'🔭' },
  { id:'munition', name:'Munition', desc:'Büchse, Flinte, Pistole', icon:'⦿' },
  { id:'zubehoer', name:'Zubehör', desc:'Koffer, Gehörschutz, Messer', icon:'🧰' }
];

/* legal: frei | vertrag (schriftlicher Vertrag nach Art. 11 WG) | wes (Waffenerwerbsschein) | ab (Ausnahmebewilligung) | mun (Munition – Ausweis + Berechtigungsnachweis) */
const PRODUCTS = [
  { id:1,  name:'Precision Hunter Repetierbüchse', brand:'Sako', cat:'jagd', type:'rifle', cal:'.308 Win', price:2490, old:null, rating:4.9, reviews:42, stock:4, legal:'wes', isNew:true, pop:98,
    specs:{ Lauflänge:'57 cm', Gewicht:'3.2 kg', Magazin:'5 Schuss', Abzug:'Einstellbar 1–2 kg', Gewinde:'M15x1' } },
  { id:2,  name:'T3x Lite Stainless', brand:'Tikka', cat:'jagd', type:'rifle', cal:'.30-06', price:1390, old:1590, rating:4.8, reviews:87, stock:9, legal:'wes', pop:95,
    specs:{ Lauflänge:'57 cm', Gewicht:'2.9 kg', Magazin:'3 Schuss', Schaft:'Synthetik' } },
  { id:3,  name:'Bergstutzen Kipplauf', brand:'Blaser', cat:'jagd', type:'rifle', cal:'7x65R', price:4890, old:null, rating:5.0, reviews:12, stock:1, legal:'wes', pop:70,
    specs:{ Lauflänge:'60 cm', Gewicht:'2.6 kg', Holzklasse:'4', System:'Kipplauf' } },
  { id:4,  name:'Bockflinte Sporting 12/76', brand:'Beretta', cat:'jagd', type:'shotgun', cal:'12/76', price:2790, old:3190, rating:4.7, reviews:31, stock:3, legal:'wes', pop:80,
    specs:{ Lauflänge:'76 cm', Gewicht:'3.4 kg', Chokes:'5 Wechselchokes', Abzug:'Single selektiv' } },
  { id:5,  name:'P320 X-Five Match', brand:'Sig Sauer', cat:'sport', type:'pistol', cal:'9mm Luger', price:1490, old:null, rating:4.8, reviews:64, stock:6, legal:'wes', isNew:true, pop:92,
    specs:{ Lauflänge:'5"', Gewicht:'1.2 kg', Magazin:'17 Schuss', Visierung:'Optic-Ready' } },
  { id:6,  name:'Glock 17 Gen5', brand:'Glock', cat:'sport', type:'pistol', cal:'9mm Luger', price:790, old:null, rating:4.7, reviews:210, stock:14, legal:'wes', pop:99,
    specs:{ Lauflänge:'114 mm', Gewicht:'705 g', Magazin:'17 Schuss', Abzug:'Safe Action' } },
  { id:7,  name:'Sportpistole SP .22 LR', brand:'Walther', cat:'sport', type:'pistol', cal:'.22 LR', price:1690, old:1890, rating:4.6, reviews:18, stock:2, legal:'wes', pop:60,
    specs:{ Lauflänge:'6"', Gewicht:'1.1 kg', Griff:'Anatomisch R', Disziplin:'ISSF 25 m' } },
  { id:8,  name:'Stgw 90 Ziviles Halbautomat', brand:'SIG', cat:'ordonnanz', type:'rifle', cal:'5.6mm GP90', price:2950, old:null, rating:4.9, reviews:55, stock:2, legal:'ab', pop:88,
    specs:{ Lauflänge:'528 mm', Gewicht:'4.1 kg', System:'Halbautomat', Hinweis:'Ausnahmebewilligung Art. 28c WG' } },
  { id:9,  name:'Karabiner K31 – Sammlerzustand', brand:'W+F Bern', cat:'ordonnanz', type:'rifle', cal:'7.5x55 Swiss', price:690, old:null, rating:4.8, reviews:40, stock:5, legal:'wes', pop:75,
    specs:{ Baujahr:'1942', Zustand:'Sehr gut', Lauf:'Spiegelblank', Nummerngleich:'Ja' } },
  { id:10, name:'Z8i 2.3–18x56 P', brand:'Swarovski', cat:'optik', type:'scope', cal:'–', price:3190, old:null, rating:5.0, reviews:29, stock:3, legal:'frei', pop:85,
    specs:{ Vergrösserung:'2.3–18x', Objektiv:'56 mm', Absehen:'4A-I', Tubus:'30 mm' } },
  { id:11, name:'Amplus 6 2.5–15x50i', brand:'Leica', cat:'optik', type:'scope', cal:'–', price:1390, old:1590, rating:4.8, reviews:44, stock:7, legal:'frei', pop:82,
    specs:{ Vergrösserung:'2.5–15x', Objektiv:'50 mm', Absehen:'L-4a', Tubus:'30 mm' } },
  { id:12, name:'Fernglas EL Range 10x42', brand:'Swarovski', cat:'optik', type:'binocular', cal:'–', price:3290, old:null, rating:4.9, reviews:21, stock:2, legal:'frei', isNew:true, pop:65,
    specs:{ Vergrösserung:'10x', Objektiv:'42 mm', Messbereich:'10–1375 m', Gewicht:'930 g' } },
  { id:13, name:'GP11 Ordonnanzmunition (480 Stk.)', brand:'RUAG', cat:'munition', type:'ammo', cal:'7.5x55 Swiss', price:360, old:null, rating:4.9, reviews:130, stock:40, legal:'mun', pop:90,
    specs:{ Geschoss:'FMJ 11.3 g', Verpackung:'480 Schuss', Einsatz:'Feldschiessen / Training' } },
  { id:14, name:'Evolution Jagdmunition (20 Stk.)', brand:'RWS', cat:'munition', type:'ammo', cal:'.308 Win', price:79, old:89, rating:4.8, reviews:95, stock:60, legal:'mun', pop:86,
    specs:{ Geschoss:'11.9 g Teilzerleger', V0:'800 m/s', Verpackung:'20 Schuss' } },
  { id:15, name:'Pistolenmunition FMJ (50 Stk.)', brand:'Geco', cat:'munition', type:'ammo', cal:'9mm Luger', price:22, old:null, rating:4.6, reviews:310, stock:200, legal:'mun', pop:97,
    specs:{ Geschoss:'124 gr FMJ', Verpackung:'50 Schuss', Einsatz:'Training' } },
  { id:16, name:'GP90 Munition (500 Stk.)', brand:'RUAG', cat:'munition', type:'ammo', cal:'5.6mm GP90', price:390, old:null, rating:4.8, reviews:76, stock:25, legal:'mun', pop:84,
    specs:{ Geschoss:'FMJ 4.1 g', Verpackung:'500 Schuss', Einsatz:'Obligatorisch / Feldschiessen' } },
  { id:17, name:'Flintenpatronen Trap 24 g (25 Stk.)', brand:'Fiocchi', cat:'munition', type:'ammo', cal:'12/70', price:12, old:null, rating:4.5, reviews:58, stock:80, legal:'mun', pop:68,
    specs:{ Schrot:'7.5 / 2.4 mm', Vorlage:'24 g', Verpackung:'25 Stk.' } },
  { id:18, name:'Waffenkoffer Hardcase 130 cm', brand:'Peli', cat:'zubehoer', type:'case', cal:'–', price:390, old:null, rating:4.9, reviews:66, stock:8, legal:'frei', pop:72,
    specs:{ Länge:'130 cm', Schutzklasse:'IP67', Rollen:'Ja', Schloss:'TSA-kompatibel' } },
  { id:19, name:'Aktiver Gehörschutz Sport', brand:'Peltor', cat:'zubehoer', type:'ear', cal:'–', price:149, old:179, rating:4.7, reviews:140, stock:22, legal:'frei', pop:88,
    specs:{ Dämmung:'SNR 26 dB', Batterie:'2x AAA', Anschluss:'3.5 mm AUX' } },
  { id:20, name:'Jagdmesser Feststehend', brand:'Victorinox', cat:'zubehoer', type:'knife', cal:'–', price:119, old:null, rating:4.8, reviews:73, stock:15, legal:'frei', isNew:true, pop:74,
    specs:{ Klinge:'11 cm, rostfrei', Griff:'Nussbaum', Scheide:'Leder' } },
  { id:21, name:'Repetierbüchse Linksschaft', brand:'Mauser', cat:'jagd', type:'rifle', cal:'8x57 IS', price:1990, old:null, rating:4.6, reviews:9, stock:0, legal:'wes', pop:40,
    specs:{ Lauflänge:'56 cm', Gewicht:'3.1 kg', Schaft:'Nussbaum links' } },
  { id:22, name:'Luftgewehr Match 10 m', brand:'Feinwerkbau', cat:'sport', type:'rifle', cal:'4.5 mm', price:2890, old:null, rating:4.9, reviews:15, stock:2, legal:'vertrag', pop:58,
    specs:{ Energie:'< 7.5 J', Gewicht:'5.0 kg', Disziplin:'ISSF 10 m', System:'Pressluft' } }
];

const LEGAL_INFO = {
  frei:    { label:'Frei', cls:'frei', text:'Frei verkäuflich ab 18 Jahren.' },
  vertrag: { label:'Schriftl. Vertrag', cls:'vertrag', text:'Erwerb mit schriftlichem Vertrag und amtlichem Ausweis (Art. 11 WG).' },
  wes:     { label:'WES', cls:'wes', text:'Waffenerwerbsschein (WES) erforderlich. Original-WES muss vor Auslieferung bei uns vorliegen.' },
  ab:      { label:'Ausnahmebew.', cls:'ab', text:'Ausnahmebewilligung des Kantons erforderlich (z. B. Art. 28c WG).' },
  mun:     { label:'Munition', cls:'vertrag', text:'Munition: amtlicher Ausweis und Nachweis der Erwerbsberechtigung für die entsprechende Waffe.' }
};

const BRANDS = ['Sako','Tikka','Blaser','Beretta','Sig Sauer','Glock','Walther','Swarovski','Leica','RWS','RUAG','Victorinox','Peltor','Feinwerkbau','Mauser','Fiocchi','Peli','Geco'];

/* Öffnungszeiten – Platzhalter: [Wochentag 0=So] => [[von,bis],...] in Minuten */
const HOURS = { 0:[], 1:[], 2:[[540,720],[810,1110]], 3:[[540,720],[810,1110]], 4:[[540,720],[810,1110]], 5:[[540,720],[810,1110]], 6:[[540,960]] };
