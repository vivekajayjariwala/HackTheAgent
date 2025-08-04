import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Plus, X, Database, BarChart3, User, Calendar, TestTube, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { DataSources, QuipDocument } from '@/app/page';

interface DataSourcesFormProps {
  data: DataSources;
  setData: React.Dispatch<React.SetStateAction<DataSources>>;
}

export function DataSourcesForm({ data, setData }: DataSourcesFormProps) {
  const [newQuipUrl, setNewQuipUrl] = useState('');
  const [newQuipTitle, setNewQuipTitle] = useState('');
  const [newQuipDescription, setNewQuipDescription] = useState('');

  const updateField = (field: keyof DataSources, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const addQuipDocument = () => {
    if (newQuipUrl.trim() && newQuipTitle.trim()) {
      const newDoc: QuipDocument = {
        id: Date.now().toString(),
        url: newQuipUrl.trim(),
        title: newQuipTitle.trim(),
        description: newQuipDescription.trim()
      };
      updateField('quipDocuments', [...data.quipDocuments, newDoc]);
      setNewQuipUrl('');
      setNewQuipTitle('');
      setNewQuipDescription('');
    }
  };

  const removeQuipDocument = (id: string) => {
    updateField('quipDocuments', data.quipDocuments.filter(doc => doc.id !== id));
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Basic Information
          </CardTitle>
          <CardDescription>
            Enter your basic details for the body of work document.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                placeholder="Enter your full name"
                value={data.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bodyOfWork">Body of Work Title *</Label>
              <Input
                id="bodyOfWork"
                placeholder="e.g., Senior Solutions Architect Promotion"
                value={data.bodyOfWork}
                onChange={(e) => updateField('bodyOfWork', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Year *</Label>
              <Select value={data.year} onValueChange={(value) => updateField('year', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="template">Template *</Label>
              <Select value={data.template} onValueChange={(value) => updateField('template', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard SA Template</SelectItem>
                  <SelectItem value="senior">Senior SA Template</SelectItem>
                  <SelectItem value="principal">Principal SA Template</SelectItem>
                  <SelectItem value="specialist">Specialist SA Template</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Automatic Data Sources Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Automatic Data Integration
          </CardTitle>
          <CardDescription>
            Enable automatic extraction of Marshal insights and Salesforce data using your Midway authentication.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="enableAutomaticDataExtraction" className="text-base">
                Enable Automatic Data Extraction
              </Label>
              <div className="text-sm text-muted-foreground">
                Automatically extract data from Marshal and Salesforce during document generation
              </div>
            </div>
            <Switch
              id="enableAutomaticDataExtraction"
              checked={data.enableAutomaticDataExtraction}
              onCheckedChange={(checked) => updateField('enableAutomaticDataExtraction', checked)}
            />
          </div>

          {data.enableAutomaticDataExtraction && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                  <h4 className="font-medium text-green-900 dark:text-green-100 text-sm mb-2 flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Marshal Insights
                  </h4>
                  <div className="text-xs text-green-800 dark:text-green-200 space-y-1">
                    <p>✅ Personal insights and achievements</p>
                    <p>✅ SFDC links and report references</p>
                    <p>✅ Category breakdown and metrics</p>
                    <p>✅ Manager chain context</p>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100 text-sm mb-2 flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Salesforce Data
                  </h4>
                  <div className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                    <p>✅ Opportunities and pipeline value</p>
                    <p>✅ Customer activities and engagements</p>
                    <p>✅ Account information and metrics</p>
                    <p>✅ Activity breakdown and counts</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950 rounded-lg">
                <h4 className="font-medium text-amber-900 dark:text-amber-100 text-sm mb-1">
                  Authentication Required
                </h4>
                <p className="text-xs text-amber-800 dark:text-amber-200">
                  When generating your document, you'll be prompted to authenticate with Midway SSO. The system will automatically detect your user information and extract relevant data from Marshal and Salesforce.
                </p>
              </div>
            </>
          )}

          {!data.enableAutomaticDataExtraction && (
            <div className="p-4 bg-gray-50 dark:bg-gray-950 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-gray-100 text-sm mb-1">
                Automatic Data Extraction Disabled
              </h4>
              <p className="text-xs text-gray-700 dark:text-gray-300">
                Marshal and Salesforce data will not be automatically extracted. Enable the toggle above to include this data in your body of work document.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quip Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Quip Documents
          </CardTitle>
          <CardDescription>
            Add Quip document URLs to extract content for thought leadership, customer stories, and organizational contributions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Input
                placeholder="Quip Document URL"
                value={newQuipUrl}
                onChange={(e) => setNewQuipUrl(e.target.value)}
              />
              <Input
                placeholder="Document Title"
                value={newQuipTitle}
                onChange={(e) => setNewQuipTitle(e.target.value)}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Textarea
                placeholder="Brief description of the document content"
                value={newQuipDescription}
                onChange={(e) => setNewQuipDescription(e.target.value)}
                className="min-h-[60px]"
              />
              <div className="space-y-2">
                <Button onClick={addQuipDocument} className="w-full" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Quip Document
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {data.quipDocuments.map((doc) => (
              <div key={doc.id} className="flex items-start justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      Quip
                    </Badge>
                    <h4 className="font-medium text-sm">{doc.title}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{doc.description}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 truncate">{doc.url}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeQuipDocument(doc.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {data.quipDocuments.length === 0 && (
            <div className="text-center py-4 text-muted-foreground text-sm">
              No Quip documents added. Add Quip documents to extract content for your body of work.
            </div>
          )}

          <div className="p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
            <h4 className="font-medium text-purple-900 dark:text-purple-100 text-sm mb-1">
              Quip Content Extraction
            </h4>
            <div className="text-xs text-purple-800 dark:text-purple-200 space-y-1">
              <p>• Customer engagement stories and project outcomes</p>
              <p>• Technical contributions and thought leadership activities</p>
              <p>• Mentorship activities and organizational improvements</p>
              <p>• Architecture decisions and innovative solutions</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
