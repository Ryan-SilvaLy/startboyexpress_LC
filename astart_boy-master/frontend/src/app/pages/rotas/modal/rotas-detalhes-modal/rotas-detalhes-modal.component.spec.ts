import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RotasDetalhesModalComponent } from './rotas-detalhes-modal.component';

describe('RotasDetalhesModalComponent', () => {
  let component: RotasDetalhesModalComponent;
  let fixture: ComponentFixture<RotasDetalhesModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RotasDetalhesModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RotasDetalhesModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
