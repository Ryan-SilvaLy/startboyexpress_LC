import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type SnackType = 'success' | 'error' | 'warning';

export interface SnackMessage {
  type: SnackType;
  text: string;
}

@Injectable({
  providedIn: 'root'
})
export class SnackbarService {

  constructor() { }

   private _snack$ = new BehaviorSubject<SnackMessage | null>(null);
  public snack$ = this._snack$.asObservable();

  // Duração padrão em ms
  private readonly DURATION = 5000;

  private show(message: string, type: SnackType) {
    this._snack$.next({ text: message, type });

    // Remove depois da duração padrão
    setTimeout(() => this._snack$.next(null), this.DURATION);
  }

  success(message: string) {
    this.show(message, 'success');
  }

  error(message: string) {
    this.show(message, 'error');
  }

  warning(message: string) {
    this.show(message, 'warning');
  }
} 