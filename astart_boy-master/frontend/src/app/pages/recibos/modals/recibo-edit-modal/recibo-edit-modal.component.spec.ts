import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReciboEditModalComponent } from './recibo-edit-modal.component';

describe('ReciboEditModalComponent', () => {
  let component: ReciboEditModalComponent;
  let fixture: ComponentFixture<ReciboEditModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReciboEditModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReciboEditModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
