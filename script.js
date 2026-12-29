
const searchBtn = document.getElementById("searchBtn");
const artistInput = document.getElementById("artistInput");
const result = document.getElementById("result");

// Store the artist search results
let currentArtists = [];


// =================================
// 1. SEARCH ARTIST
// =================================

async function searchArtist() {

    const artistName = artistInput.value.trim();

    // Check empty input
    if (artistName === "") {

        result.innerHTML =
            '<p class="message">Please enter an artist name.</p>';

        return;
    }

    try {

        result.innerHTML =
            '<p class="message">Searching artists...</p>';

        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&entity=musicArtist&limit=20&country=IN`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Artist search failed");
        }

        const data = await response.json();

        console.log("API Response:", data);

        // Filter matching artists
        currentArtists = data.results.filter(function(artist) {

            return artist.artistName
                .toLowerCase()
                .includes(artistName.toLowerCase());

        });

        // Display artist results
        displayArtists();

    } catch (error) {

        console.log("Artist Search Error:", error);

        result.innerHTML =
            '<p class="message">Something went wrong. Please try again.</p>';

    }

}


// =================================
// 2. DISPLAY ARTISTS
// =================================

function displayArtists() {

    result.innerHTML = "";

    if (currentArtists.length === 0) {

        result.innerHTML =
            '<p class="message">No artists found.</p>';

        return;
    }

    currentArtists.forEach(function(artist) {

        result.innerHTML += `

            <div class="artist-card">

                <h3>${artist.artistName}</h3>

                <p>${artist.primaryGenreName || "Genre not available"}</p>

                <button onclick="searchAlbums(${artist.artistId})">
                    View Albums
                </button>

            </div>

        `;

    });

}


// =================================
// 3. SEARCH ALBUMS
// =================================

async function searchAlbums(artistId) {

    try {

        result.innerHTML =
            '<p class="message">Loading albums...</p>';

        const url = `https://itunes.apple.com/lookup?id=${artistId}&entity=album&limit=50&country=IN`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Album search failed");
        }

        const data = await response.json();

        console.log("Album Response:", data);

        // Keep only album records
        const albums = data.results.filter(function(item) {

            return item.wrapperType === "collection";

        });

        // Display back button and heading
       result.innerHTML = `
    <div class="results-header">
        <button onclick="displayArtists()" class="back-btn">
            ← Back to Artists
        </button>

        <h2>Albums</h2>
    </div>

    <div class="album-grid" id="albumGrid"></div>
`;

        if (albums.length === 0) {

            result.innerHTML +=
                '<p class="message">No albums found.</p>';

            return;
        }

        // Display album cards
        albums.forEach(function(album) {

            const releaseYear = album.releaseDate
                ? album.releaseDate.slice(0, 4)
                : "Unknown";

            const artwork = album.artworkUrl100 || "";

            document.getElementById("albumGrid").innerHTML += `

                <div class="album-card">

                    <img
                        src="${artwork}"
                        alt="${album.collectionName}"
                    >

                    <h3>${album.collectionName}</h3>

                    <p>Release year: ${releaseYear}</p>

                </div>

            `;

        });

    } catch (error) {

        console.log("Album Search Error:", error);

        result.innerHTML = `
            <button onclick="displayArtists()" class="back-btn">
                ← Back to Artists
            </button>

            <p class="message">
                Unable to load albums. Please try again.
            </p>
        `;

    }

}


// =================================
// 4. SEARCH BUTTON EVENT
// =================================

searchBtn.addEventListener("click", searchArtist);


// =================================
// 5. ENTER KEY EVENT
// =================================

artistInput.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {

        searchArtist();

    }

});
