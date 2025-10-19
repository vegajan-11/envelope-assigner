import { TestBed } from '@angular/core/testing';

import { EnvelopeAssignmentService } from './envelope-assignment-service';

describe('EnvelopeAssignmentService', () => {
  let service: EnvelopeAssignmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EnvelopeAssignmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
