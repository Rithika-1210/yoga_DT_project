import os
import cv2
import mediapipe as mp
import pandas as pd

# Input and output folders (used only for dataset building)
input_base = "Dataset"
output_base = "Landmarks"
os.makedirs(output_base, exist_ok=True)

# Mediapipe Pose setup
mp_pose = mp.solutions.pose
pose = mp_pose.Pose(static_image_mode=True)


# ✅ Function for API use (predict single image)
def get_landmarks(image):
    """Extract pose landmarks from a single image (for backend prediction)."""
    results = pose.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

    if results.pose_landmarks:
        row = []
        for lm in results.pose_landmarks.landmark:
            row.extend([lm.x, lm.y, lm.z, lm.visibility])
        return row
    else:
        return None


# ✅ Function for dataset building (process a whole folder)
def process_category(category):
    input_folder = os.path.join(input_base, category)
    output_folder = os.path.join(output_base, category)
    os.makedirs(output_folder, exist_ok=True)

    all_data = []

    for img_name in os.listdir(input_folder):
        img_path = os.path.join(input_folder, img_name)

        if not img_name.lower().endswith(('.png', '.jpg', '.jpeg')):
            continue

        image = cv2.imread(img_path)
        if image is None:
            print(f" Could not read {img_name}")
            continue

        results = pose.process(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

        if results.pose_landmarks:
            row = [img_name]
            for lm in results.pose_landmarks.landmark:
                row.extend([lm.x, lm.y, lm.z, lm.visibility])
            all_data.append(row)
            print(f" Processed {img_name}")
        else:
            print(f" No landmarks found in {img_name}")

    num_landmarks = len(mp_pose.PoseLandmark)
    columns = ["image"]
    for i in range(num_landmarks):
        columns.extend([f"x_{i}", f"y_{i}", f"z_{i}", f"visibility_{i}"])

    df = pd.DataFrame(all_data, columns=columns)
    csv_path = os.path.join(output_folder, "all_images.csv")
    df.to_csv(csv_path, index=False)
    print(f"📁 Saved {csv_path} with {len(df)} rows")


# ✅ Only run dataset creation if file is executed directly
if __name__ == "__main__":
    process_category("incorrect")
    process_category("correct")
    print("🎉 Done! Landmarks saved into one CSV per category.")
