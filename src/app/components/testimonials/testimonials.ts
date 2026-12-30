import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, effect, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n';
import type { TestimonialId } from '../../core/i18n/testimonial-id';
import { ScrollReveal } from '../../core/scroll-reveal/scroll-reveal';
import { nextTrappedFocus } from './focus-trap';
import { TESTIMONIAL_QUOTES } from './testimonial-quotes';

interface Testimonial {
  src: string;
  width: number;
  height: number;
  id: TestimonialId;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

@Component({
  selector: 'app-testimonials',
  imports: [ScrollReveal, NgOptimizedImage],
  templateUrl: './testimonials.html',
  styleUrl: './testimonials.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Testimonials {
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);
  protected readonly quotes = TESTIMONIAL_QUOTES;

  protected readonly testimonials: Testimonial[] = [
    {
      src: '/images/testimonials/testimonial-1-giorgi.png',
      width: 946,
      height: 332,
      id: 'giorgi',
    },
    {
      src: '/images/testimonials/testimonial-2-olga.png',
      width: 946,
      height: 332,
      id: 'olga',
    },
    {
      src: '/images/testimonials/testimonial-3-diego.png',
      width: 946,
      height: 332,
      id: 'diego',
    },
    {
      src: '/images/testimonials/testimonial-4-dmytro.png',
      width: 946,
      height: 332,
      id: 'dmytro',
    },
    {
      src: '/images/testimonials/testimonial-5-kateryna.png',
      width: 946,
      height: 332,
      id: 'kateryna',
    },
  ];

  private readonly activeIndex = signal<number | null>(null);

  protected readonly activeTestimonial = computed(() => {
    const index = this.activeIndex();
    return index === null ? null : this.testimonials[index];
  });

  private readonly lightbox = viewChild<ElementRef<HTMLElement>>('lightbox');
  private opener: HTMLElement | null = null;

  constructor() {
    effect(() => this.lightbox()?.nativeElement.focus());
    effect((onCleanup) => {
      if (!this.activeTestimonial()) {
        return;
      }

      const { style } = this.document.documentElement;
      style.overflow = 'hidden';
      onCleanup(() => (style.overflow = ''));
    });
  }

  open(index: number): void {
    this.opener = document.activeElement as HTMLElement | null;
    this.activeIndex.set(index);
  }

  close(): void {
    this.activeIndex.set(null);
    this.opener?.focus();
    this.opener = null;
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.close();
  }

  @HostListener('document:keydown', ['$event'])
  protected trapFocus(event: KeyboardEvent): void {
    const lightbox = this.lightbox()?.nativeElement;
    if (!lightbox || event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    event.preventDefault();
    const focusable = Array.from(lightbox.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    nextTrappedFocus(focusable, document.activeElement, event.shiftKey)?.focus();
  }
}
