import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Play, 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Database, 
  BarChart3, 
  FileText, 
  Brain,
  AlertCircle
} from "lucide-react";
import { DataSources, GenerationStatus } from '@/app/page';

interface DocumentGenerationStatusProps {
  status: GenerationStatus;
  onGenerate: () => void;
  dataSources: DataSources;
}

export function DocumentGenerationStatus({ status, onGenerate, dataSources }: DocumentGenerationStatusProps) {
  const isReadyToGenerate = () => {
    return (
      dataSources.fullName.trim() !== '' &&
      dataSources.bodyOfWork.trim() !== ''
      // Note: Marshal and Salesforce data will be automatically extracted
      // Quip documents are optional
    );
  };

  const getStepIcon = (stepName: string, isCompleted: boolean, isCurrent: boolean) => {
    if (isCompleted) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    if (isCurrent && status.isGenerating) {
      return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
    }
    
    switch (stepName) {
      case 'automatic_data':
        return <Database className="h-5 w-5 text-gray-400" />;
      case 'quip':
        return <FileText className="h-5 w-5 text-gray-400" />;
      case 'generation':
        return <Brain className="h-5 w-5 text-gray-400" />;
      default:
        return <div className="h-5 w-5 rounded-full bg-gray-300" />;
    }
  };

  const steps = [
    {
      id: 'automatic_data',
      name: 'Automatic Data Extraction',
      description: 'Extract Marshal insights and Salesforce data using Midway authentication',
      enabled: dataSources.enableAutomaticDataExtraction
    },
    {
      id: 'quip',
      name: 'Quip Documents',
      description: 'Process Quip documents for content extraction',
      enabled: dataSources.quipDocuments.length > 0
    },
    {
      id: 'generation',
      name: 'AI Generation',
      description: 'Generate structured body of work content',
      enabled: true
    }
  ];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Document Generation</h3>
        <p className="text-muted-foreground text-sm">
          Generate your body of work document using AI analysis of your configured data sources.
        </p>
      </div>

      {/* Readiness Check */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Readiness Check
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Basic Information</span>
            <Badge variant={dataSources.fullName && dataSources.bodyOfWork ? "default" : "secondary"}>
              {dataSources.fullName && dataSources.bodyOfWork ? "Complete" : "Incomplete"}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Automatic Data Sources</span>
            <Badge variant={dataSources.enableAutomaticDataExtraction ? "default" : "secondary"}>
              {dataSources.enableAutomaticDataExtraction ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm">Quip Documents (Optional)</span>
            <Badge variant={dataSources.quipDocuments.length > 0 ? "default" : "secondary"}>
              {dataSources.quipDocuments.length} configured
            </Badge>
          </div>

          {!isReadyToGenerate() && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Complete basic information to generate your document. 
                {dataSources.enableAutomaticDataExtraction 
                  ? " Marshal and Salesforce data will be automatically extracted using your Midway authentication."
                  : " Enable automatic data extraction to include Marshal and Salesforce data."
                }
              </AlertDescription>
            </Alert>
          )}
          
          {isReadyToGenerate() && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Ready to generate! 
                {dataSources.enableAutomaticDataExtraction 
                  ? " The system will automatically extract your Marshal insights and Salesforce data during generation."
                  : " Document will be generated using Quip documents and manual inputs only."
                }
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Generation Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Generation Progress</CardTitle>
          <CardDescription>
            Track the progress of your body of work document generation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Bar */}
          {status.isGenerating && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{status.step}</span>
                <span>{status.progress}%</span>
              </div>
              <Progress value={status.progress} className="w-full" />
            </div>
          )}

          {/* Error Display */}
          {status.error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                {status.error}
              </AlertDescription>
            </Alert>
          )}

          {/* Steps */}
          <div className="space-y-4">
            {steps.map((step) => {
              const isCompleted = status.completedSteps.includes(step.id);
              const isCurrent = status.step.toLowerCase().includes(step.name.toLowerCase()) && status.isGenerating;
              
              return (
                <div key={step.id} className="flex items-start gap-3">
                  {getStepIcon(step.id, isCompleted, isCurrent)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-medium text-sm ${!step.enabled ? 'text-muted-foreground' : ''}`}>
                        {step.name}
                      </h4>
                      {!step.enabled && (
                        <Badge variant="outline" className="text-xs">
                          Disabled
                        </Badge>
                      )}
                      {isCompleted && (
                        <Badge variant="default" className="text-xs">
                          Complete
                        </Badge>
                      )}
                      {isCurrent && (
                        <Badge variant="secondary" className="text-xs">
                          In Progress
                        </Badge>
                      )}
                    </div>
                    <p className={`text-xs ${!step.enabled ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Generate Button */}
          <Button 
            onClick={onGenerate}
            disabled={!isReadyToGenerate() || status.isGenerating}
            className="w-full"
            size="lg"
          >
            {status.isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Document...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Generate Body of Work Document
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* AI Processing Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Processing Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="space-y-2">
            <h4 className="font-medium">What happens during generation:</h4>
            <ul className="space-y-1 text-muted-foreground">
              <li>• Extract and analyze data from configured sources</li>
              <li>• Use AI services to process and structure information</li>
              <li>• Generate customer impact stories with STAR methodology</li>
              <li>• Create thought leadership summaries from your activities</li>
              <li>• Compile metrics and quantifiable achievements</li>
              <li>• Structure content according to promotion template requirements</li>
            </ul>
          </div>
          
          <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <p className="text-xs text-blue-800 dark:text-blue-200">
              <strong>Estimated time:</strong> 2-5 minutes depending on data volume and complexity
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
