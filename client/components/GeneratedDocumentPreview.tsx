import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Users, 
  BarChart3, 
  Lightbulb, 
  Building, 
  Award, 
  MessageSquare, 
  Target,
  Eye,
  Code,
  RefreshCw
} from "lucide-react";
import { GeneratedDocument } from '@/app/page';

interface GeneratedDocumentPreviewProps {
  document: GeneratedDocument;
}

export function GeneratedDocumentPreview({ document }: GeneratedDocumentPreviewProps) {
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>('formatted');

  const formatRawData = (data: any) => {
    return JSON.stringify(data, null, 2);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Generated Document Preview</h3>
          <p className="text-muted-foreground text-sm">
            Review your AI-generated body of work document
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'formatted' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('formatted')}
          >
            <Eye className="h-4 w-4 mr-2" />
            Formatted
          </Button>
          <Button
            variant={viewMode === 'raw' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('raw')}
          >
            <Code className="h-4 w-4 mr-2" />
            Raw Data
          </Button>
        </div>
      </div>

      {viewMode === 'formatted' ? (
        <Card>
          <CardContent className="p-0">
            <Tabs defaultValue="summary" className="w-full">
              <div className="px-6 pt-6">
                <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
                  <TabsTrigger value="summary" className="text-xs">Summary</TabsTrigger>
                  <TabsTrigger value="metrics" className="text-xs">Metrics</TabsTrigger>
                  <TabsTrigger value="stories" className="text-xs">Stories</TabsTrigger>
                  <TabsTrigger value="leadership" className="text-xs">Leadership</TabsTrigger>
                  <TabsTrigger value="org" className="text-xs">Org</TabsTrigger>
                  <TabsTrigger value="prof" className="text-xs">Prof</TabsTrigger>
                  <TabsTrigger value="feedback" className="text-xs">Feedback</TabsTrigger>
                  <TabsTrigger value="goals" className="text-xs">Goals</TabsTrigger>
                </TabsList>
              </div>

              <div className="px-6 pb-6">
                <TabsContent value="summary" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Executive Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="prose prose-sm max-w-none">
                          <p className="whitespace-pre-wrap">
                            {document.summary || 'No summary generated yet.'}
                          </p>
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="metrics" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Customer Impact Metrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        {document.customerImpactMetrics && Object.keys(document.customerImpactMetrics).length > 0 ? (
                          <div className="grid grid-cols-2 gap-4">
                            {Object.entries(document.customerImpactMetrics).map(([key, value]) => (
                              <div key={key} className="p-3 border rounded-lg">
                                <h4 className="font-medium text-sm capitalize">
                                  {key.replace(/([A-Z])/g, ' $1').trim()}
                                </h4>
                                <p className="text-2xl font-bold text-blue-600">{value}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted-foreground">No metrics data generated yet.</p>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="stories" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Customer Impact Stories
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        {document.customerStories && document.customerStories.length > 0 ? (
                          <div className="space-y-4">
                            {document.customerStories.map((story, index) => (
                              <div key={index} className="border-l-4 border-l-blue-500 pl-4">
                                <h4 className="font-medium">Customer {index + 1}</h4>
                                <div className="text-sm text-muted-foreground space-y-2">
                                  <p><strong>Situation:</strong> {story.situation || 'Not provided'}</p>
                                  <p><strong>Task/Action:</strong> {story.taskAction || 'Not provided'}</p>
                                  <p><strong>Result:</strong> {story.result || 'Not provided'}</p>
                                  <p><strong>Impact:</strong> {story.impact || 'Not provided'}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted-foreground">No customer stories generated yet.</p>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="leadership" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-5 w-5" />
                        Thought Leadership
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        {document.thoughtLeadership && document.thoughtLeadership.length > 0 ? (
                          <div className="space-y-4">
                            {document.thoughtLeadership.map((activity, index) => (
                              <div key={index} className="border-l-4 border-l-green-500 pl-4">
                                <h4 className="font-medium">Activity {index + 1}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {activity.description || 'No description provided'}
                                </p>
                                {activity.impact && (
                                  <p className="text-sm"><strong>Impact:</strong> {activity.impact}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted-foreground">No thought leadership activities generated yet.</p>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="org" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building className="h-5 w-5" />
                        Organizational Capabilities
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="prose prose-sm max-w-none">
                          <p className="whitespace-pre-wrap">
                            {document.organizationalCapabilities || 'No organizational capabilities content generated yet.'}
                          </p>
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="prof" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Award className="h-5 w-5" />
                        Continuous Professionalism
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        {document.professionalism && Object.keys(document.professionalism).length > 0 ? (
                          <div className="space-y-3">
                            {Object.entries(document.professionalism).map(([key, value]) => (
                              <div key={key}>
                                <h4 className="font-medium text-sm capitalize mb-1">
                                  {key.replace(/([A-Z])/g, ' $1').trim()}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                  {Array.isArray(value) ? value.join(', ') : value}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted-foreground">No professionalism data generated yet.</p>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="feedback" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" />
                        Feedback & Recognition
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="prose prose-sm max-w-none">
                          <p className="whitespace-pre-wrap">
                            {document.feedback || 'No feedback content generated yet.'}
                          </p>
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="goals" className="space-y-4 mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5" />
                        Forward Looking Goals
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        {document.goals && document.goals.length > 0 ? (
                          <div className="space-y-4">
                            {document.goals.map((goal, index) => (
                              <div key={index} className="border-l-4 border-l-purple-500 pl-4">
                                <h4 className="font-medium">Goal {index + 1}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {goal.description || 'No description provided'}
                                </p>
                                {goal.dueDate && (
                                  <p className="text-sm"><strong>Due:</strong> {goal.dueDate}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted-foreground">No goals generated yet.</p>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </Tabs>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Raw Data View
            </CardTitle>
            <CardDescription>
              View the raw data extracted from your sources and generated content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="salesforce" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="salesforce">Salesforce</TabsTrigger>
                <TabsTrigger value="marshal">Marshal</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="generated">Generated</TabsTrigger>
              </TabsList>

              <TabsContent value="salesforce" className="mt-4">
                <ScrollArea className="h-[400px]">
                  <pre className="text-xs bg-gray-50 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto">
                    {formatRawData(document.rawData?.salesforceData || 'No Salesforce data available')}
                  </pre>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="marshal" className="mt-4">
                <ScrollArea className="h-[400px]">
                  <pre className="text-xs bg-gray-50 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto">
                    {formatRawData(document.rawData?.marshalData || 'No Marshal data available')}
                  </pre>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="documents" className="mt-4">
                <ScrollArea className="h-[400px]">
                  <pre className="text-xs bg-gray-50 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto">
                    {formatRawData(document.rawData?.documentData || 'No document data available')}
                  </pre>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="generated" className="mt-4">
                <ScrollArea className="h-[400px]">
                  <pre className="text-xs bg-gray-50 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto">
                    {formatRawData({
                      summary: document.summary,
                      customerImpactMetrics: document.customerImpactMetrics,
                      customerStories: document.customerStories,
                      thoughtLeadership: document.thoughtLeadership,
                      organizationalCapabilities: document.organizationalCapabilities,
                      professionalism: document.professionalism,
                      feedback: document.feedback,
                      goals: document.goals
                    })}
                  </pre>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center">
        <Button variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Regenerate Document
        </Button>
      </div>
    </div>
  );
}
