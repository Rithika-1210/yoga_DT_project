import os
import cv2
import pandas as pd
#from extract_landmarks import extract_landmarks  # your function

# Input dataset
DATASET_DIR = "Dataset"

# Output folder
OUTPUT_DIR = "Landmarks"
os.makedirs(OUTPUT_DIR, exist_ok=True)

def process_images(input_dir, label):
    """
    Process images in input_dir and save their landmarks into a CSV.
    label = 'correct' or 'incorrect'
    """
    images = [f for f in os.listdir(input_dir) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
    all_data = []

    for img_name in images:
        img_path = os.path.join(input_dir, img_name)
        image = cv2.imread(img_path)

        if image is None:
            print(f"⚠️ Could not read {img_path}, skipping.")
            continue

        landmarks = extract_landmarks(image)

        if landmarks is None:
            print(f"❌ No landmarks extracted for {img_name}")
            continue

        row = {"image": img_name, "label": label}
        for i, (x, y) in enumerate(landmarks):
            row[f"x{i}"] = x
            row[f"y{i}"] = y

        all_data.append(row)

    # Save as CSV
    df = pd.DataFrame(all_data)
    output_csv = os.path.join(OUTPUT_DIR, f"{label}_landmarks.csv")
    df.to_csv(output_csv, index=False)
    print(f"✅ Saved {len(all_data)} records to {output_csv}")


if __name__ == "__main__":
    process_images(os.path.join(DATASET_DIR, "correct"), "correct")
    process_images(os.path.join(DATASET_DIR, "incorrect"), "incorrect")
    print("🎉 Landmark extraction completed!")
