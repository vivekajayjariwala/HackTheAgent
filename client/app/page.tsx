"use client"
import React, { useState } from 'react';
import { DataSourcesForm } from '@/components/DataSourcesForm';
import { DocumentGenerationStatus } from '@/components/DocumentGenerationStatus';
import { GeneratedDocumentPreview } from '@/components/GeneratedDocumentPreview';
import { DocumentActions } from '@/components/DocumentActions';
import { ManualInputSection } from '@/components/ManualInputSection';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface DataSources {
  // Basic Info
  fullName: string;
  bodyOfWork: string;
  year: string;
  template: string;
  
  // Data Source Configuration
  quipDocuments: QuipDocument[];
  enableAutomaticDataExtraction: boolean;
  
  // Manual Inputs
  manualInputs: {
    certifications: string[];
    excellenceAwards: string[];
    speakingEngagements: string;
    additionalContext: string;
  };
}

export interface QuipDocument {
  id: string;
  url: string;
  title: string;
  description: string;
}

export interface GenerationStatus {
  step: string;
  progress: number;
  isGenerating: boolean;
  error?: string;
  completedSteps: string[];
}

export interface GeneratedDocument {
  summary: string;
  customerImpactMetrics: any;
  customerStories: any[];
  thoughtLeadership: any[];
  organizationalCapabilities: string;
  professionalism: any;
  feedback: string;
  goals: any[];
  rawData: {
    salesforceData?: any;
    marshalData?: any;
    documentData?: any[];
  };
}

export default function Home() {
  const [dataSources, setDataSources] = useState<DataSources>({
    fullName: '',
    bodyOfWork: '',
    year: new Date().getFullYear().toString(),
    template: 'standard',
    quipDocuments: [],
    enableAutomaticDataExtraction: false,
    manualInputs: {
      certifications: [],
      excellenceAwards: [],
      speakingEngagements: '',
      additionalContext: ''
    }
  });

  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>({
    step: 'idle',
    progress: 0,
    isGenerating: false,
    completedSteps: []
  });

  const [generatedDocument, setGeneratedDocument] = useState<GeneratedDocument | null>(null);
  const [activeTab, setActiveTab] = useState('sources');

  const handleGenerateDocument = async () => {
    setGenerationStatus({
      step: 'starting',
      progress: 0,
      isGenerating: true,
      completedSteps: []
    });

    try {
      // Step 1: Fetch Salesforce data
      setGenerationStatus(prev => ({
        ...prev,
        step: 'Fetching Salesforce data...',
        progress: 10
      }));

      // Step 2: Fetch Marshal data
      setGenerationStatus(prev => ({
        ...prev,
        step: 'Fetching Marshal insights...',
        progress: 30,
        completedSteps: ['salesforce']
      }));

      // Step 3: Process Quip documents
      setGenerationStatus(prev => ({
        ...prev,
        step: 'Processing Quip documents...',
        progress: 50,
        completedSteps: ['salesforce', 'marshal']
      }));

      // Step 4: Generate document with Bedrock
      setGenerationStatus(prev => ({
        ...prev,
        step: 'Generating document with AI...',
        progress: 80,
        completedSteps: ['salesforce', 'marshal', 'quip']
      }));

      // Call the Flask API
      const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/generate-document`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ dataSources }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to generate document');
      }

      // Step 5: Complete
      setGenerationStatus(prev => ({
        ...prev,
        step: 'Document generated successfully!',
        progress: 100,
        isGenerating: false,
        completedSteps: ['salesforce', 'marshal', 'quip', 'generation']
      }));

      setGeneratedDocument(result.document);
      setActiveTab('preview');

    } catch (error) {
      setGenerationStatus(prev => ({
        ...prev,
        step: 'Error generating document',
        isGenerating: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }));
    }
  };

  return (
    <div className="container mx-auto py-4 sm:py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">SA Promotion Body of Work Generator</h1>
        <p className="text-muted-foreground">
          Automatically generate comprehensive promotion documentation using data from Salesforce, Marshal, and your additional sources with AI assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Document Generation</CardTitle>
              <CardDescription>
                Configure your data sources and let AI create your body of work document
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="sources">Data Sources</TabsTrigger>
                  <TabsTrigger value="manual">Manual Input</TabsTrigger>
                  <TabsTrigger value="generate">Generate</TabsTrigger>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                </TabsList>

                <TabsContent value="sources" className="space-y-4">
                  <DataSourcesForm 
                    data={dataSources} 
                    setData={setDataSources} 
                  />
                </TabsContent>

                <TabsContent value="manual" className="space-y-4">
                  <ManualInputSection 
                    data={dataSources} 
                    setData={setDataSources} 
                  />
                </TabsContent>

                <TabsContent value="generate" className="space-y-4">
                  <DocumentGenerationStatus 
                    status={generationStatus}
                    onGenerate={handleGenerateDocument}
                    dataSources={dataSources}
                  />
                </TabsContent>

                <TabsContent value="preview" className="space-y-4">
                  {generatedDocument ? (
                    <GeneratedDocumentPreview document={generatedDocument} />
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No document generated yet.</p>
                      <p className="text-sm">Complete the data sources and generate your document first.</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="xl:col-span-1">
          <div className="sticky top-4 space-y-4">
            {generatedDocument && (
              <DocumentActions data={generatedDocument} />
            )}
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How it Works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-medium">1</div>
                  <div>
                    <p className="font-medium">Configure Data Sources</p>
                    <p className="text-muted-foreground">Connect to Salesforce reports and Marshal insights</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-medium">2</div>
                  <div>
                    <p className="font-medium">Add Manual Context</p>
                    <p className="text-muted-foreground">Include certifications, awards, and additional documents</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-medium">3</div>
                  <div>
                    <p className="font-medium">AI Generation</p>
                    <p className="text-muted-foreground">Bedrock analyzes your data and creates structured content</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-medium">4</div>
                  <div>
                    <p className="font-medium">Review & Export</p>
                    <p className="text-muted-foreground">Review the generated document and export in your preferred format</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
