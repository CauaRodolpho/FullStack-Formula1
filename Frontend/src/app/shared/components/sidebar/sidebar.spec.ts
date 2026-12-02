import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  it('preserves navigation labels when collapsing so mobile layout can display them', async () => {
    TestBed.configureTestingModule({ imports: [Sidebar], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Sidebar);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('button')?.click();
    await fixture.whenStable();

    expect(element.querySelector('aside')?.getAttribute('data-collapsed')).toBe('true');
    expect(
      [...element.querySelectorAll('nav a span')].map((label) => label.textContent?.trim()),
    ).toEqual(['Painel', 'Equipes', 'Pilotos', 'Corridas', 'Estatísticas']);
    expect(element.querySelector('button')?.getAttribute('aria-expanded')).toBe('false');
  });
});
