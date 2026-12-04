import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenuBookComponent } from './menu-book.component';

describe('MenuBookComponent', () => {
  let component: MenuBookComponent;
  let fixture: ComponentFixture<MenuBookComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MenuBookComponent]
    });
    fixture = TestBed.createComponent(MenuBookComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
