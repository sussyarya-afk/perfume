import Link from "next/link";

const faqs = [
  ["What fragrance formats are available?", "Explore 50ml sprays, 10ml discovery vials, and 3ml, 6ml and 12ml attars. Available sizes and stock are shown on each product page."],
  ["How much is shipping?", "The current demo checkout calculates ₹149 courier charges for orders under ₹2,499, and complimentary shipping above that threshold. Final commercial terms are subject to brand confirmation."],
  ["How can I track my order?", "Sign in to your customer account to view the latest status of orders placed while signed in. For guest orders, keep your order reference and contact the concierge."],
  ["Can I arrange a return or exchange?", "Contact the concierge with your order reference before returning any item. The brand’s final returns and exchanges policy is awaiting confirmation."],
  ["Can I order wedding or corporate gifts?", "Yes, use the concierge form to share your expected quantity and event details. The team can discuss available formats and a tailored quotation."],
  ["Are online payments live?", "This demonstration uses test-mode checkout only. No real payments should be made until the official store is launched."],
];

export default function HelpPage() {
  return <section className="min-h-[70vh] bg-[#F6F2E9]"><div className="bg-[#033C34] px-6 py-16 text-center text-[#F6F2E9]"><p className="text-xs uppercase tracking-widest text-[#FFB800]">Client care</p><h1 className="mt-3 font-serif-display text-6xl">Here to help.</h1><p className="mt-4 text-sm">Discover answers to common questions about your Nextora experience.</p></div><div className="mx-auto max-w-3xl px-5 py-12">{faqs.map(([question,answer]) => <details key={question} className="border-b border-[#033C34]/20 py-5"><summary className="cursor-pointer font-serif-display text-2xl text-[#033C34]">{question}</summary><p className="mt-3 text-sm leading-relaxed text-[#5C6D68]">{answer}</p></details>)}<div className="mt-10"><Link href="/contact" className="glass-button glass-button--forest inline-block px-6 py-4 text-xs uppercase tracking-widest">Contact the concierge</Link></div></div></section>;
}
