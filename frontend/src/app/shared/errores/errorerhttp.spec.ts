import { TestBed } from '@angular/core/testing';
import { Errorerhttp } from './errorerhttp';

describe('Errorerhttp', () => {
  let service: Errorerhttp;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Errorerhttp);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
