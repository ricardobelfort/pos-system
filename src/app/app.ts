import { Component, signal } from '@angular/core';
import { AppShellComponent } from './core/ui/app-shell.component';
import { SpinnerOverlayComponent } from './core/ui/spinner-overlay.component';
import { ZardToastComponent } from '@/shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  imports: [AppShellComponent, ZardToastComponent, SpinnerOverlayComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('pos-system');
}
