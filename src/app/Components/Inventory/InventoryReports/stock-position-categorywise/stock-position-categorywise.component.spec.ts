import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockPositionCategorywiseComponent } from './stock-position-categorywise.component';

describe('StockPositionCategorywiseComponent', () => {
  let component: StockPositionCategorywiseComponent;
  let fixture: ComponentFixture<StockPositionCategorywiseComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StockPositionCategorywiseComponent]
    });
    fixture = TestBed.createComponent(StockPositionCategorywiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
