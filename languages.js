// Store language data
const languageData = {};

// Array of languages available
const languages = [
    { code: 'eng', name: 'English' },
    { code: 'spa', name: 'Spanish' },
    { code: 'fra', name: 'French' },
    { code: 'deu', name: 'German' },
    { code: 'zho', name: 'Chinese' },
    { code: 'ara', name: 'Arabic' },
    { code: 'por', name: 'Portuguese' },
    { code: 'rus', name: 'Russian' },
    { code: 'jpn', name: 'Japanese' },
    { code: 'hin', name: 'Hindi' }
];

// Function to fetch countries data for a specific language
function fetchLanguageData(languageCode) {
    // Return cached data if available
    if (languageData[languageCode]) {
        console.log(`Using cached data for ${languageCode}`);
        return Promise.resolve(languageData[languageCode]);
    }

    // Fetch from API
    return fetch(`https://restcountries.com/v3.1/lang/${languageCode}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Store in cache
            languageData[languageCode] = data;

            // Log for debugging
            const language = languages.find(l => l.code === languageCode);
            console.log(`\n ${language ? language.name : languageCode}`);
            console.log(`Total: ${data.length}`);
            console.log('Countries:', data.map(country => country.name.common).join(', '));

            return data;
        })
        .catch(error => {
            console.error(`Error fetching ${languageCode} speaking countries:`, error);
            throw error;
        });
}

// Function to fetch countries by region
function fetchRegionData(region) {
    return fetch(`https://restcountries.com/v3.1/region/${region}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .catch(error => {
            console.error(`Error fetching countries for region ${region}:`, error);
            throw error;
        });
}

// Pre-fetch data for all languages on page load
languages.forEach(language => {
    fetchLanguageData(language.code);
});
