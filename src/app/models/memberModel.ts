export interface Member {
  _id: string;       // "member:xxxx"
  _rev?: string;
  type: 'member';
  
  firstName: string;
  lastName: string;
}
