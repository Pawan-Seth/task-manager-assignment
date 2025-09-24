// src/screens/TaskFormScreen.tsx
import React, { useState } from "react";
import { View, TextInput, Button, Alert } from "react-native";
import {
  useAddTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} from "../features/tasks/taskApi";
import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../navigation/types";

type Props = {
  navigation: StackNavigationProp<RootStackParamList, "TaskForm">;
  route: RouteProp<RootStackParamList, "TaskForm">;
};

export default function TaskFormScreen({ navigation, route }: Props) {
  const task = route.params?.task;
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");

  const [addTask, { isLoading: isAdding }] = useAddTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();
  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

  const saving = isAdding || isUpdating;
  const deleting = isDeleting;

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Validation", "Title is required.");
      return;
    }

    try {
      if (task) {
        await updateTask({ id: task.id, title: title.trim(), description: description?.trim() });
      } else {
        await addTask({ title: title.trim(), description: description?.trim() });
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", (err as any)?.message ?? "Could not save task");
    }
  };

  const confirmDelete = () => {
    if (!task) return;
    Alert.alert("Delete task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTask(task.id);
            navigation.goBack();
          } catch (err) {
            Alert.alert("Error", "Could not delete task");
          }
        },
      },
    ]);
  };

  return (
    <View style={{ padding: 16 }}>
      <TextInput
        placeholder="Title (required)"
        value={title}
        onChangeText={setTitle}
        style={{ borderBottomWidth: 1, marginBottom: 12, paddingVertical: 8 }}
      />
      <TextInput
        placeholder="Description (optional)"
        value={description}
        onChangeText={setDescription}
        style={{ borderBottomWidth: 1, marginBottom: 12, paddingVertical: 8 }}
        multiline
      />
      <Button title={task ? (saving ? "Saving..." : "Save") : saving ? "Adding..." : "Add"} onPress={handleSave} disabled={saving} />
      {task ? (
        <View style={{ marginTop: 12 }}>
          <Button title={deleting ? "Deleting..." : "Delete"} onPress={confirmDelete} color="red" disabled={deleting} />
        </View>
      ) : null}
    </View>
  );
}
