import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RotasCreateModalComponent } from './rotas-create-modal.component';

describe('RotasCreateModalComponent', () => {
  let component: RotasCreateModalComponent;
  let fixture: ComponentFixture<RotasCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RotasCreateModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RotasCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
