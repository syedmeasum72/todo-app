// App.js
import React, { useState, useEffect } from "react";
import {View,Text, TextInput, TouchableOpacity, FlatList, StyleSheet} from "react-native";
import {collection,addDoc,updateDoc,deleteDoc,doc,onSnapshot} from "firebase/firestore";
import { db } from "./firebase";

export default function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const tasksRef = collection(db, "tasks");

  useEffect(() => {
    const unsubscribe = onSnapshot(tasksRef, snapshot => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTasks(data);
    });
    return () => unsubscribe();
  }, []);

  const reset = () => {
    setTask("");
    setPriority("Medium");
    setEditingId(null);
  };

  const saveTask = async () => {
    if (!task.trim()) return;

    if (editingId) {
      await updateDoc(doc(db, "tasks", editingId), {
        title: task,
        priority
      });
    } else {
      await addDoc(tasksRef, {
        title: task,
        priority
      });
    }
    reset();
  };

  const editTask = (item) => {
    setTask(item.title);
    setPriority(item.priority);
    setEditingId(item.id);
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  };

  const priorityColor = (level) => {
    if (level === "High") return "#ff6b6b";
    if (level === "Medium") return "#ffd93d";
    return "#6bcf97";
  };

  const PriorityBadge = ({ level }) => (
    <View style={[styles.badge, { backgroundColor: priorityColor(level) }]}>
      <Text style={styles.badgeText}>{level}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Todo List</Text>

      <View style={styles.inputCard}>
        <TextInput
          style={styles.input}
          placeholder="Enter Your Task"
          value={task}
          onChangeText={setTask}
        />

        <View style={styles.priorityRow}>
          {["Low", "Medium", "High"].map(level => (
            <TouchableOpacity
              key={level}
              style={[
                styles.priorityOption,
                { backgroundColor: priorityColor(level) },
                priority === level && styles.prioritySelected
              ]}
              onPress={() => setPriority(level)}
            >
              <Text style={styles.priorityText}>{level}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={saveTask}>
          <Text style={styles.addBtnText}>
            {editingId ? "Update Task" : "Add Task"}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.taskTitle}>{item.title}</Text>
              <PriorityBadge level={item.priority} />
            </View>

            <View style={styles.actions}>
              <TouchableOpacity onPress={() => editTask(item)}>
                <Text style={styles.edit}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteTask(item.id)}>
                <Text style={styles.delete}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f6f7fb",
    padding: 20,
    paddingTop: 50
  },
  header: {
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 20
  },

  inputCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    elevation: 3
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12
  },

  priorityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12
  },

  priorityOption: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    opacity: 0.8
  },

  prioritySelected: {
    borderWidth: 2,
    borderColor: "#000",
    opacity: 1
  },

  priorityText: {
    fontWeight: "800",
    color: "#000"
  },

  addBtn: {
    backgroundColor: "#4dabff",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center"
  },

  addBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16
  },

  taskCard: {
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2
  },

  taskTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6
  },

  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#000"
  },

  actions: {
    alignItems: "flex-end"
  },

  edit: {
    fontWeight: "700",
    color: "#4dabff",
    marginBottom: 6
  },

  delete: {
    fontWeight: "700",
    color: "#ff6b6b"
  }
});
