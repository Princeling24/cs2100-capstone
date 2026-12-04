function buildSearchURL(query) {
    return `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`;
}

async function fetchShows(query) {
  const url = buildSearchURL(query);
  console.log("Fetching: ", url);
  
  const response = await fetch(url);
  console.log("Status: ", response.status);
  
  return await response.json();
}

function processShows(result) {
    const superheroGenres = ["Action", "Adventure", "Science-Fiction", "Fantasy", "Drama", "Comedy"];
    
  return result.filter(item => item.show.genres.some(genre => superheroGenres.includes(genre))).map(item => {
      const tempDiv = document.createElement("div");
      tempDiv.innterHTML = item.show.summary || "No description available";
      const cleanSummary = tempDiv.textContent || tempDiv.innerText || "No description available";

      return {
        name: item.show.name,
        rating: item.show.rating.average,
        genres: item.show.genres,
        image: item.show.image ? item.show.image.medium : "placeholder.jpg",
        status: item.show.status,
        type: item.show.type,
        summary: cleanSummary
      };
  });
}

let allShows = [];

function renderShows(shows) {
  const container = document.getElementById("resultsContainer");
  container.innerHTML = "";

  if (shows.length === 0) {
      container.textContent = "No shows found.";
      return;
  }
    
  const fragment = document.createDocumentFragment();
  shows.forEach(show => {
    const card = document.createElement("article");
    card.classList.add("show-card");

    card.dataset.rating = show.rating || 0;
    card.dataset.genre = show.genres.join(",");

    const leftCol = document.createElement("div");
    leftCol.classList.add("card-left");

    const title = document.createElement("h4");
      title.textContent = show.name;

    const rating = document.createElement("p");
    rating.textContent = `Rating: ${show.rating ?? "N/A"}`;

    const genres = document.createElement("p");
    genres.textContent = `Genres: ${show.genres.join(", ")}`;

    const image = document.createElement("img");
      image.src = show.image;
      image.alt = `${show.name} poster`;

    leftCol.appendChild(title);
    leftCol.appendChild(rating);
    leftCol.appendChild(genres);
    leftCol.appendChild(image);

    const rightCol = document.createElement("div");
    rightCol.classList.add("card-right");

    const summaryHeader = document.createElement("h5");
    summaryHeader.textContent = "Description";

    const summary = document.createElement("p");
    summary.textContent = show.summary;

    rightCol.appendChild(summaryHeader);
    rightCol.appendChild(summary);

    card.appendChild(leftCol);
    card.appendChild(rightCol);

    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

async function searchShows(query) {
  try {
    const results = await fetchShows(query);
    const shows = processShows(results);
    allShows = shows;
    renderShows(shows);
  }
  catch (error) {
    console.error("error fetching shows:", error);
  }
}

function applyFilters() {
    const selectGenre = document.getElementById("genre").value;
    const selectStatus = document.getElementById("status").value;
    const selectType = document.getElementById("type").value;
    
    const searchText = document.getElementById("search").value.trim().toLowerCase();
    const rawRating = document.getElementById("rating").value.trim();
    const minRating = rawRating === "" ? 0 : Number(rawRating);

    const filteredShows = allShows.filter(show => {
        const nameMatch = show.name.toLowerCase().includes(searchText);
        const genreMatch = selectGenre === "All" || show.genres.includes(selectGenre);

        const ratingMatch = minRating === 0 || (typeof show.rating === "number" && !Number.isNaN(show.rating) && show.rating >= minRating);

        let statusMatch = true;
        if (selectStatus === "On-going") {
            statusMatch = show.status === "Running"; 
        }
        else if (selectStatus === "Completed") {
          statusMatch = show.status === "Ended";
        }
        else if (selectStatus === "Coming Soon") {
          statusMatch = show.status === "To Be Determined" || show.status === "In Development";
        }

        let typeMatch = true;
        if (selectType === "Animated") {
            typeMatch = show.type === "Animation" || show.genres.includes("Animation");
        }
        else if (selectType === "Live Action") {
            typeMatch = show.type !== "Animation" && !show.genres.includes("Animation");
        }

    return nameMatch && genreMatch && ratingMatch && statusMatch && typeMatch;
  });

  renderShows(filteredShows);
}

document.getElementById("search").addEventListener("input", applyFilters);

function validateForm() {
  document.getElementById("searchError").textContent = "";
    document.getElementById("ratingError").textContent = "";
    
  let valid = true;
  const search = document.getElementById("search").value.trim();
  const rating = document.getElementById("rating").value;

  if (search === "") { 
    valid = false; 
    document.getElementById("searchError").textContent = "Search must be valid";
    return valid;
  }

  if (rating !== "" && (rating < 1 || rating > 10)) {
    valid = false; 
    document.getElementById("ratingError").textContent = "Rating must be between 1 and 10";
    return valid;
  }

  return valid;
}

document.getElementById("searchForm").addEventListener("submit", async function(event) {
  event.preventDefault();
  if (!validateForm()) {
    return;
  }

  const query = document.getElementById("search").value;
  await searchShows(query);
});

document.getElementById("genre").addEventListener("change", applyFilters);

document.getElementById("rating").addEventListener("input", applyFilters);

document.getElementById("status").addEventListener("change", applyFilters);

document.getElementById("type").addEventListener("change", applyFilters);
