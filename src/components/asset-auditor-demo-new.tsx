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

  // FIX: Removed stream from state, as it's not needed for re-renders.
  // We'll manage it directly in refs and effects.
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null); // IMPROVEMENT: Ref for the uploaded image
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLiveDetection();
    };
  }, []);

  // IMPROVEMENT: Use a separate useEffect to handle drawing.
  // This is cleaner and triggers whenever the assets change, for both live and static images.
  useEffect(() => {
    if (detectedAssets.length > 0) {
      // Add small delay to ensure refs are available after async operations
      const timeoutId = setTimeout(() => {
        console.log('🎨 Drawing', detectedAssets.length, 'detected assets...');
        console.log('❌ Refs lost after async operation - canvas:', !!canvasRef.current, 'video:', !!videoRef.current);
        drawBoundingBoxes(detectedAssets);
      }, 100);
      
      return () => clearTimeout(timeoutId);
    } else {
      // Clear canvas if no assets are detected
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }
  }, [detectedAssets, isLiveMode, uploadedImage]); // Re-draw when assets or mode changes

  const analyzeImage = async (imageData: string) => {
    // FIX: Using a component-level state is safer than a ref for this.
    if (isAnalyzing) {
      console.log('Analysis already in progress, skipping...');
      return;
    }

    try {
      setIsAnalyzing(true);
      setError(null);
      setDetectedAssets([]); // Clear previous results

      const response = await fetch('/api/vision/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageData }),
      });

      if (!response.ok) {
        // IMPROVEMENT: Provide a more specific error message
        throw new Error(`API Error: ${response.status} ${response.statusText}. Check server logs.`);
      }

      const result = await response.json();

      if (result.success) {
        setDetectedAssets(result.assets || []);
        setRecommendations(result.recommendations || []);
      } else {
        throw new Error(result.error || 'Analysis failed');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during analysis.';
      setError(`${errorMessage} Displaying demo data as a fallback.`);

      // Fallback to demo data
      const demoAssets: DetectedAsset[] = [
        { name: "HVAC Unit", confidence: 0.92, category: "Climate Control", condition: "Good", details: "Central air conditioning unit", bbox: [50, 50, 150, 100] },
        { name: "Refrigerator", confidence: 0.88, category: "Kitchen Appliance", condition: "Fair", details: "Standard refrigerator", bbox: [220, 80, 140, 120] }
      ];
      setDetectedAssets(demoAssets);
      setRecommendations(["Schedule annual HVAC maintenance", "Consider refrigerator handle replacement"]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (isLiveMode) {
      stopLiveDetection();
    }
    setUploadedImage(null); // Clear previous image first

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target?.result as string;
      setUploadedImage(imageData);
      // Analyze after state update ensures the image is rendered
      analyzeImage(imageData);
    };
    reader.readAsDataURL(file);
  };

  const startLiveDetection = async () => {
    try {
      setError(null);
      setUploadedImage(null); // Clear any uploaded image

      console.log('Requesting camera access...');
      // FIX: Prefer 'environment' but don't fail if it's not available.
      // This helps with testing on laptops that only have a front-facing camera.
      const constraints = {
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: { ideal: 'environment' }
        }
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
        console.log('Video stream started.');

        setIsLiveMode(true);

        // Start detection loop
        detectionIntervalRef.current = setInterval(captureAndAnalyze, 5000); // 5s interval
      }
    } catch (err) {
      console.error('Camera access error:', err);
      // IMPROVEMENT: More helpful error messages
      if (err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
        setError('Camera permission was denied. Please allow camera access in your browser settings.');
      } else if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        setError('Camera access requires a secure connection (HTTPS) or localhost. Please check your URL.');
      }
      else {
        setError('Could not access camera. It may be in use by another application or not available.');
      }
    }
  };

  const stopLiveDetection = () => {
    console.log('Stopping live detection...');
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }

    setIsLiveMode(false);
    setDetectedAssets([]); // Clear assets when stopping
  };

  const captureAndAnalyze = () => {
    if (!isLiveMode || isAnalyzing || !videoRef.current || videoRef.current.readyState < 3) {
      return; // Don't capture if not ready or already analyzing
    }

    const video = videoRef.current;
    // Use a temporary canvas for capturing to not interfere with the display canvas
    const captureCanvas = document.createElement('canvas');
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;
    const ctx = captureCanvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    const imageData = captureCanvas.toDataURL('image/jpeg', 0.8);

    analyzeImage(imageData);
  };

  const drawBoundingBoxes = (assets: DetectedAsset[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Determine the source element for dimensions (video or image)
    const sourceElement = isLiveMode ? videoRef.current : imageRef.current;
    if (!sourceElement) return;

    // FIX: Match canvas drawing resolution to the source's intrinsic resolution
    const sourceWidth = isLiveMode ? (sourceElement as HTMLVideoElement).videoWidth : (sourceElement as HTMLImageElement).naturalWidth;
    const sourceHeight = isLiveMode ? (sourceElement as HTMLVideoElement).videoHeight : (sourceElement as HTMLImageElement).naturalHeight;

    if (sourceWidth === 0 || sourceHeight === 0) return; // Wait until source is ready

    canvas.width = sourceWidth;
    canvas.height = sourceHeight;

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    assets.forEach((asset) => {
      if (!asset.bbox) return; // Skip assets without bounding boxes

      const [x, y, width, height] = asset.bbox;

      // Draw green bounding box
      ctx.strokeStyle = '#22c55e'; // A nice green color
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, width, height);

      // Draw label
      const label = `${asset.name} (${(asset.confidence * 100).toFixed(0)}%)`;
      ctx.font = 'bold 16px Arial';
      ctx.fillStyle = '#22c55e';
      const textMetrics = ctx.measureText(label);

      // Label background
      ctx.fillRect(x, y - 24, textMetrics.width + 8, 24);

      // Label text
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + 4, y - 6);
    });
  };

  return (
    <div className="space-y-6">
      {/* ... (Your existing JSX for header and controls) ... */}
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">AI Asset Auditor</h3>
        <p className="text-gray-600 mb-4">
          Upload an image or use live camera to detect and catalog property assets with AI-powered analysis
        </p>
      </div>
      <div className="flex flex-wrap gap-3 justify-center">
        <Button onClick={() => fileInputRef.current?.click()} disabled={isAnalyzing || isLiveMode} className="flex items-center gap-2">
          <Upload className="h-4 w-4" /> Upload Image
        </Button>
        {!isLiveMode ? (
          <Button onClick={startLiveDetection} disabled={isAnalyzing} variant="outline" className="flex items-center gap-2">
            <Camera className="h-4 w-4" /> Start Live Detection
          </Button>
        ) : (
          <Button onClick={stopLiveDetection} variant="destructive" className="flex items-center gap-2">
            <StopCircle className="h-4 w-4" /> Stop Detection
          </Button>
        )}
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <span className="text-red-800 text-sm font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              {isLiveMode ? "Live Camera View" : "Image Analysis"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* FIX: Simplified and corrected the layout for video/image and canvas */}
            <div className="relative bg-gray-900 rounded-lg overflow-hidden flex justify-center items-center" style={{ minHeight: '300px' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full max-h-[480px] ${isLiveMode ? 'block' : 'hidden'}`}
              />
              <img
                ref={imageRef}
                src={uploadedImage || ''}
                alt={uploadedImage ? "Uploaded for analysis" : ""}
                className={`w-full max-h-[480px] object-contain ${uploadedImage && !isLiveMode ? 'block' : 'hidden'}`}
              />
              {/* The canvas is now correctly layered and will be sized in JS */}
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />

              {!isLiveMode && !uploadedImage && (
                <div className="flex items-center justify-center h-64 text-gray-500">
                  <div className="text-center">
                    <Camera className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>Upload an image or start live detection</p>
                  </div>
                </div>
              )}

              {isAnalyzing && (
                <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p>Analyzing assets...</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ... (Your existing JSX for results) ... */}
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
                          <span className={`ml-1 font-semibold ${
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
              !isAnalyzing && <p className="text-gray-500 text-center py-8">No assets detected yet</p>
            )}

            {recommendations.length > 0 && (
              <div className="mt-6 pt-4 border-t">
                <h4 className="font-semibold mb-3">Maintenance Recommendations</h4>
                <ul className="space-y-2 list-disc list-inside">
                  {recommendations.map((rec, index) => (
                    <li key={index} className="text-sm text-gray-700">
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