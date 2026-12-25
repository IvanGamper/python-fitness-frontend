const anfrageSprachen = {
    de: {
        zielFehlt: "Bitte gib ein Trainingsziel ein.",
        begruessung: "Hallo Ivan, ich interessiere mich für dein Coaching.",
        angebot: "Angebot",
        ziel: "Trainingsziel",
        erfahrung: "Trainingserfahrung",
        zeit: "Zeit pro Woche",
    },
    en: {
        zielFehlt: "Please enter your training goal.",
        begruessung: "Hi Ivan, I’m interested in your coaching.",
        angebot: "Coaching option",
        ziel: "Training goal",
        erfahrung: "Training experience",
        zeit: "Time per week",
    },
    ru: {
        zielFehlt: "Укажи свою тренировочную цель.",
        begruessung: "Привет, Иван! Меня интересуют твои тренировки.",
        angebot: "Вариант тренировок",
        ziel: "Тренировочная цель",
        erfahrung: "Опыт тренировок",
        zeit: "Время в неделю",
    },
};
const anfrageTexte = anfrageSprachen[document.documentElement.lang] ?? anfrageSprachen.de;

const anfrageFormular = document.getElementById("coaching-form");
const angebot = document.getElementById("coaching-offer");
const trainingsziel = document.getElementById("coaching-goal");
const erfahrung = document.getElementById("coaching-experience");
const zeitProWoche = document.getElementById("coaching-time");

const vorschau = document.getElementById("coaching-preview");
const nachricht = document.getElementById("coaching-message");
const vorschauTitel = document.getElementById("coaching-preview-title");
const whatsappButton = document.getElementById("coaching-send");
const whatsappKontakt = document.getElementById("coaching-direct");

anfrageFormular.hidden = false;

document.querySelectorAll("[data-coaching-offer]").forEach((link) => {
    link.addEventListener("click", () => {
        angebot.value = link.dataset.coachingOffer;
        vorschau.hidden = true;
    });
});

trainingsziel.addEventListener("invalid", () => {
    if (trainingsziel.validity.valueMissing) {
        trainingsziel.setCustomValidity(anfrageTexte.zielFehlt);
    }
});

anfrageFormular.addEventListener("input", () => {
    trainingsziel.setCustomValidity("");
    vorschau.hidden = true;
});

anfrageFormular.addEventListener("submit", (event) => {
    event.preventDefault();

    const ziel = trainingsziel.value.trim();
    if (!ziel) {
        trainingsziel.setCustomValidity(anfrageTexte.zielFehlt);
        trainingsziel.reportValidity();
        return;
    }

    const zeilen = [
        anfrageTexte.begruessung,
        "",
        `${anfrageTexte.angebot}: ${angebot.selectedOptions[0].textContent}`,
        `${anfrageTexte.ziel}: ${ziel}`,
    ];

    if (erfahrung.value) {
        zeilen.push(`${anfrageTexte.erfahrung}: ${erfahrung.selectedOptions[0].textContent}`);
    }

    const zeit = zeitProWoche.value.trim();
    if (zeit) {
        zeilen.push(`${anfrageTexte.zeit}: ${zeit}`);
    }

    const text = zeilen.join("\n");
    const url = new URL(whatsappKontakt.href);
    url.searchParams.set("text", text);

    nachricht.textContent = text;
    whatsappButton.href = url.toString();
    vorschau.hidden = false;
    vorschauTitel.focus();
});
