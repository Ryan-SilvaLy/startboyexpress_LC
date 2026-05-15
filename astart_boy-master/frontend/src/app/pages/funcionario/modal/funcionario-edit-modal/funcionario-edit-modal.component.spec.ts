import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FuncionarioEditModalComponent } from './funcionario-edit-modal.component';

describe('FuncionarioEditModalComponent', () => {
  let component: FuncionarioEditModalComponent;
  let fixture: ComponentFixture<FuncionarioEditModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FuncionarioEditModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FuncionarioEditModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
