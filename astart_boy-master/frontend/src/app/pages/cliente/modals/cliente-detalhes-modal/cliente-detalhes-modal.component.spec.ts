import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteDetalhesModalComponent } from './cliente-detalhes-modal.component';

describe('ClienteDetalhesModalComponent', () => {
  let component: ClienteDetalhesModalComponent;
  let fixture: ComponentFixture<ClienteDetalhesModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClienteDetalhesModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteDetalhesModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
