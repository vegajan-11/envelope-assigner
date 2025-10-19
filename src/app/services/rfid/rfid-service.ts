import { Injectable } from '@angular/core';
import PouchDB from 'pouchdb';
import { environment } from 'src/environments/environment';

export interface Rfid {
  _id: string;
  code: string;      // rfid tag
  memberId: string;  // reference to member
}

@Injectable({ providedIn: 'root' })
export class RfidService {
  private localDb: PouchDB.Database<Rfid>;
  private remoteDb: PouchDB.Database<Rfid>;
  private rfids: Rfid[] = [];
 remoteUrl = `${environment.protocol}://${environment.username}:${environment.password}@${environment.host}:${environment.port}/rfids`;


  constructor() {
    this.localDb = new PouchDB<Rfid>('rfids');
    this.remoteDb = new PouchDB<Rfid>(this.remoteUrl); 
  }

  async init() {
    // 🔹 start live sync
    this.localDb
      .sync(this.remoteDb, {
        live: true,
        retry: true
      })
      .on('error', (err) => console.error('Sync error', err));

    // 🔹 load initial docs into memory
    const result = await this.localDb.allDocs<Rfid>({ include_docs: true });
    this.rfids = result.rows.map(r => r.doc!) as Rfid[];
  }

  getByCode(code: string): Rfid | null {
    return this.rfids.find(r => r.code === code) || null;
  }

  getAll(): Rfid[] {
    return this.rfids;
  }
}
