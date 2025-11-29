#!/bin/bash

# Script to train the model and convert it to TensorFlow.js
# Run this from the project root directory

echo " Starting Yoga Pose Model Training Pipeline..."

# Navigate to the landmarks directory
cd "backend/temp/Landmarks" || { echo " Could not find Landmarks directory"; exit 1; }

echo "Training TensorFlow/Keras model..."
python train_keras_model.py || { echo " Training failed"; exit 1; }

echo " Converting model to TensorFlow.js format..."
python convert_to_tfjs.py || { echo " Conversion failed"; exit 1; }

echo "Copying model files to web app..."
# Create the model directory if it doesn't exist
mkdir -p "../../../projectwebapp/public/model"

# Copy the converted model files
cp web_model/* "../../../projectwebapp/public/model/" 2>/dev/null || echo " Some model files might not have been copied"

# Copy the scaler if it exists
if [ -f "pose_scaler.pkl" ]; then
    echo " Converting scaler to JSON format..."
    python -c "
import joblib
import json
import numpy as np

try:
    scaler = joblib.load('pose_scaler.pkl')
    scaler_data = {
        'mean': scaler.mean_.tolist(),
        'std': scaler.scale_.tolist()
    }
    
    with open('../../../projectwebapp/public/model/scaler.json', 'w') as f:
        json.dump(scaler_data, f, indent=2)
    
    print(' Scaler converted to JSON format')
except Exception as e:
    print(f'\ Could not convert scaler: {e}')
"
fi

echo " Pipeline complete! Your web app is ready for pose analysis."
echo ""
echo "Next steps:"
echo "1. Start the React development server: cd projectwebapp && npm run dev"
echo "2. Open your browser and test the Live Camera feature"
echo "3. The AI will now provide real-time pose feedback!"