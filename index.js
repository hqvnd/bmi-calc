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
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// get last BMI from session
app.get("/get-last-bmi", (req, res) => {
    res.json({ lastBMI: req.session.lastBMI || null });
});

app.post("/calculate-bmi", (req, res) => {
    const weight = parseFloat(req.body.weight);
    const height = parseFloat(req.body.height);

    if (weight <= 0 || height <= 0) {
        return res.status(400).json({ error: "Invalid inputs!" });
    }

    // BMI with mathjs
    const bmi = math.round(weight / math.pow(height, 2), 2);

    let category = "";

    if (bmi < 18.5) {
        category = "Underweight";
    } else if (bmi < 24.9) {
        category = "Normal weight";
    } else if (bmi < 29.9) {
        category = "Overweight";
    } else {
        category = "Obese";
    }

    req.session.lastBMI = { bmi, category };

    // Send result as JSON and redirect
    res.json({ bmi, category });
});

// start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
