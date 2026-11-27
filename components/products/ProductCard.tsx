'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Product } from '@/types';
import { useLanguage } from '@/lib/context/LanguageContext';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product, selectedImage: string) => void;
  index: number;
}

const MAX_STAGGER_INDEX = 6;
const STAGGER_INTERVAL = 0.08;

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, index }) => {
  const { lang, t, dir } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);

  const gallery = Array.from(new Set([
    product.image,
    ...(product.images ?? []),
  ].filter((image): image is string => Boolean(image))));
  const safeGallery = gallery.length > 0 ? gallery : ['/logo/icon.svg'];
  const activeImage = safeGallery[activeImageIndex] ?? safeGallery[0];

  useEffect(() => {
    setActiveImageIndex(0);
    setImageFailed(false);
  }, [product.id]);

  useEffect(() => {
    setImageFailed(false);
  }, [activeImage]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    if (prefersReducedMotion) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.18, rootMargin: '-32px 0px -32px 0px' },
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const showImage = (nextIndex: number) => {
    const normalizedIndex = (nextIndex + safeGallery.length) % safeGallery.length;
    setSlideDirection(normalizedIndex > activeImageIndex ? 1 : -1);
    setActiveImageIndex(normalizedIndex);
  };

  const showPrevious = () => showImage(activeImageIndex - 1);
  const showNext = () => showImage(activeImageIndex + 1);

  const PreviousChevron = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextChevron = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <motion.article
      ref={cardRef}
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
      animate={prefersReducedMotion || isInView
        ? { opacity: 1, y: 0, scale: 1 }
        : { opacity: 0, y: 24, scale: 0.98 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
      transition={{
        opacity: { duration: prefersReducedMotion ? 0.01 : 0.46 },
        y: { duration: prefersReducedMotion ? 0.01 : 0.5, ease: [0.22, 1, 0.36, 1] },
        scale: { duration: prefersReducedMotion ? 0.01 : 0.5, ease: [0.22, 1, 0.36, 1] },
        delay: prefersReducedMotion ? 0 : Math.min(index, MAX_STAGGER_INDEX) * STAGGER_INTERVAL,
        layout: {
          duration: prefersReducedMotion ? 0.01 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      style={{ backgroundColor: '#073B2A' }}
      className="group relative h-full overflow-hidden rounded-lg border border-offwhite/10 bg-darkgreen text-start transition-colors duration-300 hover:border-gold/45"
    >
      <div
        className="relative aspect-[4/3] w-full touch-pan-y overflow-hidden bg-charcoal"
        onPointerDown={(event) => { swipeStartX.current = event.clientX; }}
        onPointerUp={(event) => {
          if (swipeStartX.current === null) return;
          const distance = event.clientX - swipeStartX.current;
          swipeStartX.current = null;
          if (Math.abs(distance) < 40) return;
          if (dir === 'rtl') {
            if (distance > 0) showNext();
            else showPrevious();
          } else {
            if (distance > 0) showPrevious();
            else showNext();
          }
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={`${product.id}-${activeImageIndex}`}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: slideDirection * 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: slideDirection * -18 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={imageFailed ? '/logo/icon.svg' : activeImage}
              alt={product.name[lang]}
              width={800}
              height={600}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-darkgreen/70 via-transparent to-darkgreen/10" />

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

        <span className="absolute start-3 top-3 rounded-sm border border-white/20 bg-darkgreen/90 px-3 py-1 text-[10px] font-semibold text-offwhite backdrop-blur-sm">
          {t.products.categories[product.category]}
        </span>

        {safeGallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); showPrevious(); }}
              aria-label={t.products.previousImage}
              className="absolute start-3 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-darkgreen/75 text-offwhite opacity-100 shadow-lg backdrop-blur-sm transition-all hover:border-gold hover:bg-gold hover:text-darkgreen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <PreviousChevron aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); showNext(); }}
              aria-label={t.products.nextImage}
              className="absolute end-3 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-darkgreen/75 text-offwhite opacity-100 shadow-lg backdrop-blur-sm transition-all hover:border-gold hover:bg-gold hover:text-darkgreen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <NextChevron aria-hidden="true" className="h-4 w-4" />
            </button>

            <div className="absolute start-1/2 bottom-3 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-darkgreen/70 px-2 py-1.5 backdrop-blur-sm">
              {safeGallery.map((image, imageIndex) => (
                <button
                  key={image}
                  type="button"
                  onClick={(event) => { event.stopPropagation(); showImage(imageIndex); }}
                  aria-label={`${t.products.imagePosition} ${imageIndex + 1} / ${safeGallery.length}`}
                  aria-current={imageIndex === activeImageIndex ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    imageIndex === activeImageIndex ? 'w-5 bg-gold' : 'w-1.5 bg-offwhite/55 hover:bg-offwhite'
                  }`}
                />
              ))}
            </div>

            <span className="absolute end-3 bottom-3 z-20 rounded-full border border-gold/30 bg-darkgreen/90 px-2.5 py-1 font-english text-[10px] font-semibold text-gold backdrop-blur-sm" aria-live="polite">
              {activeImageIndex + 1} / {safeGallery.length}
            </span>
          </>
        )}
      </div>


      <motion.button
        type="button"
        layoutId={prefersReducedMotion ? undefined : `product-card-${product.id}`}
        layout={!prefersReducedMotion}
        onClick={() => onSelect(product, activeImage)}
        aria-label={`${t.products.viewDetails}: ${product.name[lang]}`}
        className="flex w-full flex-col text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
      >
        <span className="flex flex-1 flex-col p-5 sm:p-6">
          <span dir="ltr" className="font-english text-xs italic text-gold/80">{product.botanicalName}</span>
          <span className="mt-2 text-xl font-bold text-offwhite transition-colors group-hover:text-gold">
            {product.name[lang]}
          </span>
          <span className="mt-3 line-clamp-3 text-sm leading-6 text-offwhite/65">
            {product.description[lang]}
          </span>

          <span className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-offwhite/45">{t.products.originLabel}</span>
              <span className="mt-1 block text-xs font-medium text-offwhite/75">{product.origin[lang]}</span>
            </span>
            <span className="grid h-9 w-9 shrink-0 place-items-center border border-gold/25 text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-darkgreen">
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </span>
          </span>
        </span>
      </motion.button>
    </motion.article>
  );
};