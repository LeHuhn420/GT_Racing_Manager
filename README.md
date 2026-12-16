# GT Racing Manager

Ein Browser-Rennmanager-Spiel: Du führst ein GT-Team mit einem oder mehreren Autos.
Statt Lootboxen entwickelst du gezielt Motor, Aerodynamik, Fahrwerk, Getriebe,
Bremsen und Elektronik – und triffst live im Rennen die strategischen Entscheidungen.

## Projektstand

- [x] Startbildschirm / Hauptmenü (`index.html`) im Pixel-Art-Stil
- [ ] Neues Spiel: Team gründen
- [ ] Garage / Werkstatt (Upgrade-System)
- [ ] Rennen
- [ ] Spielstand speichern & laden
- [ ] Einstellungen

## Lokal starten

Reines HTML/CSS/JavaScript, kein Build nötig:

```powershell
python -m http.server 5500
```

Dann im Browser `http://localhost:5500` öffnen.

## Struktur

```
index.html      Startbildschirm (Hauptmenü)
css/style.css   Styles des Startbildschirms
js/main.js      Pixel-Landschaft (Canvas), Pixel-Schrift, Menülogik
```
