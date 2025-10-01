// src/lib/supabase.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://lrnmrlubvrpagxvvntqc.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxybm1ybHVidnJwYWd4dnZudHFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxNjkyMjYsImV4cCI6MjA3NDc0NTIyNn0.zpHTKZFnZYeFNOzQrvpmNsxaNq0_OKxn1fbYIG5PEQQ";

// Choose storage based on platform
const getStorage = () => {
  if (typeof window !== "undefined") {
    // Web environment
    return window.localStorage;
  } else {
    // React Native environment
    return AsyncStorage;
  }
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: getStorage(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          username: string;
          password_hash: string;
          role: "trainer" | "client";
          trainer_id: string | null;
          created_at: string;
        };
      };
      exercises: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          video_url: string;
          created_at: string;
        };
      };
      trainings: {
        Row: {
          id: string;
          client_id: string;
          trainer_id: string;
          name: string;
          created_at: string;
        };
      };
      training_exercises: {
        Row: {
          id: string;
          training_id: string;
          exercise_id: string;
          sets: number;
          reps: number;
          order_index: number;
          created_at: string;
        };
      };
      calendar: {
        Row: {
          id: string;
          client_id: string;
          training_id: string;
          date: string;
          status: "planned" | "completed";
          created_at: string;
        };
      };
      feedback: {
        Row: {
          id: string;
          calendar_id: string;
          weight_used: any;
          video_url: string | null;
          comments: string | null;
          created_at: string;
        };
      };
    };
  };
};
