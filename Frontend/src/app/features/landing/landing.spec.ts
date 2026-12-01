import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Landing } from './landing';

@Component({
  standalone: true,
  template: '',
})
class PanelDestination {}

describe('Landing', () => {
  it('takes visitors into the panel through the main call to action', async () => {
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [
        provideRouter([
          { path: '', component: Landing },
          { path: 'dashboard', component: PanelDestination },
        ]),
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Landing);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const exploreLink = compiled.querySelector<HTMLAnchorElement>('.hero-actions a');
    expect(exploreLink?.getAttribute('href')).toBe('/dashboard');

    exploreLink?.click();
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });
});
