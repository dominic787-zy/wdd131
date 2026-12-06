const properties = [
  { id: 1, name: "Palm Breeze Studio", area: "Bamburi", price: 4500, guests: 2, amenities: ["Wi-Fi", "Air conditioning", "Beach 3 minutes away"], image: "images/stay-1.svg", alt: "Illustration of a blue studio house beside the sea" },
  { id: 2, name: "Coral Sunset Apartment", area: "Bamburi", price: 6500, guests: 4, amenities: ["Wi-Fi", "Pool access", "Fully equipped kitchen"], image: "images/stay-2.svg", alt: "Illustration of a red-roofed apartment at sunset" },
  { id: 3, name: "Mangrove Family Home", area: "Shanzu", price: 9500, guests: 6, amenities: ["Garden", "Parking", "Air conditioning", "Backup generator"], image: "images/stay-3.svg", alt: "Illustration of a green family home with a garden" },
  { id: 4, name: "Nyali Skyline Suite", area: "Nyali", price: 8000, guests: 3, amenities: ["Sea view", "Wi-Fi", "Gym access"], image: "images/stay-4.svg", alt: "Illustration of a modern suite under a bright sun" },
  { id: 5, name: "Swahili Courtyard Villa", area: "Bamburi", price: 14000, guests: 8, amenities: ["Private pool", "Chef on request", "Parking", "Wi-Fi"], image: "images/stay-5.svg", alt: "Illustration of a coastal villa with a courtyard" },
  { id: 6, name: "Dolphin Cove Cottage", area: "Mtwapa", price: 5500, guests: 2, amenities: ["Quiet location", "Wi-Fi", "Breakfast included"], image: "images/stay-6.svg", alt: "Illustration of a small cottage near a cove" }
];

const FAVORITES_KEY = "bamburiFavorites";
const VISITOR_KEY = "bamburiVisitor";

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function cardTemplate(property, favorites) {
  const isFavorite = favorites.includes(property.id);
  const amenityItems = property.amenities.map((item) => `<li>${item}</li>`).join("");
  return `
    <article class="card">
      <img src="${property.image}" alt="${property.alt}" width="600" height="400" loading="lazy">
      <div class="card-body">
        <h3>${property.name}</h3>
        <p>${property.area}, sleeps ${property.guests}</p>
        <p class="price">KES ${property.price.toLocaleString()} per night</p>
        <ul class="amenities">${amenityItems}</ul>
        <button type="button" class="fav" data-id="${property.id}" aria-pressed="${isFavorite}">${isFavorite ? "Saved" : "Save"}</button>
        <a class="button" href="contact.html?stay=${property.id}">Inquire</a>
      </div>
    </article>`;
}

function renderCards(list, container) {
  const favorites = getFavorites();
  container.innerHTML = list.map((property) => cardTemplate(property, favorites)).join("");
}

function toggleFavorite(id) {
  const favorites = getFavorites();
  const updated = favorites.includes(id) ? favorites.filter((favId) => favId !== id) : [...favorites, id];
  saveFavorites(updated);
}

function filterProperties() {
  const maxPrice = Number(document.querySelector("#max-price").value);
  const guests = Number(document.querySelector("#min-guests").value) || 1;
  const favoritesOnly = document.querySelector("#favorites-only").checked;
  const favorites = getFavorites();
  return properties.filter((property) => {
    const priceOk = maxPrice === 0 || property.price <= maxPrice;
    const guestsOk = property.guests >= guests;
    const favoriteOk = !favoritesOnly || favorites.includes(property.id);
    return priceOk && guestsOk && favoriteOk;
  });
}

function updateListings() {
  const container = document.querySelector("#listings");
  const count = document.querySelector("#result-count");
  const results = filterProperties();
  if (results.length === 0) {
    container.innerHTML = "";
    count.textContent = `No stays match your filters. Try a higher price or fewer guests.`;
  } else {
    renderCards(results, container);
    count.textContent = `Showing ${results.length} of ${properties.length} stays.`;
  }
}

function initListings() {
  const container = document.querySelector("#listings");
  updateListings();
  document.querySelectorAll("#max-price, #min-guests, #favorites-only").forEach((control) => {
    control.addEventListener("input", updateListings);
  });
  container.addEventListener("click", (event) => {
    const button = event.target.closest(".fav");
    if (button) {
      toggleFavorite(Number(button.dataset.id));
      updateListings();
    }
  });
}

function initFeatured() {
  const container = document.querySelector("#featured");
  const featured = properties.filter((property) => property.price >= 6500).slice(0, 3);
  renderCards(featured, container);
  container.addEventListener("click", (event) => {
    const button = event.target.closest(".fav");
    if (button) {
      toggleFavorite(Number(button.dataset.id));
      renderCards(featured, container);
    }
  });
}

function initContact() {
  const form = document.querySelector("#inquiry-form");
  const status = document.querySelector("#form-status");
  const stay = document.querySelector("#stay");
  const checkin = document.querySelector("#checkin");

  stay.insertAdjacentHTML("beforeend", properties.map((p) => `<option value="${p.id}">${p.name} (KES ${p.price.toLocaleString()})</option>`).join(""));
  checkin.min = new Date().toISOString().split("T")[0];

  const preselected = new URLSearchParams(window.location.search).get("stay");
  if (preselected) {
    stay.value = preselected;
  }
  const savedName = localStorage.getItem(VISITOR_KEY);
  if (savedName) {
    document.querySelector("#name").value = savedName;
    status.textContent = `Welcome back, ${savedName}!`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const chosen = properties.find((p) => p.id === Number(data.get("stay")));
    const nights = Number(data.get("nights"));
    if (!chosen) {
      status.textContent = `Please choose a stay.`;
      return;
    }
    const total = chosen.price * nights;
    localStorage.setItem(VISITOR_KEY, data.get("name"));
    status.textContent = `Thank you, ${data.get("name")}! Your inquiry for ${chosen.name} (${nights} nights from ${data.get("checkin")}, about KES ${total.toLocaleString()}) was received. We will reply by ${data.get("reply")}.`;
    form.reset();
  });
}

if (document.querySelector("#listings")) {
  initListings();
}
if (document.querySelector("#featured")) {
  initFeatured();
}
if (document.querySelector("#inquiry-form")) {
  initContact();
}
