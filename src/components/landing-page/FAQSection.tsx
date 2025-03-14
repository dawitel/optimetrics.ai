import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

export default function FAQSection() {
  const faqs = [
    {
      question: "What is OptimetricsAI?",
      answer:
        "OptimetricsAI is an AI-powered tool that provides personalized analysis and reports for your marketing site’s sales performance.",
    },
    {
      question: "How does the free trial work?",
      answer:
        "The free trial gives you access to basic features for 14 days. No credit card required—just sign up and start analyzing!",
    },
    {
      question: "Can I integrate it with my existing tools?",
      answer:
        "Yes, OptimetricsAI offers API access and integrations with popular marketing platforms. Check our docs for details.",
    },
    {
      question: "What kind of support do you offer?",
      answer:
        "We provide 24/7 email support, plus live chat and priority assistance for premium plans.",
    },
  ];

  return (
    <section className="mt-32 px-4">
      <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 dark:text-gray-100">
        Frequently Asked Questions
      </h2>
      <p className="mt-2 max-w-lg mx-auto text-center text-muted-foreground">
        Got questions? We’ve got answers.
      </p>
      <div className="mt-10 max-w-3xl mx-auto">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, idx) => (
            <AccordionItem
              key={idx}
              value={`item-${idx}`}
              className="border-gray-200 dark:border-gray-700"
            >
              <AccordionTrigger className="text-left text-gray-800 dark:text-gray-100 hover:text-orange-500 dark:hover:text-orange-400">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 dark:text-gray-300">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
