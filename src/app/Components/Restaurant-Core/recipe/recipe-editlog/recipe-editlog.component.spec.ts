import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecipeEditlogComponent } from './recipe-editlog.component';

describe('RecipeEditlogComponent', () => {
  let component: RecipeEditlogComponent;
  let fixture: ComponentFixture<RecipeEditlogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RecipeEditlogComponent]
    });
    fixture = TestBed.createComponent(RecipeEditlogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
