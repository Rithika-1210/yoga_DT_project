import tensorflow as tf
import os
import json
import joblib
import numpy as np

def convert_model_to_tfjs():
    """Convert the trained Keras model to TensorFlow.js format manually"""
    
    print("🔄 Loading trained model...")
    
    # Load the trained model
    model = tf.keras.models.load_model('pose_model.h5')
    
    # Create output directory
    output_dir = 'web_model'
    os.makedirs(output_dir, exist_ok=True)
    
    # Save model in TensorFlow.js format using tf.js save
    print("💾 Converting model to TensorFlow.js format...")
    
    # Use TensorFlow's built-in conversion to JS format
    tf.saved_model.save(model, f"{output_dir}/saved_model")
    
    # Now manually create the model.json and weights
    # This is a simplified version - normally tensorflowjs_converter does this
    
    # Get model configuration
    model_config = model.get_config()
    
    # Create the model.json structure
    tfjs_model = {
        "format": "layers-model",
        "generatedBy": "manual-conversion",
        "convertedBy": "TensorFlow.js Converter",
        "modelTopology": model_config,
        "weightsManifest": [{
            "paths": ["model_weights.bin"],
            "weights": []
        }]
    }
    
    # Get weights and create weights manifest
    weights = model.get_weights()
    weight_specs = []
    
    for i, weight in enumerate(weights):
        weight_specs.append({
            "name": f"dense_{i//2}/{'kernel' if i%2==0 else 'bias'}:0",
            "shape": weight.shape,
            "dtype": "float32"
        })
    
    tfjs_model["weightsManifest"][0]["weights"] = weight_specs
    
    # Save model.json
    with open(f"{output_dir}/model.json", 'w') as f:
        json.dump(tfjs_model, f)
    
    # Save weights as binary file
    all_weights = np.concatenate([w.flatten() for w in weights])
    with open(f"{output_dir}/model_weights.bin", 'wb') as f:
        f.write(all_weights.astype(np.float32).tobytes())
    
    print(f"✅ Model converted successfully to {output_dir}/")
    
    # Also convert the scaler
    try:
        scaler = joblib.load('pose_scaler.pkl')
        scaler_data = {
            'mean': scaler.mean_.tolist(),
            'std': scaler.scale_.tolist()
        }
        
        with open(f"{output_dir}/scaler.json", 'w') as f:
            json.dump(scaler_data, f, indent=2)
        
        print("✅ Scaler converted successfully")
    except Exception as e:
        print(f"⚠️ Could not convert scaler: {e}")
    
    # List created files
    print("\n📁 Created files:")
    for file in os.listdir(output_dir):
        if os.path.isfile(os.path.join(output_dir, file)):
            print(f"  - {file}")

if __name__ == "__main__":
    convert_model_to_tfjs()