export interface Rfid {
  _id: string;       // "rfid:xxxx"
  _rev?: string;
  type: 'rfid';
  id: string;
  memberId?: string;
  code: string;
  assignedAt?: string;
}
