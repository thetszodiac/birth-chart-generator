
/* =========================================
   THE TS ZODIAC — BIRTH CHART CALCULATIONS
   ========================================= */

/*
    Calculation engine: Falcon Ephemeris
    Version: 0.2.1
    Licence: AGPL-3.0-or-later

    Zodiac: Tropical
    Positions: Geocentric
    Lilith: Mean Black Moon Lilith

    This file calculates:
    - 10 planetary placements
    - Ascendant
    - North Node
    - Chiron
    - Mean Black Moon Lilith

    No house placements are displayed.
*/


// 1. LOAD THE EPHEMERIS LIBRARY

const EPHEMERIS_URL =
    "https://esm.sh/falcon-ephemeris@0.2.1/chart?bundle";

let ephemerisModule = null;

async function loadEphemeris() {

    if (!ephemerisModule) {

        ephemerisModule = await import(EPHEMERIS_URL);

    }

    return ephemerisModule;

}


// 2. PLACEMENT DEFINITIONS

const PLANETARY_BODIES = [
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto"
];

const ADDITIONAL_BODIES = [
    "northNode",
    "chiron",
    "lilith"
];


// 3. FORMAT A PLACEMENT

function preparePlacement(key, label, data) {

    if (!data) {
        throw new Error(
            "Unable to calculate placement: " + label
        );
    }

    return {

        key: key,

        label: label,

        sign: data.sign,

        symbol: data.symbol,

        degrees: data.degreesInSign,

        longitude: data.longitude,

        retrograde: data.retrograde ?? false

    };

}


// 4. CALCULATE THE COMPLETE BIRTH CHART

async function calculateBirthChart(
    birthDate,
    birthTime,
    location
) {

    // Check that all required details are available

    if (!birthDate || !birthTime || !location) {
        throw new Error(
            "Please provide your birth date, time and location."
        );
    }

    if (
        !Number.isFinite(location.latitude) ||
        !Number.isFinite(location.longitude) ||
        !location.timezone
    ) {
        throw new Error(
            "Your selected birthplace is missing geographical or timezone information."
        );
    }


    // Load the calculation library

    const { chart } = await loadEphemeris();


    // Assemble the local birth date and time

    const localBirthTime =
        birthDate + "T" + birthTime + ":00";


    // Request the planetary calculations

    const calculated = await chart({

        when: localBirthTime,

        place: {
            lat: location.latitude,
            lon: location.longitude
        },

        zone: location.timezone,

        zodiac: "tropical",

        bodies: [
            "sun",
            "moon",
            ...PLANETARY_BODIES,
            ...ADDITIONAL_BODIES
        ],

        aspects: false

    });


    // 5. BIG THREE

    const sun = preparePlacement(
        "sun",
        "Sun",
        calculated.bodies.sun
    );

    const moon = preparePlacement(
        "moon",
        "Moon",
        calculated.bodies.moon
    );

    const rising = preparePlacement(
        "ascendant",
        "Rising",
        calculated.angles?.ascendant
    );


    // 6. PLANETARY PLACEMENTS

    const planetary = PLANETARY_BODIES.map(key => {

        const label =
            key.charAt(0).toUpperCase() + key.slice(1);

        return preparePlacement(
            key,
            label,
            calculated.bodies[key]
        );

    });


    // 7. ADDITIONAL PLACEMENTS

    const additional = [

        preparePlacement(
            "northNode",
            "North Node",
            calculated.bodies.northNode
        ),

        preparePlacement(
            "chiron",
            "Chiron",
            calculated.bodies.chiron
        ),

        preparePlacement(
            "lilith",
            "Mean Black Moon Lilith",
            calculated.bodies.lilith
        )

    ];


    // 8. RETURN THE RESULTS

    return {

        bigThree: [
            sun,
            moon,
            rising
        ],

        planetary: planetary,

        additional: additional,

        birthDetails: {

            date: birthDate,

            time: birthTime,

            location: location.name,

            region: location.region,

            country: location.country,

            timezone: location.timezone

        },

        calculationDetails: {

            zodiac: "Tropical",

            lilith: "Mean Black Moon Lilith",

            library: "Falcon Ephemeris",

            libraryVersion: "0.2.1"

        }

    };

}


// 9. MAKE THE FUNCTION AVAILABLE TO THE WEBSITE

window.calculateBirthChart = calculateBirthChart;

