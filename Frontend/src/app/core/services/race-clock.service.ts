import { DestroyRef, Injectable, afterNextRender, inject, signal } from '@angular/core';
import { Race } from '../models/f1.model';

export function raceCountdown(
  race: Pick<Race, 'date' | 'time' | 'status'> | null,
  now: number,
): string {
  if (!race) {
    return 'Sem próxima corrida';
  }

  if (race.status === 'completed') {
    return 'Etapa encerrada';
  }

  if (!race.time) {
    return 'Horário não informado';
  }

  const difference = new Date(`${race.date}T${race.time}`).getTime() - now;

  if (difference <= 0) {
    return 'Horário de largada atingido';
  }

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor(difference / 3600000) % 24;
  const minutes = Math.floor(difference / 60000) % 60;
  const seconds = Math.floor(difference / 1000) % 60;
  const time = [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':');

  return days > 0 ? `${days}d ${time}` : time;
}

@Injectable({ providedIn: 'root' })
export class RaceClock {
  private readonly destroyRef = inject(DestroyRef);
  readonly now = signal(Date.now());

  constructor() {
    afterNextRender(() => {
      const timer = setInterval(() => this.now.set(Date.now()), 1000);
      this.destroyRef.onDestroy(() => clearInterval(timer));
    });
  }
}
