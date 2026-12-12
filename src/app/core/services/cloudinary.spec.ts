import { TestBed } from '@angular/core/testing';
import { CloudinaryService } from './cloudinary';
import { HttpClient } from '@angular/common/http';
import { provideHttpClient } from '@angular/common/http';

describe('CloudinaryService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CloudinaryService,
        provideHttpClient()
      ]
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(CloudinaryService);
    expect(service).toBeTruthy();
  });
});
