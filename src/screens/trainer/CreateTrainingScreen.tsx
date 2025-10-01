"use client";

import { Button } from "@/src/components/Button";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import { colors } from "../../theme/colors";

interface CreateTrainingParams {
  clientId: string;
}

type Props = NativeStackScreenProps<
  { CreateTraining: CreateTrainingParams },
  "CreateTraining"
>;

interface Exercise {
  id: string;
  name: string;
  description: string | null;
  video_url: string;
}

interface SelectedExercise {
  exercise: Exercise;
  sets: string;
  reps: string;
}

export const CreateTrainingScreen = ({ route, navigation }: Props) => {
  const { clientId } = route.params;
  const { profile } = useAuth();
  const [trainingName, setTrainingName] = useState("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExercises, setSelectedExercises] = useState<
    SelectedExercise[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showExercisePicker, setShowExercisePicker] = useState(false);

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    try {
      const { data, error } = await supabase
        .from("exercises")
        .select("*")
        .order("name");

      if (error) throw error;
      setExercises(data || []);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      Alert.alert("Error", "Failed to load exercises");
    } finally {
      setLoading(false);
    }
  };

  const addExercise = (exercise: Exercise) => {
    setSelectedExercises([
      ...selectedExercises,
      { exercise, sets: "3", reps: "10" },
    ]);
    setShowExercisePicker(false);
  };

  const removeExercise = (index: number) => {
    setSelectedExercises(selectedExercises.filter((_, i) => i !== index));
  };

  const updateExercise = (
    index: number,
    field: "sets" | "reps",
    value: string
  ) => {
    const updated = [...selectedExercises];
    updated[index][field] = value;
    setSelectedExercises(updated);
  };

  const handleSave = async () => {
    if (!trainingName.trim()) {
      Alert.alert("Error", "Please enter a training name");
      return;
    }

    if (selectedExercises.length === 0) {
      Alert.alert("Error", "Please add at least one exercise");
      return;
    }

    setSaving(true);
    try {
      // Create training
      const { data: training, error: trainingError } = await supabase
        .from("trainings")
        .insert({
          client_id: clientId,
          trainer_id: profile?.id,
          name: trainingName,
        })
        .select()
        .single();

      if (trainingError) throw trainingError;

      // Add exercises to training
      const trainingExercises = selectedExercises.map((se, index) => ({
        training_id: training.id,
        exercise_id: se.exercise.id,
        sets: Number.parseInt(se.sets) || 0,
        reps: Number.parseInt(se.reps) || 0,
        order_index: index,
      }));

      const { error: exercisesError } = await supabase
        .from("training_exercises")
        .insert(trainingExercises);

      if (exercisesError) throw exercisesError;

      Alert.alert("Success", "Training plan created successfully", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error("Error creating training:", error);
      Alert.alert("Error", "Failed to create training plan");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Training Plan</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Training Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Upper Body Day A"
            value={trainingName}
            onChangeText={setTrainingName}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Exercises ({selectedExercises.length})
          </Text>

          {selectedExercises.map((se, index) => (
            <View key={index} style={styles.exerciseCard}>
              <View style={styles.exerciseHeader}>
                <Text style={styles.exerciseName}>{se.exercise.name}</Text>
                <TouchableOpacity onPress={() => removeExercise(index)}>
                  <Ionicons
                    name="close-circle"
                    size={24}
                    color={colors.error}
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.exerciseInputs}>
                <View style={styles.exerciseInput}>
                  <Text style={styles.inputLabel}>Sets</Text>
                  <TextInput
                    style={styles.smallInput}
                    value={se.sets}
                    onChangeText={(value) =>
                      updateExercise(index, "sets", value)
                    }
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.exerciseInput}>
                  <Text style={styles.inputLabel}>Reps</Text>
                  <TextInput
                    style={styles.smallInput}
                    value={se.reps}
                    onChangeText={(value) =>
                      updateExercise(index, "reps", value)
                    }
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </View>
          ))}

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowExercisePicker(true)}
          >
            <Ionicons
              name="add-circle-outline"
              size={24}
              color={colors.primary}
            />
            <Text style={styles.addButtonText}>Add Exercise</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Create Training Plan"
          onPress={handleSave}
          loading={saving}
        />
      </View>

      {showExercisePicker && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Exercise</Text>
              <TouchableOpacity onPress={() => setShowExercisePicker(false)}>
                <Ionicons name="close" size={28} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.exerciseList}>
              {exercises
                .filter(
                  (ex) =>
                    !selectedExercises.find((se) => se.exercise.id === ex.id)
                )
                .map((exercise) => (
                  <TouchableOpacity
                    key={exercise.id}
                    style={styles.exerciseOption}
                    onPress={() => addExercise(exercise)}
                  >
                    <Text style={styles.exerciseOptionName}>
                      {exercise.name}
                    </Text>
                    <Text style={styles.exerciseOptionDesc}>
                      {exercise.description}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.secondary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 16,
  },
  exerciseCard: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  exerciseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
  exerciseInputs: {
    flexDirection: "row",
    gap: 16,
  },
  exerciseInput: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  smallInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: "center",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  footer: {
    padding: 16,
    backgroundColor: colors.secondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modal: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colors.secondary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text.primary,
  },
  exerciseList: {
    padding: 16,
  },
  exerciseOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  exerciseOptionName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
    marginBottom: 4,
  },
  exerciseOptionDesc: {
    fontSize: 14,
    color: colors.text.secondary,
  },
});
