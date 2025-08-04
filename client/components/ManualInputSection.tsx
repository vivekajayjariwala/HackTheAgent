import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, X, Award, Mic, BookOpen, MessageSquare } from "lucide-react";
import { DataSources } from '@/app/page';

interface ManualInputSectionProps {
  data: DataSources;
  setData: React.Dispatch<React.SetStateAction<DataSources>>;
}

export function ManualInputSection({ data, setData }: ManualInputSectionProps) {
  const [newCertification, setNewCertification] = useState('');
  const [newAward, setNewAward] = useState('');

  const updateManualInput = (field: keyof DataSources['manualInputs'], value: any) => {
    setData(prev => ({
      ...prev,
      manualInputs: {
        ...prev.manualInputs,
        [field]: value
      }
    }));
  };

  const addCertification = () => {
    if (newCertification.trim()) {
      updateManualInput('certifications', [...data.manualInputs.certifications, newCertification.trim()]);
      setNewCertification('');
    }
  };

  const removeCertification = (index: number) => {
    updateManualInput('certifications', data.manualInputs.certifications.filter((_, i) => i !== index));
  };

  const addAward = () => {
    if (newAward.trim()) {
      updateManualInput('excellenceAwards', [...data.manualInputs.excellenceAwards, newAward.trim()]);
      setNewAward('');
    }
  };

  const removeAward = (index: number) => {
    updateManualInput('excellenceAwards', data.manualInputs.excellenceAwards.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Manual Input & Context</h3>
        <p className="text-muted-foreground text-sm">
          Add information that cannot be automatically extracted from your data sources. This context will help AI generate more accurate and comprehensive content.
        </p>
      </div>

      {/* Certifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Certifications Achieved
          </CardTitle>
          <CardDescription>
            Add certifications you've earned during the review period that may not be captured in other systems.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add certification (e.g., Cloud Solutions Architect Professional)"
              value={newCertification}
              onChange={(e) => setNewCertification(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addCertification()}
            />
            <Button onClick={addCertification} size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {data.manualInputs.certifications.map((cert, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {cert}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => removeCertification(index)}
                />
              </Badge>
            ))}
          </div>

          {data.manualInputs.certifications.length === 0 && (
            <div className="text-center py-4 text-muted-foreground text-sm">
              No certifications added. Include any certifications earned during the review period.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Excellence Awards */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-yellow-500" />
            Excellence Awards
          </CardTitle>
          <CardDescription>
            List any Excellence Awards you've received during the review period.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add Excellence Award (e.g., Customer Obsession Award Q2 2024)"
              value={newAward}
              onChange={(e) => setNewAward(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addAward()}
            />
            <Button onClick={addAward} size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {data.manualInputs.excellenceAwards.map((award, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                {award}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => removeAward(index)}
                />
              </Badge>
            ))}
          </div>

          {data.manualInputs.excellenceAwards.length === 0 && (
            <div className="text-center py-4 text-muted-foreground text-sm">
              No Excellence Awards added. Include any awards received during the review period.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Speaking Engagements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="h-5 w-5" />
            Speaking Engagements & CSAT
          </CardTitle>
          <CardDescription>
            Provide details about your speaking engagements, presentations, and average CSAT scores.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="speakingEngagements">Speaking Engagements Summary</Label>
            <Textarea
              id="speakingEngagements"
              placeholder="e.g., 12 customer presentations, 3 re:Invent sessions, 5 internal tech talks. Average CSAT: 4.8/5.0"
              value={data.manualInputs.speakingEngagements}
              onChange={(e) => updateManualInput('speakingEngagements', e.target.value)}
              className="min-h-[80px]"
            />
            <p className="text-xs text-muted-foreground">
              Include number of sessions, types of presentations, audience sizes, and CSAT scores where available.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Additional Context */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Additional Context
          </CardTitle>
          <CardDescription>
            Provide any additional context, achievements, or information that will help AI generate a more comprehensive body of work.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="additionalContext">Additional Context & Achievements</Label>
            <Textarea
              id="additionalContext"
              placeholder="Include any additional achievements, special projects, mentorship activities, process improvements, or other contributions that should be highlighted in your body of work..."
              value={data.manualInputs.additionalContext}
              onChange={(e) => updateManualInput('additionalContext', e.target.value)}
              className="min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground">
              This context will be used by AI to generate more accurate and comprehensive sections of your body of work document.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg">
        <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">AI Enhancement Tips</h4>
        <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
          <p>• Be specific with numbers and metrics where possible</p>
          <p>• Include context about impact and outcomes</p>
          <p>• Mention any unique or innovative approaches you've taken</p>
          <p>• Reference specific customer names or project codenames (will be anonymized)</p>
          <p>• Include any feedback or recognition you've received</p>
        </div>
      </div>
    </div>
  );
}
