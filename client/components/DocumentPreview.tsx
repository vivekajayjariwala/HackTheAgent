import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { FileText, User, Calendar, Award, Target } from "lucide-react";
import { BodyOfWorkData } from '@/app/page';

interface DocumentPreviewProps {
  data: BodyOfWorkData;
}

export function DocumentPreview({ data }: DocumentPreviewProps) {
  const completionPercentage = calculateCompletionPercentage(data);
  
  return (
    <Card className="h-[600px]">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          <CardTitle className="text-lg">Document Preview</CardTitle>
        </div>
        <CardDescription>
          Live preview of your body of work document
        </CardDescription>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <span className="text-sm font-medium">{completionPercentage}%</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[500px] px-6">
          <div className="space-y-6 pb-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold">
                {data.fullName || '[Full Name]'}
              </h1>
              <h2 className="text-lg text-muted-foreground">
                {data.bodyOfWork || '[Body of Work Title]'}
              </h2>
              <div className="flex justify-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {data.year}
                </span>
                <span className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  {data.template}
                </span>
              </div>
            </div>

            <Separator />

            {/* Summary */}
            <section>
              <h3 className="font-semibold mb-2">Summary</h3>
              <p className="text-sm text-muted-foreground">
                {data.summary || 'No summary provided yet...'}
              </p>
              {data.totalOpportunityValue && (
                <p className="text-sm mt-2">
                  <strong>Total Opportunity Value:</strong> {data.totalOpportunityValue}
                </p>
              )}
              {data.certifications.length > 0 && (
                <div className="mt-2">
                  <strong className="text-sm">Certifications:</strong>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {data.certifications.map((cert, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Customer Impact Metrics */}
            <section>
              <h3 className="font-semibold mb-2">Customer Impact Metrics</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>Customer Engagements: <strong>{data.customerEngagements}</strong></div>
                <div>Workloads Launched: <strong>{data.workloadsLaunched}</strong></div>
                <div>Architecture Reviews: <strong>{data.architectureReviews}</strong></div>
                <div>Workshop Days: <strong>{data.workshopDays}</strong></div>
              </div>
              {data.pipelineValue && (
                <p className="text-sm mt-2">
                  <strong>Pipeline Value:</strong> {data.pipelineValue}
                </p>
              )}
            </section>

            {/* Customer Stories */}
            {data.customerStories.length > 0 && (
              <section>
                <h3 className="font-semibold mb-2">Customer Impact Stories</h3>
                <div className="space-y-2">
                  {data.customerStories.map((story, index) => (
                    <div key={story.id} className="border-l-2 border-blue-500 pl-3">
                      <h4 className="font-medium text-sm">
                        {story.customerName || `Customer ${index + 1}`}
                      </h4>
                      {story.situation && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {story.situation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Thought Leadership */}
            {data.thoughtLeadershipActivities.length > 0 && (
              <section>
                <h3 className="font-semibold mb-2">Thought Leadership</h3>
                <div className="space-y-2">
                  {data.thoughtLeadershipActivities.map((activity, index) => (
                    <div key={activity.id} className="border-l-2 border-green-500 pl-3">
                      <p className="text-xs line-clamp-2">
                        {activity.description || `Activity ${index + 1}`}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Goals */}
            {(data.technicalGoals.length > 0 || data.careerGoals.length > 0) && (
              <section>
                <h3 className="font-semibold mb-2 flex items-center gap-1">
                  <Target className="h-4 w-4" />
                  {data.year} Goals
                </h3>
                {data.technicalGoals.length > 0 && (
                  <div className="mb-2">
                    <h4 className="text-sm font-medium">Technical Goals</h4>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      {data.technicalGoals.map((goal, index) => (
                        <li key={goal.id}>
                          {index + 1}. {goal.goal || 'Goal not specified'}
                          {goal.dueDate && ` (${goal.dueDate})`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {data.careerGoals.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium">Career Goals</h4>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      {data.careerGoals.map((goal, index) => (
                        <li key={goal.id}>
                          {index + 1}. {goal.goal || 'Goal not specified'}
                          {goal.dueDate && ` (${goal.dueDate})`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* Awards */}
            {data.excellenceAwards.length > 0 && (
              <section>
                <h3 className="font-semibold mb-2 flex items-center gap-1">
                  <Award className="h-4 w-4" />
                  Excellence Awards
                </h3>
                <div className="flex flex-wrap gap-1">
                  {data.excellenceAwards.map((award, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {award}
                    </Badge>
                  ))}
                </div>
              </section>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function calculateCompletionPercentage(data: BodyOfWorkData): number {
  const fields = [
    data.fullName,
    data.bodyOfWork,
    data.year,
    data.template,
    data.summary,
    data.totalOpportunityValue,
    data.pipelineValue,
    data.customerStories.length > 0,
    data.thoughtLeadershipActivities.length > 0,
    data.mentorshipActivities,
    data.certificationsHeld.length > 0,
    data.technicalGoals.length > 0,
    data.careerGoals.length > 0
  ];

  const completedFields = fields.filter(field => {
    if (typeof field === 'boolean') return field;
    if (typeof field === 'string') return field.trim().length > 0;
    if (typeof field === 'number') return field > 0;
    return false;
  }).length;

  return Math.round((completedFields / fields.length) * 100);
}
