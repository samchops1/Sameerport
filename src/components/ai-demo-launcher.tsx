import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { X, ExternalLink } from "lucide-react";
import AssetAuditorDemo from "./asset-auditor-demo-working";
import AmenityMatcherDemo from "./amenity-matcher-demo";
import ChurnPredictorDemo from "./churn-predictor-demo";
import SentimentAnalyzerDemo from "./sentiment-analyzer-demo";
import LeadQualifierDemo from "./lead-qualifier-demo";
import EnergyOptimizerDemo from "./energy-optimizer-demo";
import VirtualTourDemo from "./virtual-tour-demo";
import MaintenanceRouterDemo from "./maintenance-router-demo";
import CommunityEventRecommenderDemo from "./community-event-recommender-demo";
import LeaseRenewalModelerDemo from "./lease-renewal-modeler-demo";
import BuildingComplianceCheckerDemo from "./building-compliance-checker-demo";
import AiToolMakerDemo from "./ai-tool-maker-demo";
import CommunityVibeAnalyzerDemo from "./community-vibe-analyzer-demo";
import LeaseAnalyzerDemo from "./lease-analyzer-demo";
import MarketAnalyzerDemo from "./market-analyzer-demo";
import PneumoniaDetectionDemo from "./pneumonia-detection-demo";
import CreativePromptAssistantDemo from "./creative-prompt-assistant-demo";
import AIDeployabilityDashboardDemo from "./ai-deployability-dashboard-demo";

interface AiDemoLauncherProps {
  demoId: string;
  title: string;
  description: string;
  category: string;
  children: React.ReactNode;
}

export default function AiDemoLauncher({ 
  demoId, 
  title, 
  description, 
  category, 
  children 
}: AiDemoLauncherProps) {
  const [isOpen, setIsOpen] = useState(false);

  const renderDemo = () => {
    switch (demoId) {
      case "asset-auditor":
        return <AssetAuditorDemo />;
      case "amenity-matcher":
        return <AmenityMatcherDemo />;
      case "churn-predictor":
        return <ChurnPredictorDemo />;
      case "sentiment-analyzer":
        return <SentimentAnalyzerDemo />;
      case "lead-qualifier":
        return <LeadQualifierDemo />;
      case "energy-optimizer":
        return <EnergyOptimizerDemo />;
      case "virtual-tour":
        return <VirtualTourDemo />;
      case "maintenance-router":
        return <MaintenanceRouterDemo />;
      case "community-event-recommender":
        return <CommunityEventRecommenderDemo />;
      case "lease-renewal-modeler":
        return <LeaseRenewalModelerDemo />;
      case "building-compliance-checker":
        return <BuildingComplianceCheckerDemo />;
      case "ai-tool-maker":
        return <AiToolMakerDemo />;
      case "community-vibe-analyzer":
        return <CommunityVibeAnalyzerDemo />;
      case "lease-analyzer":
        return <LeaseAnalyzerDemo />;
      case "market-analyzer":
        return <MarketAnalyzerDemo />;
      case "pneumonia-detection":
        return <PneumoniaDetectionDemo />;
      case "creative-prompt-assistant":
        return <CreativePromptAssistantDemo />;
      case "ai-deployability-dashboard":
        return <AIDeployabilityDashboardDemo />;
      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-500">Demo not available</p>
          </div>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-6xl w-[95vw] h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DialogTitle className="text-xl">{title}</DialogTitle>
              <Badge variant="secondary">{category}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(window.location.href, '_blank')}
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                Open in New Tab
              </Button>
            </div>
          </div>
          <p className="text-sm text-gray-600">{description}</p>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto">
          <div className="p-1">
            {renderDemo()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}