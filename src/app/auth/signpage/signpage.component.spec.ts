import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { SignpageComponent } from './signpage.component';

describe('Signpage', () => {
  let component: SignpageComponent;
  let fixture: ComponentFixture<SignpageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([]), SignpageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SignpageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
