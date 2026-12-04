import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import api from '@/lib/api';
import FlowLayout from '@/components/FlowLayout';
import { Spinner } from '@/components/AuthFields';
import { PenTick } from '@/components/PenMarks';

interface SubjectGrade {
  subject: string;
  grade: string;
  marks: number;
}

interface SemesterData {
  [semester: number]: SubjectGrade[];
}

const SEMESTER_SUBJECTS = {
  1: [
    'Environmental Science',
    'Programming in C - I',
    'Programming in C Lab - I',
    'Basics of Web Development',
    'Basics of Web Development - Lab',
    'Fundamentals of Electrical and Electronics Engineering',
    'Fundamentals of Electrical and Electronics Engineering Lab',
    'Mathematics - I',
    'Communication Skills - I',
  ],
  2: [
    'Programming in C - II',
    'Programing in C Lab - II',
    'Python Programming',
    'Python Programming Lab',
    'Computer Workshop Lab',
    'Mathematics-II',
    'Basic Physics Lab',
    'Basic Physics',
    'Communication Skills - II',
  ],
  3: [
    'Entrepreneurship and Start-ups',
    'Data Structures',
    'Data Structures Lab',
    'Operating Systems',
    'Operating Systems Lab',
    'Introduction to DBMS',
    'Introduction to DBMS Lab',
    'Object Oriented Programming with C++',
    'Object Oriented Programming with C++ Lab',
    'Computer Organization & Architecture',
    'Professional Communication and Critical Thinking',
  ],
  4: [
    'Essence of Indian Knowledge and Tradition',
    'Computer Networks',
    'Computer Networks Lab',
    'Software Engineering',
    'Java Programming',
    'Java Programming Lab',
    'Algorithms',
    'Minor Project',
    'Web Development Using PHP',
    'Web Development Using PHP - Lab',
    'Employability Skills',
  ],
  5: [
    'Information Security',
    'Information Security Lab',
    'Summer Internship',
    'Major Project - I',
    '.Net Programming with C#',
    '.Net Programming with C# Lab',
    'Internet of Things (IoT)',
    'Internet of Things (IoT) Lab',
    'Data Mining',
    'Data Mining Lab',
  ],
  6: [
    'Indian Constitution',
    'Digital Marketing',
    'Digital Marketing Lab',
    'Mobile Application Development',
    'Mobile Application Development Lab',
    'Advance Database Management',
    'Advance Database Management Lab',
    'Artificial Intelligence and Machine Learning',
    'Artificial Intelligence and Machine Learning Lab',
  ],
};

const GRADES = [
  { value: 'O', label: 'O - Outstanding (90-100)', marks: 95 },
  { value: 'A+', label: 'A+ - Excellent (80-89)', marks: 85 },
  { value: 'A', label: 'A - Very Good (70-79)', marks: 75 },
  { value: 'B+', label: 'B+ - Good (60-69)', marks: 65 },
  { value: 'B', label: 'B - Above Average (50-59)', marks: 55 },
  { value: 'P', label: 'P - Pass (40-49)', marks: 45 },
  { value: 'F', label: 'F - Fail (<40)', marks: 30 },
];

const getMarksFromGrade = (grade: string): number => {
  const gradeObj = GRADES.find(g => g.value === grade);
  return gradeObj?.marks || 0;
};

/** Grades are written in ink; a fail is marked in red pen. */
const gradeTextClass = (grade: string): string => (grade === 'F' ? 'text-pen' : 'text-foreground');

export function ManualMarksEntry() {
  const navigate = useNavigate();
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
  const [allSemesterData, setAllSemesterData] = useState<SemesterData>({});
  const [loading, setLoading] = useState(false);

  const initializeSemester = (sem: number) => {
    if (!allSemesterData[sem]) {
      const subjects = SEMESTER_SUBJECTS[sem as keyof typeof SEMESTER_SUBJECTS];
      return subjects.map(subject => ({
        subject,
        grade: '',
        marks: 0
      }));
    }
    return allSemesterData[sem];
  };

  const getCurrentSemesterData = () => {
    return initializeSemester(selectedSemester);
  };

  const handleSemesterChange = (semester: string) => {
    const sem = parseInt(semester);
    
    if (!allSemesterData[sem]) {
      const subjects = SEMESTER_SUBJECTS[sem as keyof typeof SEMESTER_SUBJECTS];
      setAllSemesterData({
        ...allSemesterData,
        [sem]: subjects.map(subject => ({
          subject,
          grade: '',
          marks: 0
        }))
      });
    }
    
    setSelectedSemester(sem);
  };

  const handleGradeChange = (index: number, grade: string) => {
    const currentData = getCurrentSemesterData();
    const newData = [...currentData];
    newData[index].grade = grade;
    newData[index].marks = getMarksFromGrade(grade);
    
    setAllSemesterData({
      ...allSemesterData,
      [selectedSemester]: newData
    });
  };

  const handleSubmit = async () => {
    const hasAnyGrades = Object.values(allSemesterData).some(semData => 
      semData.some(sg => sg.grade !== '')
    );
    
    if (!hasAnyGrades) {
      toast({
        title: 'No Grades Selected',
        description: 'Please select grades for at least one subject',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const semestersToSubmit = Object.entries(allSemesterData).filter(([_, semData]) => 
        semData.some(sg => sg.grade !== '')
      );

      for (const [semester, semData] of semestersToSubmit) {
        const validSubjects = semData.filter(sg => sg.grade !== '');
        
        if (validSubjects.length > 0) {
          await api.post('/academics/manual-marks/', {
            semester: parseInt(semester),
            subjects: validSubjects.map(sg => ({
              subject: sg.subject,
              marks: sg.marks,
              grade: sg.grade
            }))
          });
        }
      }

      toast({
        title: 'Success!',
        description: `Grades for ${semestersToSubmit.length} semester(s) saved successfully`,
      });

      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error saving grades:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to save grades',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateSGPA = (semData: SubjectGrade[]) => {
    const validGrades = semData.filter(sg => sg.grade !== '');
    if (validGrades.length === 0) return 0;
    
    const totalMarks = validGrades.reduce((sum, sg) => sum + sg.marks, 0);
    const avgMarks = totalMarks / validGrades.length;
    return ((avgMarks / 100) * 10).toFixed(2);
  };

  const getSemesterProgress = (sem: number) => {
    const semData = allSemesterData[sem];
    if (!semData) {
      const total = SEMESTER_SUBJECTS[sem as keyof typeof SEMESTER_SUBJECTS].length;
      return { filled: 0, total, percentage: 0 };
    }
    
    const filled = semData.filter(sg => sg.grade !== '').length;
    const total = semData.length;
    const percentage = (filled / total) * 100;
    
    return { filled, total, percentage };
  };

  const currentSemesterData = getCurrentSemesterData();

  const nothingToSave = Object.values(allSemesterData).every((semData) => !semData.some((sg) => sg.grade !== ''));
  const filledCount = currentSemesterData.filter((sg) => sg.grade !== '').length;

  const saveButton = (className: string) => (
    <Button onClick={handleSubmit} disabled={loading || nothingToSave} size="lg" className={className}>
      {loading ? <><Spinner /> Saving…</> : 'Save all grades'}
    </Button>
  );

  return (
    <FlowLayout
      wide
      eyebrow="Manual entry"
      title="Manual grade entry"
      intro="Select grades for each subject. You can fill multiple semesters before saving."
      onBack={() => navigate('/upload-results')}
      backLabel="Back to upload"
    >
      <div className="grid grid-cols-1 gap-10 pb-24 lg:grid-cols-[15rem_1fr] lg:pb-0">
        {/* Semester picker: select on phones, list on desktop */}
        <div className="flex flex-col gap-1.5 lg:hidden">
          <label htmlFor="manual-semester" className="text-sm font-bold">Semester</label>
          <Select value={selectedSemester.toString()} onValueChange={handleSemesterChange}>
            <SelectTrigger id="manual-semester">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5, 6].map((sem) => {
                const progress = getSemesterProgress(sem);
                return (
                  <SelectItem key={sem} value={sem.toString()}>
                    Semester {sem}
                    {progress.filled > 0 && (
                      <span className="text-muted-foreground"> ({progress.filled}/{progress.total})</span>
                    )}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-6 flex flex-col gap-6">
            <nav aria-label="Semesters" className="flex flex-col border-t-2 border-foreground">
              {[1, 2, 3, 4, 5, 6].map((sem) => {
                const progress = getSemesterProgress(sem);
                const isCurrent = selectedSemester === sem;
                return (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => handleSemesterChange(sem.toString())}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`flex items-center justify-between gap-3 border-b border-border py-3 pl-3 text-left transition-colors ${
                      isCurrent ? 'border-l-2 border-l-foreground bg-card font-bold' : 'hover:bg-card'
                    }`}
                  >
                    <span className="flex flex-col">
                      <span>Semester {sem}</span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {progress.filled}/{progress.total} subjects
                      </span>
                    </span>
                    {progress.filled > 0 && <PenTick className="mr-2 h-4 w-4" />}
                  </button>
                );
              })}
            </nav>
            {saveButton('w-full')}
          </div>
        </aside>

        <section className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-3xl leading-tight">Semester {selectedSemester} subjects</h2>
              <p className="text-sm text-muted-foreground">
                {filledCount} of {currentSemesterData.length} subjects filled
              </p>
            </div>
            <dl className="flex flex-col items-end">
              <dt className="text-sm font-bold text-muted-foreground">SGPA</dt>
              <dd className="font-display text-4xl font-medium leading-tight tabular-nums">
                {calculateSGPA(currentSemesterData)}
              </dd>
            </dl>
          </div>

          <ol className="flex flex-col border-t-2 border-foreground">
            {currentSemesterData.map((sg, index) => (
              <li
                key={sg.subject}
                className="grid grid-cols-1 items-center gap-3 border-b border-border py-4 sm:grid-cols-[1fr_15rem_6.5rem] sm:gap-5"
              >
                <span className="font-bold">{sg.subject}</span>
                <Select value={sg.grade} onValueChange={(grade) => handleGradeChange(index, grade)}>
                  <SelectTrigger aria-label={`Grade for ${sg.subject}`}>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.map((grade) => (
                      <SelectItem key={grade.value} value={grade.value}>
                        {grade.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="flex items-baseline gap-2 sm:justify-end" aria-live="polite">
                  {sg.grade && (
                    <>
                      <span className={`font-display text-2xl font-semibold leading-none ${gradeTextClass(sg.grade)}`}>
                        {sg.grade}
                      </span>
                      <span className="text-sm tabular-nums text-muted-foreground">{sg.marks} marks</span>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ol>

          <div className="flex flex-col gap-3">
            <h3 className="font-sans text-sm font-bold tracking-normal text-muted-foreground">Grade scale reference</h3>
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              {GRADES.map((grade) => (
                <div key={grade.value} className="flex items-baseline gap-2">
                  <dt className={`font-display text-xl font-semibold ${gradeTextClass(grade.value)}`}>{grade.value}</dt>
                  <dd className="text-sm text-muted-foreground">{grade.marks} marks</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>

      {/* Save bar on phones and tablets */}
      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 p-4 backdrop-blur lg:hidden">
        {saveButton('w-full')}
      </div>
    </FlowLayout>
  );
}
