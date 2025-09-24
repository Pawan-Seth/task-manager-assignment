// src/api/sqliteBaseQuery.ts
import * as taskService from "../services/taskService";
import { Task } from "../types/task";
import { BaseQueryFn } from "@reduxjs/toolkit/query";

interface SQLiteQueryArgs {
  type: "getTasks" | "addTask" | "updateTask" | "deleteTask";
  args?: any;
}

// Make it conform to BaseQueryFn
export const sqliteBaseQuery: BaseQueryFn<
  SQLiteQueryArgs,
  Task[], 
  { status: string; data: any }
> = async ({ type, args }) => {
  try {
    switch (type) {
      case "getTasks":
        return { data: await taskService.getTasks() };

      case "addTask":
        await taskService.addTask(args);
        return { data: await taskService.getTasks() };

      case "updateTask":
        await taskService.updateTask(args);
        return { data: await taskService.getTasks() };

      case "deleteTask":
        await taskService.deleteTask(args.id);
        return { data: await taskService.getTasks() };

      default:
        throw new Error("Unknown SQLite query type");
    }
  } catch (err: any) {
    return { error: { status: "CUSTOM_ERROR", data: err.message } };
  }
};
