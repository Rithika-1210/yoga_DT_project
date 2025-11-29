from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import cv2
import numpy as np

app = Flask(__name__)
CORS(app)

@app.route('/upload_image', methods=['POST'])
def upload_image():
    data = request.get_json()
    image_b64 = data.get('image')
    if not image_b64:
        return jsonify({'error': 'No image data'}), 400
    img_bytes = base64.b64decode(image_b64)
    nparr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    # Here you can run pose detection and prediction
    # For now, just return a dummy feedback
    return jsonify({'feedback': 'Pose checked!'})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
