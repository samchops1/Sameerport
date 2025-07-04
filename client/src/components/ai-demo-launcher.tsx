import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { X, ExternalLink } from "lucide-react";
import AssetAuditorDemo from "./asset-auditor-demo";
import AmenityMatcherDemo from "./amenity-matcher-demo";
import ChurnPredictorDemo from "./churn-predictor-demo";
import MarketAnalyzerDemo from "./market-analyzer-demo";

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
      case "market-analyzer":
        return <MarketAnalyzerDemo />;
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