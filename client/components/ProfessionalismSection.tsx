import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, X } from "lucide-react";
import { BodyOfWorkData } from '@/app/page';

interface ProfessionalismSectionProps {
  data: BodyOfWorkData;
  setData: React.Dispatch<React.SetStateAction<BodyOfWorkData>>;
}

export function ProfessionalismSection({ data, setData }: ProfessionalismSectionProps) {
  const [newCertification, setNewCertification] = useState('');

  const updateField = (field: keyof BodyOfWorkData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const addCertification = () => {
    if (newCertification.trim()) {
      updateField('certificationsHeld', [...data.certificationsHeld, newCertification.trim()]);
      setNewCertification('');
    }
  };

  const removeCertification = (index: number) => {
    updateField('certificationsHeld', data.certificationsHeld.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Continuous Professionalism</CardTitle>
        <CardDescription>
          Document your ongoing professional development, certifications, and participation in cloud programs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>Certifications Currently Held</Label>
          <div className="flex gap-2 mt-2">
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
          <div className="flex flex-wrap gap-2 mt-2">
            {data.certificationsHeld.map((cert, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {cert}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => removeCertification(index)}
                />
              </Badge>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Include all current cloud certifications and relevant third-party certifications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="mbrEntries">MBR Entries Count</Label>
            <Input
              id="mbrEntries"
              type="number"
              placeholder="0"
              value={data.mbrEntries || ''}
              onChange={(e) => updateField('mbrEntries', parseInt(e.target.value) || 0)}
            />
            <p className="text-xs text-muted-foreground">
              Total number of Monthly Business Review entries submitted.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tfcParticipation">TFC Participation Status</Label>
            <Select value={data.tfcParticipation} onValueChange={(value) => updateField('tfcParticipation', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select TFC status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active Participant</SelectItem>
                <SelectItem value="occasional">Occasional Participant</SelectItem>
                <SelectItem value="not-participating">Not Participating</SelectItem>
                <SelectItem value="n/a">N/A</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Your participation level in Technical Field Community activities.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="speakerStatus">Speaker Status Level</Label>
          <Select value={data.speakerStatus} onValueChange={(value) => updateField('speakerStatus', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select speaker status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No Speaker Status</SelectItem>
              <SelectItem value="emerging">Emerging Speaker</SelectItem>
              <SelectItem value="established">Established Speaker</SelectItem>
              <SelectItem value="expert">Expert Speaker</SelectItem>
              <SelectItem value="thought-leader">Thought Leader</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Your current cloud speaker bureau status or equivalent speaking recognition.
          </p>
        </div>

        <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-950 rounded-lg">
          <h4 className="font-medium text-indigo-900 dark:text-indigo-100 mb-2">Professionalism Guidelines</h4>
          <div className="text-sm text-indigo-800 dark:text-indigo-200 space-y-1">
            <p><strong>Certifications:</strong> Keep current with role-relevant certifications</p>
            <p><strong>MBR Entries:</strong> Regular participation shows engagement and accountability</p>
            <p><strong>TFC Participation:</strong> Active community involvement demonstrates leadership</p>
            <p><strong>Speaker Status:</strong> Recognition of your expertise and communication skills</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
