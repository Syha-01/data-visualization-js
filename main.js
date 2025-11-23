// Set up dimensions
const margin = { top: 20, right: 30, bottom: 40, left: 40 };
const width = 600 - margin.left - margin.right;
const height = 400 - margin.top - margin.bottom;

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
    .padding(0.1);

const y = d3.scaleLinear()
    .range([height, 0]);

// Add axes groups
const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height})`);

const yAxis = svg.append("g");

// Function to generate random data
function generateData() {
    const data = [];
    const numBars = 10;
    for (let i = 0; i < numBars; i++) {
        data.push({
            id: i,
            value: Math.floor(Math.random() * 100) + 10
        });
    }
    return data;
}

// Update function
function update(data) {
    // Update scales
    x.domain(data.map(d => d.id));
    y.domain([0, d3.max(data, d => d.value)]);

    // Update axes
    xAxis.transition().duration(1000).call(d3.axisBottom(x));
    yAxis.transition().duration(1000).call(d3.axisLeft(y));

    // Data join
    const bars = svg.selectAll(".bar")
        .data(data, d => d.id);

    // Exit
    bars.exit()
        .transition()
        .duration(500)
        .attr("y", height)
        .attr("height", 0)
        .remove();

    // Update
    bars.transition()
        .duration(1000)
        .attr("x", d => x(d.id))
        .attr("width", x.bandwidth())
        .attr("y", d => y(d.value))
        .attr("height", d => height - y(d.value));

    // Enter
    bars.enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.id))
        .attr("width", x.bandwidth())
        .attr("y", height) // Start from bottom for animation
        .attr("height", 0)
        .transition()
        .duration(1000)
        .attr("y", d => y(d.value))
        .attr("height", d => height - y(d.value));
}

// Initial render
update(generateData());

// Update every 3 seconds
setInterval(() => {
    update(generateData());
}, 3000);