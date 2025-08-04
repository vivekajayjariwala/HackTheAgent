import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Edit } from "lucide-react";
import { BodyOfWorkData, CustomerStory } from '@/app/page';

interface CustomerImpactSectionProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
  showStories?: boolean;
}

export function CustomerImpactSection({ data, setData, showStories = false }: CustomerImpactSectionProps) {
  const [editingStory, setEditingStory] = useState<string | null>(null);

  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const addCustomerStory = () => {
    const newStory: CustomerStory = {
      id: Date.now().toString(),
      customerName: '',
      intro: '',
      situation: '',
      taskAction: '',
      result: '',
      customerImpact: '',
      cloudImpact: '',
      opportunities: ''
    };
    updateField('customerStories', [...data.customerStories, newStory]);
    setEditingStory(newStory.id);
  };

  const updateCustomerStory = (id: string, field: keyof CustomerStory, value: string) => {
    const updatedStories = data.customerStories.map(story =>
      story.id === id ? { ...story, [field]: value } : story
    );
    updateField('customerStories', updatedStories);
  };

  const removeCustomerStory = (id: string) => {
    updateField('customerStories', data.customerStories.filter(story => story.id !== id));
  };

  if (showStories) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Customer Impact Stories</CardTitle>
          <CardDescription>
            Include detailed customer stories with quantifiable metrics. Consider CSC, Field, SpecReq, and Immersion Days.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button onClick={addCustomerStory} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Customer Story
          </Button>

          {data.customerStories.map((story, index) => (
            <Card key={story.id} className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Customer {index + 1}</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingStory(editingStory === story.id ? null : story.id)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeCustomerStory(story.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Customer Name</Label>
                  <Input
                    placeholder="Customer name or anonymized identifier"
                    value={story.customerName}
                    onChange={(e) => updateCustomerStory(story.id, 'customerName', e.target.value)}
                  />
                </div>

                {editingStory === story.id && (
                  <>
                    <div className="space-y-2">
                      <Label>Customer Introduction</Label>
                      <Textarea
                        placeholder="Brief introduction about the customer, their business, and context"
                        value={story.intro}
                        onChange={(e) => updateCustomerStory(story.id, 'intro', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Situation</Label>
                      <Textarea
                        placeholder="Describe the customer's challenge, problem, or opportunity"
                        value={story.situation}
                        onChange={(e) => updateCustomerStory(story.id, 'situation', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Task/Action</Label>
                      <Textarea
                        placeholder="What actions did you take? What solutions did you recommend?"
                        value={story.taskAction}
                        onChange={(e) => updateCustomerStory(story.id, 'taskAction', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Result</Label>
                      <Textarea
                        placeholder="What was the outcome? Include specific metrics and achievements"
                        value={story.result}
                        onChange={(e) => updateCustomerStory(story.id, 'result', e.target.value)}
                      />
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Customer Impact</Label>
                        <Textarea
                          placeholder="Business value, cost savings, performance improvements, etc."
                          value={story.customerImpact}
                          onChange={(e) => updateCustomerStory(story.id, 'customerImpact', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Cloud Impact</Label>
                        <Textarea
                          placeholder="Revenue generated, strategic value, service adoption, etc."
                          value={story.cloudImpact}
                          onChange={(e) => updateCustomerStory(story.id, 'cloudImpact', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Consequent Opportunities Created</Label>
                      <Textarea
                        placeholder="List any follow-up opportunities, expansions, or new projects that resulted"
                        value={story.opportunities}
                        onChange={(e) => updateCustomerStory(story.id, 'opportunities', e.target.value)}
                      />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}

          {data.customerStories.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No customer stories added yet.</p>
              <p className="text-sm">Click "Add Customer Story" to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Impact Metrics</CardTitle>
        <CardDescription>
          Quantify your customer engagement and business impact with specific numbers and metrics.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="customerEngagements">Customer Engagements</Label>
            <Input
              id="customerEngagements"
              type="number"
              placeholder="0"
              value={data.customerEngagements || ''}
              onChange={(e) => updateField('customerEngagements', parseInt(e.target.value) || 0)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workloadsLaunched">Workloads Launched</Label>
            <Input
              id="workloadsLaunched"
              type="number"
              placeholder="0"
              value={data.workloadsLaunched || ''}
              onChange={(e) => updateField('workloadsLaunched', parseInt(e.target.value) || 0)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="activitiesLogged">Activities Logged</Label>
            <Input
              id="activitiesLogged"
              type="number"
              placeholder="0"
              value={data.activitiesLogged || ''}
              onChange={(e) => updateField('activitiesLogged', parseInt(e.target.value) || 0)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="architectureReviews">Architecture Reviews</Label>
            <Input
              id="architectureReviews"
              type="number"
              placeholder="0"
              value={data.architectureReviews || ''}
              onChange={(e) => updateField('architectureReviews', parseInt(e.target.value) || 0)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workshopDays">Workshop/Immersion Days</Label>
            <Input
              id="workshopDays"
              type="number"
              placeholder="0"
              value={data.workshopDays || ''}
              onChange={(e) => updateField('workshopDays', parseInt(e.target.value) || 0)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="partnerEngagements">Partner Engagements</Label>
            <Input
              id="partnerEngagements"
              type="number"
              placeholder="0"
              value={data.partnerEngagements || ''}
              onChange={(e) => updateField('partnerEngagements', parseInt(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pipelineValue">Pipeline Value Influenced</Label>
          <Input
            id="pipelineValue"
            placeholder="e.g., $5.2M ARR pipeline influenced"
            value={data.pipelineValue}
            onChange={(e) => updateField('pipelineValue', e.target.value)}
          />
        </div>

        <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-950 rounded-lg">
          <h4 className="font-medium text-amber-900 dark:text-amber-100 mb-2">Metrics Guidelines</h4>
          <div className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
            <p>• Include opportunity IDs and supporting documentation where possible</p>
            <p>• Use specific numbers rather than ranges (e.g., "47 engagements" not "40-50")</p>
            <p>• Consider both direct and influenced pipeline value</p>
            <p>• Include metrics from CSC, Field activities, SpecReq, and Immersion Days</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
