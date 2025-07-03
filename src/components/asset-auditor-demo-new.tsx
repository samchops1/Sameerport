import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Camera, Upload, StopCircle, AlertCircle, Sparkles } from "lucide-react";

interface DetectedAsset {
  name: string;
  confidence: number;
  category: string;
  condition?: string;
  details?: string;
  bbox?: [number, number, number, number];
}

// DEBUG: Sample assets for testing the drawing logic
const SAMPLE_ASSETS_FOR_TESTING: DetectedAsset[] = [
  { name: "Test Box 1 (Top Left)", confidence: 1, category: "Test", bbox: [10, 10, 150, 100] },
  { name: "Test Box 2 (Bottom Right)", confidence: 1, category: "Test", bbox: [400, 300, 200, 150] },
];

export default function AssetAuditorDemo() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedAssets, setDetectedAssets] = useState<DetectedAsset[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isLiveMode, setIsLiveMode] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLiveDetection();
    };
  }, []);

  // Centralized drawing logic that reacts to changes
  useEffect(() => {
    if (detectedAssets.length > 0) {
      drawBoundingBoxes(detectedAssets);
    } else {
      clearCanvas();
    }
  }, [detectedAssets, uploadedImage, isLiveMode]);

  const analyzeImage = async (imageData: string) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      // NOTE: For debugging, you can bypass the API call here
      // console.log("Bypassing API for testing, using sample data.");
      // throw new Error("Bypassing API");

      const response = await fetch('/api/vision/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageData }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}. Check backend logs.`);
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
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`${errorMessage} Displaying demo data as a fallback.`);
      setDetectedAssets(SAMPLE_ASSETS_FOR_TESTING); // Use consistent test data
      setRecommendations(["This is fallback data.", "Check the browser console (F12) and your server logs for errors."]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    stopLiveDetection();
    setUploadedImage(null);
    setDetectedAssets([]); // Clear old results

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target?.result as string;
      setUploadedImage(imageData);
      analyzeImage(imageData);
    };
    reader.readAsDataURL(file);
  };

  const startLiveDetection = async () => {
    if (isLiveMode) return;
    try {
      setError(null);
      setUploadedImage(null);
      setDetectedAssets([]);
      console.log('Requesting camera access...');

      const constraints = {
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: { ideal: 'environment' } }
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // FIX: Wait for the video to be ready before proceeding
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          console.log(`Video stream started with resolution: ${videoRef.current?.videoWidth}x${videoRef.current?.videoHeight}`);
          setIsLiveMode(true);
          // Start the detection loop only AFTER the video is confirmed to be playing
          detectionIntervalRef.current = setInterval(captureAndAnalyze, 5000);
        };
      }
    } catch (err) {
      console.error('Camera access error:', err);
      // More specific error handling
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setError('Camera permission denied. Please allow camera access in browser settings.');
      } else if (window.location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
        setError('Camera requires a secure connection (HTTPS) or localhost.');
      } else {
        setError('Could not access camera. It may be in use or not available.');
      }
      stopLiveDetection(); // Ensure cleanup if start fails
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
      videoRef.current.onloadedmetadata = null; // Clean up event listener
    }

    setIsLiveMode(false);
  };

  const captureAndAnalyze = () => {
    // FIX: This function is now much safer to prevent crashes.
    try {
      if (!isLiveMode || isAnalyzing || !videoRef.current) return;

      const video = videoRef.current;
      // CRITICAL CHECK: Ensure video is ready and has dimensions
      if (video.readyState < 3 || video.videoWidth === 0) {
        console.log('Video not ready, skipping frame capture.');
        return;
      }

      // Use a temporary canvas to capture the frame
      const captureCanvas = document.createElement('canvas');
      captureCanvas.width = video.videoWidth;
      captureCanvas.height = video.videoHeight;
      const ctx = captureCanvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const imageData = captureCanvas.toDataURL('image/jpeg', 0.8);

      // Don't await here, let it run in the background
      analyzeImage(imageData);

    } catch (error) {
      console.error("Error during frame capture and analysis:", error);
      setError("A problem occurred during live analysis. It may have recovered.");
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }

  const drawBoundingBoxes = (assets: DetectedAsset[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Determine the source of truth for dimensions
    const sourceElement = isLiveMode ? videoRef.current : imageRef.current;
    if (!sourceElement) return;

    // FIX: This is the core of the drawing fix.
    // The canvas's DRAWING resolution MUST match the source's INTRINSIC resolution.
    const sourceWidth = isLiveMode ? (sourceElement as HTMLVideoElement).videoWidth : (sourceElement as HTMLImageElement).naturalWidth;
    const sourceHeight = isLiveMode ? (sourceElement as HTMLVideoElement).videoHeight : (sourceElement as HTMLImageElement).naturalHeight;

    // Don't draw if the source isn't ready
    if (sourceWidth === 0 || sourceHeight === 0) {
      console.log("Source element not ready for drawing, skipping.");
      return;
    }

    // Set canvas resolution
    canvas.width = sourceWidth;
    canvas.height = sourceHeight;

    console.log(`Drawing ${assets.length} boxes on canvas with resolution ${canvas.width}x${canvas.height}`);

    assets.forEach((asset) => {
      if (!asset.bbox) return;
      const [x, y, width, height] = asset.bbox;

      // Draw bounding box
      ctx.strokeStyle = '#22c55e'; // Tailwind green-500
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, width, height);

      // Draw label background
      const label = `${asset.name} (${(asset.confidence * 100).toFixed(0)}%)`;
      ctx.font = 'bold 16px Arial';
      const textMetrics = ctx.measureText(label);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x, y - 24, textMetrics.width + 12, 24);

      // Draw label text
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + 6, y - 6);
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        {/* ... Header JSX ... */}
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        {/* ... Upload and Start/Stop Buttons ... */}
        {/* DEBUG: Button to test drawing logic */}
        {(isLiveMode || uploadedImage) && (
            <Button onClick={() => drawBoundingBoxes(SAMPLE_ASSETS_FOR_TESTING)} variant="outline" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" /> Test Drawing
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
            {/* ... Card Header ... */}
          </CardHeader>
          <CardContent>
            {/* FIX: The relative container is essential for layering the canvas correctly */}
            <div className="relative bg-gray-900 rounded-lg overflow-hidden flex justify-center items-center" style={{ minHeight: '300px' }}>
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full max-h-[480px] ${isLiveMode ? 'block' : 'hidden'}`}
              />
              <img
                ref={imageRef}
                src={uploadedImage || ''}
                alt={uploadedImage ? "Uploaded for analysis" : ""}
                onLoad={() => drawBoundingBoxes(detectedAssets)} // Re-draw when image finishes loading
                className={`w-full max-h-[480px] object-contain ${uploadedImage && !isLiveMode ? 'block' : 'hidden'}`}
              />
              {/* This canvas will be sized by JS, and scaled by CSS to overlay the video/image perfectly */}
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

        <Card>
          {/* ... Results Card JSX ... */}
        </Card>
      </div>
    </div>
  );
}