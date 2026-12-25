const BACKEND_URL = "https://python-fitness-backend.onrender.com";

const seitenTexte = {
    de: {
        menueOeffnen: "Menü öffnen",
        menueSchliessen: "Menü schließen",
        videoAbspielen: "Hintergrundvideo abspielen",
        videoPausieren: "Hintergrundvideo pausieren",
        guideLaden: "Anmeldung läuft...",
        guideErfolg: "Danke für deine Anmeldung! Du erhältst in Kürze eine E-Mail mit dem Guide.",
        guideFehler: "Es gab ein Problem mit deiner Anmeldung. Bitte versuche es später erneut.",
        instagramLeer: "Es sind noch keine Beiträge verfügbar.",
        instagramFehler: "Instagram-Beiträge sind gerade nicht verfügbar.",
        instagramBeitrag: "Beitrag auf Instagram ansehen",
    },
    en: {
        menueOeffnen: "Open menu",
        menueSchliessen: "Close menu",
        videoAbspielen: "Play background video",
        videoPausieren: "Pause background video",
        guideLaden: "Signing you up…",
        guideErfolg: "Thanks for signing up! You’ll receive an email with the guide shortly.",
        guideFehler: "We couldn’t complete your sign-up. Please try again later.",
        instagramLeer: "There are no posts to show yet.",
        instagramFehler: "Instagram posts are currently unavailable.",
        instagramBeitrag: "View post on Instagram",
    },
    ru: {
        menueOeffnen: "Открыть меню",
        menueSchliessen: "Закрыть меню",
        videoAbspielen: "Воспроизвести фоновое видео",
        videoPausieren: "Приостановить фоновое видео",
        guideLaden: "Подписываем тебя…",
        guideErfolg: "Спасибо за подписку! Скоро ты получишь письмо с гидом.",
        guideFehler: "Не удалось оформить подписку. Попробуй ещё раз позже.",
        instagramLeer: "Публикаций пока нет.",
        instagramFehler: "Сейчас публикации из Instagram недоступны.",
        instagramBeitrag: "Посмотреть публикацию в Instagram",
    },
};
const texte = seitenTexte[document.documentElement.lang] ?? seitenTexte.de;

const bewegungErlaubt = window.matchMedia("(prefers-reduced-motion: no-preference)");

function blendeSanftEin(element) {
    if (!bewegungErlaubt.matches || typeof element.animate !== "function") {
        return;
    }

    element.getAnimations().find((animation) => animation.id === "sanft-einblenden")?.cancel();
    element.animate(
        [
            { opacity: 0.35, transform: "translateY(10px)" },
            { opacity: 1, transform: "translateY(0)" },
        ],
        { id: "sanft-einblenden", duration: 700, easing: "ease-out" },
    );
}

function initialisiereNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const panel = document.getElementById("nav-panel");
    if (!toggle || !panel) return;

    const closeMenu = document.getElementById("nav-close");
    const backdrop = document.getElementById("nav-backdrop");

    const desktopMenu = window.matchMedia("(min-width: 1280px)");
    const workoutMenu = panel.querySelector(".workout-nav");

    const setMenuState = (isOpen) => {
        panel.classList.toggle("open", isOpen);
        document.body.classList.toggle("menu-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? texte.menueSchliessen : texte.menueOeffnen);
        backdrop?.classList.toggle("open", isOpen);
        if (!isOpen && workoutMenu) workoutMenu.open = false;
    };

    toggle.addEventListener("click", () => {
        setMenuState(!panel.classList.contains("open"));
    });

    const schliesseMenue = () => setMenuState(false);
    closeMenu?.addEventListener("click", schliesseMenue);
    backdrop?.addEventListener("click", schliesseMenue);

    desktopMenu.addEventListener("change", (event) => {
        if (event.matches) schliesseMenue();
    });

    panel.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", schliesseMenue);
    });

    document.addEventListener("click", (event) => {
        if (workoutMenu?.open && !workoutMenu.contains(event.target)) {
            workoutMenu.open = false;
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;

        if (workoutMenu?.open) {
            workoutMenu.open = false;
            workoutMenu.querySelector("summary").focus();
            return;
        }
        schliesseMenue();
    });
}

function initialisiereAboutAnimation() {
    const aboutMedien = document.querySelectorAll(".about-page .about-media");
    if (!aboutMedien.length || !bewegungErlaubt.matches || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((eintraege) => {
        eintraege.forEach((eintrag) => {
            if (!eintrag.isIntersecting) return;

            blendeSanftEin(eintrag.target);
            observer.unobserve(eintrag.target);
        });
    });
    aboutMedien.forEach((medium) => observer.observe(medium));
}

function initialisiereHintergrundvideo() {
    const hintergrundVideo = document.getElementById("home-background-video");
    const videoSchalter = document.getElementById("home-video-toggle");

    if (!hintergrundVideo || !videoSchalter) return;

    let manuellPausiert = false;

    const aktualisiereVideoSchalter = () => {
        videoSchalter.textContent = hintergrundVideo.paused
            ? texte.videoAbspielen
            : texte.videoPausieren;
    };

    const spieleHintergrundVideo = () => {
        hintergrundVideo.hidden = false;
        hintergrundVideo.src ||= hintergrundVideo.dataset.source;
        hintergrundVideo.play().catch(() => {
            if (hintergrundVideo.paused) hintergrundVideo.hidden = true;
        });
    };

    const aktualisiereBewegung = () => {
        videoSchalter.hidden = !bewegungErlaubt.matches || Boolean(hintergrundVideo.error);
        if (!bewegungErlaubt.matches) {
            hintergrundVideo.pause();
            hintergrundVideo.hidden = true;
            return;
        }

        if (!manuellPausiert && !hintergrundVideo.error) {
            spieleHintergrundVideo();
        }
    };

    videoSchalter.addEventListener("click", () => {
        manuellPausiert = !hintergrundVideo.paused;
        if (manuellPausiert) {
            hintergrundVideo.pause();
        } else {
            spieleHintergrundVideo();
        }
    });
    hintergrundVideo.addEventListener("play", aktualisiereVideoSchalter);
    hintergrundVideo.addEventListener("pause", aktualisiereVideoSchalter);
    hintergrundVideo.addEventListener("error", () => {
        hintergrundVideo.hidden = true;
        videoSchalter.hidden = true;
    });
    bewegungErlaubt.addEventListener("change", aktualisiereBewegung);
    aktualisiereBewegung();
}

function initialisiereGuideFormular() {
    const signupForm = document.getElementById("signup-form");
    const emailInput = document.getElementById("email");
    const downloadArea = document.getElementById("download-area");

    if (!signupForm || !emailInput || !downloadArea) return;

    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();

        if (!email) return;

        const meldung = document.createElement("p");
        meldung.textContent = texte.guideLaden;
        downloadArea.replaceChildren(meldung);

        try {
            const response = await fetch(`${BACKEND_URL}/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (!response.ok) {
                throw new Error("Serverfehler");
            }

            meldung.textContent = texte.guideErfolg;
            meldung.style.color = "green";
            meldung.style.fontWeight = "bold";

            signupForm.reset();

        } catch (error) {
            meldung.textContent = texte.guideFehler;
            meldung.style.color = "red";
            console.error(error);
        }
    });
}

async function initialisiereInstagramFeed() {
    const liste = document.getElementById("instagram-posts");
    const status = document.getElementById("instagram-status");

    if (!liste || !status) return;

    try {
        const response = await fetch(`${BACKEND_URL}/instagram-posts`);
        if (!response.ok) throw new Error("Instagram-Feed nicht verfügbar");

        const beitraege = await response.json();
        if (beitraege.length === 0) {
            status.textContent = texte.instagramLeer;
            return;
        }

        for (const beitrag of beitraege) {
            const karte = document.createElement("li");
            const link = document.createElement("a");
            link.href = beitrag.permalink;

            if (beitrag.preview_url) {
                const bild = document.createElement("img");
                bild.src = beitrag.preview_url;
                bild.alt = "";
                bild.loading = "lazy";
                bild.referrerPolicy = "no-referrer";
                bild.addEventListener("error", () => bild.remove(), { once: true });
                link.append(bild);
            }

            const text = document.createElement("span");
            text.textContent = beitrag.caption || texte.instagramBeitrag;

            link.append(text);
            karte.append(link);
            liste.append(karte);
        }

        liste.hidden = false;
        status.hidden = true;
    } catch {
        status.textContent = texte.instagramFehler;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initialisiereNavigation();
    initialisiereAboutAnimation();
    initialisiereHintergrundvideo();
    initialisiereGuideFormular();
    initialisiereInstagramFeed();
});
