"use client";

import { useAuth } from "@/src/context/AuthContext";
import { supabase } from "@/src/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../../theme/colors";

interface Client {
  id: string;
  username: string;
}

interface Stats {
  totalClients: number;
  activeWorkouts: number;
  completedToday: number;
}

export const TrainerHomeScreen = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalClients: 0,
    activeWorkouts: 0,
    completedToday: 0,
  });
  const [recentClients, setRecentClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch clients
      const { data: clients, error: clientsError } = await supabase
        .from("users")
        .select("id, username")
        .eq("trainer_id", profile?.id)
        .eq("role", "client");

      if (clientsError) throw clientsError;

      // Fetch today's completed workouts
      const today = new Date().toISOString().split("T")[0];
      const { data: completedWorkouts, error: workoutsError } = await supabase
        .from("calendar")
        .select("id")
        .eq("status", "completed")
        .eq("date", today)
        .in("client_id", clients?.map((c) => c.id) || []);

      if (workoutsError) throw workoutsError;

      // Fetch active (planned) workouts
      const { data: activeWorkouts, error: activeError } = await supabase
        .from("calendar")
        .select("id")
        .eq("status", "planned")
        .gte("date", today)
        .in("client_id", clients?.map((c) => c.id) || []);

      if (activeError) throw activeError;

      setStats({
        totalClients: clients?.length || 0,
        activeWorkouts: activeWorkouts?.length || 0,
        completedToday: completedWorkouts?.length || 0,
      });

      setRecentClients(clients?.slice(0, 5) || []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back,</Text>
        <Text style={styles.name}>{profile?.username}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="people" size={32} color={colors.primary} />
          <Text style={styles.statValue}>{stats.totalClients}</Text>
          <Text style={styles.statLabel}>Total Clients</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="barbell" size={32} color={colors.primary} />
          <Text style={styles.statValue}>{stats.activeWorkouts}</Text>
          <Text style={styles.statLabel}>Active Workouts</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={32} color={colors.success} />
          <Text style={styles.statValue}>{stats.completedToday}</Text>
          <Text style={styles.statLabel}>Completed Today</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Clients</Text>
        {recentClients.length === 0 ? (
          <Text style={styles.emptyText}>No clients yet</Text>
        ) : (
          recentClients.map((client) => (
            <View key={client.id} style={styles.clientCard}>
              <View style={styles.clientAvatar}>
                <Ionicons name="person" size={24} color={colors.primary} />
              </View>
              <Text style={styles.clientName}>{client.username}</Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.text.secondary}
              />
            </View>
          ))
        )}
      </View>
    </ScrollView>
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
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: colors.primary,
  },
  greeting: {
    fontSize: 16,
    color: colors.primaryLight,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.secondary,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.secondary,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: "center",
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text.primary,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: "center",
    paddingVertical: 32,
  },
  clientCard: {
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
  clientAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  clientName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: colors.text.primary,
  },
});
