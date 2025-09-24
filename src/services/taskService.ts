import { getDBConnection } from '../db';
import { Task } from '../types/task';


export const getTaskById = async (id: number): Promise<Task | null> => {
  const db = await getDBConnection();
  const results = await db.executeSql("SELECT * FROM tasks WHERE id = ? LIMIT 1", [id]);
  const rows = results[0].rows;
  if (rows.length > 0) return rows.item(0) as Task;
  return null;
};

export const getTasks = async (): Promise<Task[]> => {
  console.log('fetching data');
  
  const db = await getDBConnection();
  const results = await db.executeSql(
    'SELECT * FROM tasks ORDER BY updatedAt DESC',
  );
  console.log('results while fercing', results);
  
  const rows = results[0].rows;
  let tasks: Task[] = [];
  for (let i = 0; i < rows.length; i++) tasks.push(rows.item(i));
  return tasks;
};

export const addTask = async (task: { title: string; description?: string }) => {
  console.log('chekcing dqta', task);
  
  const db = await getDBConnection();
  const updatedAt = new Date().toISOString();
  await db.executeSql(
    "INSERT INTO tasks (title, description, updatedAt) VALUES (?, ?, ?)",
    [task.title, task.description ?? "", updatedAt]
  );
};

export const updateTask = async (task: { id: number; title: string; description?: string }) => {
  const db = await getDBConnection();
  const updatedAt = new Date().toISOString();
  await db.executeSql(
    "UPDATE tasks SET title=?, description=?, updatedAt=? WHERE id=?",
    [task.title, task.description ?? "", updatedAt, task.id]
  );
};

export const deleteTask = async (id: number) => {
  const db = await getDBConnection();
  await db.executeSql("DELETE FROM tasks WHERE id=?", [id]);
};