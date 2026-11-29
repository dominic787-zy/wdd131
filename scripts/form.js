// Build the product <select> options from the products array.
const productSelect = document.getElementById("product");

products.forEach(function (product) {
  const option = document.createElement("option");
  option.value = product.id;         // id is used as the value
  option.textContent = product.name; // name is displayed
  productSelect.appendChild(option);
});
