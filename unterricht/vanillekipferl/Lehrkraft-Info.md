# Vanillekipferl – Erklärvideo für die Vorgangsbeschreibung

**Video:** `Vanillekipferl_Erklaervideo.mp4` (5:33 Min., 1280×720, mit Sprecher und Untertiteln)

## Aufbau des Videos

| Zeit | Inhalt | Texteinblendung |
|---|---|---|
| 0:00 | Begrüßung, Thema „Winterbackstube“ | Titel |
| 0:32 | **Zutaten** | vollständige Zutatenliste mit Mengen |
| 1:08 | **Arbeitsmittel** | Liste aller Utensilien |
| 1:33 – 5:33 | Schritte 1–12 | Schrittnummer, Mengen, Temperatur, Zeiten, Hinweise |

Im Video wird bewusst locker und mündlich gesprochen („du“, „jetzt“, „und dann“, Ausrufe, Rückfragen).
Die Schülerinnen und Schüler müssen den Text also selbst in die sachliche Form einer
Vorgangsbeschreibung bringen (Präsens, „man“ oder Passiv, sinnvolle Gliederung, abwechslungsreiche Satzanfänge).
Die eingeblendeten Schrittnummern geben die Reihenfolge vor, ohne die Formulierungen vorwegzunehmen.

**Der Anspruch des Rezepts liegt in:** zwei Ruhe- bzw. Wartezeiten, dem Formen (Rolle → Stücke → Hörnchen),
der richtigen Reihenfolge (Ofen vorheizen *während* der Kühlzeit, Zucker mischen *während* des Backens)
und den Begründungen (kalte Butter, warm wälzen, vorsichtig sein).

## Zutaten (für ca. 40 Stück)

- 250 g Mehl
- 100 g gemahlene Mandeln
- 80 g Zucker
- 1 Päckchen Vanillezucker
- 1 Prise Salz
- 200 g kalte Butter
- 2 Eigelb

Zum Wälzen: 50 g Puderzucker und 2 Päckchen Vanillezucker

**Arbeitsmittel:** Küchenwaage, große Rührschüssel, Messer und Schneidebrett, Frischhaltefolie,
Backblech mit Backpapier, flacher Teller, Topflappen, Kuchengitter

## Musterlösung (Arbeitsschritte)

1. Zuerst wäscht man sich gründlich die Hände und wiegt alle Zutaten ab. Die Butter wird erst zum Schluss
   aus dem Kühlschrank genommen, weil sie kalt sein muss, und mit dem Messer in kleine Würfel geschnitten.
2. Anschließend gibt man Mehl, gemahlene Mandeln, Zucker, Vanillezucker und Salz in die Rührschüssel und vermischt alles kurz.
3. Danach trennt man die zwei Eier. Die Eigelbe werden zusammen mit den Butterwürfeln zu den trockenen Zutaten gegeben.
4. Nun verknetet man alles mit den Händen zügig zu einem glatten Teig. Man sollte nicht zu lange kneten, da sonst die Butter warm wird und der Teig klebt.
5. Der Teig wird zu einer Kugel geformt, in Frischhaltefolie gewickelt und 30 Minuten in den Kühlschrank gelegt, damit er sich später gut formen lässt.
6. Kurz vor Ende der Ruhezeit heizt man den Backofen auf 175 °C Ober-/Unterhitze vor und legt das Backblech mit Backpapier aus.
7. Dann teilt man den Teig in vier Stücke, rollt jedes Stück zu einer daumendicken Rolle und schneidet davon etwa 2 cm breite Stücke ab.
8. Jedes Stück wird zwischen den Handflächen zu einer etwa 6 cm langen Rolle geformt, deren Enden dünner sind als die Mitte. Diese biegt man vorsichtig zu einem Hörnchen und legt die Kipferl mit etwas Abstand auf das Blech.
9. Die Kipferl werden auf der mittleren Schiene 10 bis 12 Minuten gebacken, bis die Spitzen leicht goldgelb sind.
10. Währenddessen mischt man auf einem flachen Teller den Puderzucker mit den zwei Päckchen Vanillezucker.
11. Das Blech wird mit Topflappen aus dem Ofen genommen. Nach etwa zwei Minuten wälzt man die noch warmen Kipferl vorsichtig im Zuckergemisch, weil der Zucker dann besser haftet. Dabei muss man behutsam sein, da warme Kipferl leicht brechen.
12. Zum Schluss lässt man die Kipferl auf dem Kuchengitter vollständig auskühlen und bewahrt sie in einer Blechdose auf.

## Video neu erzeugen (optional)

Voraussetzungen: Python 3, Node.js mit Playwright, ffmpeg, `espeak-ng` mit MBROLA-Stimme `de6`.

```bash
python3 build_audio.py build          # Sprachspur + Zeitplan
node render.js build video Vanillekipferl_Erklaervideo.mp4
```

Texte und Einblendungen stehen in `scenes.py`, die Animationen in `render.html`.
