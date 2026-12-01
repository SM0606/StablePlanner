const searchInput = document.getElementById("searchInput");
const searchPreview = document.getElementById("searchPreview");

searchInput.addEventListener("input", function () {
    searchPreview.textContent = searchInput.value;
});