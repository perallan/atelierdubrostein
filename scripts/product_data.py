"""Supplier-confirmed sample data, Tech Pack - Per.xlsx, Sheet1, 7 Dec 2026.

Source email: Gmail message 1a24f0824f11a514, thread 1a22d2f49c051fe2.
Keep panel compositions separate; these are not whole-garment percentages.
The worksheet says room temperature; Per Allan clarified 30 °C on 7 Dec 2026.
Follow-up email 1a24f3c40e60ee2f confirms max 30 °C, normal/gentle cycle,
no bleach/tumble drying/ironing and hanging air drying for both garments.
Professional cleaning is not recommended by Jab. Per Allan chose explicit
no dry cleaning wording and a crossed-circle symbol on 7 Dec 2026.
Pad technical ratings and ADB sizes remain pending.
"""
ORIGIN_NAME = 'Kina'  # Confirmed by Per Allan, 7 Dec 2026.
ORIGIN_LABEL = 'Made in China'
TECH_SOURCE = 'Produsentens tekniske ark, 7. desember 2026. Opplysningene gjelder prøvene; endringer før produksjon oppgis separat.'
CARE_STEPS = [
    'Vask ved maks 30 °C, med normalt eller skånsomt program. Bruk vaskepose.',
    'Ikke bløtlegg.',
    'Bruk et mildt, nøytralt vaskemiddel. Ikke bruk blekemiddel, tøymykner eller andre tilsetninger.',
    'Ikke bruk tørketrommel. Heng plagget til lufttørking.',
    'Ikke stryk.',
    'Oppbevar plagget hengende når det er tørt; produsenten fraråder bretting.',
    'Skal ikke renses. Bruk håndvask eller maskinvask.',
]
CARE_PENDING = 'Endelig etikettutforming og ADB-størrelsesmerking gjenstår før produksjon.'
CARE_LABEL_LINES = [
    'Maks 30 °C. Normalt eller skånsomt program.',
    'Bruk vaskepose. Ikke bløtlegg.',
    'Mildt, nøytralt vaskemiddel.',
    'Ingen bleking, tøymykner eller andre tilsetninger.',
    'Ingen tørketrommel. Heng til lufttørking.',
    'Ikke stryk. Oppbevares hengende, ikke brettet.',
    'Skal ikke renses.',
]
CARE_ANSWER = ' '.join(CARE_STEPS) + ' Vaskelappen er fortsatt en designskisse, ikke en godkjent produksjonsfil.'
TECH = {
    'jersey-01': {
        'factory_model': 'YS8137M',
        'panels': [
            ('Front, krage og sidepaneler', 'Polyester dull polished Lycra', '79 % polyester / 21 % elastan', 175),
            ('Rygg, ermer og lommer', 'MITI FULL MOON', '86 % polyester / 14 % elastan', 105),
        ],
        'label_lines': [
            ('FRONT / KRAGE / SIDER', '79 % polyester / 21 % elastan'),
            ('RYGG / ERMER / LOMMER', '86 % polyester / 14 % elastan'),
        ],
    },
    'bib-01': {
        'factory_model': 'YS2047M',
        'panels': [
            ('Hovedstoff', 'Carvico 408', '71 % polyamid / 29 % elastan', 195),
            ('Ryggpanel ved selene', 'MITI TE', '80 % polyester / 20 % elastan', 240),
            ('Seler', 'Carvico ELITE X STAMPA', '65 % polyamid / 35 % elastan', 190),
        ],
        'label_lines': [
            ('HOVEDSTOFF', '71 % polyamid / 29 % elastan'),
            ('RYGGPANEL VED SELENE', '80 % polyester / 20 % elastan'),
            ('SELER', '65 % polyamid / 35 % elastan'),
        ],
    },
}
