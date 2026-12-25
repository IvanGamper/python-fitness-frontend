import { ladePoseModell } from "../../code/technikcheck/pose-modell.js?v=1";
import { missRuderbild, werteRudernAus } from "./ruder-auswertung.js";

const auswahl = document.getElementById("rudern-video");
const status = document.getElementById("rudern-status");
const fortschritt = document.getElementById("rudern-fortschritt");
const ausgabe = document.getElementById("rudern-ausgabe");
const video = document.getElementById("rudern-vorschau");
const overlay = document.getElementById("rudern-koerperpunkte");
const ergebnis = document.getElementById("rudern-ergebnis");
const zusammenfassung = document.getElementById("rudern-zusammenfassung");
const liste = document.getElementById("rudern-wiederholungen");

let videoUrl;
let rahmen = [];
let schrittweite = 0;

function warteAufVideo(element, ereignis) {
    const controller = new AbortController();
    const optionen = { once: true, signal: controller.signal };
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            controller.abort();
            reject(new Error("Videobild konnte nicht geladen werden."));
        }, 10000);

        element.addEventListener(ereignis, () => {
            clearTimeout(timeout);
            controller.abort();
            resolve();
        }, optionen);

        element.addEventListener("error", () => {
            clearTimeout(timeout);
            controller.abort();
            reject(new Error("Das Videoformat konnte nicht gelesen werden."));
        }, optionen);
    });
}

async function analysiereVideo(decoder, modell) {
    const bild = document.createElement("canvas");
    const skala = Math.min(1, 960 / Math.max(decoder.videoWidth, decoder.videoHeight));
    bild.width = Math.max(1, Math.round(decoder.videoWidth * skala));
    bild.height = Math.max(1, Math.round(decoder.videoHeight * skala));
    const grafik = bild.getContext("2d");
    const anzahl = Math.min(600, Math.max(1, Math.ceil(decoder.duration * 6)));
    schrittweite = decoder.duration / anzahl;
    fortschritt.max = anzahl;
    overlay.width = bild.width;
    overlay.height = bild.height;
    const bilder = [];

    for (let index = 0; index < anzahl; index += 1) {
        const zeit = (index + 0.5) * schrittweite;
        const bildBereit = warteAufVideo(decoder, "seeked");
        decoder.currentTime = zeit;
        await bildBereit;

        grafik.drawImage(decoder, 0, 0, bild.width, bild.height);
        const punkte = modell.detectForVideo(bild, zeit * 1000).landmarks[0] ?? [];
        bilder.push(missRuderbild(punkte, bild.width, bild.height, zeit));
        fortschritt.value = index + 1;
    }

    return werteRudernAus(bilder, schrittweite);
}

function zeichneKoerperpunkte() {
    const grafik = overlay.getContext("2d");
    grafik.clearRect(0, 0, overlay.width, overlay.height);
    if (!rahmen.length) return;

    const index = Math.min(rahmen.length - 1, Math.floor(video.currentTime / schrittweite));
    const bild = rahmen[index];
    if (!bild) return;

    const punkte = bild.gelenke.map(({ x, y }) => [x * overlay.width, y * overlay.height]);
    const [schulter, ellenbogen, handgelenk, huefte] = punkte;
    grafik.strokeStyle = "#eed676";
    grafik.fillStyle = "#eed676";
    grafik.lineWidth = 3;
    grafik.beginPath();
    grafik.moveTo(...huefte);
    grafik.lineTo(...schulter);
    grafik.lineTo(...ellenbogen);
    grafik.lineTo(...handgelenk);
    grafik.stroke();

    grafik.strokeStyle = "#25302a";
    grafik.lineWidth = 2;
    for (const punkt of punkte) {
        grafik.beginPath();
        grafik.arc(...punkt, 5, 0, 2 * Math.PI);
        grafik.fill();
        grafik.stroke();
    }
}

function zeitText(sekunden) {
    const zehntel = Math.round(sekunden * 10);
    const minuten = Math.floor(zehntel / 600);
    const ganzeSekunden = String(Math.floor(zehntel / 10) % 60).padStart(2, "0");
    return minuten + ":" + ganzeSekunden + "," + zehntel % 10;
}

function zeigeErgebnis({ sichtbareBilder, rumpfbewegung, wiederholungen }) {
    liste.replaceChildren();
    liste.hidden = wiederholungen.length === 0;
    ergebnis.hidden = false;
    if (!sichtbareBilder) {
        zusammenfassung.textContent = "Schulter, Ellenbogen, Handgelenk und Hüfte waren nicht gemeinsam gut sichtbar.";
        return;
    }

    const anzahl = wiederholungen.length;
    zusammenfassung.textContent = anzahl === 0
        ? "Es wurde keine vollständige Zug- und Rückphase erkannt."
        : anzahl === 1 ? "Eine vollständige Wiederholung erkannt."
            : anzahl + " vollständige Wiederholungen erkannt.";

    if (anzahl === 0 && rumpfbewegung !== null) {
        zusammenfassung.textContent += " Die Oberkörperneigung änderte sich in den messbaren Bildern um etwa " +
            rumpfbewegung + "°.";
    }

    for (const wiederholung of wiederholungen) {
        const eintrag = document.createElement("li");
        const zeitpunkt = document.createElement("button");
        zeitpunkt.type = "button";
        zeitpunkt.className = "rudern-zeitpunkt";
        zeitpunkt.textContent = zeitText(wiederholung.anfang);
        zeitpunkt.setAttribute("aria-label", "Zur Wiederholung bei " + zeitText(wiederholung.anfang) + " springen");
        zeitpunkt.addEventListener("click", () => {
            video.currentTime = wiederholung.anfang;
        });
        eintrag.append(zeitpunkt, " Zug bis " + zeitText(wiederholung.zugEnde) +
            ", Rückführung bis " + zeitText(wiederholung.ende) +
            ". Änderung der Oberkörperneigung im Zug: ca. " + wiederholung.rumpfbewegung + "°.");
        liste.append(eintrag);
    }
}

video.addEventListener("timeupdate", zeichneKoerperpunkte);
video.addEventListener("seeked", zeichneKoerperpunkte);

auswahl.addEventListener("change", async () => {
    const datei = auswahl.files[0];
    if (!datei) return;

    auswahl.disabled = true;
    video.pause();
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(datei);
    rahmen = [];
    zeichneKoerperpunkte();
    ausgabe.hidden = true;
    ergebnis.hidden = true;
    zusammenfassung.textContent = "";
    fortschritt.value = 0;
    fortschritt.hidden = false;
    status.textContent = "Video wird im Browser ausgewertet …";

    const decoder = document.createElement("video");
    decoder.muted = true;
    decoder.playsInline = true;
    decoder.preload = "auto";
    let modell;
    try {
        const bereit = warteAufVideo(decoder, "loadeddata");
        decoder.src = videoUrl;
        await bereit;
        if (!Number.isFinite(decoder.duration) || decoder.duration <= 0) {
            throw new Error("Die Videodauer konnte nicht ermittelt werden.");
        }

        video.src = videoUrl;
        ausgabe.hidden = false;
        modell = await ladePoseModell("VIDEO");
        const auswertung = await analysiereVideo(decoder, modell);
        rahmen = auswertung.rahmen;
        zeichneKoerperpunkte();
        status.textContent = auswertung.sichtbareBilder + " von " + rahmen.length + " Einzelbildern messbar.";
        zeigeErgebnis(auswertung);
    } catch (fehler) {
        console.error("Ruder-Check fehlgeschlagen", fehler);
        status.textContent = ausgabe.hidden
            ? "Das Video konnte nicht geöffnet werden. Versuch es mit einem MP4-Video."
            : "Das Video ist abspielbar. Die Bewegung konnte nicht ausgewertet werden.";
    } finally {
        modell?.close();
        decoder.removeAttribute("src");
        decoder.load();
        fortschritt.hidden = true;
        auswahl.disabled = false;
        auswahl.value = "";
    }
});
