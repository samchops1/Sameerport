import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Code, Sparkles, Zap, FileCode, Eye, AlertCircle, Copy, ExternalLink, Maximize2, Rocket } from "lucide-react";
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
  const [isPopoutOpen, setIsPopoutOpen] = useState(false);
  const [newTabWindow, setNewTabWindow] = useState<Window | null>(null);

  // Helper function to open tool in new tab
  const openInNewTab = () => {
    if (!generatedTool) return;
    
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      const fullHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${generatedTool.name}</title>
          <style>
            body { 
              margin: 0; 
              padding: 20px; 
              font-family: Arial, sans-serif; 
              background: #f5f5f5;
            }
            .exit-btn {
              position: fixed;
              top: 20px;
              right: 20px;
              background: #ff4444;
              color: white;
              border: none;
              padding: 10px 20px;
              border-radius: 5px;
              cursor: pointer;
              z-index: 9999;
              font-weight: bold;
            }
            .exit-btn:hover {
              background: #cc3333;
            }
            ${generatedTool.css}
          </style>
        </head>
        <body>
          <button class="exit-btn" onclick="window.close()">✕ Exit</button>
          ${generatedTool.html}
          <script>
            ${generatedTool.js}
          </script>
        </body>
        </html>
      `;
      
      newWindow.document.write(fullHtml);
      newWindow.document.close();
      setNewTabWindow(newWindow);
    }
  };

  // Helper function to open popout preview
  const openPopout = () => {
    if (!generatedTool) return;
    
    const popoutWindow = window.open('', 'popout', 'width=800,height=600,scrollbars=yes,resizable=yes');
    if (popoutWindow) {
      const fullHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${generatedTool.name} - Preview</title>
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              font-family: Arial, sans-serif;
              overflow: auto;
            }
            ${generatedTool.css}
          </style>
        </head>
        <body>
          ${generatedTool.html}
          <script>
            ${generatedTool.js}
          </script>
        </body>
        </html>
      `;
      
      popoutWindow.document.write(fullHtml);
      popoutWindow.document.close();
      setIsPopoutOpen(true);
      
      popoutWindow.addEventListener('beforeunload', () => {
        setIsPopoutOpen(false);
      });
    }
  };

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

    // Create a complete HTML document with JavaScript execution
    const fullDocument = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { margin: 0; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            ${generatedTool.css}
          </style>
        </head>
        <body>
          ${generatedTool.html}
          <script>
            ${generatedTool.js}
          </script>
        </body>
      </html>
    `;

    return (
      <div className="w-full relative">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">Live Preview</span>
          <Button
            variant="outline"
            size="sm"
            onClick={openPopout}
            className="flex items-center space-x-2 text-xs"
            disabled={isPopoutOpen}
          >
            <Maximize2 className="h-3 w-3" />
            <span>Expand</span>
          </Button>
        </div>
        <iframe
          srcDoc={fullDocument}
          className="w-full h-[500px] border rounded-lg bg-white resize-y min-h-[300px] max-h-[800px]"
          sandbox="allow-scripts allow-same-origin allow-forms"
          title="Generated Tool Preview"
          style={{ 
            transform: 'scale(1)', 
            transformOrigin: 'top left',
            overflow: 'auto'
          }}
        />
        <div className="absolute top-2 right-2 opacity-75 hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            onClick={openInNewTab}
            className="bg-white/80 backdrop-blur-sm shadow-sm text-xs"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            New Tab
          </Button>
        </div>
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
            Describe any web application you can imagine - the AI will create it instantly. From simple calculators to complex 
            dashboards, interactive games to business tools. No coding required, unlimited possibilities, massive cost savings.
            Transform ideas into working software in seconds.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Create any web application: expense tracker with charts, project management dashboard, inventory system, game, calculator, social media tool, e-commerce storefront, booking system, or any custom business solution you can imagine..."
            value={userRequest}
            onChange={(e) => setUserRequest(e.target.value)}
            className="min-h-[120px]"
          />
          
          <div className="flex items-center space-x-4">
            <Button 
              onClick={handleGenerate}
              disabled={generateToolMutation.isPending || !userRequest.trim()}
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:transform-none disabled:hover:shadow-lg"
              size="lg"
            >
              {generateToolMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Generating with AI...</span>
                </>
              ) : (
                <>
                  <Zap className="h-5 w-5" />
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
            {/* Action Buttons */}
            <div className="flex items-center justify-between mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2">
                <Rocket className="h-5 w-5 text-blue-600" />
                <span className="font-semibold text-blue-900">Quick Actions</span>
              </div>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={openInNewTab}
                  className="flex items-center space-x-2 text-blue-700 border-blue-300 hover:bg-blue-50"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Open in New Tab</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={openPopout}
                  className="flex items-center space-x-2 text-purple-700 border-purple-300 hover:bg-purple-50"
                  disabled={isPopoutOpen}
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>{isPopoutOpen ? "Popout Open" : "Popout Preview"}</span>
                </Button>
              </div>
            </div>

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
                <div className="bg-slate-50 dark:bg-slate-800 border rounded-lg p-6 overflow-auto max-h-[600px]">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">HTML Structure</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigator.clipboard.writeText(generatedTool.html)}
                      className="text-xs"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                  </div>
                  <pre className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap break-all font-mono leading-relaxed overflow-x-auto">
                    <code>{generatedTool.html}</code>
                  </pre>
                </div>
              </TabsContent>
              
              <TabsContent value="css" className="mt-6">
                <div className="bg-slate-50 dark:bg-slate-800 border rounded-lg p-6 overflow-auto max-h-[600px]">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">CSS Styling</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigator.clipboard.writeText(generatedTool.css)}
                      className="text-xs"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                  </div>
                  <pre className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap break-all font-mono leading-relaxed overflow-x-auto">
                    <code>{generatedTool.css}</code>
                  </pre>
                </div>
              </TabsContent>
              
              <TabsContent value="js" className="mt-6">
                <div className="bg-slate-50 dark:bg-slate-800 border rounded-lg p-6 overflow-auto max-h-[600px]">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300">JavaScript Logic</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigator.clipboard.writeText(generatedTool.js)}
                      className="text-xs"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                  </div>
                  <pre className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap break-all font-mono leading-relaxed overflow-x-auto">
                    <code>{generatedTool.js}</code>
                  </pre>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-full p-3">
              <Sparkles className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-purple-900 mb-3 text-lg">Unlimited AI Tool Creation</h3>
              <ul className="text-purple-800 space-y-2 text-sm">
                <li>• <strong>Any Tool Imaginable:</strong> Create calculators, dashboards, games, forms, utilities - anything you can describe</li>
                <li>• <strong>Massive ROI Potential:</strong> Replace $50K+ development projects with AI generation in seconds</li>
                <li>• <strong>No Limits:</strong> Every tool is custom-built from scratch using advanced AI reasoning</li>
                <li>• <strong>Production Ready:</strong> Generate complete, functional applications with professional styling</li>
              </ul>
              <div className="mt-4 p-3 bg-white rounded-lg border border-purple-200">
                <p className="text-purple-900 font-semibold text-sm mb-1">Business Impact:</p>
                <p className="text-purple-700 text-xs">
                  Transform any business idea into working software instantly. Save months of development time 
                  and thousands in costs. Create custom tools for specific needs that would otherwise require 
                  expensive custom development.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}