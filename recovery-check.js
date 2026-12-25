const erholungsSprachen = {
    de: {
        fortschritt: (beantwortet, anzahlFragen) => `${beantwortet} von ${anzahlFragen} Fragen beantwortet`,
        leistung: {
            titel: "Leistung und Müdigkeit ernst nehmen",
            hinweis: "Plane mehr Erholung ein und reduziere vorerst intensive Einheiten. Wenn die Müdigkeit oder der Leistungsabfall anhält oder zunimmt, lass das ärztlich abklären.",
        },
        belastung: {
            titel: "Trainingsbelastung und Erholung prüfen",
            hinweis: "Schau dir deine Ja-Antworten an. Plane bei Bedarf mehr Erholung zwischen anstrengenden Einheiten ein und beobachte, wie du dich fühlst.",
        },
        beobachten: {
            titel: "Weiter beobachten",
            hinweis: "Notiere für ein paar Tage, wie du schläfst, wie müde du bist und wie sich vergleichbare Einheiten anfühlen. So kannst du Veränderungen leichter erkennen.",
        },
        unveraendert: {
            titel: "Bei diesen Fragen fiel dir keine Veränderung auf",
            hinweis: "Beobachte weiter, wie du dich zwischen Einheiten erholst. Anhaltende oder zunehmende Beschwerden solltest du ärztlich abklären lassen.",
        },
    },
    en: {
        fortschritt: (beantwortet, anzahlFragen) => `${beantwortet} of ${anzahlFragen} questions answered`,
        leistung: {
            titel: "Pay attention to fatigue and performance",
            hinweis: "Make more time for recovery and cut back on intense workouts for now. If fatigue or a drop in performance persists or gets worse, speak to a doctor.",
        },
        belastung: {
            titel: "Review your training load and recovery",
            hinweis: "Look at the questions you answered yes to. Allow more recovery between hard sessions if needed and notice how you feel.",
        },
        beobachten: {
            titel: "Keep monitoring your recovery",
            hinweis: "For a few days, note how you sleep, how tired you feel and how similar workouts feel. This can make changes easier to spot.",
        },
        unveraendert: {
            titel: "Your answers show no noticeable changes",
            hinweis: "Keep an eye on how you recover between sessions. If symptoms persist or get worse, speak to a doctor.",
        },
    },
    ru: {
        fortschritt: (beantwortet, anzahlFragen) => `Дано ответов: ${beantwortet} из ${anzahlFragen}`,
        leistung: {
            titel: "Обрати внимание на усталость и снижение результатов",
            hinweis: "Выдели больше времени на восстановление и пока сократи число интенсивных тренировок. Если усталость или снижение результатов сохраняются или усиливаются, обратись к врачу.",
        },
        belastung: {
            titel: "Оцени нагрузку и восстановление",
            hinweis: "Посмотри, на какие вопросы ты ответил «да». При необходимости выдели больше времени на отдых между тяжёлыми тренировками и наблюдай за самочувствием.",
        },
        beobachten: {
            titel: "Продолжай наблюдать за самочувствием",
            hinweis: "Записывай несколько дней, как ты спишь, насколько устаёшь и как переносишь похожие тренировки. Так будет проще заметить изменения.",
        },
        unveraendert: {
            titel: "По твоим ответам заметных изменений нет",
            hinweis: "Продолжай следить за восстановлением между тренировками. Если жалобы сохраняются или усиливаются, обратись к врачу.",
        },
    },
};
const erholungsTexte = erholungsSprachen[document.documentElement.lang] ?? erholungsSprachen.de;

function bewerteErholung(antworten) {
    if (antworten.get("leistung") === "ja" || antworten.get("muedigkeit") === "ja") {
        return erholungsTexte.leistung;
    }

    const auswahl = [...antworten.values()];
    if (auswahl.includes("ja")) {
        return erholungsTexte.belastung;
    }

    if (auswahl.includes("unsicher")) {
        return erholungsTexte.beobachten;
    }

    return erholungsTexte.unveraendert;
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
        fortschritt.textContent = erholungsTexte.fortschritt(beantwortet, anzahlFragen);
        ergebnis.hidden = true;
    });

    formular.hidden = false;
}

initialisiereErholungscheck();
