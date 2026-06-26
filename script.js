const apiKey = "9add01f3";

const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const movieContainer = document.getElementById("movieContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const loading = document.getElementById("loading");
const error = document.getElementById("error");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Display favorites when page loads
displayFavorites();

// Focus on search input
window.addEventListener("load", () => {
    searchInput.focus();
});

// Search button
searchBtn.addEventListener("click", searchMovies);

// Search using Enter key
searchInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        searchMovies();
    }
});

async function searchMovies() {

    const query = searchInput.value.trim();

    if (query === "") {
        alert("Please enter a movie name.");
        return;
    }

    loading.textContent = "🔍 Searching movies...";
    loading.classList.remove("hidden");
    error.classList.add("hidden");
    movieContainer.innerHTML = "";

    searchBtn.disabled = true;

    try {

        const response = await fetch(`https://www.omdbapi.com/?apikey=${apiKey}&s=${query}`);
        const data = await response.json();

        loading.classList.add("hidden");
        searchBtn.disabled = false;

        if (data.Response === "False") {
            error.textContent = "❌ No movies found.";
            error.classList.remove("hidden");
            return;
        }

        data.Search.forEach(movie => {

            const card = document.createElement("div");
            card.className = "movie-card";

            card.innerHTML = `
                <img
                    src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450?text=No+Image"}"
                    alt="${movie.Title}"
                    onerror="this.src='https://via.placeholder.com/300x450?text=No+Image'"
                >

                <h3>${movie.Title}</h3>

                <p><strong>Year:</strong> ${movie.Year}</p>

                <p><strong>Type:</strong> ${movie.Type}</p>

                <button>Add to Favorites ❤️</button>
            `;

            const button = card.querySelector("button");

            button.addEventListener("click", () => {
                addFavorite(movie);
            });

            movieContainer.appendChild(card);

        });

        searchInput.value = "";

    } catch (err) {

        loading.classList.add("hidden");
        searchBtn.disabled = false;

        error.textContent = "❌ Unable to connect. Please check your internet connection.";
        error.classList.remove("hidden");
    }
}

function addFavorite(movie) {

    const exists = favorites.some(item => item.imdbID === movie.imdbID);

    if (exists) {
        alert("This movie is already in your favorites.");
        return;
    }

    favorites.push(movie);

    localStorage.setItem("favorites", JSON.stringify(favorites));

    displayFavorites();

    alert(`${movie.Title} added to Favorites! ❤️`);
}

function displayFavorites() {

    favoritesContainer.innerHTML = "";

    if (favorites.length === 0) {
        favoritesContainer.innerHTML = "<p>No favorite movies yet.</p>";
        return;
    }

    favorites.forEach(movie => {

        const card = document.createElement("div");
        card.className = "movie-card";

        card.innerHTML = `
            <img
                src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450?text=No+Image"}"
                alt="${movie.Title}"
                onerror="this.src='https://via.placeholder.com/300x450?text=No+Image'"
            >

            <h3>${movie.Title}</h3>

            <p><strong>Year:</strong> ${movie.Year}</p>

            <button>Remove ❌</button>
        `;

        const removeBtn = card.querySelector("button");

        removeBtn.addEventListener("click", () => {
            removeFavorite(movie.imdbID);
        });

        favoritesContainer.appendChild(card);

    });
}

function removeFavorite(id) {

    favorites = favorites.filter(movie => movie.imdbID !== id);

    localStorage.setItem("favorites", JSON.stringify(favorites));

    displayFavorites();
}