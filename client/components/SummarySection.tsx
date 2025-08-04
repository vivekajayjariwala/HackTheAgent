import React, { useState } from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, X } from "lucide-react";
import { BodyOfWorkData } from '@/app/page';

interface SummarySectionProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
}

export function SummarySection({ data, setData }: SummarySectionProps) {
  const [newCertification, setNewCertification] = useState('');
  const [newAward, setNewAward] = useState('');

  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const addCertification = () => {
    if (newCertification.trim()) {
      updateField('certifications', [...data.certifications, newCertification.trim()]);
      setNewCertification('');
    }
  };

  const removeCertification = (index: number) => {
    updateField('certifications', data.certifications.filter((_, i) => i !== index));
  };

  const addAward = () => {
    if (newAward.trim()) {
      updateField('excellenceAwards', [...data.excellenceAwards, newAward.trim()]);
      setNewAward('');
    }
  };

  const removeAward = (index: number) => {
    updateField('excellenceAwards', data.excellenceAwards.filter((_, i) => i !== index));
  };

  const wordCount = data.summary.split(' ').filter(word => word.length > 0).length;
  const isWordCountGood = wordCount >= 150 && wordCount <= 180;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Executive Summary</CardTitle>
        <CardDescription>
          Provide a comprehensive summary (150-180 words) highlighting your key achievements and impact.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="summary">Summary *</Label>
            <span className={`text-sm ${isWordCountGood ? 'text-green-600' : 'text-orange-600'}`}>
              {wordCount}/150-180 words
            </span>
          </div>
          <Textarea
            id="summary"
            placeholder="Provide a till date snapshot summary including total opportunity value, pipeline impact, certifications achieved, speaking engagements with average CSAT score, and Excellence Awards received..."
            value={data.summary}
            onChange={(e) => updateField('summary', e.target.value)}
            className="min-h-[120px]"
          />
          <p className="text-xs text-muted-foreground">
            Include quantifiable metrics, opportunity IDs, and supporting documentation wherever possible.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="totalOpportunityValue">Total Opportunity Value</Label>
            <Input
              id="totalOpportunityValue"
              placeholder="e.g., $2.5M ARR influenced"
              value={data.totalOpportunityValue}
              onChange={(e) => updateField('totalOpportunityValue', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="speakingEngagements">Speaking Engagements & CSAT</Label>
            <Input
              id="speakingEngagements"
              placeholder="e.g., 12 sessions, avg CSAT 4.8/5"
              value={data.speakingEngagements}
              onChange={(e) => updateField('speakingEngagements', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label>Certifications Achieved</Label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Add certification"
                value={newCertification}
                onChange={(e) => setNewCertification(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addCertification()}
              />
              <Button onClick={addCertification} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {data.certifications.map((cert, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {cert}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeCertification(index)}
                  />
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <Label>Excellence Awards Received</Label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Add Excellence Award"
                value={newAward}
                onChange={(e) => setNewAward(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addAward()}
              />
              <Button onClick={addAward} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {data.excellenceAwards.map((award, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {award}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => removeAward(index)}
                  />
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
