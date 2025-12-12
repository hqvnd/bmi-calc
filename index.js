const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const math = require("mathjs");
const path = require("path");

const app = express();

// session setup
app.use(
    session({
        secret: "bmi-secret",
        resave: false,
        saveUninitialized: true,
    })
);

// parser setup
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// get
app.get("/", (req, res) => {
    const last = req.session.lastBMI;

    res.send(`
        <html>
        <head>
            <title>BMI Calculator</title>
            <link rel="stylesheet" href="/styles.css" />
        </head>

        <body>
            <div class="container">
                <h2>BMI Calculator</h2>

                ${last ? `
                    <div class="last">
                        <p><b>Last BMI:</b> ${last.bmi} (${last.category})</p>
                    </div>
                ` : ""}

                <form action="/calculate-bmi" method="POST">
                    <label>Weight (kg):</label>
                    <input type="number" name="weight" step="0.1" required />

                    <label>Height (meters):</label>
                    <input type="number" name="height" step="0.01" required />

                    <button type="submit">Calculate BMI</button>
                </form>
            </div>
        </body>
        </html>
    `);
});

app.post("/calculate-bmi", (req, res) => {
    const weight = parseFloat(req.body.weight);
    const height = parseFloat(req.body.height);

    if (weight <= 0 || height <= 0) {
        return res.send(`
            <h2 style="color:red;">Invalid inputs!</h2>
            <a href="/">Go back</a>
        `);
    }

    // BMI with mathjs
    const bmi = math.round(weight / math.pow(height, 2), 2);

    let category = "";
    let color = "";

    if (bmi < 18.5) {
        category = "Underweight";
        color = "blue";
    } else if (bmi < 24.9) {
        category = "Normal weight";
        color = "green";
    } else if (bmi < 29.9) {
        category = "Overweight";
        color = "yellow";
    } else {
        category = "Obese";
        color = "red";
    }

    req.session.lastBMI = { bmi, category };

    // result page
    res.send(`
        <html>
        <head>
            <title>BMI Result</title>
            <link rel="stylesheet" href="/styles.css" />
        </head>

        <body>
            <div class="container">
                <h2>Your BMI Result</h2>

                <p class="result" style="background:${color}">
                    BMI: ${bmi} <br>
                    Category: ${category}
                </p>

                <a class="back-button" href="/">Calculate Again</a>
            </div>
        </body>
        </html>
    `);
});

// start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
