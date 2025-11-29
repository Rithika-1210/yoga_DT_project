import * as tf from '@tensorflow/tfjs';

export interface PredictionResult {
  isCorrect: boolean;
  confidence: number;
  probability: number;
}

export class YogaPoseClassifier {
  private model: tf.LayersModel | null = null;
  private scaler: { mean: number[]; std: number[] } | null = null;
  private isLoaded = false;

  constructor() {}

  public async loadModel(modelUrl: string = '/model/model.json'): Promise<void> {
    try {
      console.log('Loading TensorFlow.js model...');
      
      // Load the model
      this.model = await tf.loadLayersModel(modelUrl);
      console.log('✅ Model loaded successfully');
      
      // Try to load the scaler parameters (if available)
      try {
        const scalerResponse = await fetch('/model/scaler.json');
        if (scalerResponse.ok) {
          this.scaler = await scalerResponse.json();
          console.log('✅ Scaler parameters loaded');
        } else {
          console.log('⚠️ Scaler parameters not found, using normalization');
        }
      } catch (error) {
        console.log('⚠️ Could not load scaler parameters:', error);
      }

      this.isLoaded = true;
    } catch (error) {
      console.error('❌ Failed to load model:', error);
      throw new Error(`Failed to load pose classification model: ${error}`);
    }
  }

  public async predict(landmarks: number[]): Promise<PredictionResult> {
    if (!this.model || !this.isLoaded) {
      throw new Error('Model not loaded. Call loadModel() first.');
    }

    if (!landmarks || landmarks.length === 0) {
      throw new Error('No landmarks provided');
    }

    try {
      // Convert landmarks to tensor
      let inputTensor = tf.tensor2d([landmarks]);

      // Apply scaling if scaler parameters are available
      if (this.scaler) {
        // Standardize using loaded scaler parameters
        const meanTensor = tf.tensor1d(this.scaler.mean);
        const stdTensor = tf.tensor1d(this.scaler.std);
        
        inputTensor = inputTensor.sub(meanTensor).div(stdTensor);
        
        meanTensor.dispose();
        stdTensor.dispose();
      } else {
        // Simple normalization as fallback
        const mean = inputTensor.mean();
        const std = inputTensor.sub(mean).square().mean().sqrt();
        inputTensor = inputTensor.sub(mean).div(std.add(1e-7));
        
        mean.dispose();
        std.dispose();
      }

      // Make prediction
      const prediction = this.model.predict(inputTensor) as tf.Tensor;
      const probability = await prediction.data();

      // Clean up tensors
      inputTensor.dispose();
      prediction.dispose();

      const confidence = probability[0];
      const threshold = 0.7; // Same threshold as Python version
      const isCorrect = confidence > threshold;

      return {
        isCorrect,
        confidence,
        probability: confidence
      };

    } catch (error) {
      console.error('❌ Prediction error:', error);
      throw new Error(`Prediction failed: ${error}`);
    }
  }

  public async predictBatch(landmarksBatch: number[][]): Promise<PredictionResult[]> {
    if (!this.model || !this.isLoaded) {
      throw new Error('Model not loaded. Call loadModel() first.');
    }

    try {
      // Convert batch to tensor
      let inputTensor = tf.tensor2d(landmarksBatch);

      // Apply scaling
      if (this.scaler) {
        const meanTensor = tf.tensor1d(this.scaler.mean);
        const stdTensor = tf.tensor1d(this.scaler.std);
        
        inputTensor = inputTensor.sub(meanTensor).div(stdTensor);
        
        meanTensor.dispose();
        stdTensor.dispose();
      } else {
        const mean = inputTensor.mean(0);
        const std = inputTensor.sub(mean).square().mean(0).sqrt();
        inputTensor = inputTensor.sub(mean).div(std.add(1e-7));
        
        mean.dispose();
        std.dispose();
      }

      // Make predictions
      const predictions = this.model.predict(inputTensor) as tf.Tensor;
      const probabilities = await predictions.data();

      // Clean up tensors
      inputTensor.dispose();
      predictions.dispose();

      // Process results
      const results: PredictionResult[] = [];
      const threshold = 0.7;

      for (let i = 0; i < probabilities.length; i++) {
        const confidence = probabilities[i];
        const isCorrect = confidence > threshold;
        
        results.push({
          isCorrect,
          confidence,
          probability: confidence
        });
      }

      return results;

    } catch (error) {
      console.error('❌ Batch prediction error:', error);
      throw new Error(`Batch prediction failed: ${error}`);
    }
  }

  public getModelInfo(): object | null {
    if (!this.model) return null;

    return {
      inputShape: this.model.inputs[0].shape,
      outputShape: this.model.outputs[0].shape,
      layers: this.model.layers.length,
      trainable: this.model.trainable,
      isLoaded: this.isLoaded
    };
  }

  public dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.isLoaded = false;
    this.scaler = null;
  }

  public isReady(): boolean {
    return this.isLoaded && this.model !== null;
  }
}

// Singleton instance
let classifierInstance: YogaPoseClassifier | null = null;

export const getYogaPoseClassifier = (): YogaPoseClassifier => {
  if (!classifierInstance) {
    classifierInstance = new YogaPoseClassifier();
  }
  return classifierInstance;
};

export const disposeYogaPoseClassifier = (): void => {
  if (classifierInstance) {
    classifierInstance.dispose();
    classifierInstance = null;
  }
};

// Utility function to format confidence for display
export const formatConfidence = (confidence: number): string => {
  return `${(confidence * 100).toFixed(1)}%`;
};

// Utility function to get feedback message based on prediction
export const getFeedbackMessage = (result: PredictionResult): { message: string; voice: string; color: string } => {
  if (result.isCorrect) {
    return {
      message: `✅ Correct Pose (${formatConfidence(result.confidence)})`,
      voice: `Excellent! You're maintaining the correct Tadasana pose with ${formatConfidence(result.confidence)} accuracy.`,
      color: '#10B981' // green
    };
  } else {
    return {
      message: `❌ Incorrect Pose (${formatConfidence(result.confidence)})`,
      voice: `Let's adjust your posture. Focus on keeping your spine straight and feet grounded.`,
      color: '#EF4444' // red
    };
  }
};