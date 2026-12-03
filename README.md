# Gunshop Schweiz – Redesign

Moderner, responsiver Shop-Prototyp (HTML/CSS/Vanilla JS, ohne Build-Schritt).
Einfach `index.html` im Browser öffnen (ZIP vorher komplett entpacken, damit `css/` und `js/` daneben liegen).

**Schnelltest:** `gunshop-demo.html` enthält alles in einer Datei und funktioniert per Doppelklick überall.
Nach Änderungen an `index.html`, `css/` oder `js/` muss die Datei neu erzeugt werden.

## Features
- **Neues Design**: dunkler Hero mit animiertem Zielfernrohr, Marken-Laufband, Dark/Light-Mode
- **Altersverifikation 18+** beim ersten Besuch
- **Shop mit Filtern**: Kategorie, Kaliber, rechtlicher Status (Frei / Vertrag / WES / Ausnahmebewilligung), Preis, Lager, Aktionen + Sortierung
- **Rechts-Badges** an jedem Produkt (WES-Pflicht etc.) und Hinweise im Warenkorb
- **Schnellansicht** mit Specs und „Passt dazu“ (z. B. passende Munition)
- **Warenkorb-Drawer** mit Gratisversand-Fortschritt, Gutscheincodes (`WILLKOMMEN10`, `JAGD26`) und Checkout (TWINT, Karte, Rechnung …)
- **Merkliste** (teilbar) und **Produktvergleich** (bis 3 Artikel)
- **Command-Suche** (`/` oder `Ctrl/Cmd+K`) mit Tastatur-Navigation
- **Kaliber-Finder**: 3 Fragen → Kaliber- und Produktempfehlung
- **Services**: Schiessstand-Reservation mit Zeitfenstern, Büchsenmacher-Auftrag, WES-Check-Assistent, Ankauf/Eintausch
- **Ballistik-Rechner** mit Flugbahn-Diagramm und MRAD-Korrekturen
- **Live „Jetzt geöffnet“**-Anzeige nach Öffnungszeiten

## Anpassen
- Produkte, Marken, Öffnungszeiten: `js/data.js` (aktuell **Beispieldaten**)
- Farben/Fonts: CSS-Variablen oben in `css/style.css`
- Adresse/Telefon: Platzhalter im Footer von `index.html`

> Rechtliche Hinweise sind vereinfacht und ohne Gewähr – vor dem Livegang prüfen lassen.
> Bestellungen/Formulare sind Demos (kein Backend).
