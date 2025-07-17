import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Slider } from "./ui/slider";
import { Badge } from "./ui/badge";
import { Copy, RefreshCw, Sparkles, Wand2, PenTool } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "../lib/queryClient";

interface PromptData {
  keywords: string;
  genre: string;
  optionalElements: string[];
  promptLength: number;
}

export default function CreativePromptAssistantDemo() {
  const [keywords, setKeywords] = useState("");
  const [genre, setGenre] = useState("sci-fi");
  const [optionalElements, setOptionalElements] = useState<string[]>([]);
  const [promptLength, setPromptLength] = useState([2]);
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const { toast } = useToast();

  const generatePromptMutation = useMutation({
    mutationFn: async (data: PromptData) => {
      return apiRequest("/api/generate-prompt", {
        method: "POST",
        body: JSON.stringify(data)
      });
    },
    onSuccess: (data) => {
      if (data && data.prompt) {
        setGeneratedPrompt(data.prompt);
        toast({
          title: "Prompt Generated!",
          description: "Your creative writing prompt is ready to inspire your next masterpiece.",
        });
      } else {
        throw new Error("No prompt returned from API");
      }
    },
    onError: (error) => {
      console.error("Error generating prompt:", error);
      toast({
        title: "Generation Failed",
        description: "Unable to generate prompt. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleGeneratePrompt = () => {
    if (!keywords.trim()) {
      toast({
        title: "Keywords Required",
        description: "Please enter at least one keyword to generate a prompt.",
        variant: "destructive",
      });
      return;
    }

    generatePromptMutation.mutate({
      keywords,
      genre,
      optionalElements,
      promptLength: promptLength[0]
    });
  };

  const handleCopyPrompt = () => {
    if (generatedPrompt) {
      navigator.clipboard.writeText(generatedPrompt);
      toast({
        title: "Copied!",
        description: "Prompt copied to clipboard successfully.",
      });
    }
  };

  const handleElementToggle = (element: string, checked: boolean) => {
    if (checked) {
      setOptionalElements([...optionalElements, element]);
    } else {
      setOptionalElements(optionalElements.filter(e => e !== element));
    }
  };

  const availableElements = [
    "Include a moral dilemma",
    "Introduce a plot twist",
    "Focus on character development",
    "Sudden revelation",
    "Add time pressure",
    "Include a mysterious object"
  ];

  const genres = [
    { value: "sci-fi", label: "Science Fiction" },
    { value: "fantasy", label: "Fantasy" },
    { value: "thriller", label: "Thriller" },
    { value: "romance", label: "Romance" },
    { value: "historical", label: "Historical Fiction" },
    { value: "mystery", label: "Mystery" },
    { value: "horror", label: "Horror" },
    { value: "comedy", label: "Comedy" }
  ];

  const promptLengthLabels = ["Short", "Medium", "Long"];

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Wand2 className="w-6 h-6 text-purple-600" />
            <CardTitle className="text-purple-900">MuseForge: Creative Prompt Assistant</CardTitle>
          </div>
          <CardDescription className="text-purple-700">
            Generate personalized creative writing prompts to spark your imagination and overcome writer's block
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Keywords Input */}
          <div className="space-y-2">
            <Label htmlFor="keywords" className="text-purple-900 font-medium">
              Keywords (comma-separated)
            </Label>
            <Input
              id="keywords"
              placeholder="e.g., mystery, ancient ruins, robot"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="border-purple-200 focus:border-purple-400"
            />
          </div>

          {/* Genre Selection */}
          <div className="space-y-2">
            <Label className="text-purple-900 font-medium">Genre</Label>
            <Select value={genre} onValueChange={setGenre}>
              <SelectTrigger className="border-purple-200 focus:border-purple-400">
                <SelectValue placeholder="Select a genre" />
              </SelectTrigger>
              <SelectContent>
                {genres.map((g) => (
                  <SelectItem key={g.value} value={g.value}>
                    {g.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Optional Elements */}
          <div className="space-y-3">
            <Label className="text-purple-900 font-medium">Optional Elements</Label>
            <div className="grid grid-cols-2 gap-3">
              {availableElements.map((element) => (
                <div key={element} className="flex items-center space-x-2">
                  <Checkbox
                    id={element}
                    checked={optionalElements.includes(element)}
                    onCheckedChange={(checked) => handleElementToggle(element, checked as boolean)}
                  />
                  <Label htmlFor={element} className="text-sm text-purple-800">
                    {element}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Prompt Length */}
          <div className="space-y-3">
            <Label className="text-purple-900 font-medium">
              Prompt Length: {promptLengthLabels[promptLength[0] - 1]}
            </Label>
            <Slider
              value={promptLength}
              onValueChange={setPromptLength}
              max={3}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-purple-600">
              <span>Short</span>
              <span>Medium</span>
              <span>Long</span>
            </div>
          </div>

          {/* Generate Button */}
          <Button 
            onClick={handleGeneratePrompt}
            disabled={generatePromptMutation.isPending}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 shadow-lg"
          >
            {generatePromptMutation.isPending ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Prompt
              </>
            )}
          </Button>

          {/* Generated Prompt Display */}
          {generatedPrompt && (
            <Card className="bg-white border-purple-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-purple-900 text-lg">Your Creative Prompt</CardTitle>
                  <div className="flex space-x-2">
                    <Badge variant="outline" className="text-purple-700">
                      {genres.find(g => g.value === genre)?.label}
                    </Badge>
                    <Badge variant="outline" className="text-purple-700">
                      {promptLengthLabels[promptLength[0] - 1]}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                    <p className="text-purple-900 leading-relaxed whitespace-pre-wrap">
                      {generatedPrompt}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      onClick={handleCopyPrompt}
                      variant="outline" 
                      size="sm"
                      className="border-purple-200 text-purple-700 hover:bg-purple-50"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Prompt
                    </Button>
                    <Button 
                      onClick={handleGeneratePrompt}
                      variant="outline" 
                      size="sm"
                      className="border-purple-200 text-purple-700 hover:bg-purple-50"
                      disabled={generatePromptMutation.isPending}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Generate Another
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Technical Details */}
      <Card className="border-purple-200">
        <CardHeader>
          <CardTitle className="text-purple-900 flex items-center">
            <PenTool className="w-5 h-5 mr-2" />
            How It Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-purple-900 mb-2">AI Techniques Used:</h4>
              <ul className="space-y-1 text-purple-700">
                <li>• Natural Language Processing (NLP)</li>
                <li>• Template-based generation</li>
                <li>• Contextual keyword integration</li>
                <li>• Genre-specific prompt engineering</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-purple-900 mb-2">Key Features:</h4>
              <ul className="space-y-1 text-purple-700">
                <li>• Customizable prompt parameters</li>
                <li>• Multiple genre support</li>
                <li>• Optional narrative elements</li>
                <li>• Adjustable prompt complexity</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}