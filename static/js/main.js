// ── Form Submission ────────────────────────────────────────
document.getElementById('predictionForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  showLoading(true);
  hideCards();

  const features = ['HbA1c','BMI','AGE','Chol','TG','VLDL','LDL','Cr','Urea','HDL'];
  const payload  = {};
  features.forEach(f => { payload[f] = document.getElementById(f).value; });

  try {
    const response = await fetch('/predict', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.error) {
      showError(data.error);
    } else {
      showResult(data);
    }
  } catch (err) {
    showError('Something went wrong. Please check your inputs and try again.');
  } finally {
    showLoading(false);
  }
});

// ── Show Result ────────────────────────────────────────────
function showResult(data) {
  const card   = document.getElementById('resultCard');
  const header = document.getElementById('resultHeader');

  // Header
  header.className        = `result-header ${data.color}`;
  document.getElementById('resultIcon').textContent        = data.icon;
  document.getElementById('resultLabel').textContent       = data.prediction;
  document.getElementById('resultDescription').textContent = data.description;

  // Confidence bar
  document.getElementById('confidenceValue').textContent   = `${data.confidence}%`;
  document.getElementById('confidenceBar').style.width     = `${data.confidence}%`;

  // Probability grid
  const probGrid = document.getElementById('probGrid');
  probGrid.innerHTML = '';
  const colorMap = { 'No Diabetes': 'green', 'Pre-Diabetes': 'orange', 'Diabetic': 'red' };
  Object.entries(data.probabilities).forEach(([name, val]) => {
    const div = document.createElement('div');
    div.className = `prob-item ${colorMap[name]}`;
    div.innerHTML = `
      <span class="prob-val">${val}%</span>
      <span class="prob-name">${name}</span>
    `;
    probGrid.appendChild(div);
  });

  card.classList.remove('hidden');
  card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Show Error ─────────────────────────────────────────────
function showError(message) {
  document.getElementById('errorMessage').textContent = message;
  document.getElementById('errorCard').classList.remove('hidden');
}

// ── Loading State ──────────────────────────────────────────
function showLoading(isLoading) {
  const btn     = document.getElementById('predictBtn');
  const btnText = document.getElementById('btnText');
  const spinner = document.getElementById('btnSpinner');
  btn.disabled  = isLoading;
  if (isLoading) {
    btnText.textContent = 'Predicting...';
    spinner.classList.remove('hidden');
  } else {
    btnText.textContent = 'Predict Risk';
    spinner.classList.add('hidden');
  }
}

// ── Hide Cards ─────────────────────────────────────────────
function hideCards() {
  document.getElementById('resultCard').classList.add('hidden');
  document.getElementById('errorCard').classList.add('hidden');
}

// ── Reset Form ─────────────────────────────────────────────
function resetForm() {
  document.getElementById('predictionForm').reset();
  hideCards();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
