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

let regionStatsData = []; // Store fetched data

// Function to fetch and process data
async function loadRegionData() {
    const regions = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
    const stats = [];

    try {
        // Fetch data for each region
        for (const region of regions) {
            try {
                const data = await fetchRegionData(region);
                const independentCount = data.filter(c => c.independent).length;
                const unMemberCount = data.filter(c => c.unMember).length;
                stats.push({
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
        stats.sort((a, b) => b.total - a.total);
        console.log('Region Stats:', stats);

        regionStatsData = stats;
        renderChart('line'); // Default to line chart

    } catch (error) {
        console.error("Failed to create region chart:", error);
        regionSvg.append("text")
            .attr("x", regionWidth / 2)
            .attr("y", regionHeight / 2)
            .attr("text-anchor", "middle")
            .text("Error loading region data");
    }
}

// Function to render the chart based on type
function renderChart(type) {
    // Clear existing chart
    regionSvg.selectAll("*").remove();

    // Chart Title
    let titleText = "Countries per Region";
    if (type === 'line') titleText += " (Line)";
    else if (type === 'bar') titleText += " (Bar)";
    else if (type === 'pie') titleText += " (Pie - Total Count)";

    regionSvg.append("text")
        .attr("class", "chart-title")
        .attr("text-anchor", "middle")
        .attr("x", regionWidth / 2)
        .attr("y", -15)
        .style("font-size", "18px")
        .style("font-weight", "bold")
        .text(titleText);

    if (type === 'line') {
        renderLineChart();
    } else if (type === 'bar') {
        renderBarChart();
    } else if (type === 'pie') {
        renderPieChart();
    }
}

function renderCommonAxes(xLabel, yLabel) {
    regionSvg.append("text")
        .attr("class", "x-label")
        .attr("text-anchor", "middle")
        .attr("x", regionWidth / 2)
        .attr("y", regionHeight + 50)
        .style("font-size", "14px")
        .text(xLabel);

    regionSvg.append("text")
        .attr("class", "y-label")
        .attr("text-anchor", "middle")
        .attr("transform", "rotate(-90)")
        .attr("x", -regionHeight / 2)
        .attr("y", -45)
        .style("font-size", "14px")
        .text(yLabel);
}

function renderLineChart() {
    renderCommonAxes("Regions", "Number of Countries");

    // Scales
    const x = d3.scalePoint()
        .range([0, regionWidth])
        .domain(regionStatsData.map(d => d.region))
        .padding(0.5);

    const y = d3.scaleLinear()
        .range([regionHeight, 0])
        .domain([0, d3.max(regionStatsData, d => d.total)]);

    // Axes
    regionSvg.append("g")
        .attr("transform", `translate(0,${regionHeight})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .style("text-anchor", "middle")
        .style("font-size", "12px");

    regionSvg.append("g")
        .call(d3.axisLeft(y).ticks(10));

    // Lines
    const lineTotal = d3.line().x(d => x(d.region)).y(d => y(d.total));
    const lineIndependent = d3.line().x(d => x(d.region)).y(d => y(d.independent));
    const lineUN = d3.line().x(d => x(d.region)).y(d => y(d.unMember));

    const lines = [
        { id: 'total', data: regionStatsData, line: lineTotal, color: 'forestgreen', label: 'Total Countries' },
        { id: 'independent', data: regionStatsData, line: lineIndependent, color: 'orange', label: 'Independent' },
        { id: 'un', data: regionStatsData, line: lineUN, color: 'dodgerblue', label: 'UN Members' }
    ];

    lines.forEach(l => {
        regionSvg.append("path")
            .datum(l.data)
            .attr("fill", "none")
            .attr("stroke", l.color)
            .attr("stroke-width", 2)
            .attr("d", l.line);

        regionSvg.selectAll(`.dot-${l.id}`)
            .data(l.data)
            .enter()
            .append("circle")
            .attr("class", `dot-${l.id}`)
            .attr("cx", d => x(d.region))
            .attr("cy", d => y(d[l.id === 'total' ? 'total' : l.id === 'independent' ? 'independent' : 'unMember']))
            .attr("r", 5)
            .attr("fill", l.color)
            .on("mouseover", function (event, d) {
                d3.select(this).attr("r", 8);
                const val = d[l.id === 'total' ? 'total' : l.id === 'independent' ? 'independent' : 'unMember'];
                showTooltip(x(d.region), y(val) - 15, `${val} ${l.label}`);
            })
            .on("mouseout", function () {
                d3.select(this).attr("r", 5);
                hideTooltip();
            });
    });

    renderLegend(lines);
}

function renderBarChart() {
    renderCommonAxes("Regions", "Number of Countries");

    const subgroups = ['total', 'independent', 'unMember'];
    const groups = regionStatsData.map(d => d.region);

    // Scales
    const x = d3.scaleBand()
        .domain(groups)
        .range([0, regionWidth])
        .padding([0.2]);

    const xSubgroup = d3.scaleBand()
        .domain(subgroups)
        .range([0, x.bandwidth()])
        .padding([0.05]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(regionStatsData, d => d.total)])
        .range([regionHeight, 0]);

    const color = d3.scaleOrdinal()
        .domain(subgroups)
        .range(['forestgreen', 'orange', 'dodgerblue']);

    // Axes
    regionSvg.append("g")
        .attr("transform", `translate(0,${regionHeight})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .style("text-anchor", "middle")
        .style("font-size", "12px");

    regionSvg.append("g")
        .call(d3.axisLeft(y).ticks(10));

    // Bars
    regionSvg.append("g")
        .selectAll("g")
        .data(regionStatsData)
        .enter()
        .append("g")
        .attr("transform", d => `translate(${x(d.region)}, 0)`)
        .selectAll("rect")
        .data(function (d) {
            return subgroups.map(key => { return { key: key, value: d[key], region: d.region }; });
        })
        .enter().append("rect")
        .attr("x", d => xSubgroup(d.key))
        .attr("y", d => y(d.value))
        .attr("width", xSubgroup.bandwidth())
        .attr("height", d => regionHeight - y(d.value))
        .attr("fill", d => color(d.key))
        .on("mouseover", function (event, d) {
            d3.select(this).style("opacity", 0.8);
            const label = d.key === 'total' ? 'Total' : d.key === 'independent' ? 'Independent' : 'UN Members';
            showTooltip(x(d.region) + xSubgroup(d.key) + xSubgroup.bandwidth() / 2, y(d.value) - 10, `${d.value} ${label}`);
        })
        .on("mouseout", function () {
            d3.select(this).style("opacity", 1);
            hideTooltip();
        });

    const legendData = [
        { label: 'Total Countries', color: 'forestgreen' },
        { label: 'Independent', color: 'orange' },
        { label: 'UN Members', color: 'dodgerblue' }
    ];
    renderLegend(legendData);
}

function renderPieChart() {
    const radius = Math.min(regionWidth, regionHeight) / 2;
    const pieSvg = regionSvg.append("g")
        .attr("transform", `translate(${regionWidth / 2},${regionHeight / 2})`);

    const color = d3.scaleOrdinal()
        .domain(regionStatsData.map(d => d.region))
        .range(d3.schemeSet2);

    const pie = d3.pie()
        .value(d => d.total);

    const data_ready = pie(regionStatsData);

    const arc = d3.arc()
        .innerRadius(0)
        .outerRadius(radius);

    pieSvg.selectAll('whatever')
        .data(data_ready)
        .enter()
        .append('path')
        .attr('d', arc)
        .attr('fill', d => color(d.data.region))
        .attr("stroke", "white")
        .style("stroke-width", "2px")
        .style("opacity", 0.7)
        .on("mouseover", function (event, d) {
            d3.select(this).style("opacity", 1);
            // Calculate centroid for tooltip
            const pos = arc.centroid(d);
            showTooltip(regionWidth / 2 + pos[0], regionHeight / 2 + pos[1], `${d.data.region}: ${d.data.total}`);
        })
        .on("mouseout", function () {
            d3.select(this).style("opacity", 0.7);
            hideTooltip();
        });

    // Legend for Pie Chart
    const legendData = regionStatsData.map(d => ({ label: d.region, color: color(d.region) }));
    renderLegend(legendData);
}



function renderLegend(data) {
    const legend = regionSvg.append("g")
        .attr("font-family", "sans-serif")
        .attr("font-size", 10)
        .attr("text-anchor", "start")
        .selectAll("g")
        .data(data)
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
}

function showTooltip(x, y, text) {
    // Ensure tooltip stays within bounds (basic check)
    if (x < 0) x = 10;
    if (x > regionWidth) x = regionWidth - 10;

    regionSvg.append("text")
        .attr("class", "tooltip")
        .attr("x", x)
        .attr("y", y)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .style("pointer-events", "none") // Prevent tooltip from interfering with mouseout
        .text(text);
}

function hideTooltip() {
    regionSvg.selectAll(".tooltip").remove();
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

// Event Listeners
document.getElementById("save-region-chart").addEventListener("click", saveChartAsPng);
document.getElementById("chart-type").addEventListener("change", (e) => {
    renderChart(e.target.value);
});

// Initialize
loadRegionData();
