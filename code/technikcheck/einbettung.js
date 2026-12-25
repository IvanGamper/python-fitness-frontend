const rahmen = document.getElementById("handstand-check-frame");
let beobachter;

rahmen.addEventListener("load", () => {
    beobachter?.disconnect();
    const inhalt = rahmen.contentDocument?.querySelector("main");
    if (!inhalt) return;

    const hoeheAnpassen = () => {
        rahmen.style.blockSize = Math.ceil(inhalt.getBoundingClientRect().height) + "px";
    };
    hoeheAnpassen();
    beobachter = new ResizeObserver(hoeheAnpassen);
    beobachter.observe(inhalt);
});
