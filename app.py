import numpy as np
import pandas as pd
from flask import Flask, request, render_template 
import joblib
import os

app = Flask(__name__)

# Configure model file paths
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')
model_path = os.path.join(MODEL_DIR, 'model.pkl')
transformer_path = os.path.join(MODEL_DIR, 'transformer.pkl')

# Feature columns for the model
FEATURE_COLUMNS = ['ambient', 'coolant', 'u_d', 'u_q', 'motor_speed', 'i_d', 'i_q']

try:
    # Load the model and transformer
    model = joblib.load(model_path)
    transformer = joblib.load(transformer_path)
    print("Model and transformer loaded successfully!")
except Exception as e:
    print(f"Error loading model files: {str(e)}")
    print("Please ensure model files are in the correct location.")
    model = None
    transformer = None

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Check if models are loaded
        if model is None or transformer is None:
            error_message = "Model files not loaded. Please check if model.pkl and transformer.pkl exist in the models directory."
            if request.is_json:
                return {'error': error_message}, 500
            return render_template('index.html', error=error_message)
        # Handle both form data and JSON data
        if request.is_json:
            print("Received JSON request")
            data = request.get_json()
            print(f"JSON data: {data}")
            features = {
                'ambient': float(data['ambient']),
                'coolant': float(data['coolant']),
                'u_d': float(data['u_d']),
                'u_q': float(data['u_q']),
                'motor_speed': float(data['motor_speed']),
                'i_d': float(data['i_d']),
                'i_q': float(data['i_q'])
            }
            print(f"Processed features: {features}")
            # For AJAX requests, return JSON response
            input_df = pd.DataFrame([features])
            input_scaled = transformer.transform(input_df)
            temperature = model.predict(input_scaled)[0]
            print(f"Predicted temperature: {temperature}")
            return {'temperature': float(temperature)}
        else:
            # Handle traditional form submission
            print("Received form request")
            print(f"Form data: {dict(request.form)}")
            features = {
                'ambient': float(request.form['ambient']),
                'coolant': float(request.form['coolant']),
                'u_d': float(request.form['u_d']),
                'u_q': float(request.form['u_q']),
                'motor_speed': float(request.form['motor_speed']),
                'i_d': float(request.form['i_d']),
                'i_q': float(request.form['i_q'])
            }
            print(f"Processed features: {features}")
            
            # Convert input to DataFrame
            input_df = pd.DataFrame([features])
            
            # Transform features
            input_scaled = transformer.transform(input_df)
            
            # Make prediction
            temperature = model.predict(input_scaled)[0]
            print(f"Predicted temperature: {temperature}")
            
            return render_template('index.html', 
                                prediction=f'{temperature:.2f}',
                                features=features)
    
    except Exception as e:
        error_message = f'Error making prediction: {str(e)}'
        if request.is_json:
            return {'error': error_message}, 400
        return render_template('index.html', error=error_message)

if __name__ == '__main__':
    app.run(debug=True)