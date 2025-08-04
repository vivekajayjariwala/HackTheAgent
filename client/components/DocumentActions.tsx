import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Download, FileText, Save, Share2, FileDown } from "lucide-react";
import { GeneratedDocument } from '@/app/page';

interface DocumentActionsProps {
  data: GeneratedDocument;
}

export function DocumentActions({ data }: DocumentActionsProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const exportToText = () => {
    setIsExporting(true);
    
    try {
      const content = generateTextDocument(data);
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SA_BodyOfWork_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Document exported successfully!');
    } catch (error) {
      toast.error('Failed to export document');
    } finally {
      setIsExporting(false);
    }
  };

  const exportToJSON = () => {
    setIsExporting(true);
    
    try {
      const content = JSON.stringify(data, null, 2);
      const blob = new Blob([content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SA_BodyOfWork_Data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Data exported successfully!');
    } catch (error) {
      toast.error('Failed to export data');
    } finally {
      setIsExporting(false);
    }
  };

  const saveToLocalStorage = () => {
    setIsSaving(true);
    
    try {
      const key = `sa_body_of_work_${Date.now()}`;
      localStorage.setItem(key, JSON.stringify(data));
      toast.success('Document saved to browser storage!');
    } catch (error) {
      toast.error('Failed to save document');
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      const content = generateTextDocument(data);
      await navigator.clipboard.writeText(content);
      toast.success('Document copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const isDocumentReady = data.summary && data.summary.trim().length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Export & Actions
        </CardTitle>
        <CardDescription>
          Export your AI-generated body of work document
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button 
          onClick={exportToText}
          disabled={!isDocumentReady || isExporting}
          className="w-full"
        >
          <Download className="h-4 w-4 mr-2" />
          {isExporting ? 'Exporting...' : 'Export as Text'}
        </Button>

        <Button 
          onClick={exportToJSON}
          disabled={!isDocumentReady || isExporting}
          variant="outline"
          className="w-full"
        >
          <FileDown className="h-4 w-4 mr-2" />
          Export Raw Data (JSON)
        </Button>

        <Button 
          onClick={saveToLocalStorage}
          disabled={isSaving}
          variant="outline"
          className="w-full"
        >
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save to Browser'}
        </Button>

        <Button 
          onClick={copyToClipboard}
          disabled={!isDocumentReady}
          variant="outline"
          className="w-full"
        >
          <Share2 className="h-4 w-4 mr-2" />
          Copy to Clipboard
        </Button>

        {!isDocumentReady && (
          <p className="text-xs text-muted-foreground text-center">
            Generate your document first to enable export options
          </p>
        )}

        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
          <h4 className="font-medium text-blue-900 dark:text-blue-100 text-sm mb-1">
            Export Options
          </h4>
          <div className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
            <p>• <strong>Text:</strong> Formatted document ready for submission</p>
            <p>• <strong>JSON:</strong> Raw data for further processing or backup</p>
            <p>• <strong>Browser:</strong> Save progress locally for later editing</p>
            <p>• <strong>Clipboard:</strong> Quick copy for pasting into other tools</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function generateTextDocument(data: GeneratedDocument): string {
  const sections = [];

  // Header
  sections.push('SA PROMOTION BODY OF WORK');
  sections.push('='.repeat(80));
  sections.push('');
  sections.push(`Generated on: ${new Date().toLocaleDateString()}`);
  sections.push('');

  // Note
  sections.push('Create a copy of this document by going to Document → Copy Document and create a copy in your private folder.');
  sections.push('');
  sections.push('[Note: Include quantifiable metrics, opportunity IDs, and supporting documentation wherever possible]');
  sections.push('');

  // Summary
  sections.push('Summary (150-180 words)');
  sections.push('');
  sections.push(data.summary || '[Summary not generated]');
  sections.push('');

  // Customer Impact Metrics
  sections.push('Customer Impact Metrics');
  sections.push('');
  if (data.customerImpactMetrics && Object.keys(data.customerImpactMetrics).length > 0) {
    Object.entries(data.customerImpactMetrics).forEach(([key, value]) => {
      const formattedKey = key.replace(/([A-Z])/g, ' $1').trim();
      sections.push(`* ${formattedKey}: ${value}`);
    });
  } else {
    sections.push('* Customer impact metrics not available');
  }
  sections.push('');

  // Customer Impact Stories
  if (data.customerStories && data.customerStories.length > 0) {
    sections.push('Customer Impact Stories');
    sections.push('');
    sections.push('[Note: Include as much information as possible, dive deep and include metrics]');
    sections.push('Consider: CSC, Field, SpecReq, Immersion Days');
    sections.push('');

    data.customerStories.forEach((story, index) => {
      sections.push(`[Customer ${index + 1}]`);
      sections.push('');
      sections.push(`Customer Intro: ${story.intro || '[Generated from data analysis]'}`);
      sections.push(`Situation: ${story.situation || '[Not provided]'}`);
      sections.push(`Task/Action: ${story.taskAction || '[Not provided]'}`);
      sections.push(`Result: ${story.result || '[Not provided]'}`);
      sections.push('');
      sections.push(`* Customer Impact: ${story.customerImpact || '[Not provided]'}`);
      sections.push(`* Cloud Impact: ${story.cloudImpact || '[Not provided]'}`);
      sections.push('');
      sections.push(`Consequent Opportunities Created: ${story.opportunities || '[Not provided]'}`);
      sections.push('');
    });
  }

  // Thought Leadership
  if (data.thoughtLeadership && data.thoughtLeadership.length > 0) {
    sections.push('Thought Leadership');
    sections.push('');
    sections.push('Consider: Public Speaking, Blogs, Multi Customer Events, Code Samples, External Customer Panels, SFIDs, Immersion Days');
    sections.push('');

    data.thoughtLeadership.forEach((activity, index) => {
      sections.push(`[Activity ${index + 1}]`);
      sections.push('');
      sections.push(`* Description: ${activity.description || '[Not provided]'}`);
      sections.push(`* Impact metrics: ${activity.impactMetrics || '[Not provided]'}`);
      sections.push(`* Supporting artifacts: ${activity.artifacts || '[Not provided]'}`);
      sections.push(`* Average CSAT: ${activity.averageCSAT || '[Not provided]'}`);
      sections.push(`* Opportunities influenced: ${activity.opportunitiesInfluenced || '[Not provided]'}`);
      sections.push('');
    });
  }

  // Advancing Organizational Capabilities
  sections.push('Advancing Organizational Capabilities');
  sections.push('');
  sections.push(data.organizationalCapabilities || '[Organizational capabilities content not generated]');
  sections.push('');

  // Continuous Professionalism
  sections.push('Continuous Professionalism');
  sections.push('');
  if (data.professionalism && Object.keys(data.professionalism).length > 0) {
    Object.entries(data.professionalism).forEach(([key, value]) => {
      const formattedKey = key.replace(/([A-Z])/g, ' $1').trim();
      const formattedValue = Array.isArray(value) ? value.join(', ') : value;
      sections.push(`* ${formattedKey}: ${formattedValue}`);
    });
  } else {
    sections.push('* Professionalism data not available');
  }
  sections.push('');

  // Feedbacks
  sections.push('Feedbacks');
  sections.push('');
  sections.push(data.feedback || '[Feedback content not generated]');
  sections.push('');

  // Goals
  if (data.goals && data.goals.length > 0) {
    sections.push(`${new Date().getFullYear()} - Forward Looking Goals`);
    sections.push('');

    const technicalGoals = data.goals.filter(goal => goal.type === 'technical');
    const careerGoals = data.goals.filter(goal => goal.type === 'career');

    if (technicalGoals.length > 0) {
      sections.push('Technical Goals');
      sections.push('');
      technicalGoals.forEach((goal, index) => {
        sections.push(`${index + 1}. ${goal.description || '[Goal not specified]'} - ${goal.dueDate || '[No due date]'}`);
      });
      sections.push('');
    }

    if (careerGoals.length > 0) {
      sections.push('Career Goals');
      sections.push('');
      careerGoals.forEach((goal, index) => {
        sections.push(`${index + 1}. ${goal.description || '[Goal not specified]'} - ${goal.dueDate || '[No due date]'}`);
      });
      sections.push('');
    }
  }

  // Footer
  sections.push('');
  sections.push('='.repeat(80));
  sections.push('Generated by AI-Powered SA Promotion Body of Work Generator');
  sections.push(`Data sources: ${data.rawData?.salesforceData ? 'Salesforce, ' : ''}${data.rawData?.marshalData ? 'Marshal, ' : ''}${data.rawData?.documentData ? 'Additional Documents' : ''}`);

  return sections.join('\n');
}
