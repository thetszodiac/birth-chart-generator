
/* =========================================
   THE TS ZODIAC — MAIN APPLICATION
   ========================================= */


/* 1. PAGE ELEMENTS */

const birthChartForm = document.getElementById("birthChartForm");

const birthDateInput = document.getElementById("birthDate");

const birthTimeInput = document.getElementById("birthTime");

const formError = document.getElementById("formError");

const generateButton = document.querySelector(".generate");

const newChartButton = document.getElementById("newChart");

const resultsSection = document.getElementById("results");

const birthPlaceField = document.getElementById("birthPlace");


/* 1.5 SPARKLES AROUND GENERATE BUTTON */

function animateGenerateSparkles() {

    // Remove previous sparkles

    document.querySelectorAll(".sparkle").forEach(
        sparkle => sparkle.remove()
    );

    // Find the generate button wrapper

    const buttonWrapper = document.querySelector(
        ".generate-wrapper"
    );

    // Sparkle positions

    const sparklePositions = [
        { top: "-12px", left: "-15px", symbol: "✦" },
        { top: "-15px", right: "-14px", symbol: "✧" },
        { bottom: "-10px", left: "5px", symbol: "·" },
        { bottom: "-12px", right: "4px", symbol: "✦" }
    ];

    // Create the sparkles

    sparklePositions.forEach((position, index) => {

        const sparkle = document.createElement("span");

        sparkle.className = "sparkle";

        sparkle.textContent = position.symbol;

        Object.assign(sparkle.style, position);

        sparkle.style.animationDelay =
            (index * 0.12) + "s";

        buttonWrapper.appendChild(sparkle);

    });

}


/* 2. CLEAR ERRORS */

function clearFormError() {
    formError.textContent = "";
}


/* 3. GENERATE A BIRTH CHART */

async function generateBirthChart(event) {

    event.preventDefault();

    clearFormError();

    // Check required information

    const birthDate = birthDateInput.value;

    const birthTime = birthTimeInput.value;

    const location = window.birthChartLocation;

    if (!birthDate || !birthTime || !birthPlaceField.value.trim()) {

        formError.textContent =
            "Please complete all your birth details.";

        return;
    }

    // Ensure a recognised birthplace has been selected

    if (!location) {

        formError.textContent =
            "Please select your birthplace from the location suggestions.";

        birthPlaceField.focus();

        return;
    }

    // Prevent duplicate submissions

    generateButton.disabled = true;

    generateButton.textContent = "calculating ✧";

    try {

        // Calculate the birth chart

        const chart = await window.calculateBirthChart(
            birthDate,
            birthTime,
            location
        );

        // Display the results

window.renderBirthChartResults(chart);

// Animate sparkles around the generate button

animateGenerateSparkles();

        // Keep the results available for future features

        window.currentBirthChart = chart;

    } catch (error) {

        console.error("Birth chart calculation error:", error);

        formError.textContent =
            "Something went wrong while calculating your chart. Please check your details and try again.";

    } finally {

        generateButton.disabled = false;

        generateButton.textContent = "generate 🫶";
    }
}


/* 4. GENERATE ANOTHER CHART */

function resetBirthChart() {

    // Clear the form

    birthChartForm.reset();

    // Clear the selected location

    window.birthChartLocation = null;

    window.currentBirthChart = null;

    // Clear suggestions and errors

    document.getElementById(
        "locationSuggestions"
    ).replaceChildren();

    clearFormError();

    // Hide previous results

    resultsSection.hidden = true;

    // Return to the form

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


/* 5. EVENT LISTENERS */

birthChartForm.addEventListener(
    "submit",
    generateBirthChart
);

newChartButton.addEventListener(
    "click",
    resetBirthChart
);


/* 6. CLEAR ERRORS WHEN DETAILS CHANGE */

[birthDateInput, birthTimeInput].forEach(input => {

    input.addEventListener("change", clearFormError);

});

birthPlaceField.addEventListener("input", clearFormError);


/* 7. INITIALISE */

console.log("The TS Zodiac Birth Chart Generator is ready.");
