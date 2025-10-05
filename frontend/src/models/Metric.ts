import { Module } from "./Module";

export interface Metric {
  id: number;
  name: string;
  module: Module;
  format: string;
  formula: string;
  summary: string;
}