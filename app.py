from flask import Flask, request, jsonify, render_template
import numpy as np
import joblib

app = Flask(__name__)

model  = joblib.load('best_model.pkl')
scaler = joblib.load('scaler.pkl')

FEATURES = ['HbA1c', 'BMI', 'AGE', 'Chol', 'TG', 'VLDL', 'LDL', 'Cr', 'Urea', 'HDL']

CLASS_LABELS = {
    0: {
        'label':       'No Diabetes',
        'description': 'Your results indicate no signs of diabetes. Maintain a healthy lifestyle to stay this way.',
        'color':       'green',
        'icon':        '✅'
    },
    1: {
        'label':       'Pre-Diabetes',
        'description': 'Your results suggest pre-diabetes. Lifestyle changes now can prevent progression to diabetes.',
        'color':       'orange',
        'icon':        '⚠️'
    },
    2: {
        'label':       'Diabetic',
        'description': 'Your results indicate diabetes. Please consult a medical professional as soon as possible.',
        'color':       'red',
        'icon':        '🔴'
    }
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        input_values = []
        for feature in FEATURES:
            value = data.get(feature)
            if value is None or value == '':
                return jsonify({'error': f'Missing value for {feature}'}), 400
            input_values.append(float(value))

        input_array   = np.array(input_values).reshape(1, -1)
        input_scaled  = scaler.transform(input_array)
        prediction    = model.predict(input_scaled)[0]
        probabilities = model.predict_proba(input_scaled)[0]
        result        = CLASS_LABELS[int(prediction)]

        return jsonify({
            'prediction':   result['label'],
            'description':  result['description'],
            'color':        result['color'],
            'icon':         result['icon'],
            'confidence':   round(float(probabilities[int(prediction)]) * 100, 2),
            'probabilities': {
                'No Diabetes':  round(float(probabilities[0]) * 100, 2),
                'Pre-Diabetes': round(float(probabilities[1]) * 100, 2),
                'Diabetic':     round(float(probabilities[2]) * 100, 2)
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)
