import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DadosBancariosDeleteModalComponent } from './dados-bancarios-delete-modal.component';

describe('DadosBancariosDeleteModalComponent', () => {
  let component: DadosBancariosDeleteModalComponent;
  let fixture: ComponentFixture<DadosBancariosDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DadosBancariosDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DadosBancariosDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
