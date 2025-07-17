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
    // Initialize TensorFlow.js with CPU fallback
    tf.ready().then(() => {
      console.log('TensorFlow.js initialized');
      // Force CPU backend if WebGL has issues
      if (tf.getBackend() === 'webgl') {
        console.log('Using WebGL backend');
      } else {
        console.log('Using CPU backend');
      }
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

  // Store uploaded dataset for batch processing
  private storedDataset: {
    normal: File[];
    pneumonia: File[];
  } = { normal: [], pneumonia: [] };

  // Store entire dataset in memory
  async storeDataset(normalImages: File[], pneumoniaImages: File[]): Promise<void> {
    console.log(`Storing dataset: ${normalImages.length} normal, ${pneumoniaImages.length} pneumonia images`);
    
    this.storedDataset = {
      normal: [...normalImages],
      pneumonia: [...pneumoniaImages]
    };
    
    console.log('Dataset stored in memory for batch processing');
    console.log('Stored normal files:', this.storedDataset.normal.map(f => f.name).slice(0, 5));
    console.log('Stored pneumonia files:', this.storedDataset.pneumonia.map(f => f.name).slice(0, 5));
  }

  // Check if dataset is stored
  getStoredDatasetInfo(): { normal: number; pneumonia: number; total: number; stored: boolean } {
    return {
      normal: this.storedDataset.normal.length,
      pneumonia: this.storedDataset.pneumonia.length,
      total: this.storedDataset.normal.length + this.storedDataset.pneumonia.length,
      stored: this.storedDataset.normal.length > 0 && this.storedDataset.pneumonia.length > 0
    };
  }

  // Process entire stored dataset with TensorFlow.js
  async processStoredDataset(onProgress?: (progress: number, message: string) => void): Promise<TrainingData> {
    if (this.storedDataset.normal.length === 0 || this.storedDataset.pneumonia.length === 0) {
      throw new Error('No dataset stored. Please upload images first.');
    }

    console.log('Starting TensorFlow.js batch processing on stored dataset...');
    
    const totalImages = this.storedDataset.normal.length + this.storedDataset.pneumonia.length;
    let processedCount = 0;
    
    // Try to use CPU backend if WebGL is causing issues
    let originalBackend = tf.getBackend();
    
    try {
      // Process all images in larger batches since they're already in memory
      const batchSize = 50;
      const allImageTensors: tf.Tensor3D[] = [];
      const allLabels: number[] = [];
      let failedCount = 0;

      // Process normal images first
      const processImageBatch = async (images: File[], label: number, imageType: string) => {
        for (let i = 0; i < images.length; i += batchSize) {
          const batch = images.slice(i, i + batchSize);
          const batchNum = Math.floor(i / batchSize) + 1;
          const totalBatches = Math.ceil(images.length / batchSize);
          
          if (onProgress) {
            onProgress(
              (processedCount / totalImages) * 100,
              `Processing ${imageType} batch ${batchNum}/${totalBatches}`
            );
          }
          
          // Process batch in parallel for speed
          const batchPromises = batch.map(async (file, idx) => {
            try {
              const tensor = await this.preprocessImage(file);
              const squeezedTensor = tensor.squeeze([0]) as tf.Tensor3D;
              tensor.dispose();
              return { tensor: squeezedTensor, label, success: true };
            } catch (error) {
              console.warn(`Failed to process ${imageType} image ${file.name}:`, error);
              return { tensor: null, label, success: false };
            }
          });
          
          const batchResults = await Promise.all(batchPromises);
          
          // Add successful results to arrays
          batchResults.forEach(result => {
            if (result.success && result.tensor) {
              allImageTensors.push(result.tensor);
              allLabels.push(result.label);
            } else {
              failedCount++;
            }
            processedCount++;
          });
          
          // Small delay between batches
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      };

      // Process normal images (label: 0)
      await processImageBatch(this.storedDataset.normal, 0, 'normal');
      
      // Process pneumonia images (label: 1)
      await processImageBatch(this.storedDataset.pneumonia, 1, 'pneumonia');

      console.log(`Batch processing complete: ${allImageTensors.length} successful, ${failedCount} failed`);

      if (allImageTensors.length === 0) {
        throw new Error('No valid images processed from stored dataset.');
      }

      if (allImageTensors.length < 4) {
        throw new Error('Not enough valid training data processed.');
      }

      // Create final tensors
      console.log('Creating final training tensors...');
      if (onProgress) {
        onProgress(95, 'Creating training tensors...');
      }
      
      const imagesTensor = tf.stack(allImageTensors, 0) as tf.Tensor4D;
      const labelsTensor = tf.tensor1d(allLabels);

      // Clean up individual tensors
      allImageTensors.forEach(tensor => tensor.dispose());

      console.log(`Training data ready: ${imagesTensor.shape[0]} samples`);
      
      if (onProgress) {
        onProgress(100, 'Dataset processing complete!');
      }

      return {
        images: imagesTensor,
        labels: labelsTensor
      };

    } catch (error) {
      // If WebGL fails, try to switch to CPU backend
      if (tf.getBackend() === 'webgl') {
        console.warn('WebGL backend failed, trying CPU backend...');
        try {
          await tf.setBackend('cpu');
          // Retry with CPU backend
          return await this.processStoredDataset(onProgress);
        } catch (cpuError) {
          // Restore original backend
          await tf.setBackend(originalBackend);
          throw new Error(`Processing failed on both WebGL and CPU: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
      throw error;
    }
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
      // Clean up memory before training
      this.cleanupMemory();

      // Create new model
      this.model = this.createModel();

      // Split data into training and validation sets
      const totalSamples = trainingData.images.shape[0];
      const trainSize = Math.floor(totalSamples * 0.8);
      
      console.log(`Training with ${trainSize} samples, validating with ${totalSamples - trainSize} samples`);
      
      const trainImages = trainingData.images.slice([0, 0, 0, 0], [trainSize, -1, -1, -1]);
      const trainLabels = trainingData.labels.slice([0], [trainSize]);
      const valImages = trainingData.images.slice([trainSize, 0, 0, 0], [-1, -1, -1, -1]);
      const valLabels = trainingData.labels.slice([trainSize], [-1]);

      // Reduced training parameters to avoid WebGL issues
      const epochs = 10; // Reduced from 20
      const batchSize = 4; // Reduced from 16 to avoid memory issues

      console.log(`Starting training: ${epochs} epochs, batch size ${batchSize}`);

      // Train the model with smaller batches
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
            console.log(`Epoch ${epoch + 1}/${epochs} complete:`, logs);
          }
        }
      });

      console.log('Training completed, calculating final metrics...');

      // Calculate final metrics
      const finalMetrics = await this.calculateMetrics(valImages, valLabels);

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

  // Clean up TensorFlow.js memory
  private cleanupMemory(): void {
    const numTensors = tf.memory().numTensors;
    if (numTensors > 100) {
      console.log(`Cleaning up ${numTensors} tensors...`);
      // Dispose of any orphaned tensors
      tf.disposeVariables();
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