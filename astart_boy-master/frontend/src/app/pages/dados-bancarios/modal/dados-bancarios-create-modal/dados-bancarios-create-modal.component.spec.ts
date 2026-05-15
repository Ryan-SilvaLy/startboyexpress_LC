import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DadosBancariosCreateModalComponent } from './dados-bancarios-create-modal.component';

describe('DadosBancariosCreateModalComponent', () => {
  let component: DadosBancariosCreateModalComponent;
  let fixture: ComponentFixture<DadosBancariosCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DadosBancariosCreateModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DadosBancariosCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
