import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactFooter } from './contact-footer';

const send = vi.hoisted(() => vi.fn());

vi.mock('@emailjs/browser', () => ({ default: { send } }));

describe('ContactFooter submit', () => {
  let fixture: ComponentFixture<ContactFooter>;

  const query = <T extends Element>(selector: string): T | null =>
    (fixture.nativeElement as HTMLElement).querySelector<T>(selector);

  const fill = (selector: string, value: string): void => {
    const field = query<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };

  const clickSubmit = async (): Promise<void> => {
    query<HTMLButtonElement>('.contact__submit')!.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    send.mockReset();
    await TestBed.configureTestingModule({ imports: [ContactFooter] }).compileComponents();
    fixture = TestBed.createComponent(ContactFooter);
    await fixture.whenStable();

    fill('#contact-name', ' Test ');
    fill('#contact-email', 'test@example.com');
    fill('#contact-message', 'A message long enough');
  });

  it('sends the trimmed form values through EmailJS', async () => {
    send.mockResolvedValue(undefined);

    await clickSubmit();

    await vi.waitFor(() => expect(query('.contact__success')).not.toBeNull());
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][2]).toEqual({
      name: 'Test',
      email: 'test@example.com',
      message: 'A message long enough',
    });
  });

  it('tries again on the next click after a failure, without editing the form', async () => {
    send.mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);

    await clickSubmit();
    await vi.waitFor(() => expect(query('.contact__status--error')).not.toBeNull());

    await clickSubmit();

    await vi.waitFor(() => expect(query('.contact__success')).not.toBeNull());
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('does not let the browser reload the page', () => {
    send.mockResolvedValue(undefined);
    const event = new Event('submit', { cancelable: true });

    query('form')!.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(query('form')!.hasAttribute('novalidate')).toBe(true);
  });

  it('shows the field errors and sends nothing when the form is invalid', async () => {
    fill('#contact-email', 'not-an-email');

    await clickSubmit();

    expect(query('.contact__error')).not.toBeNull();
    expect(send).not.toHaveBeenCalled();
  });
});
