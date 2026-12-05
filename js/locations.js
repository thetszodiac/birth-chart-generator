
/* =========================================
   THE TS ZODIAC — LOCATION SEARCH
   ========================================= */

/*
    Uses the Open-Meteo Geocoding API.

    Searches for towns and cities and returns:
    - Place name
    - Region
    - Country
    - Latitude
    - Longitude
    - Timezone

    The selected location is made available
    to the birth chart calculation engine.
*/


// 1. ELEMENTS

const birthPlaceInput = document.getElementById("birthPlace");

const locationSuggestions = document.getElementById(
    "locationSuggestions"
);


// 2. LOCATION DATA

window.birthChartLocation = null;

let searchTimer = null;
let searchController = null;
let activeSuggestion = -1;
let currentResults = [];


// 3. SEARCH LOCATIONS

async function searchLocations(query) {

    // Cancel any previous search

    if (searchController) {
        searchController.abort();
    }

    searchController = new AbortController();

    const controller = searchController;

    const url =
        "https://geocoding-api.open-meteo.com/v1/search" +
        "?name=" + encodeURIComponent(query) +
        "&count=8" +
        "&language=en" +
        "&format=json";

    try {

        const response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error("Location search failed.");
        }

        const data = await response.json();

        // Ignore outdated searches

        if (controller !== searchController) {
            return;
        }

        currentResults = data.results || [];

        displayLocationSuggestions(currentResults);

    } catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        locationSuggestions.replaceChildren();

        const message = document.createElement("p");

        message.className = "field-note";
        message.textContent =
            "Unable to search locations. Please try again.";

        locationSuggestions.appendChild(message);

        console.error("Location search error:", error);

    }

}


// 4. DISPLAY SUGGESTIONS

function displayLocationSuggestions(results) {

    locationSuggestions.replaceChildren();

    activeSuggestion = -1;

    if (!results.length) {

        const message = document.createElement("p");

        message.className = "field-note";
        message.textContent = "No matching locations found.";

        locationSuggestions.appendChild(message);

        return;
    }

    results.forEach((place, index) => {

        const button = document.createElement("button");

        button.type = "button";
        button.setAttribute("role", "option");

        const details = [
            place.name,
            place.admin1,
            place.country
        ].filter(Boolean);

        button.textContent = details.join(", ");

        button.addEventListener("click", () => {
            selectLocation(place);
        });

        locationSuggestions.appendChild(button);

    });

}


// 5. SELECT A LOCATION

function selectLocation(place) {

    // Save the selected location

    window.birthChartLocation = {

        name: place.name,

        region: place.admin1 || "",

        country: place.country || "",

        countryCode: place.country_code || "",

        latitude: Number(place.latitude),

        longitude: Number(place.longitude),

        timezone: place.timezone || null

    };


    // Display the selected location

    const selected = window.birthChartLocation;

    birthPlaceInput.value = [
        selected.name,
        selected.region,
        selected.country
    ].filter(Boolean).join(", ");


    // Clear suggestions

    locationSuggestions.replaceChildren();

    currentResults = [];

    activeSuggestion = -1;

    console.log(
        "Selected birthplace:",
        window.birthChartLocation
    );

}


// 6. KEYBOARD NAVIGATION

birthPlaceInput.addEventListener("keydown", (event) => {

    const buttons = locationSuggestions.querySelectorAll("button");

    if (!buttons.length) {
        return;
    }


    // Move down the suggestions

    if (event.key === "ArrowDown") {

        event.preventDefault();

        activeSuggestion = Math.min(
            activeSuggestion + 1,
            buttons.length - 1
        );

        updateActiveSuggestion(buttons);

    }


    // Move up the suggestions

    else if (event.key === "ArrowUp") {

        event.preventDefault();

        activeSuggestion = Math.max(
            activeSuggestion - 1,
            0
        );

        updateActiveSuggestion(buttons);

    }


    // Select highlighted suggestion

    else if (event.key === "Enter" && activeSuggestion >= 0) {

        event.preventDefault();

        buttons[activeSuggestion].click();

    }


    // Close suggestions

    else if (event.key === "Escape") {

        locationSuggestions.replaceChildren();

        activeSuggestion = -1;

    }

});


// 7. UPDATE KEYBOARD HIGHLIGHT

function updateActiveSuggestion(buttons) {

    buttons.forEach((button, index) => {

        button.setAttribute(
            "aria-selected",
            index === activeSuggestion ? "true" : "false"
        );

        if (index === activeSuggestion) {
            button.scrollIntoView({
                block: "nearest"
            });
        }

    });

}


// 8. WATCH THE INPUT FIELD

birthPlaceInput.addEventListener("input", () => {

    const query = birthPlaceInput.value.trim();

    // A manually changed location is no longer selected

    window.birthChartLocation = null;

    currentResults = [];

    activeSuggestion = -1;

    clearTimeout(searchTimer);

    if (searchController) {
        searchController.abort();
    }

    locationSuggestions.replaceChildren();

    // Wait until at least two characters are entered

    if (query.length < 2) {
        return;
    }

    // Debounce requests while the user is typing

    searchTimer = setTimeout(() => {

        searchLocations(query);

    }, 500);

});

