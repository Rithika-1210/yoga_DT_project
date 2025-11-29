import { PoseDetector, getPoseDetector, PoseLandmark } from './poseDetection';
import { YogaPoseClassifier, getYogaPoseClassifier, PredictionResult, getFeedbackMessage } from './poseClassifier';

export interface PoseAnalysisResult {
  landmarks: PoseLandmark[] | null;
  prediction: PredictionResult | null;
  feedback: {
    message: string;
    voice: string;
    color: string;
  } | null;
  detectionConfidence: number;
  error?: string;
}

export class YogaPoseAnalyzer {
  private poseDetector: PoseDetector;
  private poseClassifier: YogaPoseClassifier;
  private isInitialized = false;

  constructor() {
    this.poseDetector = getPoseDetector();
    this.poseClassifier = getYogaPoseClassifier();
  }

  public async initialize(modelUrl: string = '/model/model.json'): Promise<void> {
    try {
      // Load the classification model
      await this.poseClassifier.loadModel(modelUrl);
      
      // Wait for pose detector to be ready
      while (!this.poseDetector.isReady()) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      this.isInitialized = true;
      console.log('✅ Yoga Pose Analyzer initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Yoga Pose Analyzer:', error);
      throw error;
    }
  }

  public async analyzeVideo(videoElement: HTMLVideoElement): Promise<PoseAnalysisResult> {
    if (!this.isInitialized) {
      return {
        landmarks: null,
        prediction: null,
        feedback: null,
        detectionConfidence: 0,
        error: 'Analyzer not initialized'
      };
    }

    try {
      // Detect pose landmarks
      const detectionResult = await this.poseDetector.detectPose(videoElement);
      
      if (!detectionResult.landmarks) {
        return {
          landmarks: null,
          prediction: null,
          feedback: {
            message: '👤 No pose detected',
            voice: 'Please stand in front of the camera so I can see your full body.',
            color: '#6B7280'
          },
          detectionConfidence: detectionResult.detectionConfidence,
        };
      }

      // Extract landmarks array for classification
      const landmarksArray = this.poseDetector.extractLandmarksArray(detectionResult.landmarks);
      
      if (!landmarksArray) {
        return {
          landmarks: detectionResult.landmarks,
          prediction: null,
          feedback: {
            message: '⚠️ Unable to process pose',
            voice: 'I detected your pose but couldn\'t analyze it properly. Please try again.',
            color: '#F59E0B'
          },
          detectionConfidence: detectionResult.detectionConfidence,
        };
      }

      // Classify the pose
      const prediction = await this.poseClassifier.predict(landmarksArray);
      const feedback = getFeedbackMessage(prediction);

      return {
        landmarks: detectionResult.landmarks,
        prediction,
        feedback,
        detectionConfidence: detectionResult.detectionConfidence,
      };

    } catch (error) {
      console.error('❌ Analysis error:', error);
      return {
        landmarks: null,
        prediction: null,
        feedback: null,
        detectionConfidence: 0,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  public async analyzeCanvas(canvas: HTMLCanvasElement): Promise<PoseAnalysisResult> {
    if (!this.isInitialized) {
      return {
        landmarks: null,
        prediction: null,
        feedback: null,
        detectionConfidence: 0,
        error: 'Analyzer not initialized'
      };
    }

    try {
      // Detect pose landmarks from canvas
      const detectionResult = await this.poseDetector.detectPoseFromCanvas(canvas);
      
      if (!detectionResult.landmarks) {
        return {
          landmarks: null,
          prediction: null,
          feedback: {
            message: '👤 No pose detected',
            voice: 'Please ensure your full body is visible in the frame.',
            color: '#6B7280'
          },
          detectionConfidence: detectionResult.detectionConfidence,
        };
      }

      // Extract landmarks array for classification
      const landmarksArray = this.poseDetector.extractLandmarksArray(detectionResult.landmarks);
      
      if (!landmarksArray) {
        return {
          landmarks: detectionResult.landmarks,
          prediction: null,
          feedback: {
            message: '⚠️ Unable to process pose',
            voice: 'I detected your pose but couldn\'t analyze it properly.',
            color: '#F59E0B'
          },
          detectionConfidence: detectionResult.detectionConfidence,
        };
      }

      // Classify the pose
      const prediction = await this.poseClassifier.predict(landmarksArray);
      const feedback = getFeedbackMessage(prediction);

      return {
        landmarks: detectionResult.landmarks,
        prediction,
        feedback,
        detectionConfidence: detectionResult.detectionConfidence,
      };

    } catch (error) {
      console.error('❌ Analysis error:', error);
      return {
        landmarks: null,
        prediction: null,
        feedback: null,
        detectionConfidence: 0,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  public getStatus(): {
    poseDetectorReady: boolean;
    classifierReady: boolean;
    isInitialized: boolean;
  } {
    return {
      poseDetectorReady: this.poseDetector.isReady(),
      classifierReady: this.poseClassifier.isReady(),
      isInitialized: this.isInitialized
    };
  }

  public getModelInfo(): object | null {
    return this.poseClassifier.getModelInfo();
  }

  public dispose(): void {
    // Note: We don't dispose the singletons here since they might be used elsewhere
    // The singletons have their own disposal methods
    this.isInitialized = false;
  }

  public isReady(): boolean {
    return this.isInitialized && 
           this.poseDetector.isReady() && 
           this.poseClassifier.isReady();
  }
}

// Create a singleton instance for the app
let analyzerInstance: YogaPoseAnalyzer | null = null;

export const getYogaPoseAnalyzer = (): YogaPoseAnalyzer => {
  if (!analyzerInstance) {
    analyzerInstance = new YogaPoseAnalyzer();
  }
  return analyzerInstance;
};

export const disposeYogaPoseAnalyzer = (): void => {
  if (analyzerInstance) {
    analyzerInstance.dispose();
    analyzerInstance = null;
  }
};

// Re-export types and utilities for external use
export type { PoseLandmark } from './poseDetection';
export type { PredictionResult } from './poseClassifier';