const auswahl = document.querySelector("#handstand-foto");
const status = document.querySelector("#foto-status");
const canvas = document.querySelector("#vorschau");
const ctx = canvas.getContext("2d");
const ergebnis = document.querySelector("#alignment-ergebnis");
const zusammenfassung = document.querySelector("#alignment-zusammenfassung");
const messwerte = document.querySelector("#alignment-messwerte");
const massstab = document.querySelector("#alignment-massstab");

if (window.parent !== window && new URLSearchParams(location.search).get("embed") === "1") {
    document.documentElement.classList.add("technikcheck-eingebettet");
}

const basis = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21";
const modellPfad = "https://storage.googleapis.com/mediapipe-models/" +
    "pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const gelenkNamen = ["Handgelenk", "Schulter", "Hüfte", "Sprunggelenk"];
const gelenkIndizes = [[15, 11, 23, 27], [16, 12, 24, 28]];
const toleranzProzent = 6;

let modell;

async function ladeModell() {
    const { FilesetResolver, PoseLandmarker } = await import(basis + "/vision_bundle.mjs");
    const vision = await FilesetResolver.forVisionTasks(basis + "/wasm");

    return PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modellPfad },
        runningMode: "IMAGE",
        numPoses: 1,
    });
}

function istSichtbar(punkt) {
    return punkt && punkt.visibility >= 0.6 &&
        punkt.x >= 0 && punkt.x <= 1 && punkt.y >= 0 && punkt.y <= 1;
}

function missAusrichtung(punkte, breite, hoehe) {
    const seiten = gelenkIndizes.map((indizes) => {
        const gelenke = indizes.map((index) => punkte[index]);
        const sichtbar = gelenke.filter(istSichtbar);
        const sichtbarkeit = sichtbar.reduce((summe, punkt) => summe + punkt.visibility, 0);
        return { gelenke, anzahl: sichtbar.length, sichtbarkeit };
    });
    seiten.sort((a, b) => b.anzahl - a.anzahl || b.sichtbarkeit - a.sichtbarkeit);
    const gelenke = seiten[0].gelenke;
    const fehlende = gelenkNamen.filter((_, index) => !istSichtbar(gelenke[index]));
    if (fehlende.length) {
        return { meldung: "Für die Ausrichtung fehlen klar sichtbare Punkte bei " + fehlende.join(", ") + "." };
    }

    const [handgelenk, schulter, huefte, sprunggelenk] = gelenke;
    const spannweite = (handgelenk.y - sprunggelenk.y) * hoehe;
    if (!(handgelenk.y > schulter.y && schulter.y > huefte.y && huefte.y > sprunggelenk.y)) {
        return { meldung: "Die Punkte ergeben in diesem Foto keine sicher messbare Handstandlinie. Versuch es mit einem geraden Ganzkörperfoto von der Seite." };
    }

    const abstaende = gelenke.slice(1).map((punkt, index) => ({
        name: gelenkNamen[index + 1],
        prozent: Math.round(100 * (punkt.x - handgelenk.x) * breite / spannweite),
    }));
    return { abstaende, handgelenk, sprunggelenk };
}

function zeichneSenkrechte({ handgelenk, sprunggelenk }) {
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = "#fff";
    ctx.shadowColor = "#25302a";
    ctx.shadowBlur = 3;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(handgelenk.x * canvas.width, handgelenk.y * canvas.height);
    ctx.lineTo(handgelenk.x * canvas.width, sprunggelenk.y * canvas.height);
    ctx.stroke();
    ctx.restore();
}

function zeigeAusrichtung(ausrichtung) {
    const { abstaende, meldung } = ausrichtung;
    messwerte.replaceChildren();
    messwerte.hidden = !abstaende;
    massstab.hidden = !abstaende;
    ergebnis.hidden = false;
    if (!abstaende) {
        zusammenfassung.textContent = meldung;
        return;
    }

    const annäherndGerade = abstaende.every(({ prozent }) => Math.abs(prozent) <= toleranzProzent);
    zusammenfassung.textContent = annäherndGerade
        ? "Die Gelenkpunkte liegen ungefähr übereinander."
        : "Die Gelenkpunkte weichen sichtbar von der Senkrechten ab.";

    for (const { name, prozent } of abstaende) {
        const eintrag = document.createElement("li");
        if (Math.abs(prozent) <= toleranzProzent) {
            eintrag.textContent = name + " liegt ungefähr über dem Handgelenk.";
        } else {
            const richtung = prozent < 0 ? "links" : "rechts";
            eintrag.textContent = name + " liegt im Bild " + Math.abs(prozent) +
                " % " + richtung + " von der Senkrechten.";
        }
        messwerte.append(eintrag);
    }
}

auswahl.addEventListener("change", async () => {
    const datei = auswahl.files[0];
    if (!datei) return;

    auswahl.disabled = true;
    canvas.hidden = true;
    ergebnis.hidden = true;
    zusammenfassung.textContent = "";
    status.textContent = "Foto wird ausgewertet …";

    let bild;
    try {
        bild = await createImageBitmap(datei);
        const skala = Math.min(1, 1280 / Math.max(bild.width, bild.height));
        canvas.width = Math.max(1, Math.round(bild.width * skala));
        canvas.height = Math.max(1, Math.round(bild.height * skala));
        ctx.drawImage(bild, 0, 0, canvas.width, canvas.height);
        canvas.hidden = false;

        modell ??= await ladeModell();
        const punkte = modell.detect(canvas).landmarks[0] ?? [];
        const sichtbar = punkte.filter(istSichtbar);
        const ausrichtung = missAusrichtung(punkte, canvas.width, canvas.height);
        if (ausrichtung.abstaende) zeichneSenkrechte(ausrichtung);

        ctx.fillStyle = "#eed676";
        ctx.strokeStyle = "#25302a";
        ctx.lineWidth = 2;
        for (const punkt of sichtbar) {
            ctx.beginPath();
            ctx.arc(punkt.x * canvas.width, punkt.y * canvas.height, 6, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
        }

        status.textContent = sichtbar.length
            ? sichtbar.length + " Körperpunkte markiert."
            : "Keine ausreichend sichtbaren Körperpunkte erkannt.";
        if (sichtbar.length) zeigeAusrichtung(ausrichtung);
    } catch (fehler) {
        console.error("Handstand-Check fehlgeschlagen", fehler);
        status.textContent = bild
            ? "Die Bilderkennung konnte nicht ausgeführt werden. Versuch es noch einmal."
            : "Das Foto konnte nicht geöffnet werden. Versuch es mit einem JPG- oder PNG-Foto.";
        auswahl.value = "";
    } finally {
        bild?.close();
        auswahl.disabled = false;
    }
});
