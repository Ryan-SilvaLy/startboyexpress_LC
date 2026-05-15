import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DadosBancariosEditModalComponent } from './dados-bancarios-edit-modal.component';

describe('DadosBancariosEditModalComponent', () => {
  let component: DadosBancariosEditModalComponent;
  let fixture: ComponentFixture<DadosBancariosEditModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DadosBancariosEditModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DadosBancariosEditModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
