export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type TaskPriority = "low" | "medium" | "high";

export type TaskCategory =
  | "home"
  | "college"
  | "work"
  | "shopping"
  | "personal"
  | "important";

export type ActivityKind =
  | "task_created"
  | "task_updated"
  | "task_completed"
  | "task_reopened"
  | "task_deleted"
  | "note_created"
  | "note_updated"
  | "note_deleted"
  | "goal_created"
  | "goal_updated"
  | "goal_completed"
  | "goal_deleted"
  | "milestone_created"
  | "milestone_updated"
  | "milestone_completed"
  | "milestone_deleted"
  | "habit_created"
  | "habit_updated"
  | "habit_completed"
  | "habit_unchecked"
  | "habit_deleted"
  | "profile_updated";

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          date_of_birth: string | null;
          avatar_url: string | null;
          bio: string;
          timezone: string;
          week_starts_on: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          date_of_birth?: string | null;
          avatar_url?: string | null;
          bio?: string;
          timezone?: string;
          week_starts_on?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          date_of_birth?: string | null;
          avatar_url?: string | null;
          bio?: string;
          timezone?: string;
          week_starts_on?: number;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          due_at: string | null;
          priority: TaskPriority;
          category: TaskCategory;
          completed: boolean;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          due_at?: string | null;
          priority?: TaskPriority;
          category?: TaskCategory;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          due_at?: string | null;
          priority?: TaskPriority;
          category?: TaskCategory;
          completed?: boolean;
          completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title?: string;
          content?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          content?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          deadline: string | null;
          progress: number;
          completed: boolean;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          deadline?: string | null;
          progress?: number;
          completed?: boolean;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          deadline?: string | null;
          progress?: number;
          completed?: boolean;
          completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      goal_milestones: {
        Row: {
          id: string;
          user_id: string;
          goal_id: string;
          title: string;
          completed: boolean;
          completed_at: string | null;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          goal_id: string;
          title: string;
          completed?: boolean;
          completed_at?: string | null;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          completed?: boolean;
          completed_at?: string | null;
          position?: number;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          icon: string;
          target_count: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          icon?: string;
          target_count?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          icon?: string;
          target_count?: number;
          active?: boolean;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      habit_completions: {
        Row: {
          id: string;
          user_id: string;
          habit_id: string;
          completed_on: string;
          count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          habit_id: string;
          completed_on: string;
          count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          count?: number;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      activity_history: {
        Row: {
          id: string;
          user_id: string;
          kind: ActivityKind;
          entity_type: string;
          entity_id: string | null;
          message: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind: ActivityKind;
          entity_type: string;
          entity_id?: string | null;
          message: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: Relationship[];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      task_priority: TaskPriority;
      task_category: TaskCategory;
      activity_kind: ActivityKind;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<
  Name extends keyof Database["public"]["Tables"]
> = Database["public"]["Tables"][Name]["Row"];

export type Inserts<
  Name extends keyof Database["public"]["Tables"]
> = Database["public"]["Tables"][Name]["Insert"];

export type Updates<
  Name extends keyof Database["public"]["Tables"]
> = Database["public"]["Tables"][Name]["Update"];

export type Profile = Tables<"profiles">;
export type Task = Tables<"tasks">;
export type Note = Tables<"notes">;
export type Goal = Tables<"goals">;
export type GoalMilestone = Tables<"goal_milestones">;
export type Habit = Tables<"habits">;
export type HabitCompletion = Tables<"habit_completions">;
export type Activity = Tables<"activity_history">;
