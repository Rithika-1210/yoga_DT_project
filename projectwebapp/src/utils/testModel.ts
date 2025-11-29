// Simple test script to verify the TensorFlow.js model loads correctly
import * as tf from '@tensorflow/tfjs';

async function testModelLoad() {
  try {
    console.log('🔄 Testing model load from /model/model.json...');
    
    // Check if files exist first
    try {
      const response = await fetch('/model/model.json');
      if (!response.ok) {
        throw new Error(`Model.json not found: ${response.status} ${response.statusText}`);
      }
      console.log('✅ Model.json found');
      
      const weightsResponse = await fetch('/model/group1-shard1of1.bin');
      if (!weightsResponse.ok) {
        throw new Error(`Weights file not found: ${weightsResponse.status} ${weightsResponse.statusText}`);
      }
      console.log('✅ Weights file found');
      
    } catch (fetchError) {
      console.error('❌ File check failed:', fetchError);
      throw fetchError;
    }
    
    console.log('🔄 Loading model with TensorFlow.js...');
    const model = await tf.loadLayersModel('/model/model.json');
    console.log('✅ Model loaded successfully!');
    console.log('Model input shape:', model.inputs[0].shape);
    console.log('Model output shape:', model.outputs[0].shape);
    
    // Test prediction with dummy data (132 features for 33 landmarks * 4 values each)
    console.log('🔄 Testing prediction...');
    const dummyInput = tf.randomNormal([1, 132]);
    const prediction = model.predict(dummyInput) as tf.Tensor;
    const result = await prediction.data();
    console.log('✅ Test prediction result:', result[0]);
    console.log('✅ Prediction shape:', prediction.shape);
    
    // Cleanup
    dummyInput.dispose();
    prediction.dispose();
    model.dispose();
    
    console.log('✅ Model test completed successfully');
    return true;
  } catch (error) {
    console.error('❌ Model test failed:', error);
    if (error instanceof Error) {
      console.error('❌ Error details:', error.message);
      console.error('❌ Error stack:', error.stack);
    }
    return false;
  }
}

// Export for use in components
export { testModelLoad };