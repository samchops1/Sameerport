import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Video, Mic, MicOff, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Akool Streaming Avatar SDK types
declare global {
  interface Window {
    StreamingAvatar: any;
    StreamEvents: any;
  }
}

interface ChatMessage {
  id: string;
  message: string;
  sender: "user" | "avatar";
  timestamp: Date;
}

export default function AkoolAvatarSection() {
  const [isConnected, setIsConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<string>("Disconnected");
  const [isListening, setIsListening] = useState(false);
  const [avatarStream, setAvatarStream] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { toast } = useToast();
  const avatarContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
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
          if (transcript.trim() && avatarStream) {
            handleSendMessage(transcript.trim());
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
  }, [avatarStream]);

  // Initialize Akool Streaming Avatar
  useEffect(() => {
    const initializeAvatarSDK = () => {
      // Check if SDK is available
      if (typeof window !== 'undefined') {
        const checkSDK = () => {
          if (window.StreamingAvatar) {
            console.log('Akool Streaming Avatar SDK loaded successfully');
            setConnectionStatus("Ready to connect");
            return true;
          }
          return false;
        };

        // Check immediately and a few times for SDK loading
        if (!checkSDK()) {
          let attempts = 0;
          const interval = setInterval(() => {
            attempts++;
            if (checkSDK()) {
              clearInterval(interval);
            } else if (attempts >= 20) { // 2 seconds
              console.log('SDK still loading, will try when user clicks start');
              setConnectionStatus("SDK loading...");
              clearInterval(interval);
            }
          }, 100);
        }
      }
    };

    initializeAvatarSDK();
  }, []);

  // Start avatar session with fallback
  const startAvatarSession = async () => {
    if (!window.StreamingAvatar) {
      toast({
        title: "Avatar SDK Not Ready",
        description: "Please wait a moment for the avatar system to load, then try again.",
        variant: "default"
      });
      return;
    }

    setIsLoading(true);
    setConnectionStatus("Connecting...");

    try {
      // Get session credentials from backend
      const response = await fetch('/api/avatar/session/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const sessionData = await response.json();
      
      if (!response.ok || sessionData.error) {
        throw new Error(sessionData.error || 'Failed to create avatar session');
      }
      
      if (!sessionData.success || !sessionData.session) {
        throw new Error('Invalid session response');
      }

      // Initialize Akool Streaming Avatar with credentials
      const stream = new window.StreamingAvatar();
      
      // Setup event listeners using the correct event names
      stream.on('ready', (event: any) => {
        console.log("Avatar stream ready:", event);
        setIsConnected(true);
        setConnectionStatus("Connected");
        setIsLoading(false);
        
        toast({
          title: "Avatar Connected",
          description: "You can now chat with the AI avatar using text or voice input.",
          duration: 3000
        });
      });

      stream.on('message', (event: any) => {
        console.log("Avatar message received:", event);
        const avatarMessage: ChatMessage = {
          id: `avatar_${Date.now()}`,
          message: event.text || event.message || "Avatar response received",
          sender: "avatar",
          timestamp: new Date()
        };
        setChatHistory(prev => [...prev, avatarMessage]);
      });

      stream.on('error', (event: any) => {
        console.error("Avatar error:", event);
        setConnectionStatus("Error occurred");
        setIsLoading(false);
        
        toast({
          title: "Avatar Error",
          description: event.msg || "An error occurred with the avatar connection",
          variant: "destructive"
        });
      });

      stream.on('closed', (event: any) => {
        console.log("Avatar stream closed:", event);
        setIsConnected(false);
        setConnectionStatus("Disconnected");
        setAvatarStream(null);
      });

      // Start session with credentials
      await stream.startSessionWithCredentials("akool-avatar-container", sessionData.session);
      setAvatarStream(stream);

    } catch (error) {
      console.error('Failed to start avatar session:', error);
      setConnectionStatus("Service temporarily unavailable");
      setIsLoading(false);
      
      // Handle specific credit limitations for live avatar streaming
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage.includes('credit') || errorMessage.includes('not enough')) {
        setConnectionStatus("Premium feature - requires upgrade");
        toast({
          title: "Live Avatar Premium Feature",
          description: "Interactive video avatars require premium credits. Please use the AI Chat section above for intelligent conversations about my professional background.",
          variant: "default"
        });
      } else {
        toast({
          title: "Avatar Connection Issue", 
          description: "Unable to start avatar session. Please try the AI Chat section for conversations.",
          variant: "destructive"
        });
      }
    }
  };

  // Send message to avatar
  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || message.trim();
    
    if (!textToSend || !avatarStream) return;

    // Add user message to chat history
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      message: textToSend,
      sender: "user",
      timestamp: new Date()
    };
    setChatHistory(prev => [...prev, userMessage]);

    try {
      // Send message using Akool SDK
      await avatarStream.sendMessage(textToSend);
      setMessage("");
    } catch (error) {
      console.error('Failed to send message:', error);
      
      toast({
        title: "Message Failed",
        description: "Could not send message to avatar. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Close avatar session
  const closeAvatarSession = async () => {
    if (avatarStream) {
      try {
        await avatarStream.closeStreaming();
        setAvatarStream(null);
        setIsConnected(false);
        setConnectionStatus("Disconnected");
        setChatHistory([]);
        
        toast({
          title: "Session Ended",
          description: "Avatar session has been closed.",
          duration: 2000
        });
      } catch (error) {
        console.error('Error closing avatar session:', error);
      }
    }
  };

  // Voice input functions
  const startListening = () => {
    if (recognitionRef.current && !isListening && isConnected) {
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

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage();
  };

  return (
    <section id="akool-avatar" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
            Live AI Avatar Experience
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Experience cutting-edge AI avatar technology with real-time conversation capabilities. 
            Ask about my professional background, technical expertise, and career journey.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Avatar Video Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Avatar Video Container */}
                  <div 
                    id="akool-avatar-container"
                    ref={avatarContainerRef}
                    className="relative bg-gray-900 rounded-lg overflow-hidden"
                    style={{ height: '70vh', minHeight: '500px' }}
                  >
                    {!isConnected && (
                      <div className="flex flex-col items-center justify-center h-full text-white">
                        <Video className="h-16 w-16 mx-auto mb-6 opacity-50" />
                        <p className="text-lg opacity-75">AI Avatar will appear here</p>
                        <p className="text-sm opacity-60 mt-2">Start session to begin conversation</p>
                      </div>
                    )}
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      {!isConnected ? (
                        <Button
                          onClick={startAvatarSession}
                          disabled={isLoading}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {isLoading ? "Connecting..." : "Start Avatar Session"}
                        </Button>
                      ) : (
                        <Button
                          onClick={closeAvatarSession}
                          variant="destructive"
                        >
                          End Session
                        </Button>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      Status: {connectionStatus.includes("Coming Soon") ? "Coming Soon" : connectionStatus}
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
                      <p className="text-gray-600 mb-4">
                        Start an avatar session to begin interactive conversation with AI
                      </p>
                      <p className="text-sm text-gray-500">
                        The avatar has access to complete professional background and resume data
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {connectionStatus.includes("Premium feature") || (!connectionStatus.includes("Ready to connect") && !isConnected) ? (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p className="text-blue-800 text-sm font-medium mb-2">
                            {connectionStatus.includes("Premium feature") ? "Live Avatar Premium Feature" : "Live Avatar Feature Coming Soon"}
                          </p>
                          <p className="text-blue-700 text-sm">
                            {connectionStatus.includes("Premium feature") 
                              ? "Interactive video avatars require premium streaming credits. The AI Chat section above provides the same intelligent conversations about my professional background using the complete resume knowledge base."
                              : "The interactive AI avatar with video streaming is currently being optimized for the best user experience. Meanwhile, you can use the AI Chat section above for intelligent conversations about my professional background and expertise."
                            }
                          </p>
                        </div>
                      ) : (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <p className="text-green-800 text-sm font-medium mb-2">
                            {isConnected ? "Avatar Session Active" : "Avatar Ready"}
                          </p>
                          <p className="text-green-700 text-sm">
                            {isConnected 
                              ? "Ask questions about professional experience, technology leadership, and career insights using text or voice input."
                              : "Click 'Start Avatar Session' to begin an interactive conversation with an AI avatar that has access to complete professional background and resume data."
                            }
                          </p>
                        </div>
                      )}
                      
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
                      
                      <form onSubmit={handleSubmit} className="space-y-3">
                        <Input
                          type="text"
                          placeholder="Ask about experience, skills, or career journey..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full"
                          disabled={!isConnected}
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
                            disabled={!message.trim() || !isConnected}
                            className="flex-1"
                          >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Send Message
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