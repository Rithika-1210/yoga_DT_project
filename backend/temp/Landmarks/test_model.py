import joblib
import numpy as np

model = joblib.load("pose_model.pkl")

# Fake test input (random landmark vector)
X_test = np.random.rand(1, model.n_features_in_)
print("Prediction:", model.predict(X_test))
print("Probabilities:", model.predict_proba(X_test))
