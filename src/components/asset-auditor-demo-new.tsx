import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Camera, Upload, StopCircle, AlertCircle } from "lucide-react";

interface DetectedAsset {
  name: string;
  confidence: number;
  category: string;
  condition?: string;
  details?: string;
  bbox?: [number, number, number, number];
}

export default function AssetAuditorDemo() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedAssets, setDetectedAssets] = useState<DetectedAsset[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isLiveModeRef = useRef<boolean>(false);
  const isAnalyzingRef = useRef<boolean>(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLiveDetection();
    };
  }, []);

  const analyzeImage = async (imageData: string) => {
    if (isAnalyzingRef.current) {
      console.log('Analysis already in progress, skipping...');
      return;
    }

    try {
      setIsAnalyzing(true);
      isAnalyzingRef.current = true;
      setError(null);

      const response = await fetch('/api/vision/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          imageData: imageData
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        const assets = result.assets || [];
        setDetectedAssets(assets);
        setRecommendations(result.recommendations || []);

        // Draw bounding boxes only in live mode
        if (isLiveModeRef.current && assets.length > 0) {
          setTimeout(() => drawBoundingBoxes(assets), 100);
        }
      } else {
        throw new Error(result.error || 'Analysis failed');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Analysis failed');

      // Fallback to demo data
      const demoAssets: DetectedAsset[] = [
        { 
          name: "HVAC Unit", 
          confidence: 0.92, 
          category: "Climate Control", 
          condition: "Good", 
          details: "Central air conditioning unit",
          bbox: [50, 50, 150, 100]
        },
        { 
          name: "Refrigerator", 
          confidence: 0.88, 
          category: "Kitchen Appliance", 
          condition: "Fair", 
          details: "Standard refrigerator",
          bbox: [220, 80, 140, 120]
        }
      ];

      setDetectedAssets(demoAssets);
      setRecommendations([
        "Schedule annual HVAC maintenance",
        "Consider refrigerator handle replacement"
      ]);

      if (isLiveModeRef.current) {
        setTimeout(() => drawBoundingBoxes(demoAssets), 100);
      }
    } finally {
      setIsAnalyzing(false);
      isAnalyzingRef.current = false;
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Stop live mode if active
    if (isLiveMode) {
      stopLiveDetection();
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      setUploadedImage(imageData);
      await analyzeImage(imageData);
    };
    reader.readAsDataURL(file);
  };

  const startLiveDetection = async () => {
    try {
      setError(null);

      // Stop any existing detection first
      stopLiveDetection();

      console.log('Starting camera access...');

      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640, max: 1280 }, 
          height: { ideal: 480, max: 720 },
          facingMode: 'environment',
          frameRate: { ideal: 15, max: 30 } // Limit frame rate for performance
        } 
      });

      setStream(mediaStream);
      setIsLiveMode(true);
      isLiveModeRef.current = true;

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;

        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          await playPromise;
          console.log('Video started successfully');

          // Start detection with longer interval for better performance
          setTimeout(() => {
            if (isLiveModeRef.current) {
              startDetectionLoop();
            }
          }, 2000); // Wait for video to stabilize
        }
      }

    } catch (err) {
      console.error('Camera access error:', err);
      setError('Unable to access camera. Please check permissions.');
      stopLiveDetection();
    }
  };

  const startDetectionLoop = () => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }

    // Reduced frequency to prevent performance issues
    detectionIntervalRef.current = setInterval(() => {
      if (isLiveModeRef.current && !isAnalyzingRef.current) {
        captureAndAnalyze();
      }
    }, 8000); // 8 seconds between detections for better performance
  };

  const stopLiveDetection = () => {
    console.log('Stopping live detection...');

    // Clear interval first
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }

    // Stop camera stream
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        console.log('Stopped track:', track.kind);
      });
      setStream(null);
    }

    // Reset states
    isLiveModeRef.current = false;
    setIsLiveMode(false);
    setDetectedAssets([]);

    // Clear video
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Clear canvas
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || !isLiveModeRef.current) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) {
      console.log('Video not ready, skipping frame');
      return;
    }

    console.log('Capturing frame for analysis...');

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current frame
    ctx.drawImage(video, 0, 0);

    // Get image data
    const imageData = canvas.toDataURL('image/jpeg', 0.7); // Reduced quality for performance

    // Analyze
    await analyzeImage(imageData);
  };

  const drawBoundingBoxes = (assets: DetectedAsset[]) => {
    if (!canvasRef.current || !videoRef.current || !isLiveModeRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ensure canvas matches video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw bounding boxes
    assets.forEach((asset, index) => {
      let bbox = asset.bbox;

      // Generate fallback bbox if not provided
      if (!bbox || !Array.isArray(bbox) || bbox.length !== 4) {
        const boxWidth = Math.min(canvas.width * 0.25, 160);
        const boxHeight = Math.min(canvas.height * 0.2, 120);
        const margin = 20;

        bbox = [
          margin + (index % 2) * (boxWidth + margin),
          margin + Math.floor(index / 2) * (boxHeight + margin),
          boxWidth,
          boxHeight
        ];
      }

      const [x, y, width, height] = bbox;

      // Ensure coordinates are within bounds
      const clampedX = Math.max(0, Math.min(x, canvas.width - width));
      const clampedY = Math.max(0, Math.min(y, canvas.height - height));
      const clampedWidth = Math.min(width, canvas.width - clampedX);
      const clampedHeight = Math.min(height, canvas.height - clampedY);

      // Draw green bounding box
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 3;
      ctx.strokeRect(clampedX, clampedY, clampedWidth, clampedHeight);

      // Draw label
      const label = `${asset.name} (${(asset.confidence * 100).toFixed(0)}%)`;
      ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
      ctx.font = '14px Arial';
      const textMetrics = ctx.measureText(label);
      const textWidth = textMetrics.width + 8;
      const textHeight = 20;

      // Label background
      ctx.fillRect(clampedX, clampedY - textHeight - 2, textWidth, textHeight);

      // Label text
      ctx.fillStyle = '#000000';
      ctx.fillText(label, clampedX + 4, clampedY - 6);
    });

    console.log(`Drew ${assets.length} bounding boxes`);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">AI Asset Auditor</h3>
        <p className="text-gray-600 mb-4">
          Upload an image or use live camera to detect and catalog property assets with AI-powered analysis
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={isAnalyzing || isLiveMode}
          className="flex items-center gap-2"
        >
          <Upload className="h-4 w-4" />
          Upload Image
        </Button>

        {!isLiveMode ? (
          <Button
            onClick={startLiveDetection}
            disabled={isAnalyzing}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Camera className="h-4 w-4" />
            Start Live Detection
          </Button>
        ) : (
          <Button
            onClick={stopLiveDetection}
            variant="destructive"
            className="flex items-center gap-2"
          >
            <StopCircle className="h-4 w-4" />
            Stop Detection
          </Button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Error Display */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <span className="text-yellow-800 text-sm">{error}</span>
        </div>
      )}

      {/* Camera/Image Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              {isLiveMode ? "Live Camera Detection" : "Image Analysis"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ minHeight: '300px' }}>
              {isLiveMode ? (
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-auto"
                    style={{ display: 'block', maxHeight: '480px' }}
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute top-0 left-0 w-full h-full pointer-events-none"
                    style={{ 
                      zIndex: 10,
                      objectFit: 'contain'
                    }}
                  />
                </div>
              ) : uploadedImage ? (
                <img
                  src={uploadedImage}
                  alt="Uploaded for analysis"
                  className="w-full h-auto object-contain"
                />
              ) : (
                <div className="flex items-center justify-center h-64 text-gray-500">
                  <div className="text-center">
                    <Camera className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>Upload an image or start live detection</p>
                  </div>
                </div>
              )}

              {isAnalyzing && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p>Analyzing assets...</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <Card>
          <CardHeader>
            <CardTitle>Detected Assets</CardTitle>
          </CardHeader>
          <CardContent>
            {detectedAssets.length > 0 ? (
              <div className="space-y-3">
                {detectedAssets.map((asset, index) => (
                  <div key={index} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{asset.name}</h4>
                      <Badge variant="secondary">
                        {(asset.confidence * 100).toFixed(0)}% confidence
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p><strong>Category:</strong> {asset.category}</p>
                      {asset.condition && (
                        <p><strong>Condition:</strong> 
                          <span className={`ml-1 ${
                            asset.condition === 'Good' ? 'text-green-600' :
                            asset.condition === 'Fair' ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {asset.condition}
                          </span>
                        </p>
                      )}
                      {asset.details && <p><strong>Details:</strong> {asset.details}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center">No assets detected yet</p>
            )}

            {recommendations.length > 0 && (
              <div className="mt-6 pt-4 border-t">
                <h4 className="font-semibold mb-3">Maintenance Recommendations</h4>
                <ul className="space-y-2">
                  {recommendations.map((rec, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-blue-500 mt-1">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}