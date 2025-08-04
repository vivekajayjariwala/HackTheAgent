import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Calendar } from "lucide-react";
import { BodyOfWorkData, Goal } from '@/app/page';

interface GoalsSectionProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
}

export function GoalsSection({ data, setData }: GoalsSectionProps) {
  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const addTechnicalGoal = () => {
    const newGoal: Goal = {
      id: Date.now().toString(),
      goal: '',
      dueDate: ''
    };
    updateField('technicalGoals', [...data.technicalGoals, newGoal]);
  };

  const addCareerGoal = () => {
    const newGoal: Goal = {
      id: Date.now().toString(),
      goal: '',
      dueDate: ''
    };
    updateField('careerGoals', [...data.careerGoals, newGoal]);
  };

  const updateTechnicalGoal = (id: string, field: keyof Goal, value: string) => {
    const updatedGoals = data.technicalGoals.map(goal =>
      goal.id === id ? { ...goal, [field]: value } : goal
    );
    updateField('technicalGoals', updatedGoals);
  };

  const updateCareerGoal = (id: string, field: keyof Goal, value: string) => {
    const updatedGoals = data.careerGoals.map(goal =>
      goal.id === id ? { ...goal, [field]: value } : goal
    );
    updateField('careerGoals', updatedGoals);
  };

  const removeTechnicalGoal = (id: string) => {
    updateField('technicalGoals', data.technicalGoals.filter(goal => goal.id !== id));
  };

  const removeCareerGoal = (id: string) => {
    updateField('careerGoals', data.careerGoals.filter(goal => goal.id !== id));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {data.year} - Forward Looking Goals
          </CardTitle>
          <CardDescription>
            Set specific, measurable goals for your technical and career development in the coming year.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Technical Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Technical Goals</CardTitle>
          <CardDescription>
            Define your technical learning objectives, certifications, and skill development goals.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={addTechnicalGoal} className="w-full" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Technical Goal
          </Button>

          {data.technicalGoals.map((goal, index) => (
            <Card key={goal.id} className="border-l-4 border-l-blue-500">
              <CardContent className="pt-4">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-medium">Technical Goal {index + 1}</h4>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeTechnicalGoal(goal.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <Label>Goal Description</Label>
                    <Input
                      placeholder="e.g., Achieve Cloud Machine Learning Specialty certification"
                      value={goal.goal}
                      onChange={(e) => updateTechnicalGoal(goal.id, 'goal', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Target Date</Label>
                    <Input
                      type="date"
                      value={goal.dueDate}
                      onChange={(e) => updateTechnicalGoal(goal.id, 'dueDate', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {data.technicalGoals.length === 0 && (
            <div className="text-center py-6 text-muted-foreground">
              <p>No technical goals set yet.</p>
              <p className="text-sm">Click "Add Technical Goal" to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Career Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Career Goals</CardTitle>
          <CardDescription>
            Define your career development objectives, leadership goals, and professional growth targets.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={addCareerGoal} className="w-full" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Career Goal
          </Button>

          {data.careerGoals.map((goal, index) => (
            <Card key={goal.id} className="border-l-4 border-l-green-500">
              <CardContent className="pt-4">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-medium">Career Goal {index + 1}</h4>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeCareerGoal(goal.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <Label>Goal Description</Label>
                    <Input
                      placeholder="e.g., Lead a cross-functional strategic initiative"
                      value={goal.goal}
                      onChange={(e) => updateCareerGoal(goal.id, 'goal', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Target Date</Label>
                    <Input
                      type="date"
                      value={goal.dueDate}
                      onChange={(e) => updateCareerGoal(goal.id, 'dueDate', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {data.careerGoals.length === 0 && (
            <div className="text-center py-6 text-muted-foreground">
              <p>No career goals set yet.</p>
              <p className="text-sm">Click "Add Career Goal" to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="p-4 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950 dark:to-green-950 rounded-lg">
        <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">SMART Goals Framework</h4>
        <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
          <p><strong>Specific:</strong> Clearly define what you want to achieve</p>
          <p><strong>Measurable:</strong> Include metrics or criteria for success</p>
          <p><strong>Achievable:</strong> Set realistic and attainable goals</p>
          <p><strong>Relevant:</strong> Align with your role and career aspirations</p>
          <p><strong>Time-bound:</strong> Set specific deadlines and milestones</p>
        </div>
      </div>
    </div>
  );
}
