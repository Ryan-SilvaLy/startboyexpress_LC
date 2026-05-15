import { Component } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { Observable } from 'rxjs';
import { SnackbarService, SnackMessage } from '../../shared/utils/snackbar.service';

@Component({
  selector: 'app-snackbar',
  standalone: true,
  imports: [CommonModule, AsyncPipe],
  templateUrl: './snackbar.component.html',
  styleUrls: ['./snackbar.component.scss']
})
export class SnackbarComponent {
  snack$: Observable<SnackMessage | null>; // ⬅ tipo correto

  constructor(private snackbar: SnackbarService) {
    this.snack$ = this.snackbar.snack$; // ⬅ inicializa no constructor
  }
}
