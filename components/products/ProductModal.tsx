'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { useLanguage } from '@/lib/context/LanguageContext';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, CheckCircle2, Globe2, ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductModalProps {
  product: Product | null;
  selectedImage?: string;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, selectedImage, onClose }) => {
  const { lang, t, dir } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const gallery = useMemo(() => {
    if (!product) return [];
    return Array.from(new Set([product.image, ...(product.images ?? [])].filter((image): image is string => Boolean(image))));
  }, [product]);
  const safeGallery = useMemo(() => gallery.length > 0 ? gallery : ['/logo/icon.svg'], [gallery]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!product) return;
    const selectedIndex = safeGallery.indexOf(selectedImage ?? product.image);
    setActiveImageIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setImageFailed(false);
  }, [product, selectedImage, safeGallery]);

  const activeImage = safeGallery[activeImageIndex] ?? safeGallery[0];
  useEffect(() => {
    setImageFailed(false);
  }, [activeImage]);

  const showPrevious = () => setActiveImageIndex((current) => (current - 1 + safeGallery.length) % safeGallery.length);
  const showNext = () => setActiveImageIndex((current) => (current + 1) % safeGallery.length);
  const PreviousChevron = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextChevron = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key={product.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.button
            type="button"
            aria-label={t.products.closeDetails}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            layoutId={prefersReducedMotion ? undefined : `product-card-${product.id}`}
            transition={{
              layout: { duration: prefersReducedMotion ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] },
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            tabIndex={-1}
            style={{ backgroundColor: '#073B2A' }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gold/30 bg-darkgreen shadow-2xl"
          >
            <button
              onClick={onClose}
              type="button"
              aria-label={t.products.closeDetails}
              className="absolute top-4 end-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-offwhite backdrop-blur-md transition-colors hover:text-gold"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="space-y-6 overflow-y-auto p-6 sm:p-8">
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                <div className="relative aspect-[4/3] overflow-hidden border border-gold/20 bg-charcoal">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={`${product.id}-${activeImageIndex}`}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -14 }}
                      transition={{ duration: prefersReducedMotion ? 0.01 : 0.32 }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={imageFailed ? '/logo/icon.svg' : activeImage}
                        alt={product.name[lang]}
                        width={800}
                        height={640}
                        className="h-full w-full object-cover"
                        onError={() => setImageFailed(true)}
                      />
                    </motion.div>
                  </AnimatePresence>

                  {product.imageAttribution && (
                    <div className="absolute bottom-3 start-3 z-20 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-x-1 rounded bg-darkgreen/90 px-2 py-1 text-[9px] leading-4 text-offwhite/85">
                      <a
                        href={product.imageAttribution.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2"
                      >
                        {product.imageAttribution.creator} · Wikimedia Commons
                      </a>
                      <span aria-hidden="true">·</span>
                      <a
                        href={product.imageAttribution.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2"
                      >
                        {product.imageAttribution.license}
                      </a>
                    </div>
                  )}

                  {safeGallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={showPrevious}
                        aria-label={t.products.previousImage}
                        className="absolute start-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-darkgreen/80 text-offwhite backdrop-blur-sm transition-colors hover:border-gold hover:bg-gold hover:text-darkgreen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <PreviousChevron aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={showNext}
                        aria-label={t.products.nextImage}
                        className="absolute end-3 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-darkgreen/80 text-offwhite backdrop-blur-sm transition-colors hover:border-gold hover:bg-gold hover:text-darkgreen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <NextChevron aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5">
                        {safeGallery.map((image, imageIndex) => (
                          <button
                            key={image}
                            type="button"
                            onClick={() => setActiveImageIndex(imageIndex)}
                            aria-label={`${t.products.imagePosition} ${imageIndex + 1} / ${safeGallery.length}`}
                            aria-current={imageIndex === activeImageIndex ? 'true' : undefined}
                            className={`h-1.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                              imageIndex === activeImageIndex ? 'w-5 bg-gold' : 'w-1.5 bg-offwhite/70'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="absolute end-3 top-3 z-20 rounded-full border border-gold/30 bg-darkgreen/90 px-2.5 py-1 font-english text-[10px] font-semibold text-gold backdrop-blur-sm" aria-live="polite">
                        {activeImageIndex + 1} / {safeGallery.length}
                      </span>
                    </>
                  )}
                </div>
                <div>
                  <span dir="ltr" className="font-english text-xs italic text-gold">{product.botanicalName}</span>
                  <h2 id="product-modal-title" className="mb-3 mt-2 text-2xl font-bold text-offwhite sm:text-3xl">
                    {product.name[lang]}
                  </h2>
                  <div className="mb-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 border border-gold/30 bg-gold/10 px-3 py-1 text-xs text-gold">
                      {t.products.categories[product.category]}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-nile/30 bg-nile/20 px-3 py-1 text-xs text-nile-light">
                      <Globe2 className="h-3.5 w-3.5" />
                      {product.origin[lang]}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-offwhite/80">
                    {product.description[lang]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-4 md:grid-cols-2">
                <div>
                  <h4 className="mb-3 text-sm font-bold text-gold">{t.products.formsLabel}</h4>
                  <ul className="space-y-2">
                    {product.availableForms[lang].map((form, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-offwhite/90">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-botanical-light" />
                        <span>{form}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-bold text-gold">{t.products.appsLabel}</h4>
                  <ul className="space-y-2">
                    {product.applications[lang].map((app, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-offwhite/90">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-botanical-light" />
                        <span>{app}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex justify-end border-t border-white/10 pt-4">
                <a
                  href="/contact"
                  onClick={onClose}
                  className="w-full rounded-xl bg-gold px-6 py-3 text-center text-sm font-bold text-darkgreen transition-colors hover:bg-gold-light sm:w-auto"
                >
                  {t.nav.requestQuote}
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};