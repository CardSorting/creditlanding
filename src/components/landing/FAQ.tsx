import { useState } from "react";

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "How long does it take to receive my cards?",
      answer: "Standard shipping takes 5-7 business days. Express shipping (2-3 days) is available for an additional fee. International orders typically take 10-14 business days."
    },
    {
      question: "What card issuers do you support?",
      answer: "We support all major issuers including Visa, Mastercard, American Express, and Discover. Our system automatically validates designs against each issuer's specifications."
    },
    {
      question: "Can I sell my designs in your marketplace?",
      answer: "Yes! You can publish your designs to our community gallery where other creators can purchase and remix them. You earn royalties on every sale."
    },
    {
      question: "Do I need design experience to use GALX?",
      answer: "Not at all! Our intuitive editor includes templates, drag-and-drop tools, and AI-powered suggestions. Many successful creators started with zero design experience."
    },
    {
      question: "What's your return policy?",
      answer: "We offer a 30-day money-back guarantee on all plans. If you're not satisfied, contact us within 30 days for a full refund, no questions asked."
    },
    {
      question: "How do royalties work?",
      answer: "You set the price for your designs. When someone purchases, you receive your royalty percentage (70-90% depending on your plan) directly to your account. Payments are processed weekly."
    }
  ];

  return (
    <section className="mt-30 scroll-reveal faq">
      <div className="max-w-4xl mx-auto faq-content">
        <div className="text-center max-w-[900px] mx-auto mb-20 relative z-10 section-header">
          <span className="text-accent text-[13px] tracking-[0.6px] uppercase inline-flex gap-3 items-center relative font-semibold mb-5 drop-shadow-[0_2px_12px_rgba(124,231,198,0.25)] eyebrow">Got Questions?</span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-center section-title">
            Everything you need to know.<br />
            <span className="title-accent">All in one place.</span>
          </h2>
        </div>
        <div className="space-y-4 faq-list">
          {faqs.map((faq, index) => (
            <div key={index} className={`relative p-6 rounded-xl bg-surface border border-border backdrop-blur-sm transition-all duration-300 faq-item ${openIndex === index ? 'open' : ''}`}>
              <button 
                className="w-full flex items-center justify-between gap-4 text-left text-lg font-semibold text-text transition-colors duration-300 hover:text-accent focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 focus-visible:rounded faq-question"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span>{faq.question}</span>
                <svg 
                  className={`flex-shrink-0 transition-transform duration-300 faq-icon ${openIndex === index ? 'rotate-180' : ''}`}
                  width="20" 
                  height="20" 
                  viewBox="0 0 20 20" 
                  fill="none"
                >
                  <path 
                    d="M5 7.5L10 12.5L15 7.5" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 faq-answer ${openIndex === index ? 'opacity-100 max-h-[500px] mt-4' : 'opacity-0 max-h-0'}`}>
                <p className="m-0 text-muted leading-[1.7]">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-12 faq-cta">
          <p className="mb-4 text-muted">Still have questions?</p>
          <button className="btn btn-secondary">Contact Support</button>
        </div>
      </div>
    </section>
  );
}