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

// Set up dimensions
const margin = { top: 40, right: 30, bottom: 80, left: 60 };
const width = 800 - margin.left - margin.right;
const height = 500 - margin.top - margin.bottom;

// Create SVG container
const svg = d3.select("#chart")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

// Initialize scales
const x = d3.scaleBand()
    .range([0, width])
    .padding(0.3);

const y = d3.scaleLinear()
    .range([height, 0]);

// Add axes groups
const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .attr("class", "x-axis");

const yAxis = svg.append("g")
    .attr("class", "y-axis");

// Add axis labels
svg.append("text")
    .attr("class", "x-label")
    .attr("text-anchor", "middle")
    .attr("x", width / 2)
    .attr("y", height + 60)
    .style("font-size", "14px")
    .text("Languages");

svg.append("text")
    .attr("class", "y-label")
    .attr("text-anchor", "middle")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", -45)
    .style("font-size", "14px")
    .text("Number of Countries");

// Add chart title
const chartTitle = svg.append("text")
    .attr("class", "chart-title")
    .attr("text-anchor", "middle")
    .attr("x", width / 2)
    .attr("y", -15)
    .style("font-size", "18px")
    .style("font-weight", "bold")
    .text("Loading language data...");

// Function to fetch all language data and create chart
async function createLanguageChart() {
    const languageStats = [];

    // Fetch data for all languages
    for (const language of languages) {
        try {
            const data = await fetchLanguageData(language.code);
            languageStats.push({
                language: language.name,
                count: data.length
            });
            console.log(`${language.name}: ${data.length} countries`);
        } catch (error) {
            console.error(`Failed to fetch ${language.name}:`, error);
        }
    }

    // Update chart title
    chartTitle.text("Countries Speaking Each Language");

    // Update scales
    x.domain(languageStats.map(d => d.language));
    y.domain([0, d3.max(languageStats, d => d.count)]);

    // Update axes
    xAxis.call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-45)")
        .style("text-anchor", "end")
        .style("font-size", "12px");

    yAxis.call(d3.axisLeft(y).ticks(10));

    // Create bars
    svg.selectAll(".bar")
        .data(languageStats)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.language))
        .attr("width", x.bandwidth())
        .attr("y", height)
        .attr("height", 0)
        .on("mouseover", function (event, d) {
            d3.select(this).style("fill", "darkblue");
            // Show tooltip
            svg.append("text")
                .attr("class", "tooltip")
                .attr("x", x(d.language) + x.bandwidth() / 2)
                .attr("y", y(d.count) - 10)
                .attr("text-anchor", "middle")
                .style("font-size", "14px")
                .style("font-weight", "bold")
                .text(`${d.count} countries`);
        })
        .on("mouseout", function () {
            d3.select(this).style("fill", "steelblue");
            svg.selectAll(".tooltip").remove();
        })
        .transition()
        .duration(1000)
        .delay((d, i) => i * 100)
        .attr("y", d => y(d.count))
        .attr("height", d => height - y(d.count));
}

// Create the chart when page loads
createLanguageChart();