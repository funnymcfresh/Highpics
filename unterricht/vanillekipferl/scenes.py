# -*- coding: utf-8 -*-
"""Drehbuch für das Erklärvideo „Vanillekipferl“.

Jede Szene hat:
  kind      – welche Animation gezeichnet wird (siehe render.html)
  step      – Schrittnummer (None = keine Schrittanzeige)
  lines     – gesprochene Sätze (jeder Satz wird einzeln vertont und als Untertitel gezeigt)
  cards     – Texteinblendungen; "at" = Index des Satzes, ab dem die Karte erscheint
  say       – optional: abweichende Aussprache für die Sprachausgabe (gleicher Index wie lines)
"""

SCENES = [
    {
        "kind": "intro", "step": None,
        "lines": [
            "Hallo und herzlich willkommen in der Winterbackstube!",
            "Draußen ist es kalt – und was passt da besser als ein Klassiker aus der Weihnachtsbäckerei?",
            "Heute backen wir zusammen Vanillekipferl.",
            "Sie sehen einfach aus. Aber damit sie wirklich gelingen, musst du auf ein paar Dinge achten.",
            "Also: Genau hinschauen und gut zuhören!",
        ],
        "cards": [],
    },
    {
        "kind": "ingredients", "step": None,
        "lines": [
            "Für ungefähr 40 Kipferl brauchst du folgende Zutaten:",
            "250 Gramm Mehl,",
            "100 Gramm gemahlene Mandeln,",
            "80 Gramm Zucker,",
            "1 Päckchen Vanillezucker,",
            "1 Prise Salz,",
            "200 Gramm kalte Butter",
            "und 2 Eigelb.",
            "Und zum Wälzen am Ende: 50 Gramm Puderzucker und noch einmal 2 Päckchen Vanillezucker.",
        ],
        "say": {
            1: "Zweihundertfünfzig Gramm Mehl,",
            2: "Hundert Gramm gemahlene Mandeln,",
            3: "Achtzig Gramm Zucker,",
            4: "Ein Päckchen Vanillezucker,",
            5: "Eine Prise Salz,",
            6: "Zweihundert Gramm kalte Butter",
            7: "und zwei Eigelb.",
            8: "Und zum Wälzen am Ende: fünfzig Gramm Puderzucker und noch einmal zwei Päckchen Vanillezucker.",
            0: "Für ungefähr vierzig Kipferl brauchst du folgende Zutaten:",
        },
        "list": [
            ("250 g", "Mehl", 1), ("100 g", "gemahlene Mandeln", 2), ("80 g", "Zucker", 3),
            ("1 Päckchen", "Vanillezucker", 4), ("1 Prise", "Salz", 5), ("200 g", "kalte Butter", 6),
            ("2", "Eigelb (von 2 Eiern)", 7),
        ],
        "list2": [("50 g", "Puderzucker", 8), ("2 Päckchen", "Vanillezucker", 8)],
        "cards": [],
    },
    {
        "kind": "tools", "step": None,
        "lines": [
            "Außerdem legst du dir folgende Dinge bereit:",
            "eine Küchenwaage,",
            "eine große Rührschüssel,",
            "ein Messer und ein Schneidebrett,",
            "Frischhaltefolie,",
            "ein Backblech mit Backpapier,",
            "einen flachen Teller,",
            "Topflappen",
            "und ein Kuchengitter.",
        ],
        "list": [
            ("", "Küchenwaage", 1), ("", "große Rührschüssel", 2), ("", "Messer und Schneidebrett", 3),
            ("", "Frischhaltefolie", 4), ("", "Backblech mit Backpapier", 5), ("", "flacher Teller", 6),
            ("", "Topflappen", 7), ("", "Kuchengitter", 8),
        ],
        "cards": [],
    },
    {
        "kind": "prep", "step": 1,
        "lines": [
            "Bevor es losgeht, wäschst du dir gründlich die Hände.",
            "Dann wiegst du alle Zutaten ab.",
            "Die Butter nimmst du erst ganz zum Schluss aus dem Kühlschrank – sie muss nämlich richtig kalt sein.",
            "Schneide sie mit dem Messer in kleine Würfel.",
        ],
        "cards": [("200 g kalte Butter", 2), ("in kleine Würfel schneiden", 3)],
    },
    {
        "kind": "dry", "step": 2,
        "lines": [
            "Jetzt kommen Mehl, gemahlene Mandeln, Zucker, Vanillezucker und die Prise Salz in die Rührschüssel.",
            "Das Ganze vermischst du kurz mit den Händen.",
        ],
        "cards": [("250 g Mehl", 0), ("100 g gemahlene Mandeln", 0), ("80 g Zucker", 0),
                  ("1 Päckchen Vanillezucker", 0), ("1 Prise Salz", 0)],
    },
    {
        "kind": "eggs", "step": 3,
        "lines": [
            "Nun trennst du die zwei Eier.",
            "Das Eiweiß brauchen wir heute nicht. Du kannst es zum Beispiel für Makronen aufheben.",
            "Die beiden Eigelb gibst du zusammen mit den Butterwürfeln zu den trockenen Zutaten.",
        ],
        "cards": [("2 Eigelb", 2), ("200 g Butterwürfel", 2)],
    },
    {
        "kind": "knead", "step": 4,
        "lines": [
            "Und jetzt wird geknetet!",
            "Verknete alles mit den Händen zügig zu einem glatten Teig.",
            "Aber Achtung: Knete nicht zu lange, sonst wird die Butter warm und der Teig klebt.",
        ],
        "cards": [("zügig kneten", 1), ("⚠ nicht zu lange!", 2)],
    },
    {
        "kind": "fridge", "step": 5,
        "lines": [
            "Forme den Teig zu einer Kugel, wickle ihn in Frischhaltefolie ein und lege ihn für 30 Minuten in den Kühlschrank.",
            "Das ist wichtig, denn nur ein kalter Teig lässt sich später gut formen.",
        ],
        "say": {0: "Forme den Teig zu einer Kugel, wickle ihn in Frischhaltefolie ein und lege ihn für dreißig Minuten in den Kühlschrank."},
        "cards": [("30 Minuten", 0), ("Kühlschrank", 0)],
    },
    {
        "kind": "oven", "step": 6,
        "lines": [
            "Kurz bevor die Ruhezeit vorbei ist, heizt du den Backofen auf 175 Grad Ober- und Unterhitze vor.",
            "Das Backblech belegst du mit Backpapier.",
        ],
        "say": {0: "Kurz bevor die Ruhezeit vorbei ist, heizt du den Backofen auf hundertfünfundsiebzig Grad Ober- und Unterhitze vor."},
        "cards": [("175 °C", 0), ("Ober-/Unterhitze", 0), ("Backpapier", 1)],
    },
    {
        "kind": "rolls", "step": 7,
        "lines": [
            "Jetzt teilst du den Teig in 4 Stücke.",
            "Jedes Stück rollst du auf der Arbeitsfläche zu einer langen Rolle – etwa so dick wie ein Daumen.",
            "Von dieser Rolle schneidest du ungefähr 2 Zentimeter breite Stücke ab.",
        ],
        "say": {0: "Jetzt teilst du den Teig in vier Stücke.",
                2: "Von dieser Rolle schneidest du ungefähr zwei Zentimeter breite Stücke ab."},
        "cards": [("4 Stücke", 0), ("so dick wie ein Daumen", 1), ("ca. 2 cm breit", 2)],
    },
    {
        "kind": "shape", "step": 8,
        "lines": [
            "Jetzt kommt der kniffligste Teil!",
            "Roll jedes Stück zwischen den Handflächen zu einer kleinen Wurst, etwa 6 Zentimeter lang.",
            "Die Enden sollen dabei etwas dünner sein als die Mitte.",
            "Dann biegst du die Wurst vorsichtig zu einem Hörnchen – wie ein kleiner Halbmond.",
            "Leg die Kipferl mit etwas Abstand auf das Backblech.",
        ],
        "say": {1: "Roll jedes Stück zwischen den Handflächen zu einer kleinen Wurst, etwa sechs Zentimeter lang."},
        "cards": [("ca. 6 cm lang", 1), ("Enden dünner", 2), ("Hörnchen biegen", 3), ("mit Abstand legen", 4)],
    },
    {
        "kind": "bake", "step": 9,
        "lines": [
            "Ab in den Ofen damit!",
            "Auf der mittleren Schiene backen die Kipferl 10 bis 12 Minuten.",
            "Bleib in der Nähe: Sie sind fertig, wenn die Spitzen leicht goldgelb sind.",
            "Werden sie braun, sind sie zu lange drin.",
        ],
        "say": {1: "Auf der mittleren Schiene backen die Kipferl zehn bis zwölf Minuten."},
        "cards": [("mittlere Schiene", 1), ("10–12 Minuten", 1), ("Spitzen leicht goldgelb", 2)],
    },
    {
        "kind": "sugar", "step": 10,
        "lines": [
            "Während die Kipferl backen, mischst du auf dem flachen Teller den Puderzucker mit den zwei Päckchen Vanillezucker.",
        ],
        "cards": [("50 g Puderzucker", 0), ("2 Päckchen Vanillezucker", 0)],
    },
    {
        "kind": "roll_sugar", "step": 11,
        "lines": [
            "Nimm das Blech aus dem Ofen. Vorsicht, heiß! Benutze Topflappen.",
            "Lass die Kipferl etwa 2 Minuten abkühlen.",
            "Dann wälzt du sie noch warm ganz vorsichtig im Zuckergemisch.",
            "Warum noch warm? Weil der Zucker dann besser haften bleibt.",
            "Aber sei behutsam, denn warme Kipferl brechen leicht.",
        ],
        "say": {1: "Lass die Kipferl etwa zwei Minuten abkühlen."},
        "cards": [("Topflappen!", 0), ("ca. 2 Minuten abkühlen", 1), ("noch warm wälzen", 2), ("vorsichtig – brechen leicht", 4)],
    },
    {
        "kind": "finish", "step": 12,
        "lines": [
            "Zum Schluss lässt du die Kipferl auf dem Kuchengitter vollständig auskühlen.",
            "In einer Blechdose bleiben sie mehrere Wochen frisch und lecker.",
            "Und fertig sind deine Vanillekipferl!",
            "Viel Spaß beim Nachbacken – und eine schöne Winterzeit!",
        ],
        "cards": [("vollständig auskühlen", 0), ("in einer Blechdose aufbewahren", 1)],
    },
]
