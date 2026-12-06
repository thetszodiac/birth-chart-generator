
/* =========================================
   THE TS ZODIAC — BIRTH CHART RESULTS
   ========================================= */


/* 1. FORMAT ZODIAC SIGNS */

function formatSign(sign) {

    if (!sign) return "";

    return sign.charAt(0).toUpperCase() + sign.slice(1).toLowerCase();

}


/* 2. FORMAT DEGREES AND MINUTES */

function formatDegrees(longitude) {

    const degreesInSign =
        ((longitude % 30) + 30) % 30;

    // Convert decimal degrees into minutes

    const totalMinutes = Math.min(
        1799,
        Math.round(degreesInSign * 60)
    );

    const degrees = Math.floor(totalMinutes / 60);

    const minutes = totalMinutes % 60;

    return `${degrees}°${String(minutes).padStart(2, "0")}′`;

}


/* 3. FORMAT BIRTH DATE */

function formatBirthDate(dateString) {

    const [year, month, day] = dateString
        .split("-")
        .map(Number);

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


/* 4. FORMAT BIRTH TIME */

function formatBirthTime(timeString) {

    const [hours, minutes] = timeString
        .split(":")
        .map(Number);

    const period = hours >= 12 ? "PM" : "AM";

    const displayHour = hours % 12 || 12;

    return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;

}


/* 5. DISPLAY A SINGLE PLACEMENT */

function createPlacementRow(placement) {

    const row = document.createElement("div");

    row.className = "placement-row";


    const name = document.createElement("span");

    name.className = "placement-name";

    name.textContent = placement.label;


    const value = document.createElement("div");

    value.className = "placement-value";


    const sign = document.createElement("strong");

    sign.textContent = formatSign(placement.sign);


    const degree = document.createElement("small");

    degree.textContent = formatDegrees(placement.longitude);


    value.appendChild(sign);

    value.appendChild(degree);


    row.appendChild(name);

    row.appendChild(value);


    return row;

}


/* 6. DISPLAY PLACEMENT LISTS */

function renderPlacementList(containerId, placements) {

    const container = document.getElementById(containerId);

    container.replaceChildren();

    placements.forEach(placement => {

        container.appendChild(
            createPlacementRow(placement)
        );

    });

}


/* 7. POPULATE THE BIG THREE */

function renderBigThree(placements) {

    const elements = {

        sun: {
            sign: "sunSign",
            degree: "sunDegree"
        },

        moon: {
            sign: "moonSign",
            degree: "moonDegree"
        },

        ascendant: {
            sign: "risingSign",
            degree: "risingDegree"
        }

    };


    placements.forEach(placement => {

        const element = elements[placement.key];

        if (!element) return;


        document.getElementById(element.sign).textContent =
            formatSign(placement.sign);


        document.getElementById(element.degree).textContent =
            formatDegrees(placement.longitude);

    });

}


/* 8. DISPLAY BIRTH DETAILS */

function renderBirthSummary(details) {

    const location = [
        details.location,
        details.region,
        details.country
    ].filter((value, index, array) =>
        value && array.indexOf(value) === index
    ).join(", ");


    const summary = [
        formatBirthDate(details.date),
        formatBirthTime(details.time),
        location
    ].join(" · ");


    document.getElementById("birthSummary").textContent =
        summary;

}


/* 9. RENDER THE COMPLETE BIRTH CHART */

function renderBirthChartResults(chart) {

    if (!chart || !chart.bigThree || !chart.planetary) {

        throw new Error("Invalid birth chart results.");

    }


    // Big Three

    renderBigThree(chart.bigThree);


    // Planetary placements

    renderPlacementList(
        "planetaryPlacements",
        chart.planetary
    );


    // Additional placements

    renderPlacementList(
        "additionalPlacements",
        chart.additional
    );


    // Birth details

    renderBirthSummary(chart.birthDetails);


    // Reveal results

    const results = document.getElementById("results");

    results.hidden = false;

   // Gently scroll to the birthplace field

document.getElementById("birthPlace").scrollIntoView({
    behavior: "smooth",
    block: "start"
});

}


/* 10. MAKE FUNCTION AVAILABLE TO THE APP */

window.renderBirthChartResults = renderBirthChartResults;

