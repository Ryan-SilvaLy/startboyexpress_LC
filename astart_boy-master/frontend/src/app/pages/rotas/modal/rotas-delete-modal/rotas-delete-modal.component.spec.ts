import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RotasDeleteModalComponent } from './rotas-delete-modal.component';

describe('RotasDeleteModalComponent', () => {
  let component: RotasDeleteModalComponent;
  let fixture: ComponentFixture<RotasDeleteModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RotasDeleteModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RotasDeleteModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
