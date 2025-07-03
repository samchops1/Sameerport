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
  const streamRef = useRef<MediaStream | null>(null);
  const isLiveModeRef = useRef<boolean>(false);

  // Cleanup function
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, [stream]);

  const analyzeImage = async (imageData: string) => {
    try {
      setIsAnalyzing(true);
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
        setDetectedAssets(result.assets || []);
        setRecommendations(result.recommendations || []);
      } else {
        throw new Error(result.error || 'Analysis failed');
      }
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Analysis failed');

      // Fallback to simulated data for demo
      const simulatedAssets: DetectedAsset[] = [
        { name: "HVAC Unit", confidence: 0.92, category: "Climate Control", condition: "Good", details: "Central air conditioning unit appears to be in working condition" },
        { name: "Refrigerator", confidence: 0.88, category: "Kitchen Appliance", condition: "Fair", details: "Standard refrigerator, visible wear on handles" },
        { name: "Sink", confidence: 0.95, category: "Plumbing Fixture", condition: "Good", details: "Kitchen sink with standard faucet" }
      ];

      setDetectedAssets(simulatedAssets);
      setRecommendations([
        "Schedule annual HVAC maintenance",
        "Consider refrigerator handle replacement",
        "Check sink drainage and faucet operation"
      ]);
    } finally {
      setIsAnalyzing(false);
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
      setIsLiveMode(true);

      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'environment'
        } 
      });

      setStream(mediaStream);
      streamRef.current = mediaStream;
      isLiveModeRef.current = true;

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;

        const playPromise = videoRef.current.play();

        if (playPromise !== undefined) {
          playPromise.then(() => {
            console.log('Video playback started successfully');
            // Start detection after video stabilizes
            setTimeout(() => {
              console.log('Starting live detection interval');
              detectionIntervalRef.current = setInterval(() => {
                console.log('Capturing frame for analysis...');
                captureAndAnalyze();
              }, 1500); // 1.5 seconds for more responsive demo
            }, 1000);
          }).catch((error) => {
            console.error('Video play failed:', error);
            setError('Failed to start video playback. Please try again.');
          });
        }
      }

    } catch (err) {
      console.error('Camera access error:', err);
      setError('Unable to access camera. Please check permissions and ensure you are using HTTPS.');
      setIsLiveMode(false);
    }
  };

  const stopLiveDetection = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setStream(null);
    }

    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }

    isLiveModeRef.current = false;
    setIsLiveMode(false);
    setDetectedAssets([]);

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

  // Test function to force green boxes to appear
  const forceDrawTestBoxes = () => {
    console.log('🧪 TESTING - Force drawing test boxes...');
    if (!canvasRef.current) {
      console.log('❌ TEST - No canvas ref available');
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('❌ TEST - No canvas context');
      return;
    }

    // Set canvas size
    canvas.width = 640;
    canvas.height = 480;
    console.log('📏 TEST - Set canvas size to 640x480');

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw bright green test boxes
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 8;
    ctx.strokeRect(50, 50, 150, 100);
    ctx.strokeRect(250, 150, 120, 80);
    console.log('✅ TEST - Drew 2 bright green test boxes');

    // Add test labels
    ctx.fillStyle = 'rgba(0, 255, 0, 0.9)';
    ctx.fillRect(50, 20, 150, 25);
    ctx.fillRect(250, 120, 120, 25);
    
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('TEST BOX 1', 55, 37);
    ctx.fillText('TEST BOX 2', 255, 137);
    console.log('✅ TEST - Added test labels');
  };

  const captureAndAnalyze = async () => {
    console.log('🔍 captureAndAnalyze called - video:', !!videoRef.current, 'canvas:', !!canvasRef.current, 'liveMode:', isLiveModeRef.current, 'stream:', !!streamRef.current);
    
    if (!videoRef.current || !canvasRef.current) {
      console.log('❌ Missing video or canvas refs - video:', !!videoRef.current, 'canvas:', !!canvasRef.current);
      return;
    }

    // Use streamRef as the primary indicator instead of state
    if (!streamRef.current || !isLiveModeRef.current) {
      console.log('❌ No stream available or live mode disabled, exiting detection');
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) {
      console.log('⏳ Video not ready yet, skipping frame - ctx:', !!ctx, 'videoWidth:', video.videoWidth, 'videoHeight:', video.videoHeight);
      return;
    }

    console.log('🎯 NEW - Capturing frame for analysis...');

    // For live detection, use simulated detection with immediate visual feedback
    const simulatedAssets = generateSimulatedAssets();
    console.log('✅ NEW - Generated live detection assets:', simulatedAssets.length, 'items');
    setDetectedAssets(simulatedAssets);
    
    // FORCE drawing to happen immediately
    console.log('🖼️ NEW - About to call drawBoundingBoxes with', simulatedAssets.length, 'assets...');
    try {
      drawBoundingBoxes(simulatedAssets);
      console.log('✨ NEW - drawBoundingBoxes call completed successfully');
    } catch (error) {
      console.error('❌ NEW - Error in drawBoundingBoxes:', error);
    }
  };

  const generateSimulatedAssets = (): DetectedAsset[] => {
    console.log('generateSimulatedAssets called');
    const assets = [
      { name: "Refrigerator", category: "Kitchen Appliance" },
      { name: "Microwave", category: "Kitchen Appliance" },
      { name: "Kitchen Sink", category: "Plumbing Fixture" },
      { name: "Ceiling Light", category: "Lighting" },
      { name: "Electrical Outlet", category: "Electrical" },
      { name: "Cabinet", category: "Furniture" },
      { name: "Window", category: "Structural" },
      { name: "Door", category: "Structural" }
    ];

    // Select 2-4 random assets
    const numAssets = Math.floor(Math.random() * 3) + 2;
    const selectedAssets = assets.sort(() => 0.5 - Math.random()).slice(0, numAssets);

    const result = selectedAssets.map((asset, index) => ({
      name: asset.name,
      confidence: 0.82 + Math.random() * 0.15, // 82-97% confidence
      category: asset.category,
      condition: ["Good", "Fair", "Excellent"][Math.floor(Math.random() * 3)],
      details: `Detected ${asset.name.toLowerCase()} in property inspection`,
      bbox: [
        50 + index * 120,  // Spread horizontally
        50 + (index % 2) * 100,  // Alternate vertically
        100 + Math.random() * 50, // width 100-150
        80 + Math.random() * 40   // height 80-120
      ] as [number, number, number, number]
    }));
    
    console.log('Generated assets with bboxes:', result);
    return result;
  };

  const getCategoryForAsset = (asset: string): string => {
    const categories: { [key: string]: string } = {
      "HVAC Unit": "Climate Control",
      "Refrigerator": "Kitchen Appliance", 
      "Oven": "Kitchen Appliance",
      "Dishwasher": "Kitchen Appliance",
      "Sink": "Plumbing Fixture",
      "Toilet": "Plumbing Fixture",
      "Shower": "Bathroom Fixture",
      "Water Heater": "Utilities",
      "Electrical Panel": "Electrical",
      "Light Fixture": "Lighting"
    };
    return categories[asset] || "General";
  };

  const drawBoundingBoxes = (assets: DetectedAsset[]) => {
    console.log('🎨 drawPredictions called with', assets.length, 'assets');
    
    if (!canvasRef.current || !videoRef.current) {
      console.log('❌ Canvas or video ref missing - canvas:', !!canvasRef.current, 'video:', !!videoRef.current);
      return;
    }

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('❌ Canvas context missing');
      return;
    }

    // Get the actual rendered size of the video element
    const videoRect = video.getBoundingClientRect();
    const displayWidth = Math.floor(videoRect.width);
    const displayHeight = Math.floor(videoRect.height);

    // Set canvas size to match the video display size
    canvas.width = displayWidth;
    canvas.height = displayHeight;

    console.log('📏 Canvas dimensions:', canvas.width, 'x', canvas.height);
    console.log('📏 Canvas style:', canvas.style.cssText);
    console.log('👁️ Canvas visibility:', window.getComputedStyle(canvas).visibility);
    console.log('🖼️ Canvas display:', window.getComputedStyle(canvas).display);

    // Clear the canvas (transparent overlay)
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw bright green bounding boxes for detected assets
    assets.forEach((asset, index) => {
      let bbox = asset.bbox;
      
      // If no bbox provided, create a visible one for demo
      if (!bbox || !Array.isArray(bbox) || bbox.length !== 4) {
        const cols = 2;
        const colIndex = index % cols;
        const rowIndex = Math.floor(index / cols);
        
        // Create bigger, more visible boxes
        const boxWidth = Math.min(canvas.width * 0.35, 220);
        const boxHeight = Math.min(canvas.height * 0.25, 140);
        const marginX = canvas.width * 0.05;
        const marginY = canvas.height * 0.05;
        
        bbox = [
          marginX + colIndex * (boxWidth + 30),
          marginY + rowIndex * (boxHeight + 30),
          boxWidth,
          boxHeight
        ];
      }

      const [x, y, width, height] = bbox;

      // Ensure coordinates are within canvas bounds
      const clampedX = Math.max(2, Math.min(x, canvas.width - width - 2));
      const clampedY = Math.max(2, Math.min(y, canvas.height - height - 2));
      const clampedWidth = Math.min(width, canvas.width - clampedX - 2);
      const clampedHeight = Math.min(height, canvas.height - clampedY - 2);

      console.log(`Drawing box ${index}: (${clampedX}, ${clampedY}) ${clampedWidth}x${clampedHeight}`);

      // Draw thick neon green rectangle
      ctx.strokeStyle = '#00FF00'; // Bright green
      ctx.lineWidth = 6;
      ctx.strokeRect(clampedX, clampedY, clampedWidth, clampedHeight);
      
      // Add white inner border for contrast
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(clampedX + 3, clampedY + 3, clampedWidth - 6, clampedHeight - 6);

      // Draw label background
      ctx.fillStyle = 'rgba(0, 255, 0, 0.9)'; // Bright green background
      const textHeight = 30;
      const labelY = clampedY > textHeight + 5 ? clampedY - textHeight - 2 : clampedY + clampedHeight + 5;
      const labelWidth = Math.max(clampedWidth, 200);
      ctx.fillRect(clampedX, labelY, labelWidth, textHeight);

      // Draw text label
      ctx.fillStyle = '#000000'; // Black text
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const label = `${asset.name} (${(asset.confidence * 100).toFixed(0)}%)`;
      ctx.fillText(label, clampedX + 8, labelY + textHeight / 2);
    });

    console.log('📋 Completed drawing', assets.length, 'bounding boxes');
    console.log('🎨 drawPredictions call completed');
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

        <Button
          onClick={forceDrawTestBoxes}
          variant="secondary"
          className="flex items-center gap-2"
        >
          🧪 Test Green Boxes
        </Button>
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
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-auto"
                    style={{ display: 'block' }}
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute top-0 left-0 w-full h-full"
                    style={{ 
                      pointerEvents: 'none',
                      zIndex: 10,
                      objectFit: 'contain',
                      display: 'block'
                    }}
                  />
                </>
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