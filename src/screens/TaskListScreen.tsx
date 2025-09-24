
import React from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { useGetTasksQuery } from "../features/tasks/taskApi";
import { RootStackParamList } from "../navigation/types";
import { StackNavigationProp } from "@react-navigation/stack";
import { Task } from "../types/task";
import FAB from "../component/FAB";

type Props = {
  navigation: StackNavigationProp<RootStackParamList, "Tasks">;
};

function formatDate(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString();
}

export default function TaskListScreen({ navigation }: Props) {
  const { data: tasks, isLoading } = useGetTasksQuery();

  return (
    <View style={{ flex: 1, padding: 16 }}>
      {isLoading ? <ActivityIndicator size="small" /> : null}

      <FlatList
        contentContainerStyle={{ paddingBottom: 120 }}
        data={tasks || []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }: { item: Task }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate("TaskForm", { task: item })}
            style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#eee" }}
          >
            <Text style={{ fontSize: 18 }}>{item.title}</Text>
            <Text style={{ color: "gray", marginTop: 4 }}>{formatDate(item.updatedAt)}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={() => <Text style={{ color: "gray" }}>No tasks yet — press + to add</Text>}
      />

      <FAB onPress={() => navigation.navigate("TaskForm")} />
    </View>
  );
}
