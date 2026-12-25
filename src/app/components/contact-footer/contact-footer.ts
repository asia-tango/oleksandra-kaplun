import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FormField,
  email,
  form,
  maxLength,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { I18nService } from '../../core/i18n/i18n';
import { ScrollReveal } from '../../core/scroll-reveal/scroll-reveal';
import { ToastService } from '../../core/toast/toast';
import { Toast } from '../toast/toast';
import { emailjsConfig } from '../../core/email/emailjs.config';

interface ContactFormModel {
  name: string;
  email: string;
  message: string;
}

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

const MESSAGE_MAX_LENGTH = 2000;

@Component({
  selector: 'app-contact-footer',
  imports: [ScrollReveal, FormField, Toast],
  templateUrl: './contact-footer.html',
  styleUrl: './contact-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactFooter {
  protected readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);

  protected readonly contactEmail = 'kaplunoleksandra@gmail.com';

  protected readonly model = signal<ContactFormModel>({ name: '', email: '', message: '' });

  protected readonly contactForm = form(this.model, (path) => {
    required(path.name, { message: () => this.i18n.dict().contact.form.errorRequired });
    required(path.email, { message: () => this.i18n.dict().contact.form.errorRequired });
    email(path.email, { message: () => this.i18n.dict().contact.form.errorEmail });
    required(path.message, { message: () => this.i18n.dict().contact.form.errorRequired });
    minLength(path.message, 10, { message: () => this.i18n.dict().contact.form.errorMinLength });
    maxLength(path.message, MESSAGE_MAX_LENGTH, {
      message: () => this.i18n.dict().contact.form.errorMaxLength,
    });
  });

  protected readonly status = signal<SubmitStatus>('idle');

  async onSubmit(event: Event, honeypot: HTMLInputElement): Promise<void> {
    event.preventDefault();

    if (this.status() === 'sending') {
      return;
    }

    // Honeypot: real visitors never see or fill this field (see contact-footer.html).
    // A filled value means a bot submitted the form — pretend success, skip EmailJS.
    if (honeypot.value) {
      this.model.set({ name: '', email: '', message: '' });
      this.status.set('success');
      return;
    }

    await submit(this.contactForm, async () => {
      this.status.set('sending');

      try {
        // Loaded on demand: the library throws on import when localStorage is unavailable.
        const { default: emailjs } = await import('@emailjs/browser');
        await emailjs.send(
          emailjsConfig.serviceId,
          emailjsConfig.templateId,
          {
            name: this.model().name.trim(),
            email: this.model().email.trim(),
            message: this.model().message.trim(),
          },
          { publicKey: emailjsConfig.publicKey },
        );
        this.status.set('success');
        this.model.set({ name: '', email: '', message: '' });
      } catch {
        // Not returned as a form error: that would block the next attempt until a field is edited.
        this.status.set('error');
      }
    });
  }

  // Fires alongside the mailto: link's native behavior (no preventDefault),
  // as a fallback for visitors without a configured mail client — the href
  // still opens one where available, this just also puts the address on
  // the clipboard so it's never a dead end either way.
  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.contactEmail);
      this.toast.show(this.i18n.dict().contact.emailCopied);
    } catch {
      // Clipboard API unavailable or access denied (older browser,
      // insecure context, or OS/browser permission denial) — fail silently.
    }
  }
}
