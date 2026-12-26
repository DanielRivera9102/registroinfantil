import { TestBed } from '@angular/core/testing';
import { Erroreshtml } from './erroreshtml';

describe('Erroreshtml', () => {
  let service: Erroreshtml;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Erroreshtml);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
