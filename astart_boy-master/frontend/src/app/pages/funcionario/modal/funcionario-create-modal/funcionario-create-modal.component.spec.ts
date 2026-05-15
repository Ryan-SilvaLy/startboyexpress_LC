import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuncionarioCreateModalComponent } from './funcionario-create-modal.component';

describe('FuncionarioCreateModalComponent', () => {
  let component: FuncionarioCreateModalComponent;
  let fixture: ComponentFixture<FuncionarioCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FuncionarioCreateModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FuncionarioCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
