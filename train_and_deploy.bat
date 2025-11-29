@echo off
REM Script to train the model and convert it to TensorFlow.js
REM Run this from the project root directory

echo 🚀 Starting Yoga Pose Model Training Pipeline...

REM Navigate to the landmarks directory
cd "backend\temp\Landmarks" || (
    echo ❌ Could not find Landmarks directory
    exit /b 1
)

echo 📊 Training TensorFlow/Keras model...
python train_keras_model.py || (
    echo ❌ Training failed
    exit /b 1
)

echo 🔄 Converting model to TensorFlow.js format...
python convert_to_tfjs.py || (
    echo ❌ Conversion failed
    exit /b 1
)

echo 📁 Copying model files to web app...
REM Create the model directory if it doesn't exist
if not exist "..\..\..\projectwebapp\public\model" mkdir "..\..\..\projectwebapp\public\model"

REM Copy the converted model files
copy "web_model\*" "..\..\..\projectwebapp\public\model\" >nul 2>&1

REM Convert scaler to JSON if it exists
if exist "pose_scaler.pkl" (
    echo 📊 Converting scaler to JSON format...
    python -c "import joblib; import json; import numpy as np; scaler = joblib.load('pose_scaler.pkl'); scaler_data = {'mean': scaler.mean_.tolist(), 'std': scaler.scale_.tolist()}; json.dump(scaler_data, open('../../../projectwebapp/public/model/scaler.json', 'w'), indent=2); print('✅ Scaler converted to JSON format')" 2>nul || (
        echo ⚠️ Could not convert scaler
    )
)

echo ✅ Pipeline complete! Your web app is ready for pose analysis.
echo.
echo Next steps:
echo 1. Start the React development server: cd projectwebapp ^&^& npm run dev
echo 2. Open your browser and test the Live Camera feature
echo 3. The AI will now provide real-time pose feedback!

pause