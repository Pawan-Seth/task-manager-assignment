import { createApi } from "@reduxjs/toolkit/query/react";
import { sqliteBaseQuery } from "../../api/sqliteBaseQuery";
import { Task } from "../../types/task";

export const taskApi = createApi({
  reducerPath: "taskApi",
  baseQuery: sqliteBaseQuery,
  tagTypes: ["Tasks"],
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], void>({
      query: () => ({ type: "getTasks" }),
      providesTags: ["Tasks"],
    }),
    addTask: builder.mutation<Task[], { title: string; description?: string }>({
      query: (task) => ({ type: "addTask", args: task }),
      invalidatesTags: ["Tasks"],
    }),
    updateTask: builder.mutation<Task[], { id: number; title: string; description?: string }>({
      query: (task) => ({ type: "updateTask", args: task }),
      invalidatesTags: ["Tasks"],
    }),
    deleteTask: builder.mutation<Task[], number>({
      query: (id) => ({ type: "deleteTask", args: { id } }),
      invalidatesTags: ["Tasks"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useAddTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = taskApi;
