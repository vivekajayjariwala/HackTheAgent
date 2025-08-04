import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BodyOfWorkData } from '@/app/page';

interface BasicInfoFormProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
}

export function BasicInfoForm({ data, setData }: BasicInfoFormProps) {
  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
        <CardDescription>
          Enter your basic details and select the appropriate template for your body of work.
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

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
          <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Template Guidelines</h4>
          <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <p><strong>Standard:</strong> Focus on customer impact, technical delivery, and growth</p>
            <p><strong>Senior:</strong> Emphasize leadership, mentorship, and strategic initiatives</p>
            <p><strong>Principal:</strong> Highlight thought leadership, innovation, and organizational impact</p>
            <p><strong>Specialist:</strong> Deep technical expertise and domain-specific contributions</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
