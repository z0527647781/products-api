const productGrid = document.querySelector("#product-grid");
const loadingState = document.querySelector("#loading-state");
const emptyState = document.querySelector("#empty-state");
const errorState = document.querySelector("#error-state");
const resultsFooter = document.querySelector("#results-footer");
const productDialog = document.querySelector("#product-dialog");
const productForm = document.querySelector("#product-form");
const imageInput = document.querySelector("#image-input");
const imagePreview = document.querySelector("#image-preview");
const uploadPlaceholder = document.querySelector("#upload-placeholder");
const uploadChange = document.querySelector("#upload-change");
const uploadFileName = document.querySelector("#upload-file-name");
const formError = document.querySelector("#form-error");
const submitButton = document.querySelector("#submit-button");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");

let activeProducts = [];
let previewUrl = null;

const icons = {
    image: '<svg aria-hidden="true"><use href="#icon-image"></use></svg>',
    archive: '<svg aria-hidden="true"><use href="#icon-archive"></use></svg>',
};

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character]);
}

function productImageUrl(imagePath) {
    if (!imagePath) return "";
    const filename = String(imagePath).split(/[\\/]/).pop();
    return `/uploads/${encodeURIComponent(filename)}`;
}

function formatPrice(value) {
    const price = Number(value);
    if (!Number.isFinite(price)) return "—";
    return new Intl.NumberFormat("he-IL", {
        style: "currency",
        currency: "ILS",
        maximumFractionDigits: 2,
    }).format(price);
}

function formatDate(value) {
    if (!value) return "נוסף לאחרונה";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "נוסף לאחרונה";
    return new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function setConnection(isOnline) {
    const dot = document.querySelector("#connection-dot");
    const label = document.querySelector("#connection-label");
    dot.classList.toggle("is-online", isOnline);
    dot.classList.toggle("is-offline", !isOnline);
    label.textContent = isOnline ? "מחובר לשרת" : "אין חיבור לשרת";
}

function showToast(message, isError = false) {
    const region = document.querySelector("#toast-region");
    const toast = document.createElement("div");
    toast.className = `toast${isError ? " is-error" : ""}`;
    toast.innerHTML = `<span class="toast-mark">${isError ? "!" : "✓"}</span><span>${escapeHtml(message)}</span>`;
    region.append(toast);
    window.setTimeout(() => toast.remove(), 3600);
}

function updateStats(products) {
    const count = products.length;
    const withImages = products.filter((product) => product.imagePath).length;
    const average = count
        ? products.reduce((sum, product) => sum + (Number(product.price) || 0), 0) / count
        : 0;

    document.querySelector("#stat-total").textContent = String(count).padStart(2, "0");
    document.querySelector("#stat-images").textContent = String(withImages).padStart(2, "0");
    document.querySelector("#stat-average").textContent = count ? formatPrice(average) : "—";
    document.querySelector("#nav-count").textContent = String(count);
    document.querySelector("#heading-count").textContent = String(count);
}

function getVisibleProducts() {
    const query = searchInput.value.trim().toLocaleLowerCase("he");
    const sort = sortSelect.value;
    const filtered = activeProducts.filter((product) => {
        const searchable = `${product.name || ""} ${product.description || ""}`.toLocaleLowerCase("he");
        return searchable.includes(query);
    });

    return filtered.sort((a, b) => {
        if (sort === "price-low") return Number(a.price) - Number(b.price);
        if (sort === "price-high") return Number(b.price) - Number(a.price);
        if (sort === "name") return String(a.name || "").localeCompare(String(b.name || ""), "he");
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
}

function renderProducts() {
    const products = getVisibleProducts();
    productGrid.replaceChildren();
    updateStats(activeProducts);

    const hasProducts = activeProducts.length > 0;
    const hasResults = products.length > 0;
    emptyState.hidden = hasResults;
    resultsFooter.hidden = !hasResults;

    if (!hasProducts) {
        document.querySelector("#empty-eyebrow").textContent = "מתחילים כאן";
        document.querySelector("#empty-title").textContent = "הקטלוג שלך מחכה למוצר הראשון";
        document.querySelector("#empty-description").textContent = "הוסיפי מוצר חדש כדי להתחיל לבנות קטלוג מסודר ומרשים.";
        document.querySelector("#empty-action").querySelector("span").textContent = "הוספת מוצר ראשון";
    } else if (!hasResults) {
        document.querySelector("#empty-eyebrow").textContent = "לא נמצאו תוצאות";
        document.querySelector("#empty-title").textContent = "לא מצאנו מוצר מתאים";
        document.querySelector("#empty-description").textContent = "נסי לחפש לפי מילה אחרת או לנקות את שדה החיפוש.";
        document.querySelector("#empty-action").querySelector("span").textContent = "הוספת מוצר";
    }

    document.querySelector("#results-label").textContent = `מוצגים ${products.length} מתוך ${activeProducts.length} מוצרים`;
    for (const product of products) productGrid.append(createProductCard(product));
}

function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    const imageUrl = productImageUrl(product.imagePath);
    const safeName = escapeHtml(product.name || "מוצר ללא שם");
    const safeDescription = escapeHtml(product.description || "אין תיאור למוצר הזה עדיין.");
    const safeImageUrl = escapeHtml(imageUrl);
    const productId = escapeHtml(product._id || "");

    card.innerHTML = `
        <div class="product-media">
            ${imageUrl
                ? `<img src="${safeImageUrl}" alt="${safeName}" loading="lazy" onerror="this.hidden=true">`
                : `<div class="product-placeholder">${icons.image}</div>`}
            <span class="product-status">פעיל</span>
        </div>
        <div class="product-content">
            <div class="product-card-meta"><span>נוסף ${escapeHtml(formatDate(product.createdAt))}</span></div>
            <h3 title="${safeName}">${safeName}</h3>
            <p class="product-description">${safeDescription}</p>
            <div class="product-card-footer">
                <strong class="product-price">${escapeHtml(formatPrice(product.price))}</strong>
                <button class="deactivate-button" type="button" data-deactivate="${productId}" aria-label="השבתת ${safeName}">
                    ${icons.archive}<span>השבתה</span>
                </button>
            </div>
        </div>`;
    return card;
}

async function loadProducts({ showLoading = true } = {}) {
    loadingState.hidden = !showLoading;
    productGrid.hidden = showLoading;
    emptyState.hidden = true;
    errorState.hidden = true;
    resultsFooter.hidden = true;

    const refreshButton = document.querySelector("#refresh-button");
    refreshButton.classList.add("is-loading");
    try {
        const response = await fetch("/products");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "לא ניתן לטעון את המוצרים.");
        if (!Array.isArray(data.products)) throw new Error("השרת החזיר תשובה לא צפויה.");

        activeProducts = data.products;
        setConnection(true);
        renderProducts();
        productGrid.hidden = false;
        return true;
    } catch (error) {
        setConnection(false);
        document.querySelector("#error-message").textContent = error.message || "בדקי שהשרת פעיל ונסי שוב.";
        errorState.hidden = false;
        productGrid.hidden = true;
        return false;
    } finally {
        loadingState.hidden = true;
        refreshButton.classList.remove("is-loading");
    }
}

function openDialog() {
    formError.hidden = true;
    productDialog.showModal();
    window.setTimeout(() => productForm.elements.name.focus(), 50);
}

function resetImagePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    imagePreview.removeAttribute("src");
    imagePreview.hidden = true;
    uploadPlaceholder.hidden = false;
    uploadChange.hidden = true;
    uploadFileName.hidden = true;
    uploadFileName.textContent = "";
    document.querySelector("#upload-zone").classList.remove("has-image");
}

function closeDialog() {
    productDialog.close();
    productForm.reset();
    formError.hidden = true;
    resetImagePreview();
}

function setSubmitting(isSubmitting) {
    submitButton.disabled = isSubmitting;
    submitButton.querySelector(".button-label").textContent = isSubmitting ? "שומרת…" : "שמירת מוצר";
    submitButton.querySelector(".button-spinner").hidden = !isSubmitting;
    submitButton.querySelector("svg").hidden = isSubmitting;
}

document.querySelectorAll("[data-open-dialog]").forEach((button) => button.addEventListener("click", openDialog));
document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", closeDialog));
document.querySelector("#refresh-button").addEventListener("click", () => loadProducts());
document.querySelector("#retry-button").addEventListener("click", () => loadProducts());
searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (!file) {
        resetImagePreview();
        return;
    }
    if (!file.type.startsWith("image/")) {
        imageInput.value = "";
        resetImagePreview();
        formError.textContent = "יש לבחור קובץ תמונה.";
        formError.hidden = false;
        return;
    }
    if (file.size > 3 * 1024 * 1024) {
        imageInput.value = "";
        resetImagePreview();
        formError.textContent = "גודל התמונה חייב להיות עד 3MB.";
        formError.hidden = false;
        return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    imagePreview.src = previewUrl;
    imagePreview.hidden = false;
    uploadPlaceholder.hidden = true;
    uploadChange.hidden = false;
    uploadFileName.hidden = false;
    uploadFileName.textContent = file.name;
    formError.hidden = true;
});

document.querySelector("#upload-zone").addEventListener("dragover", (event) => {
    event.preventDefault();
    event.currentTarget.classList.add("is-dragging");
});
document.querySelector("#upload-zone").addEventListener("dragleave", (event) => {
    event.currentTarget.classList.remove("is-dragging");
});
document.querySelector("#upload-zone").addEventListener("drop", (event) => {
    event.preventDefault();
    event.currentTarget.classList.remove("is-dragging");
    const file = event.dataTransfer.files[0];
    if (!file) return;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    imageInput.files = transfer.files;
    imageInput.dispatchEvent(new Event("change", { bubbles: true }));
});

productForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formError.hidden = true;
    if (!productForm.reportValidity()) return;

    const image = imageInput.files[0];
    if (!image) {
        formError.textContent = "צריך לבחור תמונת מוצר.";
        formError.hidden = false;
        return;
    }

    setSubmitting(true);
    try {
        const response = await fetch("/products", { method: "POST", body: new FormData(productForm) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "שמירת המוצר נכשלה.");
        closeDialog();
        showToast("המוצר נוסף לקטלוג בהצלחה.");
        await loadProducts({ showLoading: false });
    } catch (error) {
        formError.textContent = error.message || "לא ניתן לשמור את המוצר כרגע.";
        formError.hidden = false;
    } finally {
        setSubmitting(false);
    }
});

productGrid.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-deactivate]");
    if (!button) return;
    const productId = button.dataset.deactivate;
    const product = activeProducts.find((item) => String(item._id) === productId);
    if (!product || !window.confirm(`להשבית את "${product.name}"?`)) return;

    button.disabled = true;
    try {
        const response = await fetch(`/products/${encodeURIComponent(productId)}/deactivate`, { method: "PATCH" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "השבתת המוצר נכשלה.");
        showToast("המוצר הועבר למוצרים לא פעילים.");
        await loadProducts({ showLoading: false });
    } catch (error) {
        button.disabled = false;
        showToast(error.message || "לא ניתן להשבית את המוצר כרגע.", true);
    }
});

document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.focus();
    }
});

productDialog.addEventListener("click", (event) => {
    if (event.target === productDialog) closeDialog();
});

loadProducts();
