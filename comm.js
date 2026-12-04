const services = [
    {
        name: "Sketch",
        price: "₱150+",
        slots: 5,
        delivery: "2–3 days",
        description: "A loose character sketch focused on expression and pose. Send a character reference and the mood you have in mind.",
        images: ["pic2.jpg", "sketch3.png"]
    },
    {
        name: "Full Body",
        price: "₱650+",
        slots: 2,
        delivery: "7–10 days",
        description: "A head-to-toe illustration of one character. Include references for the outfit, shoes, and pose you would like.",
        images: ["armygirl.png",  "fullbody.png"]
    },
    {
        name: "Bust",
        price: "₱300+",
        slots: 4,
        delivery: "3–5 days",
        description: "A chest-up portrait that highlights the face, hairstyle, and expression. A good choice for a profile picture.",
        images: ["desertguy.png", "gangsta.png"]
    },
    {
        name: "Couple",
        price: "₱800+",
        slots: 2,
        delivery: "7–12 days",
        description: "Two people or characters illustrated together. Send a reference for each person and describe how you want them to interact.",
        images: ["couple2.png "]
    }
];

services.push(
    {
        name: "Pencil Portrait Sketch",
        price: "₱200+",
        slots: 4,
        delivery: "2–4 days",
        description: "A pencil-style portrait with soft shading. Send a clear face reference and tell me what expression you want.",
        images: ["harrypotter.png"]
    },
    {
        name: "Colored Sketch",
        price: "₱250+",
        slots: 3,
        delivery: "3–4 days",
        description: "A loose character sketch with a light wash of color. Include your character reference and favorite colors.",
        images: ["sakura.png"]
    },
    {
        name: "Chibi Full Body",
        price: "₱400+",
        slots: 4,
        delivery: "4–6 days",
        description: "Your character drawn head to toe in a playful chibi style. Choose a pose and one small accessory.",
        images: ["chibi.png", "narutochibi.png"]
    },
    {
        name: "Rendered Full Body",
        price: "₱900+",
        slots: 2,
        delivery: "8–12 days",
        description: "A full-length character illustration with detailed clothing, lighting, and shading.",
        images: ["collage.png"]
    },
    {
        name: "Line Art Bust",
        price: "₱220+",
        slots: 5,
        delivery: "2–4 days",
        description: "A chest-up portrait in clean line art, with attention to the hairstyle, expression, and outfit neckline.",
        images: ["lineart.png","lineartguy.png"]
    },
    {
        name: "Painted Bust",
        price: "₱450+",
        slots: 3,
        delivery: "4–7 days",
        description: "A softly painted chest-up portrait. Choose warm sunlight, cool evening light, or a mood of your own.",
        images: ["pic1.png", "deva.png"]
    },
    {
        name: "Chibi Couple",
        price: "₱600+",
        slots: 3,
        delivery: "5–8 days",
        description: "Two people or characters drawn together in chibi style. Send a reference for each person and an idea for their pose.",
        images: ["couplechibi.png"]
    },
    {
        name: "Couple Portrait",
        price: "₱950+",
        slots: 2,
        delivery: "8–12 days",
        description: "A painted portrait for two. Share your references and a detail that makes the portrait personal to you.",
        images: ["couple.png"]
    }
);

const search = document.querySelector("#serviceSearch");
const buttons = document.querySelectorAll(".commission-options button");
const results = document.querySelector("#serviceResults");
const statusLine = document.querySelector("#serviceStatus");
const template = document.querySelector("#serviceTemplate");

// Makes "full body", "Full Body", and "full-body" match the same service.
function normalize(text) {
    return text.toLowerCase().replace(/[\s-]+/g, "");
}

function createServiceCard(service) {
    const card = template.content.firstElementChild.cloneNode(true);

    card.querySelector("h2").textContent = service.name;
    card.querySelector(".commission-price").textContent = service.price;
    card.querySelector(".commission-slots").textContent =
        `${service.slots} ${service.slots === 1 ? "slot" : "slots"} available`;
    card.querySelector(".commission-time").textContent = `Delivery · ${service.delivery}`;
    card.querySelector(".commission-description").textContent = service.description;

    const gallery = card.querySelector(".commission-samples");

    service.images.forEach((path, index) => {
        const image = document.createElement("img");
        image.src = path;
        image.alt = `${service.name} commission sample ${index + 1}`;
        image.loading = "lazy";
        gallery.append(image);
    });
const requestButton = card.querySelector(".request-button");
requestButton.setAttribute("aria-label", `Request ${service.name} from Sara Lunn`);

requestButton.addEventListener("click", () => {
    document.querySelector("#requestService").value = service.name;
    document.querySelector("#requestPrice").value = service.price;
    document.querySelector("#requestDialog").showModal();
});
    return card;
}

function updateResults() {
    const query = normalize(search.value);
    const matches = services.filter(service =>
        normalize(service.name).includes(query)
    );

    results.replaceChildren(...matches.map(createServiceCard));

    if (matches.length === 0) {
        statusLine.textContent = "No matches. Try Sketch, Full Body, Bust, or Couple.";
    } else if (query === "") {
        statusLine.textContent = "Showing all commission services.";
    } else {
        statusLine.textContent =
            `${matches.length} matching ${matches.length === 1 ? "service" : "services"}.`;
    }

    buttons.forEach(button => {
        const selected = normalize(button.textContent) === query;
        button.setAttribute("aria-pressed", String(selected));
    });
}
const requestDialog = document.querySelector("#requestDialog");
const requestForm = document.querySelector("#requestForm");

document.querySelector("#closeRequest").addEventListener("click", () => {
    requestDialog.close();
});

requestForm.addEventListener("submit", (event) => {
    if (requestForm.action.endsWith("/YOUR_FORM_ID")) {
        event.preventDefault();
        alert("Email delivery has not been connected yet.");
    }
});
search.addEventListener("input", updateResults);

buttons.forEach(button => {
    button.addEventListener("click", () => {
        // Click the selected option again to show all services.
        const selected = button.getAttribute("aria-pressed") === "true";
        search.value = selected ? "" : button.textContent.trim();
        updateResults();
    });
});
