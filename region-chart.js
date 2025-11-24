// Set up dimensions for region chart
const regionMargin = { top: 40, right: 30, bottom: 80, left: 60 };
const regionWidth = 800 - regionMargin.left - regionMargin.right;
const regionHeight = 400 - regionMargin.top - regionMargin.bottom;

// Create SVG container for region chart
const regionSvg = d3.select("#region-chart")
    .append("svg")
    .attr("width", regionWidth + regionMargin.left + regionMargin.right)
    .attr("height", regionHeight + regionMargin.top + regionMargin.bottom)
    .append("g")
    .attr("transform", `translate(${regionMargin.left},${regionMargin.top})`);

// Initialize scales
const regionX = d3.scaleBand()
    .range([0, regionWidth])
    .padding(0.3);

const regionY = d3.scaleLinear()
    .range([regionHeight, 0]);

// Add axes groups
const regionXAxis = regionSvg.append("g")
    .attr("transform", `translate(0,${regionHeight})`)
    .attr("class", "x-axis");

const regionYAxis = regionSvg.append("g")
    .attr("class", "y-axis");

// Add axis labels
regionSvg.append("text")
    .attr("class", "x-label")
    .attr("text-anchor", "middle")
    .attr("x", regionWidth / 2)
    .attr("y", regionHeight + 50)
    .style("font-size", "14px")
    .text("Regions");

regionSvg.append("text")
    .attr("class", "y-label")
    .attr("text-anchor", "middle")
    .attr("transform", "rotate(-90)")
    .attr("x", -regionHeight / 2)
    .attr("y", -45)
    .style("font-size", "14px")
    .text("Number of Countries");

// Add chart title
const regionChartTitle = regionSvg.append("text")
    .attr("class", "chart-title")
    .attr("text-anchor", "middle")
    .attr("x", regionWidth / 2)
    .attr("y", -15)
    .style("font-size", "18px")
    .style("font-weight", "bold")
    .text("Loading region data...");

// Function to create region chart
async function createRegionChart() {
    const regions = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
    const regionStats = [];

    try {
        // Fetch data for each region
        for (const region of regions) {
            try {
                const data = await fetchRegionData(region);
                regionStats.push({
                    region: region,
                    count: data.length
                });
                console.log(`${region}: ${data.length} countries`);
            } catch (error) {
                console.error(`Failed to fetch ${region}:`, error);
            }
        }

        // Sort by count descending
        regionStats.sort((a, b) => b.count - a.count);

        console.log('Region Stats:', regionStats);

        // Update chart title
        regionChartTitle.text("Countries per Region");

        // Update scales
        regionX.domain(regionStats.map(d => d.region));
        regionY.domain([0, d3.max(regionStats, d => d.count)]);

        // Update axes
        regionXAxis.call(d3.axisBottom(regionX))
            .selectAll("text")
            .style("text-anchor", "middle")
            .style("font-size", "12px");

        regionYAxis.call(d3.axisLeft(regionY).ticks(10));

        // Create bars
        regionSvg.selectAll(".region-bar")
            .data(regionStats)
            .enter()
            .append("rect")
            .attr("class", "region-bar")
            .attr("x", d => regionX(d.region))
            .attr("width", regionX.bandwidth())
            .attr("y", regionHeight)
            .attr("height", 0)
            .attr("fill", "forestgreen") // Different color for region chart
            .on("mouseover", function (event, d) {
                d3.select(this).style("fill", "darkgreen");
                // Show tooltip
                regionSvg.append("text")
                    .attr("class", "tooltip")
                    .attr("x", regionX(d.region) + regionX.bandwidth() / 2)
                    .attr("y", regionY(d.count) - 10)
                    .attr("text-anchor", "middle")
                    .style("font-size", "14px")
                    .style("font-weight", "bold")
                    .text(`${d.count} countries`);
            })
            .on("mouseout", function () {
                d3.select(this).style("fill", "forestgreen");
                regionSvg.selectAll(".tooltip").remove();
            })
            .transition()
            .duration(1000)
            .delay((d, i) => i * 100)
            .attr("y", d => regionY(d.count))
            .attr("height", d => regionHeight - regionY(d.count));

    } catch (error) {
        console.error("Failed to create region chart:", error);
        regionChartTitle.text("Error loading region data");
    }
}

// Create the chart when page loads
createRegionChart();
