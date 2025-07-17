import * as tf from '@tensorflow/tfjs';

export interface TrainingData {
  images: tf.Tensor4D;
  labels: tf.Tensor1D;
}

export interface ModelMetrics {
  accuracy: number;
  loss: number;
  precision: number;
  recall: number;
  f1Score: number;
}

export interface PredictionResult {
  prediction: 'Normal' | 'Pneumonia';
  confidence: number;
  probabilities: {
    normal: number;
    pneumonia: number;
  };
}

export class PneumoniaDetectionModel {
  private model: tf.LayersModel | null = null;
  private isTraining = false;
  private trainingProgress: number = 0;

  constructor() {
    // Initialize TensorFlow.js
    tf.ready().then(() => {
      console.log('TensorFlow.js initialized');
    });
  }

  // Create CNN model architecture optimized for medical imaging
  private createModel(): tf.LayersModel {
    const model = tf.sequential({
      layers: [
        // First convolutional block
        tf.layers.conv2d({
          inputShape: [150, 150, 3],
          filters: 32,
          kernelSize: 3,
          activation: 'relu',
          padding: 'same'
        }),
        tf.layers.maxPooling2d({ poolSize: 2, strides: 2 }),
        tf.layers.dropout({ rate: 0.25 }),

        // Second convolutional block
        tf.layers.conv2d({
          filters: 64,
          kernelSize: 3,
          activation: 'relu',
          padding: 'same'
        }),
        tf.layers.maxPooling2d({ poolSize: 2, strides: 2 }),
        tf.layers.dropout({ rate: 0.25 }),

        // Third convolutional block
        tf.layers.conv2d({
          filters: 128,
          kernelSize: 3,
          activation: 'relu',
          padding: 'same'
        }),
        tf.layers.maxPooling2d({ poolSize: 2, strides: 2 }),
        tf.layers.dropout({ rate: 0.25 }),

        // Fourth convolutional block
        tf.layers.conv2d({
          filters: 256,
          kernelSize: 3,
          activation: 'relu',
          padding: 'same'
        }),
        tf.layers.maxPooling2d({ poolSize: 2, strides: 2 }),
        tf.layers.dropout({ rate: 0.25 }),

        // Flatten and dense layers
        tf.layers.flatten(),
        tf.layers.dense({ units: 512, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.5 }),
        tf.layers.dense({ units: 256, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.5 }),
        tf.layers.dense({ units: 1, activation: 'sigmoid' }) // Binary classification
      ]
    });

    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  // Preprocess uploaded image files into tensors
  async preprocessImage(imageFile: File): Promise<tf.Tensor4D> {
    return new Promise((resolve, reject) => {
      try {
        // Validate file type
        if (!imageFile.type.startsWith('image/')) {
          reject(new Error(`Invalid file type: ${imageFile.type}. Please upload an image file.`));
          return;
        }

        // Check file size (10MB limit)
        if (imageFile.size > 10 * 1024 * 1024) {
          reject(new Error('Image file too large. Please upload an image smaller than 10MB.'));
          return;
        }

        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = 150;
            canvas.height = 150;
            
            if (!ctx) {
              reject(new Error('Could not get canvas context'));
              return;
            }

            // Draw and resize image
            ctx.drawImage(img, 0, 0, 150, 150);
            
            // Convert to tensor
            const tensor = tf.browser.fromPixels(canvas)
              .expandDims(0)
              .div(255.0) as tf.Tensor4D;
            
            resolve(tensor);
          } catch (error) {
            reject(new Error(`Failed to process image: ${error instanceof Error ? error.message : 'Unknown error'}`));
          }
        };
        
        img.onerror = () => reject(new Error(`Could not load image: ${imageFile.name}`));
        img.src = URL.createObjectURL(imageFile);
      } catch (error) {
        reject(new Error(`Failed to preprocess image: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    });
  }

  // Load and preprocess training data from uploaded files
  async loadTrainingData(
    normalImages: File[], 
    pneumoniaImages: File[]
  ): Promise<TrainingData> {
    console.log(`Processing ${normalImages.length} normal and ${pneumoniaImages.length} pneumonia images`);
    
    const allImages: tf.Tensor4D[] = [];
    const allLabels: number[] = [];
    let processedCount = 0;
    let failedCount = 0;

    // Process normal images (label: 0)
    for (let i = 0; i < normalImages.length; i++) {
      try {
        console.log(`Processing normal image ${i + 1}/${normalImages.length}: ${normalImages[i].name}`);
        const tensor = await this.preprocessImage(normalImages[i]);
        allImages.push(tensor);
        allLabels.push(0);
        processedCount++;
      } catch (error) {
        console.warn(`Failed to process normal image ${normalImages[i].name}:`, error);
        failedCount++;
      }
    }

    // Process pneumonia images (label: 1)
    for (let i = 0; i < pneumoniaImages.length; i++) {
      try {
        console.log(`Processing pneumonia image ${i + 1}/${pneumoniaImages.length}: ${pneumoniaImages[i].name}`);
        const tensor = await this.preprocessImage(pneumoniaImages[i]);
        allImages.push(tensor);
        allLabels.push(1);
        processedCount++;
      } catch (error) {
        console.warn(`Failed to process pneumonia image ${pneumoniaImages[i].name}:`, error);
        failedCount++;
      }
    }

    console.log(`Processing complete: ${processedCount} successful, ${failedCount} failed`);

    if (allImages.length === 0) {
      throw new Error('No valid images loaded for training. Please check your image files.');
    }

    if (allImages.length < 4) {
      throw new Error('Not enough training data. Please upload at least 2 images of each type.');
    }

    // Concatenate all images and create labels tensor
    console.log('Creating training tensors...');
    const imagesTensor = tf.concat(allImages, 0);
    const labelsTensor = tf.tensor1d(allLabels);

    // Clean up individual tensors
    allImages.forEach(tensor => tensor.dispose());

    console.log(`Training data ready: ${imagesTensor.shape[0]} samples`);

    return {
      images: imagesTensor,
      labels: labelsTensor
    };
  }

  // Train the model with provided data
  async trainModel(
    trainingData: TrainingData,
    onProgressUpdate?: (progress: number, metrics?: any) => void
  ): Promise<ModelMetrics> {
    if (this.isTraining) {
      throw new Error('Model is already training');
    }

    this.isTraining = true;
    this.trainingProgress = 0;

    try {
      // Create new model
      this.model = this.createModel();

      // Split data into training and validation sets
      const totalSamples = trainingData.images.shape[0];
      const trainSize = Math.floor(totalSamples * 0.8);
      
      const trainImages = trainingData.images.slice([0, 0, 0, 0], [trainSize, -1, -1, -1]);
      const trainLabels = trainingData.labels.slice([0], [trainSize]);
      const valImages = trainingData.images.slice([trainSize, 0, 0, 0], [-1, -1, -1, -1]);
      const valLabels = trainingData.labels.slice([trainSize], [-1]);

      // Training parameters
      const epochs = 20;
      const batchSize = 16;

      // Train the model
      const history = await this.model.fit(trainImages, trainLabels, {
        epochs: epochs,
        batchSize: batchSize,
        validationData: [valImages, valLabels],
        shuffle: true,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            this.trainingProgress = ((epoch + 1) / epochs) * 100;
            if (onProgressUpdate) {
              onProgressUpdate(this.trainingProgress, logs);
            }
          }
        }
      });

      // Calculate final metrics
      const finalMetrics = this.calculateMetrics(valImages, valLabels);

      // Clean up tensors
      trainImages.dispose();
      trainLabels.dispose();
      valImages.dispose();
      valLabels.dispose();

      return finalMetrics;
    } finally {
      this.isTraining = false;
    }
  }

  // Calculate comprehensive model metrics
  private async calculateMetrics(valImages: tf.Tensor4D, valLabels: tf.Tensor1D): Promise<ModelMetrics> {
    if (!this.model) {
      throw new Error('Model not trained');
    }

    const predictions = this.model.predict(valImages) as tf.Tensor2D;
    const predictionValues = await predictions.data();
    const labelValues = await valLabels.data();

    let truePositives = 0;
    let falsePositives = 0;
    let trueNegatives = 0;
    let falseNegatives = 0;

    for (let i = 0; i < predictionValues.length; i++) {
      const predicted = predictionValues[i] > 0.5 ? 1 : 0;
      const actual = labelValues[i];

      if (predicted === 1 && actual === 1) truePositives++;
      else if (predicted === 1 && actual === 0) falsePositives++;
      else if (predicted === 0 && actual === 0) trueNegatives++;
      else if (predicted === 0 && actual === 1) falseNegatives++;
    }

    const accuracy = (truePositives + trueNegatives) / predictionValues.length;
    const precision = truePositives / (truePositives + falsePositives) || 0;
    const recall = truePositives / (truePositives + falseNegatives) || 0;
    const f1Score = 2 * (precision * recall) / (precision + recall) || 0;

    // Calculate loss
    const lossValue = await this.model.evaluate(valImages, valLabels) as tf.Scalar[];
    const loss = await lossValue[0].data();

    predictions.dispose();

    return {
      accuracy: accuracy * 100,
      loss: loss[0],
      precision: precision * 100,
      recall: recall * 100,
      f1Score: f1Score * 100
    };
  }

  // Make prediction on a single image
  async predictImage(imageFile: File): Promise<PredictionResult> {
    if (!this.model) {
      throw new Error('Model not trained. Please train the model first.');
    }

    const imageTensor = await this.preprocessImage(imageFile);
    const prediction = this.model.predict(imageTensor) as tf.Tensor2D;
    const predictionValue = await prediction.data();

    const pneumoniaProb = predictionValue[0];
    const normalProb = 1 - pneumoniaProb;

    imageTensor.dispose();
    prediction.dispose();

    return {
      prediction: pneumoniaProb > 0.5 ? 'Pneumonia' : 'Normal',
      confidence: Math.max(pneumoniaProb, normalProb) * 100,
      probabilities: {
        normal: normalProb * 100,
        pneumonia: pneumoniaProb * 100
      }
    };
  }

  // Save trained model
  async saveModel(name: string = 'pneumonia-model'): Promise<void> {
    if (!this.model) {
      throw new Error('No trained model to save');
    }

    await this.model.save(`localstorage://${name}`);
    
    // Also save metadata about the model
    const metadata = {
      trainedAt: new Date().toISOString(),
      modelName: name,
      version: '1.0.0'
    };
    localStorage.setItem(`${name}-metadata`, JSON.stringify(metadata));
  }

  // Load saved model
  async loadModel(name: string = 'pneumonia-model'): Promise<void> {
    try {
      this.model = await tf.loadLayersModel(`localstorage://${name}`);
      
      // Load metadata
      const metadata = localStorage.getItem(`${name}-metadata`);
      if (metadata) {
        const parsedMetadata = JSON.parse(metadata);
        console.log('Loaded model trained at:', parsedMetadata.trainedAt);
      }
    } catch (error) {
      console.warn('Could not load saved model:', error);
      throw new Error('No saved model found. Please train a new model.');
    }
  }

  // Export model for backup/deployment
  async exportModel(name: string = 'pneumonia-model'): Promise<ArrayBuffer> {
    if (!this.model) {
      throw new Error('No trained model to export');
    }

    const saveResult = await this.model.save('downloads://pneumonia-model');
    return saveResult;
  }

  // Check if model exists in storage
  static async modelExists(name: string = 'pneumonia-model'): Promise<boolean> {
    try {
      const models = await tf.io.listModels();
      return `localstorage://${name}` in models;
    } catch (error) {
      return false;
    }
  }

  // Get training progress
  getTrainingProgress(): number {
    return this.trainingProgress;
  }

  // Check if model is training
  isModelTraining(): boolean {
    return this.isTraining;
  }

  // Check if model is ready for prediction
  isModelReady(): boolean {
    return this.model !== null && !this.isTraining;
  }

  // Dispose of model and free memory
  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }
}