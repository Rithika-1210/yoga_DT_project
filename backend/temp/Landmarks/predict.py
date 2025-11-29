import os
import absl.logging

# Suppress TensorFlow/Mediapipe warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
absl.logging.set_verbosity(absl.logging.ERROR)

import cv2
import mediapipe as mp
import numpy as np
import joblib

# Load trained model
model = joblib.load("pose_model.pkl")

# Mediapipe setup
mp_pose = mp.solutions.pose
mp_drawing = mp.solutions.drawing_utils

pose = mp_pose.Pose(min_detection_confidence=0.5,
                    min_tracking_confidence=0.5)

# Start webcam
cap = cv2.VideoCapture(0)

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break

    # Convert BGR to RGB
    image = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    image.flags.writeable = False

    results = pose.process(image)

    # Convert back to BGR for display
    image.flags.writeable = True
    image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)

    if results.pose_landmarks:
        landmarks = []
        for lm in results.pose_landmarks.landmark:
            landmarks.extend([lm.x, lm.y, lm.z, lm.visibility])

        X = np.array(landmarks).reshape(1, -1)

        # Get prediction with probability
        proba = model.predict_proba(X)[0]   # [p_incorrect, p_correct]
        prediction = model.predict(X)[0]

        if proba[1] > 0.7:   # Confidence threshold
            label = f" Correct Pose ({proba[1]*100:.1f}%)"
            color = (0, 255, 0)
        else:
            label = f" Incorrect Pose ({proba[0]*100:.1f}%)"
            color = (0, 0, 255)

        # Display label
        cv2.putText(image, label, (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, color, 2, cv2.LINE_AA)

        # Draw landmarks
        mp_drawing.draw_landmarks(
            image, results.pose_landmarks, mp_pose.POSE_CONNECTIONS)

    cv2.imshow("Smart Yoga Correction", image)

    if cv2.waitKey(10) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
