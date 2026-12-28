import { Component, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ContactService } from '../../services/contact';

type SubmitState = 'idle' | 'sending' | 'success' | 'error';

const SUBMIT_LABEL: Record<SubmitState, string> = {
  idle: 'contact.btn_submit',
  sending: 'contact.btn_sending',
  success: 'contact.btn_submit',
  error: 'contact.btn_retry',
};

@Component({
  selector: 'app-contact-section',
  imports: [ReactiveFormsModule, TranslateModule],
  templateUrl: './contact-section.html',
  styleUrl: './contact-section.scss',
})
export class ContactSection {
  private readonly contactService = inject(ContactService);
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly successRef = viewChild<ElementRef<HTMLElement>>('success');

  protected readonly submitState = signal<SubmitState>('idle');
  protected readonly submitLabel = computed(() => SUBMIT_LABEL[this.submitState()]);
  private readonly submitAttempted = signal(false);
  private savedPayloadKey: string | null = null;

  protected readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    tipo: [''],
    mensagem: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    website: [''],
  });

  async onSubmit() {
    if (this.submitState() === 'sending') return;

    if (this.form.invalid) {
      this.submitAttempted.set(true);
      this.afterRender(() =>
        this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }

    const raw = this.form.getRawValue();

    if (raw.website.trim()) {
      this.showSuccess();
      return;
    }

    this.submitState.set('sending');

    const payload = {
      nome: raw.nome.trim(),
      email: raw.email.trim(),
      tipo: raw.tipo || undefined,
      mensagem: raw.mensagem.trim(),
    };
    const payloadKey = JSON.stringify(payload);

    try {
      // Se o contato já foi gravado e só o email falhou, a nova tentativa não grava de novo
      if (this.savedPayloadKey !== payloadKey) {
        await this.contactService.save(payload);
        this.savedPayloadKey = payloadKey;
      }
      await this.contactService.notify(payload);
      this.showSuccess();
    } catch (err) {
      console.error('Erro ao enviar contato:', err);
      this.submitState.set('error');
    }
  }

  fieldInvalid(name: string): boolean {
    return this.submitAttempted() && !!this.form.get(name)?.invalid;
  }

  fieldError(name: string): string {
    const errors = this.fieldInvalid(name) ? this.form.get(name)?.errors : null;
    if (!errors) return '';
    if (errors['required']) return this.translate.instant('contact.error_required');
    if (errors['email']) return this.translate.instant('contact.error_email');
    if (errors['minlength']) {
      return this.translate.instant('contact.error_minlength', { length: errors['minlength'].requiredLength });
    }
    if (errors['maxlength']) {
      return this.translate.instant('contact.error_maxlength', { length: errors['maxlength'].requiredLength });
    }
    return this.translate.instant('contact.error_invalid');
  }

  // O formulário some da tela: o foco vai para a confirmação, que o leitor de tela anuncia
  private showSuccess() {
    this.submitState.set('success');
    this.afterRender(() => this.successRef()?.nativeElement.focus());
  }

  private afterRender(callback: () => void) {
    afterNextRender(callback, { injector: this.injector });
  }
}
