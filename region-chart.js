// Set up dimensions for region chart
const regionMargin = { top: 40, right: 30, bottom: 80, left: 60 };
const regionWidth = 800 - regionMargin.left - regionMargin.right;
const regionHeight = 400 - regionMargin.top - regionMargin.bottom;

// Create SVG container for region chart
const regionSvg = d3.select("#region-chart")
    .append("svg")
    .attr("width", regionWidth + regionMargin.left + regionMargin.right)
    .attr("height", regionHeight + regionMargin.top + regionMargin.bottom)
    .attr("xmlns", "http://www.w3.org/2000/svg") // Add xmlns for export
    .append("g")
    .attr("transform", `translate(${regionMargin.left},${regionMargin.top})`);

// Initialize scales
const regionX = d3.scalePoint()
    .range([0, regionWidth])
    .padding(0.5);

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
                const independentCount = data.filter(c => c.independent).length;
                const unMemberCount = data.filter(c => c.unMember).length;
                regionStats.push({
                    region: region,
                    total: data.length,
                    independent: independentCount,
                    unMember: unMemberCount
                });
                console.log(`${region}: Total ${data.length}, Indep ${independentCount}, UN ${unMemberCount}`);
            } catch (error) {
                console.error(`Failed to fetch ${region}:`, error);
            }
        }

        // Sort by total count descending
        regionStats.sort((a, b) => b.total - a.total);

        console.log('Region Stats:', regionStats);

        // Update chart title
        regionChartTitle.text("Countries per Region");

        // Update scales
        regionX.domain(regionStats.map(d => d.region));
        regionY.domain([0, d3.max(regionStats, d => d.total)]);

        // Update axes
        regionXAxis.call(d3.axisBottom(regionX))
            .selectAll("text")
            .style("text-anchor", "middle")
            .style("font-size", "12px");

        regionYAxis.call(d3.axisLeft(regionY).ticks(10));

        // Define line generators
        const lineTotal = d3.line()
            .x(d => regionX(d.region))
            .y(d => regionY(d.total));

        const lineIndependent = d3.line()
            .x(d => regionX(d.region))
            .y(d => regionY(d.independent));

        const lineUN = d3.line()
            .x(d => regionX(d.region))
            .y(d => regionY(d.unMember));

        // Add lines
        const lines = [
            { id: 'total', data: regionStats, line: lineTotal, color: 'forestgreen', label: 'Total Countries' },
            { id: 'independent', data: regionStats, line: lineIndependent, color: 'orange', label: 'Independent' },
            { id: 'un', data: regionStats, line: lineUN, color: 'dodgerblue', label: 'UN Members' }
        ];

        lines.forEach(l => {
            // Path
            regionSvg.append("path")
                .datum(l.data)
                .attr("fill", "none")
                .attr("stroke", l.color)
                .attr("stroke-width", 2)
                .attr("d", l.line);

            // Dots
            regionSvg.selectAll(`.dot-${l.id}`)
                .data(l.data)
                .enter()
                .append("circle")
                .attr("class", `dot-${l.id}`)
                .attr("cx", d => regionX(d.region))
                .attr("cy", d => regionY(d[l.id === 'total' ? 'total' : l.id === 'independent' ? 'independent' : 'unMember']))
                .attr("r", 5)
                .attr("fill", l.color)
                .on("mouseover", function (event, d) {
                    d3.select(this).attr("r", 8);
                    const val = d[l.id === 'total' ? 'total' : l.id === 'independent' ? 'independent' : 'unMember'];
                    // Show tooltip
                    regionSvg.append("text")
                        .attr("class", "tooltip")
                        .attr("x", regionX(d.region))
                        .attr("y", regionY(val) - 15)
                        .attr("text-anchor", "middle")
                        .style("font-size", "14px")
                        .style("font-weight", "bold")
                        .text(`${val} ${l.label}`);
                })
                .on("mouseout", function () {
                    d3.select(this).attr("r", 5);
                    regionSvg.selectAll(".tooltip").remove();
                });
        });

        // Add Legend
        const legend = regionSvg.append("g")
            .attr("font-family", "sans-serif")
            .attr("font-size", 10)
            .attr("text-anchor", "start")
            .selectAll("g")
            .data(lines)
            .enter().append("g")
            .attr("transform", (d, i) => `translate(${regionWidth - 100},${i * 20})`);

        legend.append("rect")
            .attr("x", 0)
            .attr("width", 19)
            .attr("height", 19)
            .attr("fill", d => d.color);

        legend.append("text")
            .attr("x", 24)
            .attr("y", 9.5)
            .attr("dy", "0.32em")
            .text(d => d.label);

    } catch (error) {
        console.error("Failed to create region chart:", error);
        regionChartTitle.text("Error loading region data");
    }
}

// Function to save chart as PNG
function saveChartAsPng() {
    const svgElement = document.querySelector("#region-chart svg");
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);

    const canvas = document.createElement("canvas");
    canvas.width = regionWidth + regionMargin.left + regionMargin.right;
    canvas.height = regionHeight + regionMargin.top + regionMargin.bottom;
    const ctx = canvas.getContext("2d");

    const img = new Image();
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = function () {
        // Draw white background
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);

        const pngUrl = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.href = pngUrl;
        downloadLink.download = "region-chart.png";
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    };

    img.src = url;
}

// Add event listener to save button
document.getElementById("save-region-chart").addEventListener("click", saveChartAsPng);

// Create the chart when page loads
createRegionChart();
