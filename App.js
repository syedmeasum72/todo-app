// App.js
import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export default function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const tasksRef = collection(db, "tasks");

  useEffect(() => {
    const unsubscribe = onSnapshot(tasksRef, snapshot => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTasks(list);
    });
    return () => unsubscribe();
  }, []);

  const resetForm = () => {
    setTask("");
    setPriority("Medium");
    setEditingId(null);
  };

  const saveTask = async () => {
    if (!task.trim()) return;

    if (editingId) {
      await updateDoc(doc(db, "tasks", editingId), { title: task, priority });
      resetForm();
    } else {
      await addDoc(tasksRef, { title: task, priority });
      resetForm();
    }
  };

  const editTask = (t) => {
    setTask(t.title);
    setPriority(t.priority);
    setEditingId(t.id);
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const getPriorityColor = (level) => {
    switch (level) {
      case "High": return "#ff6b6b";
      case "Medium": return "#ffd93d";
      case "Low": return "#6bcB77";
      default: return "#ccc";
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>🔥 My To-Do List</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter a task..."
        value={task}
        onChangeText={setTask}
      />

      <View style={styles.row}>
        {["High", "Medium", "Low"].map(level => (
          <TouchableOpacity
            key={level}
            style={[
              styles.priorityBtn,
              { backgroundColor: getPriorityColor(level) },
              priority === level && styles.activePriority
            ]}
            onPress={() => setPriority(level)}
          >
            <Text style={styles.priorityText}>{level}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={saveTask}>
        <Text style={styles.saveText}>{editingId ? "Update Task" : "Add Task"}</Text>
      </TouchableOpacity>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.taskCard, { borderLeftColor: getPriorityColor(item.priority) }]}>
            <Text style={styles.taskTitle}>{item.title}</Text>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.editBtn} onPress={() => editTask(item)}>
                <Text>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteTask(item.id)}>
                <Text>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50, backgroundColor: "#f0f4f7" },
  heading: { fontSize: 28, fontWeight: "700", marginBottom: 20, textAlign: "center", color: "#2c3e50" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 10, marginBottom: 12, backgroundColor: "#fff" },
  row: { flexDirection: "row", justifyContent: "space-around", marginBottom: 12 },
  priorityBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, opacity: 0.7 },
  activePriority: { borderWidth: 2, borderColor: "#000", opacity: 1 },
  priorityText: { fontWeight: "700", color: "#fff" },
  saveBtn: { padding: 14, backgroundColor: "#4dabff", borderRadius: 10, alignItems: "center", marginBottom: 20 },
  saveText: { fontWeight: "700", color: "#fff", fontSize: 16 },
  taskCard: { flexDirection: "row", justifyContent: "space-between", padding: 14, borderRadius: 10, backgroundColor: "#fff", marginBottom: 10, borderLeftWidth: 6 },
  taskTitle: { fontSize: 16, fontWeight: "600", color: "#2c3e50", flex: 1 },
  actionRow: { flexDirection: "row", gap: 10 },
  editBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6, backgroundColor: "#ffe9a8" },
  deleteBtn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6, backgroundColor: "#ffc7c7" }
});
