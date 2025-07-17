import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Upload, Play, BarChart3, Zap, Database, Clock, Target } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "../lib/queryClient";

interface ModelInfo {
  name: string;
  size_mb: number;
  description: string;
  type: string;
}

interface PerformanceResult {
  inference_time_ms: number;
  prediction: string;
  confidence: number;
}

interface ModelResult {
  model_info: ModelInfo;
  performance: PerformanceResult;
}

interface ComparisonData {
  selectedModels: string[];
  imageFile?: File;
}

export default function AIDeployabilityDashboardDemo() {
  const [selectedModels, setSelectedModels] = useState<string[]>(["full", "quantized", "pruned"]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [results, setResults] = useState<Record<string, ModelResult> | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const modelInfo: Record<string, ModelInfo> = {
    full: {
      name: "Full Model",
      size_mb: 15.2,
      description: "Original model with full precision weights (FP32). Higher accuracy but larger size and slower inference.",
      type: "TensorFlow/PyTorch"
    },
    quantized: {
      name: "Quantized Model (INT8)",
      size_mb: 4.1,
      description: "Reduced precision (8-bit integers). Significantly smaller and faster with minimal accuracy loss.",
      type: "TensorFlow Lite"
    },
    pruned: {
      name: "Pruned Model (50% sparsity)",
      size_mb: 7.6,
      description: "Redundant connections removed. Balanced approach between size reduction and accuracy preservation.",
      type: "Optimized"
    }
  };

  const runInferenceMutation = useMutation({
    mutationFn: async (data: ComparisonData) => {
      const formData = new FormData();
      formData.append('selectedModels', JSON.stringify(data.selectedModels));
      if (data.imageFile) {
        formData.append('imageFile', data.imageFile);
      }
      
      return apiRequest("/api/model-comparison", {
        method: "POST",
        body: formData
      });
    },
    onSuccess: (data) => {
      setResults(data.results);
      setUploadedImageUrl(data.uploadedImageUrl);
      toast({
        title: "Inference Complete!",
        description: "Model performance comparison results are ready.",
      });
    },
    onError: (error) => {
      console.error("Error running inference:", error);
      toast({
        title: "Inference Failed",
        description: "Unable to run model comparison. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleModelToggle = (modelKey: string, checked: boolean) => {
    if (checked) {
      setSelectedModels([...selectedModels, modelKey]);
    } else {
      setSelectedModels(selectedModels.filter(m => m !== modelKey));
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setUploadedImageUrl(url);
    }
  };

  const handleRunInference = () => {
    if (selectedModels.length === 0) {
      toast({
        title: "No Models Selected",
        description: "Please select at least one model to compare.",
        variant: "destructive",
      });
      return;
    }

    runInferenceMutation.mutate({
      selectedModels,
      imageFile: imageFile || undefined
    });
  };

  const getSpeedupFactor = (baseTime: number, compareTime: number): string => {
    if (baseTime === 0) return "N/A";
    const speedup = baseTime / compareTime;
    return `${speedup.toFixed(1)}x`;
  };

  const getSizeReduction = (baseSize: number, compareSize: number): string => {
    if (baseSize === 0) return "N/A";
    const reduction = ((baseSize - compareSize) / baseSize) * 100;
    return `${reduction.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <CardTitle className="text-blue-900">AI Deployability Dashboard</CardTitle>
          </div>
          <CardDescription className="text-blue-700">
            Compare AI model performance trade-offs: size, speed, and accuracy for optimal deployment decisions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Model Selection */}
          <div className="space-y-4">
            <Label className="text-blue-900 font-medium text-lg">
              1. Select Models to Compare
            </Label>
            <div className="grid grid-cols-1 gap-4">
              {Object.entries(modelInfo).map(([key, model]) => (
                <div key={key} className="flex items-start space-x-3 p-4 bg-white rounded-lg border border-blue-200">
                  <Checkbox
                    id={key}
                    checked={selectedModels.includes(key)}
                    onCheckedChange={(checked) => handleModelToggle(key, checked as boolean)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={key} className="text-blue-900 font-medium">
                        {model.name}
                      </Label>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-blue-700">
                          {model.type}
                        </Badge>
                        <Badge variant="secondary" className="text-blue-800">
                          {model.size_mb.toFixed(1)} MB
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-blue-700 mt-1">
                      {model.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-4">
            <Label className="text-blue-900 font-medium text-lg">
              2. Upload Test Image
            </Label>
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="border-blue-200 focus:border-blue-400"
                />
              </div>
              <Button variant="outline" className="border-blue-200 text-blue-700">
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </Button>
            </div>
            {uploadedImageUrl && (
              <div className="flex justify-center">
                <img 
                  src={uploadedImageUrl} 
                  alt="Uploaded test image" 
                  className="max-w-xs max-h-48 object-contain rounded-lg border border-blue-200"
                />
              </div>
            )}
            <p className="text-sm text-blue-600">
              Or use a sample image if no file is uploaded (cat/dog classification demo)
            </p>
          </div>

          {/* Run Inference Button */}
          <Button 
            onClick={handleRunInference}
            disabled={runInferenceMutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {runInferenceMutation.isPending ? (
              <>
                <Play className="w-4 h-4 mr-2 animate-pulse" />
                Running Inference...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run Inference Comparison
              </>
            )}
          </Button>

          {/* Results Display */}
          {results && (
            <div className="space-y-4">
              <Label className="text-blue-900 font-medium text-lg">
                3. Performance Results
              </Label>
              
              <div className="grid grid-cols-1 gap-4">
                {Object.entries(results).map(([key, result]) => (
                  <Card key={key} className="bg-white border-blue-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-blue-900 text-lg">
                          {result.model_info.name}
                        </CardTitle>
                        <Badge variant="outline" className="text-blue-700">
                          {result.model_info.type}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="space-y-1">
                          <div className="flex items-center text-blue-700">
                            <Database className="w-4 h-4 mr-1" />
                            Size
                          </div>
                          <p className="font-medium text-blue-900">
                            {result.model_info.size_mb.toFixed(1)} MB
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center text-blue-700">
                            <Clock className="w-4 h-4 mr-1" />
                            Inference Time
                          </div>
                          <p className="font-medium text-blue-900">
                            {result.performance.inference_time_ms} ms
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center text-blue-700">
                            <Target className="w-4 h-4 mr-1" />
                            Prediction
                          </div>
                          <p className="font-medium text-blue-900">
                            {result.performance.prediction}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center text-blue-700">
                            <Zap className="w-4 h-4 mr-1" />
                            Confidence
                          </div>
                          <p className="font-medium text-blue-900">
                            {(result.performance.confidence * 100).toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Comparative Analysis */}
              {results && Object.keys(results).length > 1 && (
                <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
                  <CardHeader>
                    <CardTitle className="text-blue-900">Comparative Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-blue-900 mb-2">Speed Comparison:</h4>
                          <div className="space-y-2">
                            {Object.entries(results).map(([key, result]) => (
                              <div key={key} className="flex items-center justify-between text-sm">
                                <span className="text-blue-800">{result.model_info.name}:</span>
                                <span className="font-medium text-blue-900">
                                  {result.performance.inference_time_ms}ms
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-blue-900 mb-2">Size Comparison:</h4>
                          <div className="space-y-2">
                            {Object.entries(results).map(([key, result]) => (
                              <div key={key} className="flex items-center justify-between text-sm">
                                <span className="text-blue-800">{result.model_info.name}:</span>
                                <span className="font-medium text-blue-900">
                                  {result.model_info.size_mb.toFixed(1)}MB
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Educational Content */}
      <Card className="border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900 flex items-center">
            <Database className="w-5 h-5 mr-2" />
            Understanding Model Optimization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-medium text-blue-900 mb-3">Quantization</h4>
              <p className="text-blue-700 mb-2">
                Reduces the numerical precision of model weights and activations (e.g., from 32-bit floating point to 8-bit integers).
              </p>
              <ul className="space-y-1 text-blue-600">
                <li>• Dramatically reduces file size</li>
                <li>• Speeds up inference significantly</li>
                <li>• Minimal impact on accuracy</li>
                <li>• Ideal for edge devices</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-900 mb-3">Pruning</h4>
              <p className="text-blue-700 mb-2">
                Identifies and removes redundant connections in the neural network, creating a "sparse" model.
              </p>
              <ul className="space-y-1 text-blue-600">
                <li>• Reduces model complexity</li>
                <li>• Lowers computational requirements</li>
                <li>• Maintains reasonable accuracy</li>
                <li>• Good balance between size and performance</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}