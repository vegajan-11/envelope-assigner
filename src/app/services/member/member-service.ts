import { Injectable } from '@angular/core';
import PouchDB from 'pouchdb';
import { environment } from 'src/environments/environment';

export interface Member {
  _id: string;
  firstName: string;
  lastName: string;
}

@Injectable({ providedIn: 'root' })
export class MemberService {
  private localDb: PouchDB.Database<Member>;
  private remoteDb: PouchDB.Database<Member>;
  private members: Member[] = [];
  remoteUrl = `${environment.protocol}://${environment.username}:${environment.password}@${environment.host}:${environment.port}/members`;

  constructor() {
    this.localDb = new PouchDB<Member>('members');
    this.remoteDb = new PouchDB<Member>(this.remoteUrl);
  }

  async init() {
    this.localDb
      .sync(this.remoteDb, {
        live: true,
        retry: true,
      })
      .on('error', (err) => console.error('Member sync error', err));

    const result = await this.localDb.allDocs<Member>({ include_docs: true });
    this.members = result.rows.map((r) => r.doc!) as Member[];
    console.log(this.members);
  }

  getById(id: string): Member | null {
    return this.members.find((m) => m._id === id) || null;
  }

  searchByName(query: string): Member[] {
    query = query.toLowerCase();
     const list = this.members.filter((m) =>
      (`${m.firstName ?? ''} ${m.lastName ?? ''}`).toLowerCase().includes(query.toLowerCase())
    );
    console.log(list);
    return list;
  }
}

