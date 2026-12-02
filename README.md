# Interactive Multivariate Car Dataset Visualization (D3.js)

An interactive web-based multivariate data visualization built with **D3.js (v5)** for the **Data Visualization** course at **Technische Universität Dresden** (Chair of Computer Graphics and Visualization / Interactive Media Lab Dresden).

  

## Overview

This application explores a dataset of ~390 vehicles (`cars.csv`) using a coordinated **Overview + Details-on-Demand** visual analytics workflow:

  

1. **Interactive Augmented Scatterplot (Overview / Attribute Visibility):** Displays the entire vehicle dataset across four simultaneously encoded attributes to reveal global correlations, clusters, and outliers.
    
2. **Details Panel & 6-Axis Star Plot (Selection / Object Visibility):** Clicking any data point locks the selection, displaying detailed tabular specifications (including a derived **Dealer Profit %** metric) alongside a radial **Star Plot** glyph color-matched to the vehicle's category.
    

## Visual Encodings & Design Rationale

Following Bertin's _Semiology of Graphics_ and Mackinlay's _Effectiveness & Expressiveness_ principles:

  

|   |   |   |   |
|---|---|---|---|
|**Visual Variable**|**Data Attribute**|**Data Type**|**Design Rationale**|
|**X-Axis Position**|`Horsepower (HP)`|Quantitative|Spatial position along a common scale provides the highest perceptual accuracy for judging quantitative values and correlations.|
|**Y-Axis Position**|`City Miles Per Gallon (MPG)`|Quantitative|Paired with Horsepower on orthogonal axes, immediately revealing the strong negative, non-linear fuel-efficiency trade-off.|
|**Color Hue**|`Type` _(Sedan, SUV, Sports Car, Wagon, Minivan)_|Nominal|Distinct hues support associative and selective (pre-attentive) grouping across 5 categories without imposing a false perceptual order.|
|**Circle Area (`scaleSqrt`)**|`Retail Price` (`$10k – $192k`)|Quantitative|Area scales proportionally to price magnitude (`d3.scaleSqrt`), sorted descending by price with semi-transparency to prevent smaller vehicles from being occluded.|
|**Radial Axes (Star Plot)**|`Retail Price`, `Cylinders`, `Engine Size`, `HP`, `City MPG`, `Dealer Cost`|Multivariate Quantitative|Normalized radial spokes compare the 6-attribute profile of a single selected car (`Object Visibility`).|

## Interactive Features

- **Hover Tooltip:** Moving the cursor over any vehicle displays its **Name**, **Horsepower (HP)**, and **City MPG**.
    
- **Click Selection & Highlighting:** Clicking a vehicle highlights it on the scatterplot and updates the right-hand inspection panel.
    
- **Attribute Details Table:** Displays 7 key attributes for the selected vehicle, including a calculated **Dealer Profit (%)** metric:  
    
    $$\text{Dealer Profit (\%)} = \frac{\text{Retail Price} - \text{Dealer Cost}}{\text{Dealer Cost}} \times 100$$
- **Category-Synced Star Plot:** Dynamically renders a 6-axis radial polygon colored with the exact hue of the selected vehicle's `Type`.
    

## Project Structure

```
├── index.html      # Main page layout, D3 v5 import, and view containers
├── style.css       # Layout styling, grid line appearance, hover tooltip, and selection states
├── main.js         # Data parsing, D3 scales, scatterplot rendering, legends, and star plot
├── cars.csv        # Tabular vehicle dataset
└── README.md       # Project documentation
```

## Running Locally & Deployment

### Local Development

Because browsers block local `d3.csv()` requests over the `file://` protocol (CORS), serve the project using a local HTTP server:

  

```
# Using Python 3
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

  

### GitHub Pages

This repository is configured to run directly as a static site via **GitHub Pages** (`Settings -> Pages -> Deploy from main branch`).

  

    

## Acknowledgments & References

- **Course Framework:** Prof. Dr. Stefan Gumhold & Prof. Dr. Raimund Dachselt, _Data Visualization_ (TU Dresden, 2026/2027).
    
- **Libraries:** Built with [D3.js v5](https://d3js.org/ "null").
    
- **Inspirations:** Standard D3 v5 scatterplot, tooltip, and radial radar/star chart patterns.

- Code has been refined using Gemini AI.