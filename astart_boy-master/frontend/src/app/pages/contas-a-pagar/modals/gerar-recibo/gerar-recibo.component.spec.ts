import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GerarReciboComponent } from './gerar-recibo.component';

describe('GerarReciboComponent', () => {
  let component: GerarReciboComponent;
  let fixture: ComponentFixture<GerarReciboComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GerarReciboComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GerarReciboComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
