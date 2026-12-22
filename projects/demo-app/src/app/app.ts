import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UiLib } from 'ui-lib';

@Component({
  selector: 'app-root',
  imports: [UiLib],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
