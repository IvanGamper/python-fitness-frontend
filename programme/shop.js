(() => {
    const dialog = document.getElementById("shop-cart");
    if (typeof dialog.showModal !== "function") return;

    const openButton = document.getElementById("shop-open");
    const addButton = document.getElementById("shop-add");
    const removeButton = document.getElementById("shop-remove");
    const directPay = document.getElementById("shop-direct-pay");
    const paypal = document.getElementById("shop-paypal");
    const testButton = document.getElementById("shop-test-order");
    const filled = document.getElementById("shop-cart-filled");
    const empty = document.getElementById("shop-cart-empty");
    const feedback = document.getElementById("shop-status");
    const storageKey = "python-fitness:programme-cart";
    const sku = addButton.dataset.sku;
    const localDemo = ["localhost", "127.0.0.1"].includes(location.hostname) && location.port === "5500";
    const shopSprachen = {
        de: {
            format: "de-DE",
            warenkorb: "Warenkorb",
            wirdGesendet: "Testbestellung wird übertragen…",
            bestellnummerFehlt: "Der Bestellservice hat die Nummer nicht bestätigt.",
            erpNummerFehlt: "Das ERP hat die Auftragsnummer nicht bestätigt.",
            erfolgreich: "Testbestellung übernommen. ERP-Auftrag",
            importFehler: "Bestellung ist gespeichert. Die ERP-Übernahme kann erneut versucht werden.",
            speicherFehler: "Das Speichern konnte nicht bestätigt werden. Du kannst die Anfrage wiederholen.",
        },
        en: {
            format: "en-GB",
            warenkorb: "Cart",
            wirdGesendet: "Sending the test order…",
            bestellnummerFehlt: "The order service did not confirm the order number.",
            erpNummerFehlt: "The ERP did not confirm the order number.",
            erfolgreich: "Test order imported. ERP order",
            importFehler: "The order was saved. You can try importing it into the ERP again.",
            speicherFehler: "Saving the order could not be confirmed. You can retry the request.",
        },
        ru: {
            format: "ru-RU",
            warenkorb: "Корзина",
            wirdGesendet: "Отправляем тестовый заказ…",
            bestellnummerFehlt: "Сервис заказов не подтвердил номер заказа.",
            erpNummerFehlt: "ERP не подтвердила номер заказа.",
            erfolgreich: "Тестовый заказ импортирован. Номер заказа в ERP:",
            importFehler: "Заказ сохранён. Можно повторить импорт в ERP.",
            speicherFehler: "Не удалось подтвердить сохранение заказа. Можно повторить запрос.",
        },
    };
    const sprache = document.documentElement.lang;
    const texte = shopSprachen[sprache] ?? shopSprachen.de;
    const price = new Intl.NumberFormat(texte.format, { style: "currency", currency: "EUR" })
        .format(Number(addButton.dataset.priceCents) / 100);

    let cart = readCart();

    function readCart() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            if (saved?.sku === sku) {
                return { sku, orderId: typeof saved.orderId === "string" ? saved.orderId : null };
            }
        } catch {
            // Der Warenkorb bleibt auch ohne Zugriff auf localStorage nutzbar.
        }
        return null;
    }

    function saveCart(value) {
        cart = value;
        try {
            if (cart) {
                localStorage.setItem(storageKey, JSON.stringify(cart));
            } else {
                localStorage.removeItem(storageKey);
            }
        } catch {
            // Der Warenkorb bleibt für diese Seite im Speicher erhalten.
        }
        renderCart();
    }

    function renderCart() {
        filled.hidden = !cart;
        empty.hidden = Boolean(cart);
        openButton.textContent = `${texte.warenkorb} (${cart ? 1 : 0})`;
        document.getElementById("shop-item-price").textContent = price;
        document.getElementById("shop-total").textContent = price;
    }

    function showFeedback(message, tone = "") {
        feedback.textContent = message;
        feedback.dataset.tone = tone;
    }

    async function postJson(url, requestId, data) {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Request-ID": requestId },
            body: data === undefined ? undefined : JSON.stringify(data),
            signal: AbortSignal.timeout(10000),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(typeof payload?.detail === "string" ? payload.detail : "HTTP " + response.status);
        }
        return payload;
    }

    openButton.addEventListener("click", () => dialog.showModal());
    addButton.addEventListener("click", () => {
        if (!cart) {
            saveCart({ sku, orderId: null });
            showFeedback("");
        }
        dialog.showModal();
    });
    removeButton.addEventListener("click", () => {
        saveCart(null);
        showFeedback("");
        dialog.querySelector(".cart-close").focus();
    });

    testButton.addEventListener("click", async () => {
        if (!cart) return;

        const orderId = cart.orderId || "SHOP-" + crypto.randomUUID();
        const requestId = crypto.randomUUID();
        saveCart({ sku, orderId });
        testButton.disabled = true;
        removeButton.disabled = true;
        showFeedback(texte.wirdGesendet);
        let orderSaved = false;

        try {
            const order = await postJson("http://127.0.0.1:8001/orders", requestId, {
                order_id: orderId,
                sku,
                quantity: 1,
            });
            if (order?.order_id !== orderId) {
                throw new Error(texte.bestellnummerFehlt);
            }
            orderSaved = true;
            const erp = await postJson(
                "http://127.0.0.1:8002/erp/orders/import/" + encodeURIComponent(orderId),
                requestId,
            );
            if (erp?.shop_order_id !== orderId || typeof erp.erp_order_id !== "string") {
                throw new Error(texte.erpNummerFehlt);
            }
            saveCart(null);
            showFeedback(`${texte.erfolgreich} ${erp.erp_order_id}.`, "success");
            if (dialog.open) dialog.querySelector(".cart-close").focus();
        } catch (error) {
            const stage = orderSaved ? texte.importFehler : texte.speicherFehler;
            console.error(error);
            showFeedback(sprache === "de" ? `${stage} ${error.message}` : stage, "error");
        } finally {
            testButton.disabled = false;
            removeButton.disabled = false;
        }
    });

    paypal.href = directPay.href;
    directPay.hidden = true;
    addButton.hidden = false;
    openButton.hidden = false;
    testButton.hidden = !localDemo;
    renderCart();
})();
