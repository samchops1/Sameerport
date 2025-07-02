import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Video, VideoOff, Mic, MicOff, MessageSquare } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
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

interface ChatMessage {
  id: string;
  message: string;
  sender: "user" | "avatar";
  timestamp: Date;
}

export default function LiveAvatarSection() {
  const [isConnected, setIsConnected] = useState(false);
  const [currentSession, setCurrentSession] = useState<AvatarSession | null>(null);
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<string>("Disconnected");
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAvatarVideoPlaying, setIsAvatarVideoPlaying] = useState(false);
  
  const { toast } = useToast();
  
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const localVideoTrackRef = useRef<ICameraVideoTrack | null>(null);
  const localAudioTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const recognitionRef = useRef<any>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLDivElement>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setMessage(transcript);
          // Auto-submit voice input
          if (transcript.trim() && currentSession) {
            sendMessageMutation.mutate(transcript.trim());
          }
        };
        
        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
        
        recognition.onend = () => {
          setIsListening(false);
        };
        
        recognitionRef.current = recognition;
      } catch (error) {
        console.error('Speech recognition initialization failed:', error);
      }
    }
  }, []);

  // Create avatar session
  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/avatar/session/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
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
      console.error("Failed to start avatar session:", error);
      console.error("Avatar session error details:", error?.message || error);
      
      const errorMessage = error?.message || error?.error || error?.toString() || "Unknown error";
      
      if (errorMessage.includes("credit") || errorMessage.includes("not enough")) {
        setConnectionStatus("Insufficient Akool credits - avatar feature temporarily unavailable");
        toast({
          title: "Avatar Session Unavailable",
          description: "The live avatar feature requires Akool API credits. This is a demonstration of the technology integration.",
          variant: "destructive"
        });
      } else if (errorMessage.includes("Failed to create avatar session")) {
        setConnectionStatus("Avatar service temporarily unavailable");
        toast({
          title: "Service Unavailable", 
          description: "The avatar service is currently unavailable. Please try again later.",
          variant: "destructive"
        });
      } else {
        setConnectionStatus("Connection failed");
        toast({
          title: "Connection Failed",
          description: "Unable to connect to avatar service.",
          variant: "destructive"
        });
      }
    }
  });

  // Voice input functions
  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Send message to avatar via Agora stream
  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      if (!currentSession || !clientRef.current) throw new Error("No active session or client");
      
      // Add user message to chat history immediately
      const userMessage: ChatMessage = {
        id: `user_${Date.now()}`,
        message: messageText,
        sender: "user",
        timestamp: new Date()
      };
      setChatHistory(prev => [...prev, userMessage]);
      
      const messageData = {
        v: 2,
        type: "chat",
        mid: `msg_${Date.now()}`,
        idx: 0,
        fin: true,
        pld: {
          text: messageText
        }
      };
      
      // Send message directly to avatar via API (Akool handles the stream messaging internally)
      const response = await fetch("/api/avatar/message", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sessionId: currentSession._id,
          message: messageText
        })
      });
      
      if (!response.ok) {
        throw new Error("Failed to send message to avatar");
      }
      
      console.log("Message sent to avatar successfully:", messageText);
      
      // Save to database for history
      try {
        await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: currentSession._id,
            message: messageText
          })
        });
      } catch (error) {
        console.warn('Failed to save chat history:', error);
      }
      
      return { success: true };
    },
    onSuccess: () => {
      setMessage("");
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
      setIsAvatarVideoPlaying(false);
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
        console.log("Remote user published:", user.uid, mediaType);
        await client.subscribe(user, mediaType);
        
        if (mediaType === "video" && remoteVideoRef.current) {
          console.log("Playing remote video");
          user.videoTrack?.play(remoteVideoRef.current);
          setIsAvatarVideoPlaying(true);
          setConnectionStatus("Connected - Avatar Active");
        }
        if (mediaType === "audio") {
          console.log("Playing remote audio");
          user.audioTrack?.play();
        }
      });

      client.on("user-unpublished", (user) => {
        if (user.videoTrack) {
          user.videoTrack.stop();
          setIsAvatarVideoPlaying(false);
        }
      });

      // Handle stream messages from avatar
      client.on("stream-message", (uid: number, data: any) => {
        console.log("Received stream message from UID:", uid, "Data:", data);
        try {
          // Handle different data formats from Akool avatar
          let messageData;
          if (typeof data === 'string') {
            messageData = JSON.parse(data);
          } else if (data instanceof ArrayBuffer) {
            const messageString = new TextDecoder().decode(data);
            messageData = JSON.parse(messageString);
          } else if (data instanceof Uint8Array) {
            const messageString = new TextDecoder().decode(data);
            messageData = JSON.parse(messageString);
          } else {
            messageData = data;
          }
          
          console.log("Parsed avatar message:", messageData);
          
          // Handle various Akool avatar message formats
          const responseText = messageData.text || 
                              messageData.message || 
                              messageData.content ||
                              messageData.pld?.text ||
                              messageData.response;
          
          if (responseText) {
            const avatarMessage: ChatMessage = {
              id: `avatar_${Date.now()}`,
              message: responseText,
              sender: "avatar",
              timestamp: new Date()
            };
            setChatHistory(prev => [...prev, avatarMessage]);
            console.log("Added avatar response to chat:", responseText);
          }
        } catch (error) {
          console.error("Error parsing stream message:", error);
          // Try to handle raw text messages
          const dataStr = String(data);
          if (dataStr && dataStr.trim()) {
            const avatarMessage: ChatMessage = {
              id: `avatar_${Date.now()}`,
              message: dataStr.trim(),
              sender: "avatar",
              timestamp: new Date()
            };
            setChatHistory(prev => [...prev, avatarMessage]);
          }
        }
      });

      // Handle data channel messages (alternative method)
      client.on("channel-message", (uid: number, data: any) => {
        console.log("Received channel message:", { uid, data });
      });

      // Handle user joining (avatar connecting)
      client.on("user-joined", (user) => {
        console.log("Avatar user joined:", user.uid);
      });

      // Join channel
      await client.join(
        session.credentials.agora_app_id,
        session.credentials.agora_channel,
        session.credentials.agora_token,
        session.credentials.agora_uid
      );

      // Create and publish local tracks (optional for avatar-only sessions)
      try {
        if (isVideoEnabled) {
          const videoTrack = await AgoraRTC.createCameraVideoTrack();
          localVideoTrackRef.current = videoTrack;
          if (localVideoRef.current) {
            videoTrack.play(localVideoRef.current);
          }
          await client.publish(videoTrack);
        }
      } catch (videoError) {
        console.log("Local video not available, continuing with avatar-only session");
        setIsVideoEnabled(false);
      }

      try {
        if (isAudioEnabled) {
          const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
          localAudioTrackRef.current = audioTrack;
          await client.publish(audioTrack);
        }
      } catch (audioError) {
        console.log("Local audio not available, continuing with avatar session");
      }

      setIsConnected(true);
      setConnectionStatus("Connected - Avatar Ready");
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
            Thinking of hiring me? See if I'd be a good fit with a quick chat with my AI Avatar. Ask about my <strong>AI Tool Maker technology</strong> that can create any application from natural language.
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
                  {/* Avatar Video - Full Size */}
                  <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ height: '70vh', minHeight: '500px' }}>
                    <div
                      ref={remoteVideoRef}
                      className="w-full h-full flex items-center justify-center text-white"
                    >
                      {!isAvatarVideoPlaying && (
                        <div className="text-center">
                          <Video className="h-16 w-16 mx-auto mb-6 opacity-50" />
                          <p className="text-lg opacity-75">Avatar will appear here</p>
                          <p className="text-sm opacity-60 mt-2">Start session to begin conversation</p>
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
                          <p className="text-yellow-800 font-medium mb-2">Credit Issue</p>
                          <p className="text-yellow-700">
                            Unable to create avatar session. Please check your Akool account credits.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-green-800 text-sm">
                          Avatar session is active! You can now ask questions about Sameer's professional experience, 
                          technology leadership, and career insights.
                        </p>
                      </div>
                      
                      {/* Chat History */}
                      {chatHistory.length > 0 && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-64 overflow-y-auto">
                          <h4 className="text-sm font-medium text-gray-700 mb-3">Conversation History</h4>
                          <div className="space-y-3">
                            {chatHistory.map((chat) => (
                              <div
                                key={chat.id}
                                className={`flex ${chat.sender === "user" ? "justify-end" : "justify-start"}`}
                              >
                                <div
                                  className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                                    chat.sender === "user"
                                      ? "bg-blue-600 text-white"
                                      : "bg-white border border-gray-200 text-gray-800"
                                  }`}
                                >
                                  <p>{chat.message}</p>
                                  <p className="text-xs opacity-75 mt-1">
                                    {chat.timestamp.toLocaleTimeString()}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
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
                            type="button"
                            onClick={isListening ? stopListening : startListening}
                            disabled={!recognitionRef.current || !isConnected}
                            variant="outline"
                            className={`${isListening ? "bg-red-50 border-red-300 text-red-700" : ""}`}
                            title={isListening ? "Stop voice input (auto-sends when done)" : "Start voice input"}
                          >
                            <Mic className={`h-4 w-4 ${isListening ? "animate-pulse text-red-500" : ""}`} />
                            {isListening && <span className="ml-1 text-xs">Listening...</span>}
                          </Button>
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