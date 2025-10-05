export interface ListItem {
  id: number;
  name: string;
  code: string;
  parent_id?: {
    id: number,
    name: string,
    code: string
  };
  list_id: number;
}
