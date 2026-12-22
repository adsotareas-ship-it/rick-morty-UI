import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Button, ButtonSize, ButtonVariant, Card, CardElevation } from 'ui-lib';

@Component({
  selector: 'app-root',
  imports: [Button, Card],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly variants: readonly ButtonVariant[] = ['primary', 'secondary', 'danger'];
  protected readonly sizes: readonly ButtonSize[] = ['sm', 'md', 'lg'];
  protected readonly elevations: readonly CardElevation[] = ['flat', 'raised', 'outlined'];

  protected readonly loading = signal(false);
  protected readonly clicks = signal(0);
  protected readonly headerClicks = signal(0);

  protected toggleLoading(): void {
    this.loading.update((value) => !value);
  }

  protected countClick(): void {
    this.clicks.update((value) => value + 1);
  }

  protected countHeaderClick(): void {
    this.headerClicks.update((value) => value + 1);
  }
}
