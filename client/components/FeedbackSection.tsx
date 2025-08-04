import React from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BodyOfWorkData } from '@/app/page';

interface FeedbackSectionProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
}

export function FeedbackSection({ data, setData }: FeedbackSectionProps) {
  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Feedback & Recognition</CardTitle>
        <CardDescription>
          Include feedback from stakeholders, customers, and any formal recognition you've received.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="internalFeedback">Internal Stakeholder Feedback</Label>
          <Textarea
            id="internalFeedback"
            placeholder="Include feedback from managers, peers, and internal stakeholders. Include specific quotes and sources where possible..."
            value={data.internalFeedback}
            onChange={(e) => updateField('internalFeedback', e.target.value)}
            className="min-h-[100px]"
          />
          <p className="text-xs text-muted-foreground">
            Include feedback from managers, team members, cross-functional partners, etc.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="externalFeedback">External Customer Feedback</Label>
          <Textarea
            id="externalFeedback"
            placeholder="Include customer testimonials, feedback, and recognition. Use anonymized quotes where appropriate..."
            value={data.externalFeedback}
            onChange={(e) => updateField('externalFeedback', e.target.value)}
            className="min-h-[100px]"
          />
          <p className="text-xs text-muted-foreground">
            Include customer testimonials, CSAT scores, and specific feedback about your contributions.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="excellenceAwardReferences">Excellence Award References</Label>
          <Textarea
            id="excellenceAwardReferences"
            placeholder="Provide details about Excellence Awards received, including nomination reasons and impact..."
            value={data.excellenceAwardReferences}
            onChange={(e) => updateField('excellenceAwardReferences', e.target.value)}
            className="min-h-[80px]"
          />
          <p className="text-xs text-muted-foreground">
            Include award names, dates, nomination reasons, and supporting documentation.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="otherRecognition">Other Recognition</Label>
          <Textarea
            id="otherRecognition"
            placeholder="Include any other formal or informal recognition, awards, or acknowledgments..."
            value={data.otherRecognition}
            onChange={(e) => updateField('otherRecognition', e.target.value)}
            className="min-h-[80px]"
          />
          <p className="text-xs text-muted-foreground">
            Include team awards, spot bonuses, public recognition, media mentions, etc.
          </p>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
          <h4 className="font-medium text-yellow-900 dark:text-yellow-100 mb-2">Feedback Best Practices</h4>
          <div className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
            <p>• Use specific quotes with attribution (where appropriate)</p>
            <p>• Include quantifiable feedback metrics (CSAT scores, ratings)</p>
            <p>• Anonymize customer information while preserving impact</p>
            <p>• Include both formal and informal recognition</p>
            <p>• Reference supporting documentation where available</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
