import { Injectable } from '@angular/core';
import PouchDB from 'pouchdb';
import { environment } from 'src/environments/environment';

export interface EnvelopeAssignment {
  // _id: string; // "envelope:<envelopeCode>"
  // _rev?: string;
  type: 'rfid';
  id?: string; // _id if using CouchDB/PouchDB
  memberId?: string; // reference to MemberModel._id
  code?: string; // RFID tag value
  assignedAt?: string; // ISO date string
}

@Injectable({ providedIn: 'root' })
export class EnvelopeAssignmentService {
  private localDb: PouchDB.Database<EnvelopeAssignment>;
  private remoteDb: PouchDB.Database<EnvelopeAssignment>;
  remoteUrl = `${environment.protocol}://${environment.username}:${environment.password}@${environment.host}:${environment.port}/rfids`;

  constructor() {
    this.localDb = new PouchDB<EnvelopeAssignment>('rfids');

    this.remoteDb = new PouchDB<EnvelopeAssignment>(this.remoteUrl);
  }

  async init() {
    this.localDb
      .sync(this.remoteDb, { live: true, retry: true })
      .on('error', (err) => console.error('Envelope sync error', err));
  }

  // 🔹 Save assignment with duplicate check
  async assignEnvelope(
    memberId: string,
    id: string,
    code: string
  ): Promise<void> {
    const docId = `rfid:${code.trim()}`;

    try {
      // check if already exists
      const existing = await this.localDb.get(docId);
      if (existing) {
        throw new Error(`Envelope ${code} already assigned.`);
      }
    } catch (err: any) {
      if (err.status !== 404) {
        throw err; // unexpected errors
      }
    }

    const assignment: EnvelopeAssignment = {
      id: docId,
      memberId,
      code: code.trim(),
      type: 'rfid',
      assignedAt: new Date().toISOString(),
    };

    // await this.localDb.put({ _id: id, ...rfid });

    await this.localDb.put({ _id: docId, ...assignment });
  }
}
