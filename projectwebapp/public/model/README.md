# Model Files Directory

This directory should contain the TensorFlow.js model files generated from the Python training script.

## Required Files:

1. **model.json** - The model architecture and metadata
2. **model_weights.bin** (or similar .bin files) - The trained weights
3. **scaler.json** - Feature scaling parameters (optional but recommended)

## How to Generate These Files:

1. First, train the model using the Python script:
   ```bash
   cd backend/temp/Landmarks
   python train_keras_model.py
   ```

2. Convert the model to TensorFlow.js format:
   ```bash
   python convert_to_tfjs.py
   ```

3. Copy the generated files from `backend/temp/Landmarks/web_model/` to this directory:
   ```bash
   cp backend/temp/Landmarks/web_model/* projectwebapp/public/model/
   ```

## File Structure After Training:
```
public/model/
├── model.json
├── model_weights.bin
└── scaler.json
```

The React app will automatically load these files when you capture a photo for pose analysis.