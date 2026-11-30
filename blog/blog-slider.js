(() => {
    const slider = document.querySelector("[data-blog-slider]");
    const slides = [...slider.querySelectorAll("[data-blog-slide]")];
    if (slides.length < 2) return;

    const controls = slider.querySelector(".blog-slider-controls");
    const position = slider.querySelector("[data-blog-position]");
    const previous = slider.querySelector("[data-blog-previous]");
    const next = slider.querySelector("[data-blog-next]");
    let active = 0;

    function showArticle(index) {
        active = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            slide.hidden = slideIndex !== active;
        });
        position.textContent = `${active + 1} von ${slides.length}`;
    }

    previous.addEventListener("click", () => showArticle(active - 1));
    next.addEventListener("click", () => showArticle(active + 1));
    showArticle(0);
    controls.hidden = false;
})();
