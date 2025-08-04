import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Edit, ExternalLink } from "lucide-react";
import { BodyOfWorkData, ThoughtLeadershipActivity } from '@/app/page';

interface ThoughtLeadershipSectionProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
}

export function ThoughtLeadershipSection({ data, setData }: ThoughtLeadershipSectionProps) {
  const [editingActivity, setEditingActivity] = useState<string | null>(null);

  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const addActivity = () => {
    const newActivity: ThoughtLeadershipActivity = {
      id: Date.now().toString(),
      description: '',
      impactMetrics: '',
      artifacts: '',
      averageCSAT: '',
      opportunitiesInfluenced: ''
    };
    updateField('thoughtLeadershipActivities', [...data.thoughtLeadershipActivities, newActivity]);
    setEditingActivity(newActivity.id);
  };

  const updateActivity = (id: string, field: keyof ThoughtLeadershipActivity, value: string) => {
    const updatedActivities = data.thoughtLeadershipActivities.map(activity =>
      activity.id === id ? { ...activity, [field]: value } : activity
    );
    updateField('thoughtLeadershipActivities', updatedActivities);
  };

  const removeActivity = (id: string) => {
    updateField('thoughtLeadershipActivities', data.thoughtLeadershipActivities.filter(activity => activity.id !== id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thought Leadership</CardTitle>
        <CardDescription>
          Document your thought leadership activities including public speaking, blogs, multi-customer events, code samples, external customer panels, SFIDs, and immersion days.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Button onClick={addActivity} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add Thought Leadership Activity
        </Button>

        {data.thoughtLeadershipActivities.map((activity, index) => (
          <Card key={activity.id} className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">Activity {index + 1}</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingActivity(editingActivity === activity.id ? null : activity.id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeActivity(activity.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Description *</Label>
                <Textarea
                  placeholder="Describe the thought leadership activity (e.g., keynote at re:Invent, technical blog post, customer panel discussion)"
                  value={activity.description}
                  onChange={(e) => updateActivity(activity.id, 'description', e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              {editingActivity === activity.id && (
                <>
                  <div className="space-y-2">
                    <Label>Impact Metrics</Label>
                    <Textarea
                      placeholder="Quantify the impact (e.g., 500+ attendees, 10K+ blog views, 50+ GitHub stars)"
                      value={activity.impactMetrics}
                      onChange={(e) => updateActivity(activity.id, 'impactMetrics', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Supporting Artifacts</Label>
                    <Textarea
                      placeholder="Links to GitHub repos, blog posts, presentation slides, videos, etc."
                      value={activity.artifacts}
                      onChange={(e) => updateActivity(activity.id, 'artifacts', e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Include GitHub links, blog post URLs, presentation materials, and other supporting documentation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Average CSAT Score</Label>
                      <Input
                        placeholder="e.g., 4.8/5.0 or 95%"
                        value={activity.averageCSAT}
                        onChange={(e) => updateActivity(activity.id, 'averageCSAT', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Opportunities Influenced</Label>
                      <Input
                        placeholder="e.g., 3 opportunities, $1.2M pipeline"
                        value={activity.opportunitiesInfluenced}
                        onChange={(e) => updateActivity(activity.id, 'opportunitiesInfluenced', e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {editingActivity !== activity.id && activity.description && (
                <div className="text-sm text-muted-foreground">
                  <p className="line-clamp-2">{activity.description}</p>
                  {activity.impactMetrics && (
                    <p className="mt-1"><strong>Impact:</strong> {activity.impactMetrics}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {data.thoughtLeadershipActivities.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>No thought leadership activities added yet.</p>
            <p className="text-sm">Click "Add Thought Leadership Activity" to get started.</p>
          </div>
        )}

        <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 rounded-lg">
          <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">Thought Leadership Examples</h4>
          <div className="text-sm text-green-800 dark:text-green-200 space-y-1">
            <p><strong>Public Speaking:</strong> Conference presentations, webinars, customer events</p>
            <p><strong>Content Creation:</strong> Technical blogs, whitepapers, solution guides</p>
            <p><strong>Community Engagement:</strong> Open source contributions, GitHub projects</p>
            <p><strong>Customer Panels:</strong> External speaking at customer events, case studies</p>
            <p><strong>Internal Leadership:</strong> SFIDs, immersion days, multi-customer events</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
