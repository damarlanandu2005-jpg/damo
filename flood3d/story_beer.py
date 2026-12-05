# spoken words written out so the aligner can read them
T = """In eighteen fourteen, a giant wave tore through the streets of London.
But it wasn't water.
It was beer. And it killed people.
Inside one brewery stood a wooden tank, twenty two feet tall.
It held about three and a half thousand barrels of dark beer.
One afternoon, a clerk named George Crick saw that an iron ring had slipped off the tank.
He wasn't worried. Rings slipped like that two or three times a year.
His boss said, It's nothing. Write a note. We'll fix it later.
About an hour later
the tank exploded.
The blast broke open more containers nearby.
Hundreds of thousands of litres of beer smashed through the brewery wall.
It crushed houses and filled people's homes.
Some had no time to escape.
Eight people died. All of them were women and children.
The inquiry called it an accident.
But the brewery had a problem. It had already paid tax on all that lost beer.
So Parliament helped them get that money back.
Families lost their homes. They lost their loved ones.
But at least the brewery got its tax money back.
Sometimes, the real damage isn't measured by what you lose
It's measured by who gets paid back.""".split("\n")
LINES = [(f"L{i+1:02d}", t, "n", "") for i, t in enumerate(T)]
RESPELL = {"litres": "liters", "crick": "crick"}
GAP = 0.30
