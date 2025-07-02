import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Code, Sparkles, Zap, FileCode, Eye, AlertCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";

interface GeneratedTool {
  name: string;
  description: string;
  html: string;
  css: string;
  js: string;
}

export default function AiToolMakerDemo() {
  const [userRequest, setUserRequest] = useState("");
  const [generatedTool, setGeneratedTool] = useState<GeneratedTool | null>(null);
  const [activeTab, setActiveTab] = useState("preview");

  const generateToolMutation = useMutation({
    mutationFn: async (request: string): Promise<GeneratedTool> => {
      const response = await fetch("/api/generate-tool", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ request }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate tool");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedTool(data);
      setActiveTab("preview");
    },
  });

  const handleGenerate = () => {
    if (!userRequest.trim()) return;
    generateToolMutation.mutate(userRequest);
  };

  const renderPreview = () => {
    if (!generatedTool) return null;

    return (
      <div className="w-full">
        <style dangerouslySetInnerHTML={{ __html: generatedTool.css }} />
        <div 
          dangerouslySetInnerHTML={{ __html: generatedTool.html }}
          className="border rounded-lg p-4 bg-gray-50 min-h-[400px]"
        />
        <script dangerouslySetInnerHTML={{ __html: generatedTool.js }} />
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Sparkles className="h-8 w-8 text-purple-600" />
          <h1 className="text-3xl font-bold text-gray-900">AI Tool Maker</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Describe any web application and watch real AI generate custom HTML, CSS, and JavaScript code. 
          No templates - each tool is built from scratch based on your description.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Code className="h-5 w-5" />
            <span>Describe Your Tool</span>
          </CardTitle>
          <CardDescription>
            Tell the AI what kind of application you want to create. Be specific about features, styling, and functionality.
            The AI will generate completely custom code based on your description.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Example: Create a modern todo list with dark mode toggle, drag and drop functionality, priority levels, and due dates. Use a sleek design with rounded corners and subtle animations..."
            value={userRequest}
            onChange={(e) => setUserRequest(e.target.value)}
            className="min-h-[120px]"
          />
          
          <div className="flex items-center space-x-4">
            <Button 
              onClick={handleGenerate}
              disabled={generateToolMutation.isPending || !userRequest.trim()}
              className="flex items-center space-x-2"
            >
              {generateToolMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating with AI...</span>
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  <span>Generate with AI</span>
                </>
              )}
            </Button>
            
            {generatedTool && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Sparkles className="h-3 w-3" />
                <span>AI Generated:</span>
                <span className="font-semibold">{generatedTool.name}</span>
              </Badge>
            )}
          </div>

          {generateToolMutation.isError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-red-800 font-medium">Generation Failed</p>
                <p className="text-red-600 text-sm">
                  {generateToolMutation.error?.message || "Unable to generate tool. Please try again."}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {generatedTool && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileCode className="h-5 w-5" />
              <span>AI Generated: {generatedTool.name}</span>
            </CardTitle>
            <CardDescription>
              {generatedTool.description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="preview" className="flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>Live Preview</span>
                </TabsTrigger>
                <TabsTrigger value="html">HTML</TabsTrigger>
                <TabsTrigger value="css">CSS</TabsTrigger>
                <TabsTrigger value="js">JavaScript</TabsTrigger>
              </TabsList>
              
              <TabsContent value="preview" className="mt-6">
                <div className="border rounded-lg p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-[400px] flex items-center justify-center">
                  {renderPreview()}
                </div>
              </TabsContent>
              
              <TabsContent value="html" className="mt-6">
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-96">
                  <pre className="text-green-400 text-sm">
                    <code>{generatedTool.html}</code>
                  </pre>
                </div>
              </TabsContent>
              
              <TabsContent value="css" className="mt-6">
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-96">
                  <pre className="text-blue-400 text-sm">
                    <code>{generatedTool.css}</code>
                  </pre>
                </div>
              </TabsContent>
              
              <TabsContent value="js" className="mt-6">
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-96">
                  <pre className="text-yellow-400 text-sm">
                    <code>{generatedTool.js}</code>
                  </pre>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <Card className="bg-purple-50 border-purple-200">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <div className="bg-purple-100 rounded-full p-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-purple-900 mb-2">Real AI Code Generation</h3>
              <ul className="text-purple-800 space-y-1 text-sm">
                <li>• <strong>Google Gemini AI:</strong> Powers intelligent code generation from natural language</li>
                <li>• <strong>Custom Code Creation:</strong> No templates - each tool is built from scratch</li>
                <li>• <strong>Full Stack Generation:</strong> Creates complete HTML, CSS, and JavaScript</li>
                <li>• <strong>Interactive Results:</strong> Generated tools are fully functional and interactive</li>
              </ul>
              <p className="text-purple-700 text-xs mt-3 italic">
                This uses actual AI to generate custom code based on your specific requirements.
                Each generation is unique and tailored to your exact description.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}