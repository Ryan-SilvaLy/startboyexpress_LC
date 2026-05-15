import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RotasEditModalComponent } from './rotas-edit-modal.component';

describe('RotasEditModalComponent', () => {
  let component: RotasEditModalComponent;
  let fixture: ComponentFixture<RotasEditModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RotasEditModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RotasEditModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
