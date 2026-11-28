(() => {
    const workout = document.querySelector("[data-workout-id]");
    const form = document.getElementById("wod-comment-form");
    const submit = form.querySelector('button[type="submit"]');
    const list = document.getElementById("wod-comments");
    const empty = document.getElementById("wod-comment-empty");
    const feedback = document.getElementById("wod-comment-status");
    const local = ["localhost", "127.0.0.1"].includes(location.hostname);
    const apiBase = local ? "http://127.0.0.1:8000" : BACKEND_URL;
    const endpoint = apiBase + "/workouts/" + encodeURIComponent(workout.dataset.workoutId) + "/comments";
    const timestamp = new Intl.DateTimeFormat("de-DE", {
        dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin",
    });
    let comments = [];
    let pending = null;

    function showStatus(message, tone = "") {
        feedback.textContent = message;
        feedback.dataset.tone = tone;
    }

    function renderComments() {
        list.replaceChildren();
        empty.hidden = comments.length > 0;
        empty.textContent = "Noch keine Kommentare.";
        for (const comment of comments) {
            const item = document.createElement("li");
            const meta = document.createElement("div");
            meta.className = "wod-comment-meta";
            const name = document.createElement("strong");
            name.textContent = comment.name;
            const date = document.createElement("time");
            date.dateTime = comment.created_at;
            date.textContent = timestamp.format(new Date(comment.created_at));
            const text = document.createElement("p");
            text.textContent = comment.text;
            meta.append(name, date);
            item.append(meta, text);
            list.append(item);
        }
    }

    async function requestComments(options) {
        const response = await fetch(endpoint, {
            signal: AbortSignal.timeout(10000),
            ...options,
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
    }

    async function loadComments() {
        try {
            comments = await requestComments();
            renderComments();
        } catch {
            empty.textContent = "Kommentare konnten nicht geladen werden.";
        } finally {
            submit.disabled = false;
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const name = form.elements.name.value.trim();
        const text = form.elements.text.value.trim();
        if (!name || !text) {
            showStatus("Bitte fülle Name und Kommentar aus.", "error");
            return;
        }

        if (!pending || pending.name !== name || pending.text !== text) {
            pending = { submission_id: crypto.randomUUID(), name, text };
        }
        submit.disabled = true;
        form.elements.name.disabled = true;
        form.elements.text.disabled = true;
        showStatus("Kommentar wird gespeichert…");
        try {
            const saved = await requestComments({
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(pending),
            });
            comments = [saved, ...comments.filter((comment) => comment.id !== saved.id)].slice(0, 50);
            pending = null;
            form.reset();
            renderComments();
            showStatus("Dein Kommentar wurde gespeichert.");
        } catch {
            showStatus("Das Speichern konnte nicht bestätigt werden. Du kannst es erneut versuchen.", "error");
        } finally {
            submit.disabled = false;
            form.elements.name.disabled = false;
            form.elements.text.disabled = false;
        }
    });

    loadComments();
})();
