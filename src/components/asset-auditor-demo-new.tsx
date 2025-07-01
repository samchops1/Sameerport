import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Camera, Upload, AlertCircle, CheckCircle2, Eye, Lightbulb, Video, VideoOff } from "lucide-react";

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
        body: JSON.stringify({ imageData }),
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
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
      setError(err instanceof Error ? err.message : 'Failed to analyze image');
      setDetectedAssets([]);
      setRecommendations([]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startLiveDetection = async () => {
    try {
      setError(null);
      setIsLiveMode(true); // Set this first to show the camera container
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'environment' // Use back camera on mobile
        } 
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        
        // Force play the video
        const playPromise = videoRef.current.play();
        
        if (playPromise !== undefined) {
          playPromise.then(() => {
            console.log('Video playback started successfully');
            // Start continuous detection after video is playing
            setTimeout(() => {
              detectionIntervalRef.current = setInterval(() => {
                captureAndAnalyze();
              }, 3000); // Analyze every 3 seconds
            }, 2000); // Wait 2 seconds for video to stabilize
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
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    
    setIsLiveMode(false);
    setDetectedAssets([]);
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || !isLiveMode) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) {
      console.log('Video not ready yet, skipping frame');
      return;
    }

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Clear canvas first
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Convert to base64 for analysis (reduced quality for faster processing)
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;
    
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    tempCtx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
    
    const imageData = tempCanvas.toDataURL('image/jpeg', 0.6);
    
    // Only analyze if we have a valid image
    if (imageData && imageData.length > 100) {
      try {
        await analyzeImageWithBoxes(imageData.split(',')[1], canvas, ctx); // Remove data:image/jpeg;base64, prefix
      } catch (error) {
        console.error('Live detection error:', error);
        // Don't show error to user for live detection failures, just continue
      }
    }
  };

  const analyzeImageWithBoxes = async (base64Image: string, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    try {
      setIsAnalyzing(true);
      setError(null);

      const response = await fetch('/api/vision/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageData: base64Image }),
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success && result.assets) {
        setDetectedAssets(result.assets || []);
        setRecommendations(result.recommendations || []);
        
        // Draw bounding boxes on canvas
        drawBoundingBoxes(result.assets, canvas, ctx);
      }
    } catch (err) {
      console.error('Live analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const drawBoundingBoxes = (assets: DetectedAsset[], canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    // Clear previous boxes
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Set box style
    ctx.strokeStyle = '#10B981'; // Green color
    ctx.lineWidth = 3;
    ctx.font = '14px Arial';

    assets.forEach((asset) => {
      if (asset.bbox && asset.bbox.length === 4) {
        const [x, y, width, height] = asset.bbox;
        
        // Ensure coordinates are within canvas bounds
        const boundedX = Math.max(0, Math.min(x, canvas.width));
        const boundedY = Math.max(0, Math.min(y, canvas.height));
        const boundedWidth = Math.max(0, Math.min(width, canvas.width - boundedX));
        const boundedHeight = Math.max(0, Math.min(height, canvas.height - boundedY));
        
        // Draw bounding box
        ctx.strokeRect(boundedX, boundedY, boundedWidth, boundedHeight);
        
        // Draw label background
        const label = `${asset.name} (${Math.round(asset.confidence * 100)}%)`;
        const labelWidth = ctx.measureText(label).width + 8;
        const labelHeight = 20;
        
        ctx.fillStyle = '#10B981';
        ctx.fillRect(boundedX, boundedY - labelHeight, labelWidth, labelHeight);
        
        // Draw label text
        ctx.fillStyle = 'white';
        ctx.fillText(label, boundedX + 4, boundedY - 6);
      }
    });
  };

  const drawDetectionBoxes = () => {
    if (!canvasRef.current || !videoRef.current || detectedAssets.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const video = videoRef.current;
    
    if (!ctx) return;

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw detection boxes
    detectedAssets.forEach((asset, index) => {
      if (asset.bbox) {
        const [x, y, width, height] = asset.bbox;
        
        // Scale coordinates to canvas size
        const scaleX = canvas.width / video.videoWidth;
        const scaleY = canvas.height / video.videoHeight;
        
        const scaledX = x * scaleX;
        const scaledY = y * scaleY;
        const scaledWidth = width * scaleX;
        const scaledHeight = height * scaleY;
        
        // Draw bounding box
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 2;
        ctx.strokeRect(scaledX, scaledY, scaledWidth, scaledHeight);
        
        // Draw label background
        const label = `${asset.name} (${Math.round(asset.confidence * 100)}%)`;
        ctx.font = '14px Arial';
        const textWidth = ctx.measureText(label).width;
        
        ctx.fillStyle = '#3B82F6';
        ctx.fillRect(scaledX, scaledY - 25, textWidth + 10, 20);
        
        // Draw label text
        ctx.fillStyle = 'white';
        ctx.fillText(label, scaledX + 5, scaledY - 10);
      }
    });
  };

  // Draw detection boxes when assets change
  useEffect(() => {
    if (isLiveMode) {
      drawDetectionBoxes();
    }
  }, [detectedAssets, isLiveMode]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      setUploadedImage(imageData);
      // Extract base64 data without the data URI prefix
      const base64Data = imageData.split(',')[1];
      await analyzeImage(base64Data);
    };
    reader.readAsDataURL(file);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'HVAC': 'bg-blue-100 text-blue-800',
      'Appliance': 'bg-green-100 text-green-800',
      'Plumbing': 'bg-cyan-100 text-cyan-800',
      'Electrical': 'bg-yellow-100 text-yellow-800',
      'Security': 'bg-red-100 text-red-800',
      'Furniture': 'bg-purple-100 text-purple-800',
      'General': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors['General'];
  };

  const getConditionColor = (condition: string) => {
    const colors: Record<string, string> = {
      'Excellent': 'bg-green-100 text-green-800',
      'Good': 'bg-blue-100 text-blue-800',
      'Fair': 'bg-yellow-100 text-yellow-800',
      'Poor': 'bg-red-100 text-red-800',
      'Unknown': 'bg-gray-100 text-gray-800'
    };
    return colors[condition] || colors['Unknown'];
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Eye className="h-6 w-6 text-blue-600" />
            <div>
              <CardTitle>AI-Powered Asset Auditor</CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Advanced property inspection using AI for accurate asset identification
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center gap-2">
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-gray-600">Analyzing image with AI...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-green-600">AI Vision ready</span>
                </>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {/* Controls */}
            <div className="flex gap-3 flex-wrap">
              <Button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzing || isLiveMode}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload Image
              </Button>
              
              {!isLiveMode ? (
                <Button
                  onClick={startLiveDetection}
                  disabled={isAnalyzing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Video className="mr-2 h-4 w-4" />
                  Start Live Detection
                </Button>
              ) : (
                <Button
                  onClick={stopLiveDetection}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <VideoOff className="mr-2 h-4 w-4" />
                  Stop Live Detection
                </Button>
              )}
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {/* Live Camera View */}
            {isLiveMode ? (
              <div className="relative bg-gray-900 rounded-lg overflow-hidden min-h-[300px] flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-auto max-h-96 object-cover rounded-lg"
                  style={{ minHeight: '200px' }}
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 w-full h-full pointer-events-none"
                  style={{ mixBlendMode: 'normal' }}
                />
                {!stream && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                      <p>Starting camera...</p>
                    </div>
                  </div>
                )}
                {isAnalyzing && (
                  <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    Analyzing...
                  </div>
                )}
              </div>
            ) : (
              /* Image Display */
              uploadedImage && (
                <div className="relative bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={uploadedImage}
                    alt="Uploaded property image"
                    className="w-full h-auto max-h-96 object-contain"
                  />
                </div>
              )
            )}

            {/* Detected Assets */}
            {detectedAssets.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Detected Assets ({detectedAssets.length})
                </h4>
                <div className="space-y-3">
                  {detectedAssets.map((asset, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg border">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">{asset.name}</h5>
                          {asset.details && (
                            <p className="text-sm text-gray-600 mt-1">{asset.details}</p>
                          )}
                        </div>
                        <Badge variant="secondary" className="ml-2">
                          {Math.round(asset.confidence * 100)}% confident
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Badge className={getCategoryColor(asset.category)}>
                          {asset.category}
                        </Badge>
                        {asset.condition && (
                          <Badge className={getConditionColor(asset.condition)}>
                            {asset.condition}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  AI Recommendations
                </h4>
                <div className="space-y-2">
                  {recommendations.map((rec, index) => (
                    <div key={index} className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                      <p className="text-sm text-blue-800">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Demo Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Advanced Property Management Features:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Automated appliance inventory with model and age detection</li>
                <li>• Smart maintenance scheduling based on asset condition</li>
                <li>• Property compliance monitoring and safety assessments</li>
                <li>• Integration with work order management systems</li>
                <li>• Tenant satisfaction optimization through proactive maintenance</li>
                <li>• Real-time asset condition monitoring and reporting</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}