export interface List {
  id: number;
  name: string;
  parent_id?: {
    id: number,
    name: string
  };
  list_items: [
    {
      count: number;
    }
  ];
}
