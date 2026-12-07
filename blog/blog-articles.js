(() => {
    const idReferences = ["aria-labelledby", "aria-describedby", "aria-controls", "for"];

    function prepareArticle(source, entryId) {
        const article = source.querySelector("main > article");
        if (!article) throw new Error("Kein Artikel in der Datei gefunden.");

        // Dieselbe Unterüberschrift kann in mehreren Artikeln dieselbe ID haben.
        const ids = new Map();
        for (const element of article.querySelectorAll("[id]")) {
            const originalId = element.id;
            element.id = `${entryId}-${originalId}`;
            ids.set(originalId, element.id);
        }

        for (const attribute of idReferences) {
            for (const element of article.querySelectorAll(`[${attribute}]`)) {
                const references = element.getAttribute(attribute).split(/\s+/);
                element.setAttribute(attribute, references.map(id => ids.get(id) ?? id).join(" "));
            }
        }

        for (const link of article.querySelectorAll('a[href^="#"]')) {
            const id = link.getAttribute("href").slice(1);
            if (ids.has(id)) link.setAttribute("href", `#${ids.get(id)}`);
        }

        // Unter dem Artikeltitel (h3) beginnen die Zwischenüberschriften bei h4.
        for (const heading of article.querySelectorAll("h2, h3, h4, h5, h6")) {
            const level = Math.min(Number(heading.tagName.slice(1)) + 2, 6);
            const replacement = source.createElement(`h${level}`);
            for (const { name, value } of heading.attributes) {
                replacement.setAttribute(name, value);
            }
            replacement.append(...heading.childNodes);
            heading.replaceWith(replacement);
        }

        for (const link of article.querySelectorAll('a[href="index.html"], a[href="index.html#artikel"]')) {
            if (link.textContent.trim() !== "Zurück zum Blog") continue;
            const paragraph = link.closest("p");
            if (paragraph && paragraph.textContent.trim() === link.textContent.trim()) paragraph.remove();
            else link.remove();
        }

        article.querySelectorAll("script").forEach(script => script.remove());
        article.querySelectorAll("iframe").forEach(frame => frame.setAttribute("loading", "lazy"));

        const content = document.createElement("div");
        content.className = "blog-entry-content";
        content.append(...article.childNodes);
        return content;
    }

    async function loadArticle(entry) {
        const link = entry.querySelector(".blog-entry-title a");
        try {
            const response = await fetch(link.href, { mode: "same-origin" });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const source = new DOMParser().parseFromString(await response.text(), "text/html");
            entry.append(prepareArticle(source, entry.id));
            link.replaceWith(link.textContent);
        } catch {
            const message = document.createElement("p");
            message.textContent = "Der Beitrag konnte hier nicht geladen werden. Du findest ihn über den Titel.";
            entry.append(message);
        }
    }

    document.querySelectorAll("[data-blog-article]").forEach(loadArticle);
})();
