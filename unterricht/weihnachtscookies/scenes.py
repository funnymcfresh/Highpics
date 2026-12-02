# -*- coding: utf-8 -*-
"""Drehbuch „Weihnachtscookies“ (Influencer-Fassung).

lines  – gesprochene Sätze = Untertitel (Reihenfolge und Wörter müssen zur Sprachaufnahme passen)
tags   – ElevenLabs-Regieanweisungen je Satzindex (werden nur vorangestellt, nicht angezeigt)
cards  – Texteinblendungen (Text, ab Satzindex)
"""

SCENES = [
    {"kind": "intro", "step": None, "tags": {0: "[excited]", 2: "[playful]"},
     "lines": [
         "Stopp! Bevor du weiterscrollst: Das hier sind die besten Weihnachtscookies, die du je gegessen hast. Kein Witz.",
         "Außen crunchy, innen soft, und das Ganze in einer halben Stunde. Klingt zu gut? Ist aber so.",
         "Also: Schürze an, Handy weg – na gut, Handy bleibt, sonst siehst du mich ja nicht. Let's go!",
     ], "cards": []},
    {"kind": "ingredients", "step": None, "tags": {0: "[upbeat]", 10: "[playful]"},
     "lines": [
         "Das brauchst du für ungefähr 20 Cookies – schreib mit:",
         "125 Gramm weiche Butter. Weich! Nicht geschmolzen, nicht steinhart aus dem Kühlschrank.",
         "100 Gramm braunen Zucker – der macht das Karamell-Feeling.",
         "50 Gramm weißen Zucker,",
         "1 Päckchen Vanillezucker,",
         "1 Ei,",
         "200 Gramm Mehl,",
         "einen halben Teelöffel Backpulver,",
         "1 Teelöffel Zimt – weil Weihnachten, ganz klar,",
         "1 Prise Salz, der geheime Gamechanger,",
         "und 100 Gramm Schokotropfen. Oder mehr. Ich sag's keinem.",
     ],
     "list": [("125 g", "weiche Butter", 1), ("100 g", "brauner Zucker", 2), ("50 g", "weißer Zucker", 3),
              ("1 Päckchen", "Vanillezucker", 4), ("1", "Ei", 5), ("200 g", "Mehl", 6), ("½ TL", "Backpulver", 7),
              ("1 TL", "Zimt", 8), ("1 Prise", "Salz", 9), ("100 g", "Schokotropfen", 10)],
     "cards": []},
    {"kind": "tools", "step": None, "tags": {0: "[upbeat]"},
     "lines": [
         "Dein Equipment: Küchenwaage, Rührschüssel, Handrührgerät, ein Esslöffel, Backblech mit Backpapier, Topflappen und ein Kuchengitter.",
         "Fertig ist das Setup.",
     ],
     "list": [("", "Küchenwaage", 0), ("", "Rührschüssel", 0), ("", "Handrührgerät", 0), ("", "Esslöffel", 0),
              ("", "Backblech mit Backpapier", 0), ("", "Topflappen", 0), ("", "Kuchengitter", 0)],
     "cards": []},
    {"kind": "oven", "step": 1, "tags": {0: "[confidently]"},
     "lines": [
         "Pro-Tipp Nummer eins, und den vergessen echt alle: Ofen zuerst an! 180 Grad, Ober- und Unterhitze.",
         "Dann ist er nämlich heiß, wenn dein Teig ready ist. Backpapier aufs Blech – done.",
     ], "cards": [("180 °C", 0), ("Ober-/Unterhitze", 0), ("Backpapier", 1)]},
    {"kind": "cream", "step": 2, "tags": {0: "[excited]"},
     "lines": [
         "Jetzt wird's real: Butter, brauner Zucker, weißer Zucker und Vanillezucker in die Schüssel.",
         "Mixer an und etwa 2 Minuten rühren, bis das Ganze hell und richtig schön cremig ist.",
         "Schau dir diese Textur an – absolut satisfying.",
     ], "cards": [("ca. 2 Minuten", 1), ("hell und cremig", 1)]},
    {"kind": "egg", "step": 3, "tags": {0: "[casually]"},
     "lines": ["Ei rein, kurz unterrühren. Easy."],
     "cards": [("1 Ei", 0), ("kurz unterrühren", 0)]},
    {"kind": "flour", "step": 4, "tags": {0: "[dramatically]", 2: "[seriously]"},
     "lines": [
         "Und jetzt kommt der Moment, an dem die meisten ihre Cookies ruinieren. Pass auf!",
         "Mehl, Backpulver, Zimt und Salz dazu – und dann nur ganz kurz rühren.",
         "Sobald kein Mehl mehr zu sehen ist: Stopp! Finger weg vom Mixer!",
         "Wer hier zu lange rührt, bekommt Cookies hart wie Ziegelsteine. Und das will wirklich niemand.",
     ], "cards": [("200 g Mehl · ½ TL Backpulver", 1), ("1 TL Zimt · 1 Prise Salz", 1), ("⚠ nur kurz rühren!", 2)]},
    {"kind": "choc", "step": 5, "tags": {0: "[happy]"},
     "lines": ["Jetzt mein Lieblingsteil: die Schokolade! Die hebst du mit dem Löffel unter. Mixer hat Feierabend."],
     "cards": [("100 g Schokotropfen", 0), ("mit dem Löffel unterheben", 0)]},
    {"kind": "portion", "step": 6, "tags": {0: "[upbeat]", 1: "[seriously]", 2: "[laughs softly]", 3: "[upbeat]"},
     "lines": [
         "Mit dem Esslöffel walnussgroße Portionen abstechen, kurz zu Kugeln rollen und aufs Blech.",
         "Und ganz wichtig: Abstand halten! So ungefähr 5 Zentimeter. Die Dinger laufen im Ofen auseinander – sonst hast du am Ende einen einzigen Riesen-Cookie.",
         "Wobei … eigentlich auch nicht schlecht.",
         "Noch leicht flach drücken – perfekt.",
     ], "cards": [("walnussgroß", 0), ("ca. 5 cm Abstand", 1), ("leicht flach drücken", 3)]},
    {"kind": "bake", "step": 7, "tags": {0: "[excited]", 1: "[conspiratorially]", 2: "[warmly]"},
     "lines": [
         "Ab in den Ofen, 10 bis 12 Minuten.",
         "Jetzt kommt der Trick der Profis: Raus damit, wenn der Rand goldbraun ist, die Mitte aber noch weich aussieht.",
         "Ich weiß, das fühlt sich falsch an. Vertrau mir! Die werden beim Abkühlen fest – und genau so werden sie innen schön soft.",
     ], "cards": [("10–12 Minuten", 0), ("Rand goldbraun", 1), ("Mitte noch weich", 1)]},
    {"kind": "cool", "step": 8, "tags": {0: "[dramatically]", 1: "[upbeat]"},
     "lines": [
         "Topflappen an und Blech raus. Jetzt brauchst du starke Nerven: 5 Minuten auf dem Blech liegen lassen! Wenn du sie sofort anfasst, zerbröseln sie dir.",
         "Danach ab aufs Kuchengitter und komplett auskühlen lassen.",
     ], "cards": [("Topflappen!", 0), ("5 Minuten auf dem Blech", 0), ("dann aufs Kuchengitter", 1)]},
    {"kind": "outro", "step": None, "tags": {0: "[playful]", 1: "[excited]"},
     "lines": [
         "In einer Keksdose halten sie eine Woche. Theoretisch. Bei mir haben sie es noch nie über den zweiten Tag geschafft.",
         "Wenn du sie nachbackst, sag mir, wie sie geworden sind! Frohe Weihnachten – und bis zum nächsten Mal in der Winterbackstube!",
     ], "cards": []},
]


def tts_prompt(sc):
    parts = []
    for i, line in enumerate(sc["lines"]):
        tag = sc.get("tags", {}).get(i)
        parts.append((tag + " " if tag else "") + line)
    return " ".join(parts)


if __name__ == "__main__":
    import json
    print(json.dumps([tts_prompt(s) for s in SCENES], ensure_ascii=False, indent=1))
    print(sum(len(tts_prompt(s)) for s in SCENES), "Zeichen")
