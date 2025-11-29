import { Pose, Results as PoseResults } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';

export interface PoseLandmark {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface PoseDetectionResult {
  landmarks: PoseLandmark[] | null;
  detectionConfidence: number;
}

export class PoseDetector {
  private pose: Pose | null = null;
  private camera: Camera | null = null;
  private isInitialized = false;

  constructor() {
    this.initializePose();
  }

  private async initializePose(): Promise<void> {
    try {
      this.pose = new Pose({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
        }
      });

      this.pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize MediaPipe Pose:', error);
      throw error;
    }
  }

  public async detectPose(videoElement: HTMLVideoElement): Promise<PoseDetectionResult> {
    if (!this.pose || !this.isInitialized) {
      throw new Error('Pose detector not initialized');
    }

    return new Promise((resolve, reject) => {
      let resolved = false;

      this.pose!.onResults((results: PoseResults) => {
        if (resolved) return;
        resolved = true;

        if (results.poseLandmarks) {
          const landmarks: PoseLandmark[] = results.poseLandmarks.map(landmark => ({
            x: landmark.x,
            y: landmark.y,
            z: landmark.z,
            visibility: landmark.visibility || 0
          }));

          resolve({
            landmarks,
            detectionConfidence: 1.0 // MediaPipe doesn't provide detection confidence directly
          });
        } else {
          resolve({
            landmarks: null,
            detectionConfidence: 0
          });
        }
      });

      // Send the video frame to MediaPipe
      try {
        this.pose!.send({ image: videoElement });
      } catch (error) {
        if (!resolved) {
          resolved = true;
          reject(error);
        }
      }

      // Timeout fallback
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve({
            landmarks: null,
            detectionConfidence: 0
          });
        }
      }, 1000);
    });
  }

  public extractLandmarksArray(landmarks: PoseLandmark[] | null): number[] | null {
    if (!landmarks) {
      return null;
    }

    const landmarksArray: number[] = [];
    
    // Extract x, y, z, visibility for each landmark (33 landmarks total)
    // This matches the format from the Python pipeline
    landmarks.forEach(landmark => {
      landmarksArray.push(
        landmark.x,
        landmark.y,
        landmark.z,
        landmark.visibility
      );
    });

    return landmarksArray;
  }

  public async detectPoseFromCanvas(canvas: HTMLCanvasElement): Promise<PoseDetectionResult> {
    if (!this.pose || !this.isInitialized) {
      throw new Error('Pose detector not initialized');
    }

    return new Promise((resolve, reject) => {
      let resolved = false;

      this.pose!.onResults((results: PoseResults) => {
        if (resolved) return;
        resolved = true;

        if (results.poseLandmarks) {
          const landmarks: PoseLandmark[] = results.poseLandmarks.map(landmark => ({
            x: landmark.x,
            y: landmark.y,
            z: landmark.z,
            visibility: landmark.visibility || 0
          }));

          resolve({
            landmarks,
            detectionConfidence: 1.0
          });
        } else {
          resolve({
            landmarks: null,
            detectionConfidence: 0
          });
        }
      });

      try {
        this.pose!.send({ image: canvas });
      } catch (error) {
        if (!resolved) {
          resolved = true;
          reject(error);
        }
      }

      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          resolve({
            landmarks: null,
            detectionConfidence: 0
          });
        }
      }, 1000);
    });
  }

  public dispose(): void {
    if (this.camera) {
      this.camera.stop();
      this.camera = null;
    }
    if (this.pose) {
      this.pose.close();
      this.pose = null;
    }
    this.isInitialized = false;
  }

  public isReady(): boolean {
    return this.isInitialized && this.pose !== null;
  }
}

// Utility function to create a singleton instance
let poseDetectorInstance: PoseDetector | null = null;

export const getPoseDetector = (): PoseDetector => {
  if (!poseDetectorInstance) {
    poseDetectorInstance = new PoseDetector();
  }
  return poseDetectorInstance;
};

export const disposePoseDetector = (): void => {
  if (poseDetectorInstance) {
    poseDetectorInstance.dispose();
    poseDetectorInstance = null;
  }
};