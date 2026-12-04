import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseHistoryPrintComponent } from './purchase-history-print.component';

describe('PurchaseHistoryPrintComponent', () => {
  let component: PurchaseHistoryPrintComponent;
  let fixture: ComponentFixture<PurchaseHistoryPrintComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PurchaseHistoryPrintComponent]
    });
    fixture = TestBed.createComponent(PurchaseHistoryPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
