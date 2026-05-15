import { TestBed } from '@angular/core/testing';

import { DadosBancariosService } from './dados-bancarios.service';

describe('DadosBancariosService', () => {
  let service: DadosBancariosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DadosBancariosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
