import React, { useState } from 'react';
import { Tag, Copy, Check, Clock, Sparkles } from 'lucide-react';
import { store } from '../services/store';
import { formatPrice } from '../utils/currency';

export const OffersPage: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const coupons = store.getCoupons();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Tag className="w-6 h-6 text-orange-600" />
          <span>Exclusive Offers & Deals</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Apply these coupon codes at checkout to save big on your next meal
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {coupons.map((c) => {
          const isCopied = copiedCode === c.code;
          return (
            <div
              key={c.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-wider">
                    {c.discountType === 'PERCENTAGE'
                      ? `${c.discountValue}% DISCOUNT`
                      : `${formatPrice(c.discountValue)} FLAT DISCOUNT`}
                  </div>
                  <h3 className="text-lg font-black text-slate-900 pt-1">{c.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{c.description}</p>
                </div>

                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200">
                  <Sparkles className="w-6 h-6" />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="text-[11px] text-slate-400 space-y-0.5">
                  <div>Min Order: {formatPrice(c.minOrder)}</div>
                  {c.maxDiscount && <div>Max Discount: {formatPrice(c.maxDiscount)}</div>}
                </div>

                <div className="flex items-center gap-2">
                  <div className="px-3 py-1.5 rounded-xl border-2 border-dashed border-orange-400 bg-orange-50/60 font-black text-xs text-orange-700 tracking-wider">
                    {c.code}
                  </div>
                  <button
                    onClick={() => copyCode(c.code)}
                    className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-colors"
                    title="Copy Code"
                  >
                    {isCopied ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
