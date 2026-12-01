import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class Landing {
  readonly repositoryUrl = 'https://github.com/CauaRodolpho/FullStack-Formula1';

  skipToContent(event: Event): void {
    event.preventDefault();
    document.getElementById('landing-title')?.focus();
  }
}
