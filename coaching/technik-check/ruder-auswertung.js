import { istSichtbar } from "../../code/technikcheck/pose-modell.js?v=1";

// Schulter, Ellenbogen, Handgelenk und Hüfte derselben Körperseite.
const seiten = [[11, 13, 15, 23], [12, 14, 16, 24]];
const gradProRadiant = 180 / Math.PI;

function missSeite(punkte, indizes, breite, hoehe) {
    const gelenke = indizes.map((index) => punkte[index]);
    if (!gelenke.every(istSichtbar)) return null;

    const [schulter, ellenbogen, handgelenk, huefte] = gelenke;
    const oberarmX = (schulter.x - ellenbogen.x) * breite;
    const oberarmY = (schulter.y - ellenbogen.y) * hoehe;
    const unterarmX = (handgelenk.x - ellenbogen.x) * breite;
    const unterarmY = (handgelenk.y - ellenbogen.y) * hoehe;
    if (!Math.hypot(oberarmX, oberarmY) || !Math.hypot(unterarmX, unterarmY)) return null;

    const kreuz = oberarmX * unterarmY - oberarmY * unterarmX;
    const skalar = oberarmX * unterarmX + oberarmY * unterarmY;
    const ellenbogenwinkel = Math.atan2(Math.abs(kreuz), skalar) * gradProRadiant;
    const rumpfwinkel = Math.atan2(
        (schulter.x - huefte.x) * breite,
        (huefte.y - schulter.y) * hoehe
    ) * gradProRadiant;

    return { gelenke, ellenbogenwinkel, rumpfwinkel };
}

export function missRuderbild(punkte, breite, hoehe, zeit) {
    return { zeit, seiten: seiten.map((seite) => missSeite(punkte, seite, breite, hoehe)) };
}

function median(werte) {
    const sortiert = werte.sort((a, b) => a - b);
    const mitte = Math.floor(sortiert.length / 2);
    return sortiert.length % 2 ? sortiert[mitte] : (sortiert[mitte - 1] + sortiert[mitte]) / 2;
}

function glaetteMessungen(rahmen) {
    return rahmen.map((bild, index) => {
        if (!bild) return null;
        const nachbarn = rahmen.slice(Math.max(0, index - 1), index + 2).filter(Boolean);
        return {
            zeit: bild.zeit,
            ellenbogenwinkel: median(nachbarn.map((messung) => messung.ellenbogenwinkel)),
            rumpfwinkel: median(nachbarn.map((messung) => messung.rumpfwinkel)),
        };
    });
}

function rumpfbewegung(messungen) {
    const winkel = messungen.map((messung) => messung.rumpfwinkel);
    return Math.round(Math.max(...winkel) - Math.min(...winkel));
}

function findeWiederholungen(messungen, schrittweite) {
    if (messungen.length < 6) return [];

    const winkel = messungen.map(({ ellenbogenwinkel }) => ellenbogenwinkel).sort((a, b) => a - b);
    const untererBereich = winkel[Math.floor((winkel.length - 1) * 0.1)];
    const obererBereich = winkel[Math.floor((winkel.length - 1) * 0.9)];
    const spanne = obererBereich - untererBereich;
    if (spanne < 25) return [];

    const zugSchwelle = untererBereich + spanne * 0.3;
    const streckSchwelle = untererBereich + spanne * 0.7;
    const wiederholungen = [];
    let start = null;
    let staerksteBeugung = null;

    for (const [index, bild] of messungen.entries()) {
        const vorher = messungen[index - 1];
        if (vorher && bild.zeit - vorher.zeit > schrittweite * 2.5) {
            start = null;
            staerksteBeugung = null;
        }

        if (!staerksteBeugung) {
            if (bild.ellenbogenwinkel >= streckSchwelle) start = bild;
            if (start && bild.ellenbogenwinkel <= zugSchwelle) staerksteBeugung = bild;
            continue;
        }

        if (bild.ellenbogenwinkel < staerksteBeugung.ellenbogenwinkel) staerksteBeugung = bild;
        if (bild.ellenbogenwinkel < streckSchwelle) continue;

        const zug = messungen.filter(({ zeit }) => zeit >= start.zeit && zeit <= staerksteBeugung.zeit);
        wiederholungen.push({
            anfang: start.zeit,
            zugEnde: staerksteBeugung.zeit,
            ende: bild.zeit,
            rumpfbewegung: rumpfbewegung(zug),
        });
        start = bild;
        staerksteBeugung = null;
    }

    return wiederholungen;
}

export function werteRudernAus(bilder, schrittweite) {
    const anzahlLinks = bilder.filter((bild) => bild.seiten[0]).length;
    const anzahlRechts = bilder.filter((bild) => bild.seiten[1]).length;
    const seite = anzahlLinks >= anzahlRechts ? 0 : 1;
    const rahmen = bilder.map(({ zeit, seiten }) => seiten[seite] && { zeit, ...seiten[seite] });
    const messungen = glaetteMessungen(rahmen).filter(Boolean);

    return {
        rahmen,
        sichtbareBilder: messungen.length,
        rumpfbewegung: messungen.length > 1 ? rumpfbewegung(messungen) : null,
        wiederholungen: findeWiederholungen(messungen, schrittweite),
    };
}
