function bewerteErholung(antworten) {
    if (antworten.get("leistung") === "ja" || antworten.get("muedigkeit") === "ja") {
        return {
            titel: "Leistung und Müdigkeit ernst nehmen",
            hinweis: "Plane mehr Erholung ein und reduziere vorerst intensive Einheiten. Wenn die Müdigkeit oder der Leistungsabfall anhält oder zunimmt, lass das ärztlich abklären.",
        };
    }

    const auswahl = [...antworten.values()];
    if (auswahl.includes("ja")) {
        return {
            titel: "Trainingsbelastung und Erholung prüfen",
            hinweis: "Schau dir deine Ja-Antworten an. Plane bei Bedarf mehr Erholung zwischen anstrengenden Einheiten ein und beobachte, wie du dich fühlst.",
        };
    }

    if (auswahl.includes("unsicher")) {
        return {
            titel: "Weiter beobachten",
            hinweis: "Notiere für ein paar Tage, wie du schläfst, wie müde du bist und wie sich vergleichbare Einheiten anfühlen. So kannst du Veränderungen leichter erkennen.",
        };
    }

    return {
        titel: "Bei diesen Fragen fiel dir keine Veränderung auf",
        hinweis: "Beobachte weiter, wie du dich zwischen Einheiten erholst. Anhaltende oder zunehmende Beschwerden solltest du ärztlich abklären lassen.",
    };
}

function initialisiereErholungscheck() {
    const formular = document.getElementById("recovery-check-form");
    const ergebnis = document.getElementById("recovery-check-result");
    const titel = document.getElementById("recovery-result-title");
    const hinweis = document.getElementById("recovery-result-text");
    const fortschritt = document.getElementById("recovery-check-progress");
    if (!formular || !ergebnis || !titel || !hinweis || !fortschritt) return;

    formular.addEventListener("submit", (event) => {
        event.preventDefault();

        const auswertung = bewerteErholung(new FormData(formular));
        titel.textContent = auswertung.titel;
        hinweis.textContent = auswertung.hinweis;
        ergebnis.hidden = false;
        ergebnis.focus();
    });

    const anzahlFragen = formular.querySelectorAll("fieldset").length;
    formular.addEventListener("change", () => {
        const beantwortet = formular.querySelectorAll('input[type="radio"]:checked').length;
        fortschritt.textContent = `${beantwortet} von ${anzahlFragen} Fragen beantwortet`;
        ergebnis.hidden = true;
    });

    formular.hidden = false;
}

initialisiereErholungscheck();
