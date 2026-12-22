import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Button } from './button';

describe('Button', () => {
  let fixture: ComponentFixture<Button>;
  let clicks: number;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Button] }).compileComponents();
    fixture = TestBed.createComponent(Button);
    fixture.componentRef.setInput('label', 'Guardar');
    clicks = 0;
    fixture.componentInstance.clicked.subscribe(() => clicks++);
  });

  async function pressButton(): Promise<HTMLButtonElement> {
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector('button') as HTMLButtonElement;
    button.click();
    return button;
  }

  it('muestra el label y emite clicked', async () => {
    const button = await pressButton();

    expect(button.textContent?.trim()).toBe('Guardar');
    expect(clicks).toBe(1);
  });

  it('no emite si está disabled', async () => {
    fixture.componentRef.setInput('disabled', true);

    const button = await pressButton();

    expect(button.disabled).toBe(true);
    expect(clicks).toBe(0);
  });

  it('no emite y muestra spinner si está loading', async () => {
    fixture.componentRef.setInput('loading', true);

    const button = await pressButton();

    expect(button.querySelector('.animate-spin')).not.toBeNull();
    expect(clicks).toBe(0);
  });
});
