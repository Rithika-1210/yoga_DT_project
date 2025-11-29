import cv2
import mediapipe as mp
import numpy as np
import joblib
import pandas as pd

# Load trained model
model = joblib.load("pose_model.pkl")

# Load the feature names from training CSV (so they match!)
imported_csv = pd.read_csv("correct/all_imagec.csv")
feature_names = [c for c in imported_csv.columns if c not in ["image", "label"]]

mp_drawing = mp.solutions.drawing_utils
mp_pose = mp.solutions.pose

cap = cv2.VideoCapture(0)

with mp_pose.Pose(min_detection_confidence=0.5,
                  min_tracking_confidence=0.5) as pose:
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        image = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = pose.process(image)

        image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)

        if results.pose_landmarks:
            landmarks = []
            for lm in results.pose_landmarks.landmark:
                landmarks.extend([lm.x, lm.y, lm.z, lm.visibility])

            # Make a dataframe with correct column names
            X = pd.DataFrame([landmarks], columns=feature_names)

            # Prediction with probability
            proba = model.predict_proba(X)[0]
            prediction = np.argmax(proba)

            if proba[1] > 0.7:
                label = " Correct Pose"
                color = (0, 255, 0)
            else:
                label = " Incorrect Pose"
                color = (0, 0, 255)

            cv2.putText(image, f"{label} ({proba[1]*100:.1f}%)",
                        (10, 30), cv2.FONT_HERSHEY_SIMPLEX,
                        1, color, 2, cv2.LINE_AA)

            mp_drawing.draw_landmarks(
                image, results.pose_landmarks, mp_pose.POSE_CONNECTIONS)

        cv2.imshow("Smart Yoga Correction", image)

        if cv2.waitKey(10) & 0xFF == ord('q'):
            break

cap.release()
cv2.destroyAllWindows()
