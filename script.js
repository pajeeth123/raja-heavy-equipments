// ==========================================
// RAJA HEAVY EQUIPMENTS
// COMPLETE WEBSITE JAVASCRIPT
// ==========================================

// ==========================================
// HTML ELEMENTS
// ==========================================

const grid = document.getElementById("grid");
const chips = document.getElementById("chips");

const imageDialog = document.getElementById("imageDialog");
const enlargedImage = document.getElementById("enlargedImage");
const imageCaption = document.getElementById("imageCaption");
const closeImageButton = document.getElementById("closeImage");

// ==========================================
// CURRENT YEAR
// ==========================================

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

let products = [];
let activeCategory = "All";

// ==========================================
// HELPER: CREATE ELEMENT
// ==========================================

function createElement(tag, className, text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text) {
        element.textContent = text;
    }

    return element;
}

// ==========================================
// CREATE BULLET LIST
// ==========================================

function createBulletSection(heading, items) {
    if (!Array.isArray(items) || items.length === 0) {
        return null;
    }

    const section = createElement("section", "popup-section");

    const title = createElement(
        "h3",
        "popup-section-title",
        heading
    );

    const list = createElement("ul", "popup-list");

    items.forEach(item => {
        const li = createElement("li", "", String(item));
        list.appendChild(li);
    });

    section.append(title, list);

    return section;
}

// ==========================================
// OPEN PRODUCT POPUP
// ==========================================

function openImage(product) {
    if (!product || !imageDialog || !enlargedImage || !imageCaption) {
        return;
    }

    setPhotoOnly(false);

    enlargedImage.src = product.image;
    enlargedImage.alt = product.name || "Product image";

    enlargedImage.classList.remove("image-loaded");

    imageCaption.replaceChildren();

    // PRODUCT NAME
    const title = createElement(
        "h2",
        "popup-title",
        product.name || "Product"
    );

    imageCaption.appendChild(title);

    // MODEL INFORMATION
    const model = createElement(
        "p",
        "popup-model",
        product.info || "Model information not available"
    );

    imageCaption.appendChild(model);

    // PRODUCT DESCRIPTION
    const descriptionSection = createBulletSection(
        "Product Description",
        product.description
    );

    if (descriptionSection) {
        imageCaption.appendChild(descriptionSection);
    }

    // APPLICATIONS
    const applicationSection = createBulletSection(
        "Applications",
        product.application
    );

    if (applicationSection) {
        imageCaption.appendChild(applicationSection);
    }

    // CONTACT MESSAGE
    const contact = createElement(
        "p",
        "popup-contact",
        "For product details and availability, please contact us."
    );

    imageCaption.appendChild(contact);

    if (!imageDialog.open) {
        imageDialog.showModal();
    }
}

// ==========================================
// IMAGE LOAD HANDLING
// ==========================================

if (enlargedImage) {
    enlargedImage.addEventListener("load", function () {
        enlargedImage.classList.add("image-loaded");
    });

    enlargedImage.addEventListener("error", function () {
        enlargedImage.alt = "Product image could not be loaded";

        console.error(
            "Unable to load product image:",
            enlargedImage.src
        );
    });
}

// ==========================================
// CLOSE PRODUCT POPUP
// ==========================================

function closeImage() {
    if (imageDialog && imageDialog.open) {
        imageDialog.close();
    }
}

if (closeImageButton) {
    closeImageButton.addEventListener("click", closeImage);
}

// CLOSE WHEN CLICKING OUTSIDE

if (imageDialog) {
    imageDialog.addEventListener("click", function (event) {
        if (event.target === imageDialog) {
            closeImage();
        }
    });

    // CLEAR POPUP AFTER CLOSING
    imageDialog.addEventListener("close", function () {
        if (enlargedImage) {
            enlargedImage.removeAttribute("src");
            enlargedImage.classList.remove("image-loaded");
        }

        if (imageCaption) {
            imageCaption.replaceChildren();
        }
    });
}

// ==========================================
// DISPLAY PRODUCT CARDS
// ==========================================

function showProducts() {
    if (!grid) return;

    grid.replaceChildren();

    const filteredProducts = products.filter(product => {
        return activeCategory === "All" ||
            product.category === activeCategory;
    });

    if (filteredProducts.length === 0) {
        grid.textContent = "No products found.";
        return;
    }

    filteredProducts.forEach(product => {
        // PRODUCT CARD
        const card = createElement("article", "card");

        // IMAGE WRAPPER
        const imageWrapper = createElement(
            "div",
            "card-image-wrapper"
        );

        const image = document.createElement("img");

        image.src = product.image;
        image.alt = product.name || "Product image";
        image.loading = "lazy";
        image.decoding = "async";

        image.tabIndex = 0;
        image.setAttribute("role", "button");

        image.setAttribute(
            "aria-label",
            "View details for " + product.name
        );

        // IMAGE CLICK
        image.addEventListener("click", function () {
            openImage(product);
        });

        // KEYBOARD ACCESSIBILITY
        image.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openImage(product);
            }
        });

        // IMAGE ERROR
        image.addEventListener("error", function () {
            imageWrapper.replaceChildren(
                createElement(
                    "div",
                    "noimg",
                    (product.name || "?").charAt(0).toUpperCase()
                )
            );
        }, { once: true });

        imageWrapper.appendChild(image);

        // PRODUCT DETAILS
        const body = createElement("div", "body");

        const title = createElement(
            "h3",
            "",
            product.name || "Product"
        );

        const info = createElement(
            "p",
            "card-info",
            product.info || ""
        );

        body.appendChild(title);

        if (product.info) {
            body.appendChild(info);
        }

        // VIEW PRODUCT BUTTON
        const viewButton = createElement(
            "button",
            "view-product",
            "View Product"
        );

        viewButton.type = "button";

        viewButton.addEventListener("click", function () {
            openImage(product);
        });

        body.appendChild(viewButton);

        card.append(imageWrapper, body);

        grid.appendChild(card);
    });
}

// ==========================================
// CATEGORY FILTERS
// ==========================================

function showCategories() {
    if (!chips) return;

    chips.replaceChildren();

    const categories = [
        "All",
        ...new Set(
            products
                .map(product => product.category)
                .filter(Boolean)
        )
    ];

    categories.forEach(category => {
        const button = createElement(
            "button",
            "chip",
            category
        );

        button.type = "button";

        if (activeCategory === category) {
            button.classList.add("on");
        }

        button.setAttribute(
            "aria-pressed",
            String(activeCategory === category)
        );

        button.addEventListener("click", function () {
            activeCategory = category;

            showCategories();
            showProducts();
        });

        chips.appendChild(button);
    });
}

// ==========================================
// LOAD PRODUCTS JSON
// ==========================================

async function loadProducts() {
    try {
        const response = await fetch("./products.json");

        if (!response.ok) {
            throw new Error(
                "Unable to load products.json: " + response.status
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error(
                "products.json must contain a JSON array."
            );
        }

        // VALIDATE PRODUCTS
        products = data.filter(product => {
            return product &&
                typeof product.name === "string" &&
                typeof product.image === "string" &&
                typeof product.category === "string";
        });

        showCategories();
        showProducts();

        console.log(
            "Successfully loaded " + products.length + " products."
        );

    } catch (error) {
        console.error("Product loading error:", error);

        if (grid) {
            grid.textContent =
                "Unable to load products. Check products.json and run the website using Live Server.";
        }
    }
}

// ==========================================
// MOVING MACHINERY IMAGE GALLERY
// ==========================================

// PNG IMAGE FILENAMES

const runningImages = [
    "machine1.png",
    "machine2.png",
    "machine3.png",
    "machine4.png",
    "machine5.png",
    "machine6.png"
];

const runningGroup = document.getElementById("runningGroup");
const runningGroupClone = document.getElementById("runningGroupClone");

// ==========================================
// CREATE MACHINERY IMAGE CARDS
// ==========================================

function createRunningImages(container) {
    if (!container) return;

    runningImages.forEach((filename, index) => {
        const card = createElement("div", "running-image");

        const image = document.createElement("img");

        image.src = "./images/running_img/" + filename;

        image.alt =
            "Raja Heavy Equipments machinery " + (index + 1);

        image.loading = "eager";
        image.decoding = "async";

        // IMAGE ERROR HANDLING
        image.onerror = function () {
            console.error(
                "Machinery image not found:",
                image.src
            );

            card.remove();

            updateRunningGallery();
        };

        card.appendChild(image);
        container.appendChild(card);
    });
}

// ==========================================
// DUPLICATE IMAGES FOR CONTINUOUS SCROLL
// ==========================================

function updateRunningGallery() {
    if (!runningGroup || !runningGroupClone) return;

    runningGroupClone.replaceChildren();

    Array.from(runningGroup.children).forEach(card => {
        const clonedCard = card.cloneNode(true);
        runningGroupClone.appendChild(clonedCard);
    });
}

// ==========================================
// INITIALIZE GALLERY
// ==========================================

function initializeRunningGallery() {
    if (!runningGroup || !runningGroupClone) {
        console.warn("Machinery gallery HTML elements not found.");
        return;
    }

    runningGroup.replaceChildren();
    runningGroupClone.replaceChildren();

    createRunningImages(runningGroup);

    updateRunningGallery();

    console.log("Machinery image gallery initialized.");
}

// ==========================================
// CLICK A PHOTO TO SEE IT LARGE
// (moving gallery and service photos)
// ==========================================

const viewerContent = document.querySelector(".image-viewer-content");

// true = show only the photo, false = normal product popup
function setPhotoOnly(photoOnly) {
    if (!viewerContent || !imageCaption) return;

    imageCaption.hidden = photoOnly;
    viewerContent.style.gridTemplateColumns = photoOnly ? "1fr" : "";
}

function openPhoto(photo) {
    if (!imageDialog || !enlargedImage) return;

    setPhotoOnly(true);
    enlargedImage.src = photo.src;
    enlargedImage.alt = photo.alt;

    if (!imageDialog.open) {
        imageDialog.showModal();
    }
}

// one listener also covers the duplicated gallery images
document.addEventListener("click", function (event) {
    const photo = event.target.closest(
        ".running-image img, .service-photos img"
    );

    if (photo) {
        openPhoto(photo);
    }
});

// keyboard users can open service photos too
document.querySelectorAll(".service-photos img").forEach(photo => {
    photo.tabIndex = 0;
    photo.setAttribute("role", "button");
    photo.style.cursor = "zoom-in";

    photo.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openPhoto(photo);
        }
    });
});

// ==========================================
// START WEBSITE
// ==========================================

initializeRunningGallery();

loadProducts();

// ==========================================
// END OF JAVASCRIPT
// ==========================================