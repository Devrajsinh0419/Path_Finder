import { useToast } from "@/components/ui/use-toast";
import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import FlowLayout from '@/components/FlowLayout';
import { Spinner } from '@/components/AuthFields';

const FieldLabel = ({ htmlFor, required, children }: { htmlFor: string; required?: boolean; children: ReactNode }) => (
  <label htmlFor={htmlFor} className="text-sm font-bold">
    {children}
    {required && <span className="ml-1 text-pen" aria-hidden="true">*</span>}
  </label>
);

const FormSection = ({ numeral, title, children }: { numeral: string; title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-6 border-t-2 border-foreground pt-5">
    <h2 className="text-2xl">
      <span className="mr-2 font-display italic text-pen">{numeral}</span>
      {title}
    </h2>
    {children}
  </section>
);

const InputDetails = () => {
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const userFromStorage = localStorage.getItem("user")
  const parsedUser = userFromStorage ? JSON.parse(userFromStorage) : null
  const prefilledFirstName = location.state?.firstName || parsedUser?.first_name || ""
  const prefilledLastName = location.state?.lastName || parsedUser?.last_name || ""
  const [formData, setFormData] = useState({
    firstName: prefilledFirstName,
    lastName: prefilledLastName,
    enrollmentNo: "",
    collegeName: "",
    semester: "",
    year: "",
    branch: "",
    skills: "",
    selfRating: [5],
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const semesterNumber = formData.semester
        ? parseInt(formData.semester.replace(/\D/g, ''), 10)
        : null

      // Save to the UserProfile model that the modal uses
      await api.post("/accounts/complete-profile/", {
        full_name: `${formData.firstName} ${formData.lastName}`,
        enrollment_no: formData.enrollmentNo,
        college_name: formData.collegeName,
        current_semester: semesterNumber,
      })
      
      await api.post("/academics/student-profile/", {
        full_name: `${formData.firstName} ${formData.lastName}`,
        enrollment_number: formData.enrollmentNo,
        institute_name: formData.collegeName,
        current_semester: semesterNumber,
        interests: formData.skills,
      })
      
      toast({
        title: "Profile Submitted",
        description: "Your profile has been successfully submitted.",
      })
      navigate("/skill-assessment", {
        state: {
          skills: formData.skills,
        },
      })
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your profile.",
        variant: "destructive",
      })
      console.error("Error submitting profile:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <FlowLayout
      eyebrow="Your details"
      title="Complete your profile"
      intro="Help us personalize your learning journey."
      onBack={() => navigate(-1)}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-12 animate-fade-in-up">
        <FormSection numeral="i." title="Personal information">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="details-first-name" required>First name</FieldLabel>
              <Input
                id="details-first-name"
                autoComplete="given-name"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="details-last-name" required>Last name</FieldLabel>
              <Input
                id="details-last-name"
                autoComplete="family-name"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 md:max-w-[calc(50%-0.625rem)]">
            <FieldLabel htmlFor="details-enrollment" required>Enrollment number</FieldLabel>
            <Input
              id="details-enrollment"
              placeholder="e.g., 2303396160001"
              value={formData.enrollmentNo}
              onChange={(e) => setFormData({ ...formData, enrollmentNo: e.target.value })}
              required
            />
          </div>
        </FormSection>

        <FormSection numeral="ii." title="Academic details">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="details-semester">Current semester</FieldLabel>
              <Select
                value={formData.semester}
                onValueChange={(value) => setFormData({ ...formData, semester: value })}
              >
                <SelectTrigger id="details-semester">
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {['1st', '2nd', '3rd', '4th', '5th', '6th'].map((sem) => (
                    <SelectItem key={sem} value={sem}>{sem}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="details-college" required>College / institute name</FieldLabel>
              <Select
                value={formData.collegeName}
                onValueChange={(value) => setFormData({ ...formData, collegeName: value })}
              >
                <SelectTrigger id="details-college">
                  <SelectValue placeholder="Select college" />
                </SelectTrigger>
                <SelectContent>
                  {['Parul University', 'GTU', 'LJ University', 'Other'].map((college) => (
                    <SelectItem key={college} value={college}>{college}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </FormSection>

        <FormSection numeral="iii." title="Skills & interests">
          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="details-skills">Your skills and interests</FieldLabel>
            <Input
              id="details-skills"
              placeholder="e.g., Java, Python, Web Development, AI/ML"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              aria-describedby="details-skills-hint"
            />
            <p id="details-skills-hint" className="text-sm text-muted-foreground">Separate multiple skills with commas</p>
          </div>

          <div className="flex flex-col gap-4 border border-border bg-card p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-sm font-bold">Self-assessment rating</p>
              <p className="font-display text-3xl font-medium leading-none">
                {formData.selfRating[0]}
                <span className="text-base text-muted-foreground"> / 10</span>
              </p>
            </div>
            <p className="text-sm text-muted-foreground">Rate your overall skill level</p>
            <Slider
              value={formData.selfRating}
              onValueChange={(value) => setFormData({ ...formData, selfRating: value })}
              max={10}
              step={1}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Beginner</span>
              <span>Expert</span>
            </div>
          </div>
        </FormSection>

        <div className="flex flex-col gap-3 border-t border-border pt-8 sm:flex-row-reverse sm:justify-start">
          <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
            {loading ? <><Spinner /> Submitting…</> : 'Continue to skill assessment'}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={() => navigate(-1)} className="w-full sm:w-auto">
            Back
          </Button>
        </div>
      </form>
    </FlowLayout>
  );
};

export default InputDetails;
