import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { App } from './app';
import { MetricsService } from './services/metrics';
import { ContactService } from './services/contact';

describe('App', () => {
  const contact = { save: vi.fn(), notify: vi.fn() };

  beforeEach(async () => {
    // jsdom não implementa matchMedia
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
    contact.save.mockReset().mockResolvedValue(undefined);
    contact.notify.mockReset().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideTranslateService(),
        // Serviços que acessam o Firebase ficam de fora do teste
        { provide: MetricsService, useValue: { trackVisit: () => Promise.resolve() } },
        { provide: ContactService, useValue: contact },
      ],
    }).compileComponents();
  });

  async function render() {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const fill = (id: string, value: string) => {
      const field = el.querySelector<HTMLInputElement>(`#contact-${id}`)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    };
    const submit = async () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { fixture, el, fill, submit };
  }

  it('should render brand name, hero title and all projects', async () => {
    const { el } = await render();
    expect(el.querySelector('.logo')?.textContent).toContain('Julio Bacoli');
    expect(el.querySelector('h1')).toBeTruthy();
    expect(el.querySelectorAll('app-project-card').length).toBe(5);
  });

  it('should persist language choice', async () => {
    const { fixture, el } = await render();
    const enButton = el.querySelector<HTMLButtonElement>('[data-lang="en"]');
    enButton?.click();
    await fixture.whenStable();

    expect(localStorage.getItem('lang')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(enButton?.getAttribute('aria-pressed')).toBe('true');
  });

  it('should toggle and persist the theme', async () => {
    const { fixture, el } = await render();
    const button = el.querySelector<HTMLButtonElement>('.theme');
    button?.click();
    await fixture.whenStable();

    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(button?.getAttribute('aria-pressed')).toBe('true');
  });

  it('should not send an invalid contact form', async () => {
    const { el, submit } = await render();
    await submit();

    expect(contact.save).not.toHaveBeenCalled();
    expect(el.querySelectorAll('[aria-invalid="true"]').length).toBe(3);
  });

  it('should save and notify a valid contact', async () => {
    const { el, fill, submit } = await render();
    fill('nome', ' Ana ');
    fill('email', 'ana@example.com');
    fill('mensagem', 'Quero um site novo.');
    await submit();

    const payload = { nome: 'Ana', email: 'ana@example.com', tipo: undefined, mensagem: 'Quero um site novo.' };
    expect(contact.save).toHaveBeenCalledWith(payload);
    expect(contact.notify).toHaveBeenCalledWith(payload);
    expect(el.querySelector('.success')).toBeTruthy();
  });

  it('should not save twice when only the e-mail fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    contact.notify.mockRejectedValueOnce(new Error('falhou'));
    const { el, fill, submit } = await render();
    fill('nome', 'Ana');
    fill('email', 'ana@example.com');
    fill('mensagem', 'Quero um site novo.');

    await submit();
    expect(el.querySelector('.success')).toBeFalsy();
    await submit();

    expect(contact.save).toHaveBeenCalledTimes(1);
    expect(contact.notify).toHaveBeenCalledTimes(2);
    expect(el.querySelector('.success')).toBeTruthy();
  });

  it('should discard messages from bots', async () => {
    const { el, fill, submit } = await render();
    fill('nome', 'Bot');
    fill('email', 'bot@example.com');
    fill('mensagem', 'Mensagem automática.');
    const trap = el.querySelector<HTMLInputElement>('.trap input')!;
    trap.value = 'http://spam';
    trap.dispatchEvent(new Event('input'));
    await submit();

    expect(contact.save).not.toHaveBeenCalled();
  });
});
