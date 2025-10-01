"use client";
import { Button } from "@/src/components/Button";
import { supabase } from "@/src/lib/supabase";
import { colors } from "@/src/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type RootStackParamList = {
  ClientDetail: { clientId: string };
  TrainingDetail: { trainingId: string };
  CreateTraining: { clientId: string }; // <-- Add this
  ScheduleWorkout: { clientId: string }; // <-- Add this
};

type Props = NativeStackScreenProps<RootStackParamList, "ClientDetail">;

interface Training {
  id: string;
  name: string;
  created_at: string;
  exercise_count: number;
}

export function ClientDetailScreen({ route, navigation }: Props) {
  const { clientId } = route.params;
  const [client, setClient] = useState<any>(null);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClientData();
  }, []);

  const fetchClientData = async () => {
    try {
      // Fetch client info
      const { data: clientData, error: clientError } = await supabase
        .from("users")
        .select("id, username, created_at")
        .eq("id", clientId)
        .single();

      if (clientError) throw clientError;
      setClient(clientData);

      // Fetch trainings with exercise count
      const { data: trainingsData, error: trainingsError } = await supabase
        .from("trainings")
        .select(
          `
          id,
          name,
          created_at,
          training_exercises (count)
        `
        )
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (trainingsError) throw trainingsError;

      const formattedTrainings = trainingsData?.map((t: any) => ({
        id: t.id,
        name: t.name,
        created_at: t.created_at,
        exercise_count: t.training_exercises?.[0]?.count || 0,
      }));

      setTrainings(formattedTrainings || []);
    } catch (error) {
      console.error("Error fetching client data:", error);
      Alert.alert("Error", "Failed to load client data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTraining = () => {
    navigation.navigate("CreateTraining", { clientId });
  };

  const handleScheduleWorkout = () => {
    navigation.navigate("ScheduleWorkout", { clientId });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.secondary} />
        </TouchableOpacity>
        <View style={styles.clientAvatar}>
          <Ionicons name="person" size={48} color={colors.primary} />
        </View>
        <Text style={styles.clientName}>{client?.username}</Text>
        <Text style={styles.memberSince}>
          Member since {new Date(client?.created_at).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.actionsContainer}>
          <Button
            title="Create Training Plan"
            onPress={handleCreateTraining}
            style={styles.actionButton}
          />
          <Button
            title="Schedule Workout"
            onPress={handleScheduleWorkout}
            variant="outline"
            style={styles.actionButton}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Training Plans ({trainings.length})
          </Text>
          {trainings.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="barbell-outline"
                size={48}
                color={colors.text.secondary}
              />
              <Text style={styles.emptyText}>No training plans yet</Text>
            </View>
          ) : (
            trainings.map((training) => (
              <TouchableOpacity
                key={training.id}
                style={styles.trainingCard}
                onPress={() =>
                  navigation.navigate("TrainingDetail", {
                    trainingId: training.id,
                  })
                }
              >
                <View style={styles.trainingIcon}>
                  <Ionicons name="barbell" size={24} color={colors.primary} />
                </View>
                <View style={styles.trainingInfo}>
                  <Text style={styles.trainingName}>{training.name}</Text>
                  <Text style={styles.trainingMeta}>
                    {training.exercise_count} exercises • Created{" "}
                    {new Date(training.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.text.secondary}
                />
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background.primary,
  },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 60,
    paddingBottom: 32,
    alignItems: "center",
    position: "relative",
  },
  backButton: {
    position: "absolute",
    top: 60,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  clientAvatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  clientName: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.secondary,
  },
  memberSince: {
    fontSize: 14,
    color: colors.primaryLight,
    marginTop: 4,
  },
  content: {
    padding: 16,
  },
  actionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    width: "100%",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  trainingCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  trainingIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  trainingInfo: {
    flex: 1,
    gap: 4,
  },
  trainingName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
  trainingMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
});
