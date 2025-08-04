"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { FileUpload, FileUploadDropzone, FileUploadItem, FileUploadItemDelete, FileUploadItemMetadata, FileUploadItemPreview, FileUploadList, FileUploadTrigger } from "@/components/ui/file-upload";
import { Paperclip, Upload, X, Download, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AttachmentManagerProps {
  attachments: string[];
  setAttachments: (attachments: string[]) => void;
  selectedInitiatives: string[];
}

interface AttachmentFile {
  filename: string;
  size: number;
  size_mb: number;
  isDefault?: boolean;
  initiative?: string;
}

export function AttachmentManager({
  attachments,
  setAttachments,
  selectedInitiatives,
}: AttachmentManagerProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<AttachmentFile[]>([]);
  const [defaultAttachments, setDefaultAttachments] = useState<AttachmentFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock loading attachments from API
  useEffect(() => {
    // This would be an API call in a real application
    const mockAttachments: AttachmentFile[] = [
      { filename: "Security_Review_Template.pptx", size: 2500000, size_mb: 2.5 },
      { filename: "Compliance_Checklist.pdf", size: 1200000, size_mb: 1.2 },
      { filename: "Resilience_Assessment.pptx", size: 3100000, size_mb: 3.1 },
      { filename: "Security_Deep_Dive.pptx", size: 4200000, size_mb: 4.2 },
      { filename: "Threat_Model_Template.xlsx", size: 980000, size_mb: 0.98 },
      { filename: "Cost_Optimization_Report.pptx", size: 2800000, size_mb: 2.8 },
      { filename: "Savings_Calculator.xlsx", size: 1500000, size_mb: 1.5 },
    ];

    // Mock default attachments for initiatives
    const mockDefaultAttachments: Record<string, string[]> = {
      "Security & Compliance Visibility Review": ["Security_Review_Template.pptx", "Compliance_Checklist.pdf"],
      "ReSCo - Resilience": ["Resilience_Assessment.pptx"],
      "ReSCo - Security": ["Security_Deep_Dive.pptx", "Threat_Model_Template.xlsx"],
      "ReSCo - Cost Optimization": ["Cost_Optimization_Report.pptx", "Savings_Calculator.xlsx"],
    };

    setTimeout(() => {
      setUploadedFiles(mockAttachments);
      
      // Update default attachments based on selected initiatives
      updateDefaultAttachments(selectedInitiatives, mockDefaultAttachments, mockAttachments);
      
      setIsLoading(false);
    }, 500);
  }, []);

  // Update default attachments when selected initiatives change
  useEffect(() => {
    // This would be an API call in a real application
    const mockDefaultAttachments: Record<string, string[]> = {
      "Security & Compliance Visibility Review": ["Security_Review_Template.pptx", "Compliance_Checklist.pdf"],
      "ReSCo - Resilience": ["Resilience_Assessment.pptx"],
      "ReSCo - Security": ["Security_Deep_Dive.pptx", "Threat_Model_Template.xlsx"],
      "ReSCo - Cost Optimization": ["Cost_Optimization_Report.pptx", "Savings_Calculator.xlsx"],
    };

    updateDefaultAttachments(selectedInitiatives, mockDefaultAttachments, uploadedFiles);
  }, [selectedInitiatives, uploadedFiles]);

  const updateDefaultAttachments = (
    initiatives: string[],
    defaultMap: Record<string, string[]>,
    availableFiles: AttachmentFile[]
  ) => {
    const defaultFiles: AttachmentFile[] = [];
    const attachmentNames: string[] = [];

    initiatives.forEach(initiative => {
      const files = defaultMap[initiative] || [];
      files.forEach(filename => {
        const file = availableFiles.find(f => f.filename === filename);
        if (file && !defaultFiles.some(f => f.filename === filename)) {
          defaultFiles.push({
            ...file,
            isDefault: true,
            initiative: initiative
          });
          attachmentNames.push(filename);
        }
      });
    });

    setDefaultAttachments(defaultFiles);
    setAttachments(attachmentNames);
  };

  const onFileReject = (file: File, message: string) => {
    toast(message, {
      description: `"${
        file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name
      }" has been rejected`,
    });
  };

  const handleUpload = async (
    files: File[],
    { onProgress, onSuccess, onError }: any
  ) => {
    for (const file of files) {
      try {
        // Simulate upload progress
        onProgress(file, 0);
        
        // Mock API upload
        await new Promise(resolve => {
          let progress = 0;
          const interval = setInterval(() => {
            progress += 10;
            onProgress(file, progress);
            if (progress >= 100) {
              clearInterval(interval);
              resolve(true);
            }
          }, 200);
        });
        
        // Add to uploaded files
        const newFile: AttachmentFile = {
          filename: file.name,
          size: file.size,
          size_mb: Number((file.size / (1024 * 1024)).toFixed(2))
        };
        
        setUploadedFiles(prev => [...prev, newFile]);
        setAttachments(prev => [...prev, file.name]);
        
        onSuccess(file);
        toast.success(`${file.name} uploaded successfully`);
      } catch (error) {
        onError(file, new Error("Upload failed"));
        toast.error(`Failed to upload ${file.name}`);
      }
    }
  };

  const handleRemoveAttachment = (filename: string) => {
    setAttachments(prev => prev.filter(name => name !== filename));
    toast.info(`${filename} removed from attachments`);
  };

  const handleDownloadAttachment = (filename: string) => {
    // In a real app, this would download the file
    toast.info(`Downloading ${filename}...`);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="text-sm font-medium">Default Attachments</div>
        {isLoading ? (
          <div className="flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : defaultAttachments.length > 0 ? (
          <ScrollArea className="h-[120px] w-full rounded-md border p-2">
            {defaultAttachments.map((file) => (
              <div
                key={file.filename}
                className="flex items-center justify-between py-2 px-1 hover:bg-accent rounded-md"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm">{file.filename}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      {file.size_mb} MB
                      {file.initiative && (
                        <Badge variant="outline" className="ml-2 text-xs py-0">
                          {file.initiative}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleDownloadAttachment(file.filename)}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 hover:text-destructive"
                    onClick={() => handleRemoveAttachment(file.filename)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </ScrollArea>
        ) : (
          <div className="text-sm text-muted-foreground p-2 border rounded-md">
            No default attachments for selected initiatives
          </div>
        )}
      </div>

      <Separator className="my-2" />

      <div className="flex flex-col gap-2">
        <div className="text-sm font-medium">Upload Custom Attachments</div>
        <FileUpload
          maxFiles={5}
          maxSize={10 * 1024 * 1024}
          value={files}
          onValueChange={setFiles}
          onFileReject={onFileReject}
          onUpload={handleUpload}
          multiple
        >
          <FileUploadDropzone>
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center justify-center rounded-full border p-2.5">
                <Upload className="size-6 text-muted-foreground" />
              </div>
              <p className="font-medium text-sm">Drag & drop files here</p>
              <p className="text-muted-foreground text-xs">
                Or click to browse (max 5 files, up to 10MB each)
              </p>
            </div>
            <FileUploadTrigger asChild>
              <Button variant="outline" size="sm" className="mt-2 w-fit">
                Browse files
              </Button>
            </FileUploadTrigger>
          </FileUploadDropzone>
          <FileUploadList>
            {files.map((file, index) => (
              <FileUploadItem key={index} value={file}>
                <FileUploadItemPreview />
                <FileUploadItemMetadata />
                <FileUploadItemDelete asChild>
                  <Button variant="ghost" size="icon" className="size-7">
                    <X />
                  </Button>
                </FileUploadItemDelete>
              </FileUploadItem>
            ))}
          </FileUploadList>
        </FileUpload>
      </div>

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          <div className="text-sm font-medium w-full">Selected Attachments:</div>
          {attachments.map((name) => (
            <Badge key={name} variant="secondary" className="flex items-center gap-1">
              <Paperclip className="h-3 w-3" />
              {name}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
