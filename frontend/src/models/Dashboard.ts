import { Module } from "./Module";


export interface Dashboard {
  id: number;
  name: string;
  description: string;
  modules: Module[];
  modelId: number;
}