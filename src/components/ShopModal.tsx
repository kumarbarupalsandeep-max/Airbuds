import React, { useState } from 'react';
import { X, Check, Minus, Plus, ShieldCheck } from 'lucide-react';
import { FinishId, PRODUCT_FINISHES } from '../types/product';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  finishId: FinishId;
  onSelectFinish: (id: FinishId) => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  finishId,
  onSelectFinish,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [engraving, setEngraving] = useState('');
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!isOpen) return null;

  const finish = PRODUCT_FINISHES[finishId];
  const total = finish.price * quantity;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Please enter a valid email address for order confirmation.');
      return;
    }
    setErrorMsg('');
    setOrderPlaced(true);
  };

  const handleResetAndClose = () => {
    setOrderPlaced(false);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-purple-400/25 bg-[#0D061A] p-6 sm:p-8 shadow-[0_28px_90px_rgba(126,34,206,0.45)]">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close order configurator"
          className="absolute top-5 right-5 p-2 rounded-full text-purple-200/70 hover:text-white hover:bg-purple-900/40 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!orderPlaced ? (
          <form onSubmit={handleCheckout} noValidate>
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-purple-300/80">
              Configure Your Edition
            </p>
            <h2
              id="shop-modal-title"
              className="mt-1 font-display text-2xl font-bold text-white tracking-tight"
            >
              AirPods Pro (USB-C)
            </h2>

            {/* Finish Picker */}
            <div className="mt-6">
              <div className="text-xs font-medium text-purple-200/75 mb-2.5">
                Select Finish — <span className="text-white">{finish.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(Object.keys(PRODUCT_FINISHES) as FinishId[]).map((id) => {
                  const fin = PRODUCT_FINISHES[id];
                  const active = finishId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectFinish(id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-purple-400 bg-purple-950/60'
                          : 'border-purple-300/15 bg-[#080312] hover:border-purple-300/35'
                      }`}
                    >
                      <span
                        className="block w-5 h-5 rounded-full border border-white/25 mb-2"
                        style={{ backgroundColor: fin.swatchHex }}
                      />
                      <span className="block text-xs font-semibold text-white truncate">
                        {fin.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Case Engraving */}
            <div className="mt-5">
              <label
                htmlFor="case-engraving"
                className="block text-xs font-medium text-purple-200/75 mb-2"
              >
                Complimentary Case Engraving (Optional)
              </label>
              <input
                id="case-engraving"
                type="text"
                maxLength={18}
                value={engraving}
                onChange={(e) => setEngraving(e.target.value)}
                placeholder="e.g. STUDIO 01"
                className="w-full px-4 py-2.5 rounded-xl bg-[#070310] border border-purple-300/20 text-sm text-white placeholder:text-purple-200/35 focus:outline-none focus:border-purple-400"
              />
            </div>

            {/* Quantity & Email */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <span className="block text-xs font-medium text-purple-200/75 mb-2">
                  Quantity
                </span>
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#070310] border border-purple-300/20">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-1 text-purple-200 hover:text-white cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-semibold text-white tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                    aria-label="Increase quantity"
                    className="p-1 text-purple-200 hover:text-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-medium text-purple-200/75 mb-2"
                >
                  Delivery Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#070310] border border-purple-300/20 text-sm text-white placeholder:text-purple-200/35 focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="mt-3 text-xs text-rose-300 font-medium">
                {errorMsg}
              </p>
            )}

            <div className="mt-6 pt-5 border-t border-purple-300/15 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-purple-200/65">Total (Free Express Delivery)</div>
                <div className="text-2xl font-display font-bold text-white tabular-nums">
                  ${total}
                </div>
              </div>

              <button
                type="submit"
                className="px-7 py-3 text-xs font-bold tracking-widest uppercase text-white rounded-full bg-gradient-to-r from-purple-600 to-violet-500 hover:from-purple-500 hover:to-violet-400 shadow-[0_0_28px_rgba(168,85,247,0.45)] cursor-pointer whitespace-nowrap"
              >
                Complete Order
              </button>
            </div>
          </form>
        ) : (
          <div className="py-6 text-center flex flex-col items-center">
            <div className="w-14 h-14 rounded-full bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-200 mb-4">
              <Check className="w-7 h-7" />
            </div>
            <h3 className="font-display text-2xl font-bold text-white">Order Reserved</h3>
            <p className="mt-2 text-sm text-purple-100/75 max-w-sm leading-relaxed">
              Your <span className="text-white font-medium">{quantity}x AirPods Pro</span> in{' '}
              <span className="text-purple-200 font-medium">{finish.name}</span>
              {engraving.trim() ? ` engraved with "${engraving.trim()}"` : ''} has been reserved
              for <span className="text-white">{email}</span>.
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs text-purple-300/80">
              <ShieldCheck className="w-4 h-4" />
              <span>Includes 4 Silicone Ear Tip Sizes & USB-C Braided Cable</span>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-7 px-7 py-2.5 text-xs font-semibold uppercase tracking-wider text-white rounded-full border border-purple-400/35 bg-purple-950/70 hover:bg-purple-900/70 cursor-pointer"
            >
              Return to Experience
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
