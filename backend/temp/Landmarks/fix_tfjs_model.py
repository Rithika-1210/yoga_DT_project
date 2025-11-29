import tensorflow as tf
import numpy as np
import json
import joblib
import os

def create_simple_tfjs_model():
    """Create a simplified TensorFlow.js compatible model"""
    
    print("🔄 Loading original model...")
    
    # Load the trained model
    model = tf.keras.models.load_model('pose_model.h5')
    
    # Get the model architecture details
    # We know from our training data that input shape is 132 (33 landmarks * 4 values each)
    input_shape = (132,)
    weights = model.get_weights()
    
    print(f"📊 Model input shape: {input_shape}")
    print(f"📊 Number of weight arrays: {len(weights)}")
    
    # Create output directory
    output_dir = 'web_model_fixed'
    os.makedirs(output_dir, exist_ok=True)
    
    # Create a simplified model structure for TensorFlow.js
    model_topology = {
        "class_name": "Sequential",
        "config": {
            "name": "sequential",
            "layers": [
                {
                    "class_name": "InputLayer",
                    "config": {
                        "batch_input_shape": [None] + list(input_shape),
                        "dtype": "float32",
                        "sparse": False,
                        "ragged": False,
                        "name": "input_layer"
                    }
                },
                {
                    "class_name": "Dense",
                    "config": {
                        "name": "dense_1",
                        "trainable": True,
                        "dtype": "float32",
                        "units": 128,
                        "activation": "relu",
                        "use_bias": True,
                        "kernel_initializer": {"class_name": "GlorotUniform", "config": {"seed": None}},
                        "bias_initializer": {"class_name": "Zeros", "config": {}},
                        "kernel_regularizer": None,
                        "bias_regularizer": None,
                        "activity_regularizer": None,
                        "kernel_constraint": None,
                        "bias_constraint": None
                    }
                },
                {
                    "class_name": "Dropout",
                    "config": {
                        "name": "dropout_1",
                        "trainable": True,
                        "dtype": "float32",
                        "rate": 0.3,
                        "noise_shape": None,
                        "seed": None
                    }
                },
                {
                    "class_name": "Dense",
                    "config": {
                        "name": "dense_2",
                        "trainable": True,
                        "dtype": "float32",
                        "units": 64,
                        "activation": "relu",
                        "use_bias": True,
                        "kernel_initializer": {"class_name": "GlorotUniform", "config": {"seed": None}},
                        "bias_initializer": {"class_name": "Zeros", "config": {}},
                        "kernel_regularizer": None,
                        "bias_regularizer": None,
                        "activity_regularizer": None,
                        "kernel_constraint": None,
                        "bias_constraint": None
                    }
                },
                {
                    "class_name": "Dropout",
                    "config": {
                        "name": "dropout_2",
                        "trainable": True,
                        "dtype": "float32",
                        "rate": 0.3,
                        "noise_shape": None,
                        "seed": None
                    }
                },
                {
                    "class_name": "Dense",
                    "config": {
                        "name": "dense_3",
                        "trainable": True,
                        "dtype": "float32",
                        "units": 32,
                        "activation": "relu",
                        "use_bias": True,
                        "kernel_initializer": {"class_name": "GlorotUniform", "config": {"seed": None}},
                        "bias_initializer": {"class_name": "Zeros", "config": {}},
                        "kernel_regularizer": None,
                        "bias_regularizer": None,
                        "activity_regularizer": None,
                        "kernel_constraint": None,
                        "bias_constraint": None
                    }
                },
                {
                    "class_name": "Dense",
                    "config": {
                        "name": "dense_4",
                        "trainable": True,
                        "dtype": "float32",
                        "units": 1,
                        "activation": "sigmoid",
                        "use_bias": True,
                        "kernel_initializer": {"class_name": "GlorotUniform", "config": {"seed": None}},
                        "bias_initializer": {"class_name": "Zeros", "config": {}},
                        "kernel_regularizer": None,
                        "bias_regularizer": None,
                        "activity_regularizer": None,
                        "kernel_constraint": None,
                        "bias_constraint": None
                    }
                }
            ]
        },
        "keras_version": "3.11.3",
        "backend": "tensorflow"
    }
    
    # Create weight specs
    weight_specs = []
    weight_data = []
    
    # Process weights (Dense layers only, skip dropout layers)
    layer_names = ["dense_1", "dense_2", "dense_3", "dense_4"]
    
    for i, layer_name in enumerate(layer_names):
        # Kernel (weights)
        kernel = weights[i*2]
        weight_specs.append({
            "name": f"{layer_name}/kernel:0",
            "shape": list(kernel.shape),
            "dtype": "float32"
        })
        weight_data.extend(kernel.flatten())
        
        # Bias
        bias = weights[i*2 + 1]
        weight_specs.append({
            "name": f"{layer_name}/bias:0",
            "shape": list(bias.shape),
            "dtype": "float32"
        })
        weight_data.extend(bias.flatten())
    
    # Create the TensorFlow.js model JSON
    tfjs_model = {
        "format": "layers-model",
        "generatedBy": "keras v3.11.3",
        "convertedBy": "TensorFlow.js Converter v4.22.0",
        "modelTopology": model_topology,
        "weightsManifest": [
            {
                "paths": ["group1-shard1of1.bin"],
                "weights": weight_specs
            }
        ],
        "trainingConfig": {
            "loss": "binary_crossentropy",
            "metrics": ["accuracy", "precision", "recall"],
            "optimizer_config": {
                "class_name": "Adam",
                "config": {
                    "name": "adam",
                    "learning_rate": 0.001,
                    "beta_1": 0.9,
                    "beta_2": 0.999,
                    "epsilon": 1e-7
                }
            }
        }
    }
    
    # Save model.json
    with open(f"{output_dir}/model.json", 'w') as f:
        json.dump(tfjs_model, f, indent=2)
    
    # Save weights as binary file
    weight_array = np.array(weight_data, dtype=np.float32)
    with open(f"{output_dir}/group1-shard1of1.bin", 'wb') as f:
        f.write(weight_array.tobytes())
    
    print(f"✅ Fixed model saved to {output_dir}/")
    
    # Copy scaler
    try:
        scaler = joblib.load('pose_scaler.pkl')
        scaler_data = {
            'mean': scaler.mean_.tolist(),
            'std': scaler.scale_.tolist()
        }
        
        with open(f"{output_dir}/scaler.json", 'w') as f:
            json.dump(scaler_data, f, indent=2)
        
        print("✅ Scaler copied successfully")
    except Exception as e:
        print(f"⚠️ Could not copy scaler: {e}")
    
    # List created files
    print("\n📁 Created files:")
    for file in os.listdir(output_dir):
        if os.path.isfile(os.path.join(output_dir, file)):
            print(f"  - {file}")
    
    return output_dir

if __name__ == "__main__":
    create_simple_tfjs_model()