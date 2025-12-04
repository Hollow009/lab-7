
const UNSPLASH_ACCESS_KEY = "2eGojdqvGuE4UmrbW7hYrORPx7YTx2tYQ6pq4RjVc1A";


const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const methodSelect = document.getElementById("method-select");
const searchBtn = document.getElementById("search-btn");
const clearBtn = document.getElementById("clear-btn");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = "";
  if (type) {
    statusEl.classList.add(type);
  }
}

function clearResults() {
  resultsEl.innerHTML = "";
}

function renderPhotos(photos) {
  clearResults();

  if (!photos || photos.length === 0) {
    setStatus("No results found.", "error");
    return;
  }

  photos.forEach((photo) => {
    const card = document.createElement("article");
    card.className = "photo-card";

    const img = document.createElement("img");
    img.src = photo.urls.small;
    img.alt = photo.alt_description || "Unsplash Photo";

    // Mouse event
    img.addEventListener("click", () => {
      window.open(photo.links.html, "_blank");
    });

    const info = document.createElement("div");
    info.className = "photo-info";

    const author = document.createElement("span");
    author.textContent = photo.user.name || "Unknown";

    const link = document.createElement("a");
    link.href = photo.links.html;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View";

    info.appendChild(author);
    info.appendChild(link);

    card.appendChild(img);
    card.appendChild(info);

    resultsEl.appendChild(card);
  });

  setStatus(`Found ${photos.length} photos.`, "");
}

function buildSearchUrl(query) {
  const baseUrl = "https://api.unsplash.com/search/photos";
  const params = new URLSearchParams({
    query: query,
    per_page: "24",
    page: "1"
  });
  return `${baseUrl}?${params.toString()}`;
}

function fetchWithXHR(query) {
  const url = buildSearchUrl(query);

  const xhr = new XMLHttpRequest();
  xhr.open("GET", url, true);
  xhr.setRequestHeader("Authorization", "Client-ID " + UNSPLASH_ACCESS_KEY);

  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status < 300) {
      try {
        const data = JSON.parse(xhr.responseText);
        renderPhotos(data.results);
      } catch (e) {
        console.error(e);
        setStatus("Error parsing XHR response.", "error");
      }
    } else {
      setStatus("XHR request failed: " + xhr.status, "error");
    }
  };

  xhr.onerror = function () {
    setStatus("Network error (XHR).", "error");
  };

  xhr.send();
}

function fetchWithFetchPromise(query) {
  const url = buildSearchUrl(query);

  fetch(url, {
    headers: {
      Authorization: "Client-ID " + UNSPLASH_ACCESS_KEY
    }
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("HTTP error! Status: " + response.status);
      }
      return response.json();
    })
    .then((data) => {
      renderPhotos(data.results);
    })
    .catch((error) => {
      console.error(error);
      setStatus("Fetch (promise) failed: " + error.message, "error");
    });
}

async function fetchWithAsyncAwait(query) {
  const url = buildSearchUrl(query);

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: "Client-ID " + UNSPLASH_ACCESS_KEY
      }
    });

    if (!response.ok) {
      throw new Error("HTTP error! Status: " + response.status);
    }

    const data = await response.json();
    renderPhotos(data.results);
  } catch (error) {
    console.error(error);
    setStatus("Fetch (async/await) failed: " + error.message, "error");
  }
}

function handleSearch(event) {
  event.preventDefault();

  const query = searchInput.value.trim();
  const method = methodSelect.value;

  if (!query) {
    setStatus("Please type something to search.", "error");
    return;
  }

  clearResults();
  setStatus(`Searching for "${query}" using ${method.toUpperCase()}...`, "loading");

  if (!UNSPLASH_ACCESS_KEY || UNSPLASH_ACCESS_KEY === "YOUR_ACCESS_KEY_HERE") {
    setStatus("Please set your Unsplash Access Key in script.js", "error");
    return;
  }

  if (method === "xhr") {
    fetchWithXHR(query);
  } else if (method === "fetch") {
    fetchWithFetchPromise(query);
  } else if (method === "async-await") {
    fetchWithAsyncAwait(query);
  }
}

searchForm.addEventListener("submit", handleSearch);

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  clearResults();
  setStatus("Cleared results.");
});

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
  }
});
