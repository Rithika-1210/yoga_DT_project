import pandas as pd
import numpy as np
import tensorflow as tf
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import joblib
import os

print("🔧 Loading landmark data...")

# Load the CSV files
correct_df = pd.read_csv("correct/all_imagesc.csv")
incorrect_df = pd.read_csv("incorrect/all_images.csv")

# Add labels
correct_df['label'] = 1  # Correct pose
incorrect_df['label'] = 0  # Incorrect pose

# Combine datasets
all_data = pd.concat([correct_df, incorrect_df], ignore_index=True)

# Separate features and labels
feature_columns = [col for col in all_data.columns if col not in ['image', 'label']]
X = all_data[feature_columns].values
y = all_data['label'].values

print(f"📊 Dataset shape: {X.shape}")
print(f"📊 Labels distribution: Correct={np.sum(y)}, Incorrect={len(y)-np.sum(y)}")

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Scale the features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Save the scaler for later use
joblib.dump(scaler, 'pose_scaler.pkl')
print("💾 Saved scaler to pose_scaler.pkl")

# Export data as NumPy arrays for TensorFlow.js conversion
np.save('X_train.npy', X_train_scaled)
np.save('X_test.npy', X_test_scaled)
np.save('y_train.npy', y_train)
np.save('y_test.npy', y_test)
np.save('feature_names.npy', np.array(feature_columns))
print("💾 Saved NumPy arrays for TensorFlow.js conversion")

print("🧠 Building TensorFlow/Keras model...")

# Build the neural network model
model = tf.keras.Sequential([
    tf.keras.layers.Dense(128, activation='relu', input_shape=(X_train_scaled.shape[1],)),
    tf.keras.layers.Dropout(0.3),
    tf.keras.layers.Dense(64, activation='relu'),
    tf.keras.layers.Dropout(0.3),
    tf.keras.layers.Dense(32, activation='relu'),
    tf.keras.layers.Dense(1, activation='sigmoid')  # Binary classification
])

# Compile the model
model.compile(
    optimizer='adam',
    loss='binary_crossentropy',
    metrics=['accuracy', 'precision', 'recall']
)

print(model.summary())

# Train the model
print("🚀 Training model...")
history = model.fit(
    X_train_scaled, y_train,
    epochs=100,
    batch_size=32,
    validation_data=(X_test_scaled, y_test),
    verbose=1,
    callbacks=[
        tf.keras.callbacks.EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=0.0001
        )
    ]
)

# Evaluate the model
print("📈 Evaluating model...")
test_loss, test_accuracy, test_precision, test_recall = model.evaluate(X_test_scaled, y_test, verbose=0)
print(f"Test Accuracy: {test_accuracy:.4f}")
print(f"Test Precision: {test_precision:.4f}")
print(f"Test Recall: {test_recall:.4f}")

# Save the model in H5 format for TensorFlow.js conversion
model.save('pose_model.h5')
print("💾 Saved model as pose_model.h5")

# Also save in native Keras format as backup
model.save('pose_model.keras')
print("💾 Saved model as pose_model.keras")

print("✅ Training complete! Ready for TensorFlow.js conversion.")
print("\nNext steps:")
print("1. Install tensorflowjs: pip install tensorflowjs")
print("2. Convert model: tensorflowjs_converter --input_format=keras pose_model.h5 web_model/")