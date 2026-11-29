const params = new URLSearchParams(window.location.search);
const summary = document.getElementById("summary");
const countMessage = document.getElementById("count-message");

// Only count when the page was reached through a form submission.
if (params.has("product")) {
  let count = 0;
  try {
    count = parseInt(localStorage.getItem("reviewCount"), 10) || 0;
    count += 1;
    localStorage.setItem("reviewCount", String(count));
  } catch (e) {
    count = 1; // storage unavailable (e.g. blocked); still show a message
  }
  countMessage.textContent = "You have submitted " + count + (count === 1 ? " review" : " reviews") + " from this browser.";
} else {
  countMessage.textContent = "No review was submitted. Use the form to write one.";
}

function addRow(label, value) {
  const dt = document.createElement("dt");
  dt.textContent = label;
  const dd = document.createElement("dd");
  dd.textContent = value;
  summary.append(dt, dd);
}

if (params.has("product")) {
  const match = products.find(function (p) { return p.id === params.get("product"); });
  addRow("Product", match ? match.name : params.get("product"));

  const rating = parseInt(params.get("rating"), 10);
  if (rating >= 1 && rating <= 5) {
    addRow("Rating", "\u2605".repeat(rating) + "\u2606".repeat(5 - rating) + " (" + rating + " of 5)");
  }

  const date = params.get("install-date");
  if (date) {
    const parts = date.split("-");
    const local = new Date(parts[0], parts[1] - 1, parts[2]);
    addRow("Installed", local.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }));
  }

  const features = params.getAll("features");
  addRow("Useful features", features.length ? features.join(", ") : "None selected");
  addRow("Review", params.get("review") || "No written review");
  addRow("Name", params.get("username") || "Anonymous");
}
