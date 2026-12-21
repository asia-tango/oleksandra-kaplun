import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, effect, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n';
import { ScrollReveal } from '../../core/scroll-reveal/scroll-reveal';
import { nextTrappedFocus } from './focus-trap';

interface Testimonial {
  src: string;
  width: number;
  height: number;
  alt: string;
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

  protected readonly testimonials: Testimonial[] = [
    {
      src: '/images/testimonials/testimonial-1-giorgi.png',
      width: 1151,
      height: 332,
      alt: 'Рекомендація від Giorgi Merabishvili, Senior Software Engineer',
    },
    {
      src: '/images/testimonials/testimonial-2-olga.png',
      width: 1151,
      height: 653,
      alt: 'Рекомендація від Ольги Мельнічук, QA Engineer',
    },
    {
      src: '/images/testimonials/testimonial-3-diego.png',
      width: 1151,
      height: 544,
      alt: 'Рекомендація від Diego Garcia, Sr. Director of Engineering @ Boostr',
    },
    {
      src: '/images/testimonials/testimonial-4-dmytro.png',
      width: 1151,
      height: 343,
      alt: 'Рекомендація від Dmytro Nazarenkov, QA Engineer',
    },
    {
      src: '/images/testimonials/testimonial-5-kateryna.png',
      width: 1151,
      height: 325,
      alt: 'Рекомендація від Катерини Кубасової, Back End Developer at Zazmic Inc',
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
