import { Timescale } from "./Timescale";
import { List } from "./List";


export interface Module {
  id: number;
  name: string;
  description: string;
  timescale: Timescale;
  listsApplied: List[];
  modelId: number;
}