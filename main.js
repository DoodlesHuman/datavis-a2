// Chart dimensions and margins
const margin = { top: 30, right: 140, bottom: 50, left: 60 },
      width = 720 - margin.left - margin.right,
      height = 480 - margin.top - margin.bottom;

// Main SVG canvas
const svg = d3.select("#scatterplot")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

// Tooltip Container
const tooltip = d3.select("body")
    .append("div")
    .attr("class", "tooltip");

// Color Scale
const color = d3.scaleOrdinal()
    .domain(["Sedan", "SUV", "Sports Car", "Wagon", "Minivan"])
    .range([
        "#1f77b4", // Sedan 
        "#ff7f0e", // SUV 
        "#d62728", // Sports Car 
        "#2ca02c", // Wagon 
        "#450086"  // Minivan 
    ]);

// Load dataset
d3.csv("cars.csv").then(function(data) {
    data.forEach(function(d) {
        d.HP = +d["Horsepower(HP)"];
        d.CMPG = +d["City Miles Per Gallon"];
        d.Price = +d["Retail Price"];
        d.DealerCost = +d["Dealer Cost"];
        d.EngineSize = +d["Engine Size (l)"];
        d.Cyl = +d["Cyl"];
    });

    // Filter out zero/outlier
    const cleanData = data.filter(d => d.HP > 0 && d.CMPG > 0 && d.Price > 0 && d.CMPG < 100);
    cleanData.sort((a, b) => b.Price - a.Price);

    // Scales for X, Y, and Size
    const x = d3.scaleLinear()
        .domain([0, d3.max(cleanData, d => d.HP) * 1.05])
        .range([0, width])
        .nice();

    const y = d3.scaleLinear()
        .domain([0, d3.max(cleanData, d => d.CMPG) * 1.05])
        .range([height, 0])
        .nice();

    const size = d3.scaleSqrt()
        .domain(d3.extent(cleanData, d => d.Price))
        .range([4, 14]);
    
    // Size for Legends
    const [minPrice, maxPrice] = size.domain();
    const midPrice = (minPrice + maxPrice) / 2;
    

    // Draw Axes and Labels
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x));

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height + 40)
        .style("text-anchor", "middle")
        .text("Horsepower (HP)");

    svg.append("g")
        .call(d3.axisLeft(y));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", -42)
        .style("text-anchor", "middle")
        .text("City Miles Per Gallon (MPG)");
    
    // 3. Draw Grid Lines (before dots so grid stays in background)
    svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0, ${height})`)
        .call(d3.axisBottom(x)
            .tickSize(-height)
            .tickFormat(""));

    svg.append("g")
        .attr("class", "grid")
        .call(d3.axisLeft(y)
            .tickSize(-width)
            .tickFormat(""));

    // Scatterplot Points with Hover Tooltip & Click Selection
    svg.selectAll(".dot")
        .data(cleanData)
        .enter()
        .append("circle")
        .attr("class", "dot")
        .attr("cx", d => x(d.HP))
        .attr("cy", d => y(d.CMPG))
        .attr("r", d => size(d.Price))
        .style("fill", d => color(d.Type))
        .on("mouseover", function(d) {
            tooltip
                .style("opacity", 1)
                .html(`
                    <strong>${d.Name}</strong><br/>
                    Horsepower: ${d.HP} HP<br/>
                    City MPG: ${d.CMPG}
                `);
        })
        .on("mousemove", function() {
            tooltip
                .style("left", (d3.event.pageX + 12) + "px")
                .style("top", (d3.event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            tooltip.style("opacity", 0);
        })
        .on("click", function(d) {
            d3.selectAll(".dot").classed("selected", false);
            d3.select(this).classed("selected", true);
            updateDetails(d, cleanData);
        });

    // Color Legend
    const legend = svg.selectAll(".legend")
        .data(color.domain())
        .enter()
        .append("g")
        .attr("transform", (d, i) => `translate(${width + 20}, ${i * 22})`);

    legend.append("rect")
        .attr("width", 14)
        .attr("height", 14)
        .style("fill", color);

    legend.append("text")
        .attr("x", 20)
        .attr("y", 11)
        .style("font-size", "13px")
        .text(d => d);

    // Size Legend
    const sizeLegendData = [minPrice, midPrice, maxPrice];
    const sizeLegend = svg.append("g")
        .attr("transform", `translate(${width + 25}, 150)`);

    sizeLegend.append("text")
        .attr("x", -5)
        .attr("y", -10)
        .style("font-size", "13px")
        .style("font-weight", "bold")
        .text("Retail Price");

    sizeLegendData.forEach((val, i) => {
        const yOffset = i * 36 + 14;
        sizeLegend.append("circle")
            .attr("cx", 10)
            .attr("cy", yOffset)
            .attr("r", size(val))
            .style("fill", "none")
            .style("stroke", "#555");

        sizeLegend.append("text")
            .attr("x", 32)
            .attr("y", yOffset + 4)
            .style("font-size", "12px")
            .text(`$${Math.round(val / 1000)}k`)
            ;
    });
});

// Show Attributes on Selection + Starplot
function updateDetails(car, allData) {
    d3.select("#car-name").text(car.Name);

    const attributes = [
        ["Type", car.Type],
        ["Retail Price", "$" + car.Price],
        ["Dealer Cost", "$" + car.DealerCost],
        ["Dealer Profit", (((car.Price - car.DealerCost) * 100) / car.DealerCost).toFixed(0) + "%"],
        ["Engine Size", car.EngineSize + " L"],
        ["Cylinders", car.Cyl],
        ["Horsepower", car.HP + " HP"]
    ];

    const table = d3.select("#attr-table").html("");
    attributes.forEach(function(pair) {
        const row = table.append("tr");
        row.append("td").style("font-weight", "bold").text(pair[0]);
        row.append("td").text(pair[1]);
    });

    drawStarplot(car, allData);
}

// 7. Starplot
function drawStarplot(car, allData) {
    d3.select("#starplot").html("");
    const chartSize = 280, radius = 85, center = chartSize / 2;

    const svgStar = d3.select("#starplot")
        .append("svg")
        .attr("width", chartSize)
        .attr("height", chartSize)
        .append("g")
        .attr("transform", `translate(${center},${center})`);

    const features = [
        { key: "Price", label: "Price" },
        { key: "Cyl", label: "Cylinders" },
        { key: "EngineSize", label: "Engine Size" },
        { key: "HP", label: "HP" },
        { key: "CMPG", label: "City MPG" },
        { key: "DealerCost", label: "Dealer Cost" }
    ];

    const carColor = color(car.Type); 
    const angleSlice = (Math.PI * 2) / features.length;
    const points = [];

    features.forEach(function(f, i) {
        const maxVal = d3.max(allData, d => d[f.key]);
        const rScale = d3.scaleLinear().domain([0, maxVal]).range([0, radius]);
        const angle = i * angleSlice - Math.PI / 2;

        // Axis spoke
        svgStar.append("line")
            .attr("x1", 0).attr("y1", 0)
            .attr("x2", radius * Math.cos(angle))
            .attr("y2", radius * Math.sin(angle))
            .attr("stroke", "#aaa");

        // Axis label
        svgStar.append("text")
            .attr("x", (radius + 20) * Math.cos(angle))
            .attr("y", (radius + 20) * Math.sin(angle))
            .style("font-size", "12px")
            .style("font-weight", "bold")
            .style("text-anchor", "middle")
            .text(f.label);

        const valRadius = rScale(car[f.key]);
        points.push([valRadius * Math.cos(angle), valRadius * Math.sin(angle)]);
    });

    svgStar.append("polygon")
        .attr("points", points.map(p => p.join(",")).join(" "))
        .style("fill", carColor)
        .style("fill-opacity", 0.4)
        .style("stroke", carColor)
        .style("stroke-width", 2);
}