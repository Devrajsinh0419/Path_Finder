import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import SectionHeading from "./SectionHeading";

const faqs = [
  {
    question: "How does PathFinder work?",
    answer: "PathFinder analyzes your academic progress, tracks your marks across semesters, and recommends suitable career domains based on your technical strengths and interests."
  },
  {
    question: "Is my data secure?",
    answer: "Yes, absolutely. All student records and academic performance data are stored securely and protected with strict privacy standards."
  },
  {
    question: "Can I update my marks later?",
    answer: "Yes, you can edit and update your academic marks at any time through your dashboard to refine your recommendations as you progress through semesters."
  },
  {
    question: "Who can use PathFinder?",
    answer: "Any diploma student looking for semester progress insights, strength analyses, and clear, structured career guidance is welcome to use the platform."
  }
];

const FAQSection = () => {
  return (
    <div className="border-b border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-[1fr_1.4fr] lg:px-12">
        <SectionHeading
          eyebrow="Questions"
          title={<>Frequently asked <span className="gradient-text">questions</span></>}
          intro="Have questions about how PathFinder works? We've got answers."
        />

        <Accordion type="single" collapsible className="w-full border-t-2 border-foreground">
          {faqs.map((faq, idx) => (
            <AccordionItem key={faq.question} value={`item-${idx}`} className="border-b border-border">
              <AccordionTrigger className="py-5 text-left font-display text-xl font-medium hover:no-underline hover:text-pen">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-base text-secondary-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
};

export default FAQSection;
