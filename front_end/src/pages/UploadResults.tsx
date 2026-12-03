import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import api from '@/lib/api';
import FlowLayout from '@/components/FlowLayout';
import { Spinner } from '@/components/AuthFields';

export function UploadResults() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<{ [key: number]: File | null }>({
    1: null,
    2: null,
    3: null,
    4: null,
    5: null,
    6: null,
  });
  const [loading, setLoading] = useState(false);

  const handleFileChange = (semester: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      if (selectedFile.type !== 'application/pdf') {
        toast({
          title: 'Invalid file type',
          description: 'Please upload a PDF file',
          variant: 'destructive',
        });
        return;
      }
      
      setFiles(prev => ({ ...prev, [semester]: selectedFile }));
    }
  };

  const removeFile = (semester: number) => {
    setFiles(prev => ({ ...prev, [semester]: null }));
  };

  const handleUpload = async () => {
    // Check if at least one file is selected
    const hasFiles = Object.values(files).some(file => file !== null);
    
    if (!hasFiles) {
      toast({
        title: 'No files selected',
        description: 'Please select at least one PDF file to upload',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      
      // Append all selected files
      Object.entries(files).forEach(([semester, file]) => {
        if (file) {
          formData.append(`semester_${semester}`, file);
        }
      });

      const response = await api.post('/academics/upload-result-pdf/', formData);

      toast({
        title: 'Success!',
        description: response.data.message,
      });

      // Redirect to dashboard
      navigate('/dashboard');

    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error.response?.data?.error || 'Failed to process PDFs',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const semesterNames = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];

  return (
    <FlowLayout
      eyebrow="Grade sheets"
      title="Upload your grade sheets"
      intro="Upload grade sheets for each semester. You can skip semesters you don't have yet."
      onBack={() => navigate(-1)}
    >
      <ol className="flex flex-col border-t-2 border-foreground animate-fade-in-up">
        {[1, 2, 3, 4, 5, 6].map((sem) => {
          const file = files[sem];
          const inputId = `grade-sheet-${sem}`;
          return (
            <li key={sem} className="grid grid-cols-1 items-center gap-3 border-b border-border py-4 sm:grid-cols-[12rem_1fr]">
              <span className="font-display text-xl">{semesterNames[sem - 1]} semester</span>

              {!file ? (
                <div className="flex items-center gap-4">
                  <input
                    id={inputId}
                    type="file"
                    accept=".pdf"
                    onChange={(e) => handleFileChange(sem, e)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={inputId}
                    className="inline-flex h-10 cursor-pointer items-center rounded-full border border-foreground/25 bg-card px-5 text-sm font-bold transition-colors hover:border-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
                  >
                    Choose PDF
                    <span className="sr-only"> for the {semesterNames[sem - 1].toLowerCase()} semester</span>
                  </label>
                  <span className="text-sm text-muted-foreground">No file chosen</span>
                </div>
              ) : (
                <div className="flex min-w-0 items-center gap-4">
                  <span className="min-w-0 truncate font-bold">{file.name}</span>
                  <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                    {(file.size / 1024).toFixed(2)} KB
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(sem)}
                    className="ml-auto shrink-0 text-sm font-bold text-pen underline-offset-4 hover:underline"
                  >
                    Remove<span className="sr-only"> {semesterNames[sem - 1].toLowerCase()} semester file</span>
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <p className="border-l-2 border-pen pl-4 text-secondary-foreground">
        <strong className="text-foreground">Tip:</strong> You can upload results for any semesters you've completed.
        The analysis will be based on the data you provide.
      </p>

      <div className="flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:flex-wrap">
        <Button
          onClick={handleUpload}
          disabled={loading || !Object.values(files).some((f) => f !== null)}
          size="lg"
          className="w-full sm:w-auto"
        >
          {loading ? <><Spinner /> Processing…</> : 'Upload & analyze'}
        </Button>
        <Button onClick={() => navigate('/manual-marks-entry')} variant="outline" size="lg" className="w-full sm:w-auto">
          Enter marks manually
        </Button>
        <Button onClick={() => navigate('/dashboard')} variant="ghost" size="lg" className="w-full sm:ml-auto sm:w-auto">
          Skip for now
        </Button>
      </div>
    </FlowLayout>
  );
}
