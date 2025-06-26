import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Video, VideoOff, Mic, MicOff, MessageSquare } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import AgoraRTC, { 
  IAgoraRTCClient, 
  IAgoraRTCRemoteUser, 
  ICameraVideoTrack, 
  IMicrophoneAudioTrack 
} from "agora-rtc-sdk-ng";

interface AvatarSession {
  _id: string;
  status: number;
  stream_type: string;
  credentials: {
    agora_uid: number;
    agora_app_id: string;
    agora_channel: string;
    agora_token: string;
  };
}

export default function LiveAvatarSection() {
  const [isConnected, setIsConnected] = useState(false);
  const [currentSession, setCurrentSession] = useState<AvatarSession | null>(null);
  const [message, setMessage] = useState("");
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<string>("Disconnected");
  const [demoMode, setDemoMode] = useState(false);
  
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const localVideoTrackRef = useRef<ICameraVideoTrack | null>(null);
  const localAudioTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLDivElement>(null);

  // Create avatar session
  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/avatar/session/create');
      const data = await response.json();
      return data;
    },
    onSuccess: (data: any) => {
      console.log('Session creation response:', data);
      if (data && data.success && data.session) {
        setCurrentSession(data.session);
        initializeAgoraClient(data.session);
      }
    },
    onError: (error: any) => {
      console.error("Failed to create avatar session:", error);
      const errorMessage = error?.response?.error || error?.message || error?.toString() || "Unknown error";
      if (errorMessage.includes("credit")) {
        setConnectionStatus("Demo Mode - Showcasing Interface");
        setDemoMode(true);
        
        // Simulate successful connection for demo purposes
        setTimeout(() => {
          setIsConnected(true);
          setConnectionStatus("Demo Mode Active");
        }, 1000);
      } else {
        setConnectionStatus("Failed to create session");
      }
    }
  });

  // Send message to avatar
  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      if (demoMode) {
        // Simulate message sending in demo mode
        await new Promise(resolve => setTimeout(resolve, 1000));
        return { success: true, demo: true };
      }
      
      if (!currentSession) throw new Error("No active session");
      
      const response = await apiRequest('POST', '/api/avatar/message', {
        sessionId: currentSession._id,
        message: messageText
      });
      return response;
    },
    onSuccess: (data: any) => {
      setMessage("");
      if (data?.demo) {
        // In demo mode, show a simulated response
        console.log("Demo message sent:", message);
      }
    },
    onError: (error) => {
      console.error("Failed to send message:", error);
    }
  });

  // Close session
  const closeSessionMutation = useMutation({
    mutationFn: async () => {
      if (!currentSession) return;
      
      const response = await apiRequest('POST', '/api/avatar/session/close', {
        sessionId: currentSession._id
      });
      return response;
    },
    onSuccess: () => {
      cleanupAgoraClient();
      setCurrentSession(null);
      setIsConnected(false);
      setConnectionStatus("Disconnected");
    }
  });

  // Initialize Agora client
  const initializeAgoraClient = async (session: AvatarSession) => {
    try {
      setConnectionStatus("Initializing...");
      
      // Create Agora client
      const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
      clientRef.current = client;

      // Handle remote user events
      client.on("user-published", async (user, mediaType) => {
        await client.subscribe(user, mediaType);
        
        if (mediaType === "video" && remoteVideoRef.current) {
          user.videoTrack?.play(remoteVideoRef.current);
        }
        if (mediaType === "audio") {
          user.audioTrack?.play();
        }
      });

      client.on("user-unpublished", (user) => {
        if (user.videoTrack) {
          user.videoTrack.stop();
        }
      });

      // Join channel
      await client.join(
        session.credentials.agora_app_id,
        session.credentials.agora_channel,
        session.credentials.agora_token,
        session.credentials.agora_uid
      );

      // Create and publish local tracks
      if (isVideoEnabled) {
        const videoTrack = await AgoraRTC.createCameraVideoTrack();
        localVideoTrackRef.current = videoTrack;
        if (localVideoRef.current) {
          videoTrack.play(localVideoRef.current);
        }
        await client.publish(videoTrack);
      }

      if (isAudioEnabled) {
        const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
        localAudioTrackRef.current = audioTrack;
        await client.publish(audioTrack);
      }

      setIsConnected(true);
      setConnectionStatus("Connected");
    } catch (error) {
      console.error("Failed to initialize Agora client:", error);
      setConnectionStatus("Connection failed");
    }
  };

  // Cleanup Agora client
  const cleanupAgoraClient = async () => {
    try {
      if (localVideoTrackRef.current) {
        localVideoTrackRef.current.stop();
        localVideoTrackRef.current.close();
        localVideoTrackRef.current = null;
      }
      
      if (localAudioTrackRef.current) {
        localAudioTrackRef.current.stop();
        localAudioTrackRef.current.close();
        localAudioTrackRef.current = null;
      }

      if (clientRef.current) {
        await clientRef.current.leave();
        clientRef.current = null;
      }
    } catch (error) {
      console.error("Error cleaning up Agora client:", error);
    }
  };

  // Toggle video
  const toggleVideo = async () => {
    if (!clientRef.current) return;

    if (isVideoEnabled) {
      if (localVideoTrackRef.current) {
        await clientRef.current.unpublish(localVideoTrackRef.current);
        localVideoTrackRef.current.stop();
        localVideoTrackRef.current.close();
        localVideoTrackRef.current = null;
      }
    } else {
      const videoTrack = await AgoraRTC.createCameraVideoTrack();
      localVideoTrackRef.current = videoTrack;
      if (localVideoRef.current) {
        videoTrack.play(localVideoRef.current);
      }
      await clientRef.current.publish(videoTrack);
    }
    
    setIsVideoEnabled(!isVideoEnabled);
  };

  // Toggle audio
  const toggleAudio = async () => {
    if (!clientRef.current) return;

    if (isAudioEnabled) {
      if (localAudioTrackRef.current) {
        await clientRef.current.unpublish(localAudioTrackRef.current);
        localAudioTrackRef.current.stop();
        localAudioTrackRef.current.close();
        localAudioTrackRef.current = null;
      }
    } else {
      const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
      localAudioTrackRef.current = audioTrack;
      await clientRef.current.publish(audioTrack);
    }
    
    setIsAudioEnabled(!isAudioEnabled);
  };

  // Send message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && currentSession) {
      sendMessageMutation.mutate(message.trim());
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupAgoraClient();
    };
  }, []);

  return (
    <section id="live-avatar" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
            Live AI Avatar Chat
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Experience cutting-edge AI avatar technology for interactive career conversations. 
            This prototype demonstrates real-time video streaming integration with professional AI assistance.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Video Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Avatar Video */}
                  <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
                    <div
                      ref={remoteVideoRef}
                      className="w-full h-full flex items-center justify-center text-white"
                    >
                      {!isConnected && (
                        <div className="text-center">
                          <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p className="text-sm opacity-75">Avatar will appear here</p>
                        </div>
                      )}
                      {isConnected && demoMode && (
                        <div className="text-center text-white">
                          <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg p-8 m-4">
                            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full mx-auto mb-4 flex items-center justify-center">
                              <Video className="h-8 w-8" />
                            </div>
                            <p className="text-sm">AI Avatar Demo</p>
                            <p className="text-xs mt-2 opacity-75">Live video streaming interface</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Local Video (Picture-in-Picture) */}
                    <div className="absolute bottom-4 right-4 w-24 h-18 bg-gray-800 rounded overflow-hidden">
                      <div
                        ref={localVideoRef}
                        className="w-full h-full flex items-center justify-center text-white text-xs"
                      >
                        {!isVideoEnabled && <VideoOff className="h-4 w-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      <Button
                        variant={isVideoEnabled ? "default" : "destructive"}
                        size="sm"
                        onClick={toggleVideo}
                        disabled={!isConnected}
                      >
                        {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant={isAudioEnabled ? "default" : "destructive"}
                        size="sm"
                        onClick={toggleAudio}
                        disabled={!isConnected}
                      >
                        {isAudioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                      </Button>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      Status: {connectionStatus}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Chat Section */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Card className="shadow-lg h-full">
              <CardContent className="p-6 flex flex-col h-full">
                <div className="flex-1 mb-4">
                  {!isConnected ? (
                    <div className="text-center py-8">
                      <Button
                        onClick={() => createSessionMutation.mutate()}
                        disabled={createSessionMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700 text-white mb-4"
                      >
                        {createSessionMutation.isPending ? "Connecting..." : "Start Avatar Session"}
                      </Button>
                      <p className="text-sm text-gray-600 mb-4">
                        Experience live AI avatar conversations with real-time video streaming
                      </p>
                      {connectionStatus.includes("credit") && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm">
                          <p className="text-yellow-800 font-medium mb-2">Demo Currently Limited</p>
                          <p className="text-yellow-700">
                            The live avatar feature uses Akool's premium API which requires credits. 
                            For production deployment, additional API credits would be needed.
                          </p>
                          <p className="text-yellow-700 mt-2">
                            You can still use the regular AI chat assistant for career questions.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className={`border rounded-lg p-4 ${
                        demoMode 
                          ? "bg-blue-50 border-blue-200" 
                          : "bg-green-50 border-green-200"
                      }`}>
                        <p className={`text-sm ${
                          demoMode ? "text-blue-800" : "text-green-800"
                        }`}>
                          {demoMode 
                            ? "Demo Mode Active - This showcases the Live Avatar interface. In production, this would connect to the AI avatar for real-time video conversations about Sameer's career and technical expertise."
                            : "Avatar session is active! You can now ask questions about Sameer's professional experience, technology leadership, and career insights."
                          }
                        </p>
                      </div>
                      
                      <form onSubmit={handleSendMessage} className="space-y-3">
                        <Input
                          type="text"
                          placeholder="Ask about my experience, skills, or career journey..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full"
                          disabled={sendMessageMutation.isPending}
                        />
                        <div className="flex space-x-2">
                          <Button
                            type="submit"
                            disabled={!message.trim() || sendMessageMutation.isPending}
                            className="flex-1"
                          >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => closeSessionMutation.mutate()}
                            disabled={closeSessionMutation.isPending}
                          >
                            End Session
                          </Button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}