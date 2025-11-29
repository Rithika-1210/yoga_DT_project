import subprocess
import sys
import os

def install_package(package):
    """Install a package using pip"""
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])

def convert_model():
    """Convert the Keras model to TensorFlow.js format"""
    
    # Check if tensorflowjs is installed
    try:
        import tensorflowjs
    except ImportError:
        print(" Installing tensorflowjs...")
        install_package("tensorflowjs")
        
    # Check if tensorflow is installed
    try:
        import tensorflow
    except ImportError:
        print("Installing tensorflow...")
        install_package("tensorflow")
    
    # Create output directory
    output_dir = "web_model"
    os.makedirs(output_dir, exist_ok=True)
    
    # Convert the model
    print(" Converting Keras model to TensorFlow.js...")
    
    try:
        # Use tensorflowjs_converter command
        cmd = [
            "tensorflowjs_converter",
            "--input_format=keras",
            "pose_model.h5",
            output_dir
        ]
        
        subprocess.run(cmd, check=True)
        print(f" Model converted successfully to {output_dir}/")
        
        # List the created files
        print("\n📁 Created files:")
        for file in os.listdir(output_dir):
            print(f"  - {file}")
            
    except subprocess.CalledProcessError as e:
        print(f" Error during conversion: {e}")
        print("Please make sure tensorflowjs is installed:")
        print("pip install tensorflowjs")
        
    except FileNotFoundError:
        print("tensorflowjs_converter command not found")
        print("Please install tensorflowjs: pip install tensorflowjs")

if __name__ == "__main__":
    convert_model()