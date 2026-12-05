"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/catalog/ProductCard";
import { api } from "@/lib/api";
import type { Product } from "@/types/perfume";

const questions = [
  { title: "Which notes speak to you?", options: [["Woody & oud", "oud woody resin"], ["Soft florals", "floral jasmine rose"], ["Warm & spiced", "spice amber cardamom gourmand"], ["Something fresh", "aromatic bergamot citrus"]] },
  { title: "When will you wear it?", options: [["Every day", "everyday fresh aromatic"], ["Evenings", "evening amber oud"], ["Special occasions", "luxury gifting floral"], ["For discovery", "discovery travel"]] },
  { title: "Which format suits you?", options: [["50ml spray", "perfume"], ["Concentrated attar", "attar"], ["Travel discovery", "discovery"], ["A gift", "gifting"]] },
];

export default function ScentFinder() {
  const [answers, setAnswers] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => { api.getProducts().then(setProducts).catch(() => setError(true)).finally(() => setLoading(false)); }, []);
  const step = answers.length;
  const results = products.filter(p => p.total_stock > 0).map(p => {
    const words = `${p.olfactory_family} ${p.name} ${p.description} ${p.notes.map(n => n.name).join(" ")}`.toLowerCase();
    return { p, score: (answers[2] === p.category ? 8 : 0) + answers.slice(0, 2).flatMap(a => a.split(" ")).filter(w => words.includes(w)).length };
  }).sort((a,b) => b.score - a.score).slice(0,3);
  return <section className="min-h-[70vh] bg-[#F6F2E9]">
    <div className="bg-[#033C34] px-6 py-16 text-center text-[#F6F2E9]"><p className="text-xs uppercase tracking-[.3em] text-[#FFB800]">The fragrance atelier</p><h1 className="mt-4 font-serif-display text-5xl sm:text-7xl">Find your signature scent.</h1><p className="mx-auto mt-4 max-w-lg text-sm opacity-80">Three simple choices. A curated selection from our collection, tailored to your preferences.</p></div>
    <div className="mx-auto max-w-6xl px-5 py-12">
      {step < questions.length ? <div className="mx-auto max-w-xl border border-[#033C34]/20 bg-[#FAF8F3] p-7 sm:p-12">
        <p className="text-xs uppercase tracking-widest text-[#5C6D68]">Step {step+1} of {questions.length}</p><div className="my-4 h-1 bg-[#033C34]/10"><div className="h-full bg-[#033C34] transition-all" style={{width:`${(step+1)/questions.length*100}%`}} /></div>
        <h2 className="font-serif-display text-3xl text-[#033C34]">{questions[step].title}</h2>
        <div className="mt-6 grid gap-3">{questions[step].options.map(([label,value]) => <button key={value} onClick={() => setAnswers([...answers,value])} className="border border-[#033C34]/25 p-4 text-left text-[#033C34] transition hover:bg-[#033C34] hover:text-white">{label}</button>)}</div>
        {step > 0 && <button onClick={() => setAnswers(answers.slice(0,-1))} className="mt-6 text-sm underline">Previous question</button>}
      </div> : <div><div className="mb-8 flex flex-wrap items-center justify-between gap-4"><h2 className="font-serif-display text-4xl text-[#033C34]">Your curated selection</h2><button onClick={() => setAnswers([])} className="border border-[#033C34] px-5 py-3 text-sm">Retake quiz</button></div>
        {loading ? <p>Curating your fragrances…</p> : error || results.length === 0 ? <p>Recommendations are temporarily unavailable. <Link className="underline" href="/shop">Explore the collection.</Link></p> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{results.map(({p}) => <ProductCard key={p.id} product={p}/>)}</div>}
        <p className="mt-8 text-sm text-[#5C6D68]">These are preference-based suggestions, not a guarantee of how a fragrance will perform on your skin.</p></div>}
    </div>
  </section>;
}
