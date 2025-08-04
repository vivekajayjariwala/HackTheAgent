import React from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BodyOfWorkData } from '@/app/page';

interface OrganizationalSectionProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
}

export function OrganizationalSection({ data, setData }: OrganizationalSectionProps) {
  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Advancing Organizational Capabilities</CardTitle>
        <CardDescription>
          Document your contributions to organizational growth, mentorship, process improvements, and strategic initiatives.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="mentorshipActivities">Mentorship Activities</Label>
          <Textarea
            id="mentorshipActivities"
            placeholder="Include AB panel participation (Compass entries), dry run feedback (Compass entries), intern mentorship impact, TechU contributions, etc."
            value={data.mentorshipActivities}
            onChange={(e) => updateField('mentorshipActivities', e.target.value)}
            className="min-h-[100px]"
          />
          <p className="text-xs text-muted-foreground">
            Include specific Compass entry references, number of people mentored, and measurable impact.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="productFeatureRequests">Product Feature Requests</Label>
          <Textarea
            id="productFeatureRequests"
            placeholder="Document feature requests you've submitted, their customer impact, and revenue influence..."
            value={data.productFeatureRequests}
            onChange={(e) => updateField('productFeatureRequests', e.target.value)}
            className="min-h-[100px]"
          />
          <p className="text-xs text-muted-foreground">
            Include feature request IDs, customer impact, and revenue influence where applicable.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="processImprovements">Process Improvements</Label>
          <Textarea
            id="processImprovements"
            placeholder="Describe process improvements you've implemented or contributed to..."
            value={data.processImprovements}
            onChange={(e) => updateField('processImprovements', e.target.value)}
            className="min-h-[100px]"
          />
          <p className="text-xs text-muted-foreground">
            Include efficiency gains, time savings, or quality improvements achieved.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="strategicInitiatives">Strategic Initiatives</Label>
          <Textarea
            id="strategicInitiatives"
            placeholder="Document your involvement in strategic initiatives, cross-functional projects, or organizational changes..."
            value={data.strategicInitiatives}
            onChange={(e) => updateField('strategicInitiatives', e.target.value)}
            className="min-h-[100px]"
          />
          <p className="text-xs text-muted-foreground">
            Include your role, impact, and outcomes of strategic initiatives you've contributed to.
          </p>
        </div>

        <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
          <h4 className="font-medium text-purple-900 dark:text-purple-100 mb-2">Organizational Impact Examples</h4>
          <div className="text-sm text-purple-800 dark:text-purple-200 space-y-1">
            <p><strong>Mentorship:</strong> Number of mentees, promotion success rates, feedback scores</p>
            <p><strong>Product Influence:</strong> Feature adoption rates, customer satisfaction improvements</p>
            <p><strong>Process Improvements:</strong> Time saved, error reduction, efficiency gains</p>
            <p><strong>Strategic Initiatives:</strong> Project outcomes, organizational benefits, stakeholder feedback</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
