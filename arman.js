const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware для разбора данных из POST-формы и статики (CSS)
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Вспомогательная функция для генерации HTML-страницы
function renderPage(resultHtml = '', errorHtml = '', weight = '', height = '') {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>BMI Calculator</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="container">
    <h1>BMI Calculator</h1>
    <p class="subtitle">Enter your weight and height to calculate your Body Mass Index.</p>

    ${errorHtml}

    <form id="bmiForm" action="/calculate-bmi" method="POST" novalidate>
      <div class="form-group">
        <label for="weight">Weight (kg)</label>
        <input
          type="number"
          id="weight"
          name="weight"
          step="any"
          min="0.1"
          placeholder="e.g. 70"
          value="${weight}"
          required
        />
      </div>

      <div class="form-group">
        <label for="height">Height (m)</label>
        <input
          type="number"
          id="height"
          name="height"
          step="any"
          min="0.1"
          placeholder="e.g. 1.75"
          value="${height}"
          required
        />
      </div>

      <button type="submit">Calculate BMI</button>
    </form>

    ${resultHtml}
  </div>

  <script>
    document.getElementById('bmiForm').addEventListener('submit', function (e) {
      const weight = parseFloat(document.getElementById('weight').value);
      const height = parseFloat(document.getElementById('height').value);

      if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(height) || height <= 0) {
        e.preventDefault();
        alert('Please enter valid positive numbers for both weight and height.');
      }
    });
  </script>
</body>
</html>
  `;
}

// GET / — отображение формы
app.get('/', (req, res) => {
  res.send(renderPage());
});

// POST /calculate-bmi — серверная валидация и расчёт BMI
app.post('/calculate-bmi', (req, res) => {
  const rawWeight = req.body.weight;
  const rawHeight = req.body.height;

  const weight = Number(rawWeight);
  const height = Number(rawHeight);

  // Серверная валидация
  if (
    rawWeight === undefined || rawWeight === '' ||
    rawHeight === undefined || rawHeight === '' ||
    !Number.isFinite(weight) || !Number.isFinite(height) ||
    weight <= 0 || height <= 0
  ) {
    const errorHtml = `<div class="alert error">Invalid input: weight and height must be positive finite numbers.</div>`;
    return res.status(400).send(renderPage('', errorHtml));
  }

  const bmi = weight / (height * height);
  const bmiRounded = bmi.toFixed(2);

  let category = '';
  let colorClass = '';

  if (bmi < 18.5) {
    category = 'Underweight';
    colorClass = 'underweight';
  } else if (bmi < 25) {
    category = 'Normal weight';
    colorClass = 'normal';
  } else if (bmi < 30) {
    category = 'Overweight';
    colorClass = 'overweight';
  } else {
    category = 'Obese';
    colorClass = 'obese';
  }

  const resultHtml = `
    <div class="result ${colorClass}">
      <h2>Your BMI: ${bmiRounded}</h2>
      <p>Category: <strong>${category}</strong></p>
      <a href="/" class="reset-link">Calculate again</a>
    </div>
  `;

  res.send(renderPage(resultHtml, '', rawWeight, rawHeight));
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});