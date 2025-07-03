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
  const [liveBoundingBoxes, setLiveBoundingBoxes] = useState<DetectedAsset[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isLiveModeRef = useRef<boolean>(false);
  const latestAssetsRef = useRef<DetectedAsset[]>([]);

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
        const assets = result.assets || [];
        setDetectedAssets(assets);
        latestAssetsRef.current = assets;
        setRecommendations(result.recommendations || []);
        
        // Update live bounding boxes for CSS overlay
        if (isLiveModeRef.current) {
          setLiveBoundingBoxes(assets);
        }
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
      latestAssetsRef.current = simulatedAssets;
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
              }, 5000); // 5 seconds to avoid API overload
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

    console.log('📸 Capturing frame for AI analysis...');

    // Draw current frame to canvas for analysis
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Get image data for AI analysis
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    
    try {
      // Analyze with Gemini Vision API
      await analyzeImage(imageData);
      console.log('✅ Live detection analysis completed');
      console.log('📊 Assets in ref:', latestAssetsRef.current.length, latestAssetsRef.current);
      
      // Draw bounding boxes directly here since we have the canvas context
      if (latestAssetsRef.current.length > 0) {
        console.log('🎨 Drawing', latestAssetsRef.current.length, 'detected assets directly...');
        
        // Clear canvas and ensure it's visible
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        console.log('🖼️ Canvas cleared, size:', canvas.width, 'x', canvas.height);
        
        // Don't redraw the video frame - just draw the boxes over the live video
        // Draw bounding boxes directly  
        latestAssetsRef.current.forEach((asset, index) => {
          let bbox = asset.bbox;
          
          // If no bbox provided, generate one
          if (!bbox) {
            const marginX = 50;
            const marginY = 50;
            const boxWidth = 120;
            const boxHeight = 90;
            const cols = Math.floor((canvas.width - 2 * marginX + 30) / (boxWidth + 30));
            const rowIndex = Math.floor(index / cols);
            const colIndex = index % cols;
            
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

          // Draw super bright neon green rectangle with thick border
          ctx.strokeStyle = '#00FF00'; // Bright green
          ctx.lineWidth = 8; // Even thicker for better visibility
          ctx.strokeRect(clampedX, clampedY, clampedWidth, clampedHeight);
          
          // Add bright yellow inner border for maximum contrast
          ctx.strokeStyle = '#FFFF00'; // Yellow
          ctx.lineWidth = 4;
          ctx.strokeRect(clampedX + 4, clampedY + 4, clampedWidth - 8, clampedHeight - 8);
          
          // Add a semi-transparent fill for extra visibility
          ctx.fillStyle = 'rgba(0, 255, 0, 0.1)';
          ctx.fillRect(clampedX, clampedY, clampedWidth, clampedHeight);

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
        
        console.log('✅ Direct drawing completed');
      }
    } catch (error) {
      console.error('❌ Live detection analysis failed:', error);
      // Fall back to previous detection results if available
    }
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
                  
                  {/* CSS Overlay Bounding Boxes */}
                  {liveBoundingBoxes.length > 0 && (
                    <div className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 15 }}>
                      {console.log('🔥 Rendering CSS overlay with', liveBoundingBoxes.length, 'boxes')}
                      {liveBoundingBoxes.map((asset, index) => {
                        const bbox = asset.bbox || [50 + index * 150, 50, 120, 90];
                        const [x, y, width, height] = bbox;
                        
                        // Use the actual canvas dimensions from the logs (640x480)
                        const canvasWidth = 640;
                        const canvasHeight = 480;
                        
                        // Calculate percentage positions for responsive overlay
                        const leftPercent = Math.max(0, Math.min(95, (x / canvasWidth) * 100));
                        const topPercent = Math.max(0, Math.min(95, (y / canvasHeight) * 100));
                        const widthPercent = Math.max(5, Math.min(90, (width / canvasWidth) * 100));
                        const heightPercent = Math.max(5, Math.min(90, (height / canvasHeight) * 100));
                        
                        return (
                          <div
                            key={`${index}-${asset.name}`}
                            className="absolute border-4 border-green-400 bg-green-400 bg-opacity-20 shadow-lg"
                            style={{
                              left: `${leftPercent}%`,
                              top: `${topPercent}%`,
                              width: `${widthPercent}%`,
                              height: `${heightPercent}%`,
                              minWidth: '80px',
                              minHeight: '60px',
                              borderColor: '#22c55e',
                              borderWidth: '3px',
                              borderStyle: 'solid',
                              boxShadow: '0 0 10px rgba(34, 197, 94, 0.5)'
                            }}
                          >
                            <div 
                              className="absolute left-0 bg-green-500 text-white text-xs px-2 py-1 rounded-r font-semibold whitespace-nowrap shadow-md"
                              style={{
                                top: topPercent > 10 ? '-28px' : '100%',
                                backgroundColor: '#22c55e',
                                zIndex: 20
                              }}
                            >
                              {asset.name} ({(asset.confidence * 100).toFixed(0)}%)
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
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