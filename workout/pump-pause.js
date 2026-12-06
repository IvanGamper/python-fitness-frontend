(() => {
    const TAGE = 7;
    const ZIEL = 10;
    const AKTIONEN_PRO_TAG = 3;

    function neuesSpiel() {
        return { tag: 1, energie: 100, hunger: 20, punkte: 0, aktionen: 0, beendet: false };
    }

    function kannPumpen(spiel) {
        return !spiel.beendet && spiel.aktionen < AKTIONEN_PRO_TAG
            && spiel.energie >= 25 && spiel.hunger <= 75;
    }

    function kannEssen(spiel) {
        return !spiel.beendet && spiel.aktionen < AKTIONEN_PRO_TAG && spiel.hunger > 0;
    }

    // Berechnet den nächsten Spielstand, ohne den bisherigen zu verändern.
    function spielen(spiel, aktion) {
        if (spiel.beendet) {
            return { spiel, meldung: "Die Woche ist beendet." };
        }

        if (aktion === "schlafen") {
            if (spiel.tag === TAGE) {
                const meldung = spiel.punkte >= ZIEL
                    ? `Ziel erreicht! Du hast ${spiel.punkte} Trainingspunkte gesammelt.`
                    : `Woche vorbei. Dir fehlen ${ZIEL - spiel.punkte} Trainingspunkte.`;
                return { spiel: { ...spiel, beendet: true }, meldung };
            }

            return {
                spiel: {
                    ...spiel,
                    tag: spiel.tag + 1,
                    aktionen: 0,
                    energie: Math.min(100, spiel.energie + 55),
                    hunger: Math.min(100, spiel.hunger + 15),
                },
                meldung: "Guten Morgen! Du hast neue Energie und etwas mehr Hunger.",
            };
        }

        if (aktion === "pumpen" && kannPumpen(spiel)) {
            return {
                spiel: {
                    ...spiel,
                    energie: spiel.energie - 25,
                    hunger: spiel.hunger + 20,
                    punkte: spiel.punkte + 1,
                    aktionen: spiel.aktionen + 1,
                },
                meldung: "Training geschafft! Du bekommst einen Trainingspunkt.",
            };
        }

        if (aktion === "essen" && kannEssen(spiel)) {
            return {
                spiel: {
                    ...spiel,
                    hunger: Math.max(0, spiel.hunger - 40),
                    aktionen: spiel.aktionen + 1,
                },
                meldung: "Du hast gegessen. Dein Hunger sinkt.",
            };
        }

        return { spiel, meldung: "Diese Aktion ist gerade nicht möglich." };
    }

    function naechsterHinweis(spiel) {
        if (spiel.beendet) return "";
        if (spiel.aktionen >= AKTIONEN_PRO_TAG) return " Zeit zu schlafen.";
        if (spiel.energie < 25) return " Schlaf bringt Energie fürs nächste Training.";
        if (spiel.hunger > 75) return " Iss etwas vor dem nächsten Training.";
        return "";
    }

    const spielbereich = document.querySelector("[data-pump-game]");
    if (!spielbereich) return;

    const tagAnzeige = spielbereich.querySelector("[data-game-day]");
    const aktionenAnzeige = spielbereich.querySelector("[data-game-actions-left]");
    const status = spielbereich.querySelector("[data-game-status]");
    const szene = spielbereich.querySelector("[data-game-scene]");
    const szeneText = spielbereich.querySelector("[data-game-scene-caption]");
    const pumpen = spielbereich.querySelector('[data-game-action="pumpen"]');
    const essen = spielbereich.querySelector('[data-game-action="essen"]');
    const schlafen = spielbereich.querySelector('[data-game-action="schlafen"]');
    const neustart = spielbereich.querySelector('[data-game-action="neustart"]');

    const anzeigen = [
        { wert: "energie", attribut: "energy", maximum: 100 },
        { wert: "hunger", attribut: "hunger", maximum: 100 },
        { wert: "punkte", attribut: "points", maximum: ZIEL },
    ].map(({ wert, attribut, maximum }) => ({
        wert,
        maximum,
        text: spielbereich.querySelector(`[data-game-${attribut}]`),
        balken: spielbereich.querySelector(`[data-game-${attribut}-meter]`),
    }));

    const szenenTitel = {
        start: "Bereit fürs Training",
        pumpen: "Training geschafft",
        essen: "Zeit für eine Mahlzeit",
        schlafen: "Zeit zur Erholung",
    };
    const startmeldung = `Sammle ${ZIEL} Trainingspunkte in ${TAGE} Tagen.`;
    let spiel = neuesSpiel();

    function aktualisieren(meldung) {
        tagAnzeige.textContent = spiel.beendet ? "Woche beendet" : `Tag ${spiel.tag} von ${TAGE}`;
        aktionenAnzeige.textContent = AKTIONEN_PRO_TAG - spiel.aktionen;

        for (const { wert, maximum, text, balken } of anzeigen) {
            text.textContent = `${spiel[wert]} / ${maximum}`;
            balken.max = maximum;
            balken.value = Math.min(maximum, spiel[wert]);
        }

        status.textContent = meldung + naechsterHinweis(spiel);
        pumpen.disabled = !kannPumpen(spiel);
        essen.disabled = !kannEssen(spiel);
        schlafen.disabled = spiel.beendet;
        schlafen.textContent = spiel.tag === TAGE ? "Woche abschließen" : "Schlafen";
        neustart.disabled = false;
    }

    function zeigeSzene(aktion) {
        szene.dataset.action = aktion;
        if (szeneText) szeneText.textContent = szenenTitel[aktion];
    }

    for (const taste of [pumpen, essen, schlafen]) {
        taste.addEventListener("click", () => {
            const aktion = taste.dataset.gameAction;
            const zug = spielen(spiel, aktion);
            if (zug.spiel !== spiel) zeigeSzene(aktion);
            spiel = zug.spiel;
            aktualisieren(zug.meldung);
        });
    }

    neustart.addEventListener("click", () => {
        spiel = neuesSpiel();
        zeigeSzene("start");
        aktualisieren(startmeldung);
    });

    zeigeSzene("start");
    aktualisieren(startmeldung);
})();
