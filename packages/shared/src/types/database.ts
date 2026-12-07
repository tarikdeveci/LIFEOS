export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      ai_model_routes: {
        Row: {
          fallback_model: string | null
          primary_model: string
          route: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          fallback_model?: string | null
          primary_model: string
          route: string
          updated_at?: string
        }
        Update: {
          fallback_model?: string | null
          primary_model?: string
          route?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_routes_fallback_model_fkey"
            columns: ["fallback_model"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_model_routes_primary_model_fkey"
            columns: ["primary_model"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_models: {
        Row: {
          api_key_secret: string
          api_model: string
          base_url: string | null
          cached_input_per_mtok: number | null
          enabled: boolean
          extra_params: NonNullable<Json>
          id: string
          input_per_mtok: number
          output_per_mtok: number
          provider: string
        }
        ComputedFields: never
        Insert: {
          api_key_secret: string
          api_model: string
          base_url?: string | null
          cached_input_per_mtok?: number | null
          enabled?: boolean
          extra_params?: NonNullable<Json>
          id: string
          input_per_mtok: number
          output_per_mtok: number
          provider: string
        }
        Update: {
          api_key_secret?: string
          api_model?: string
          base_url?: string | null
          cached_input_per_mtok?: number | null
          enabled?: boolean
          extra_params?: NonNullable<Json>
          id?: string
          input_per_mtok?: number
          output_per_mtok?: number
          provider?: string
        }
        Relationships: []
      }
      api_keys: {
        Row: {
          created_at: string | null
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      calendar_busy: {
        Row: {
          ends_at: string
          id: number
          starts_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ends_at: string
          id?: number
          starts_at: string
          user_id: string
        }
        Update: {
          ends_at?: string
          id?: number
          starts_at?: string
          user_id?: string
        }
        Relationships: []
      }
      calendar_feeds: {
        Row: {
          created_at: string
          last_fetched_at: string | null
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          last_fetched_at?: string | null
          token_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          last_fetched_at?: string | null
          token_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      calendar_sync_outbox: {
        Row: {
          attempts: number
          block_id: string | null
          created_at: string
          google_event_id: string | null
          id: number
          last_error: string | null
          op: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          block_id?: string | null
          created_at?: string
          google_event_id?: string | null
          id?: number
          last_error?: string | null
          op: string
          user_id: string
        }
        Update: {
          attempts?: number
          block_id?: string | null
          created_at?: string
          google_event_id?: string | null
          id?: number
          last_error?: string | null
          op?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_plans: {
        Row: {
          ai_suggestions: Json | null
          created_at: string | null
          date: string
          energy_level: number | null
          id: string
          minimum_mode: boolean
          notes: string | null
          ritual_completed_at: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_suggestions?: Json | null
          created_at?: string | null
          date: string
          energy_level?: number | null
          id?: string
          minimum_mode?: boolean
          notes?: string | null
          ritual_completed_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          ai_suggestions?: Json | null
          created_at?: string | null
          date?: string
          energy_level?: number | null
          id?: string
          minimum_mode?: boolean
          notes?: string | null
          ritual_completed_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      daily_reports: {
        Row: {
          checkin: NonNullable<Json>
          created_at: string
          date: string
          facts: NonNullable<Json>
          narrative: Json | null
          opened_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checkin?: NonNullable<Json>
          created_at?: string
          date: string
          facts?: NonNullable<Json>
          narrative?: Json | null
          opened_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          checkin?: NonNullable<Json>
          created_at?: string
          date?: string
          facts?: NonNullable<Json>
          narrative?: Json | null
          opened_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          id: number
          name: string
          platform: string | null
          props: NonNullable<Json>
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          name: string
          platform?: string | null
          props?: NonNullable<Json>
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          name?: string
          platform?: string | null
          props?: NonNullable<Json>
          user_id?: string | null
        }
        Relationships: []
      }
      exercises: {
        Row: {
          category: string
          created_at: string | null
          equipment: string[] | null
          id: string
          image_start_url: string | null
          image_url: string | null
          instructions: string | null
          is_bodyweight: boolean | null
          met_value: number | null
          muscle_group_id: number | null
          name: string
          name_en: string | null
          secondary_muscle_group_ids: number[] | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string | null
          equipment?: string[] | null
          id?: string
          image_start_url?: string | null
          image_url?: string | null
          instructions?: string | null
          is_bodyweight?: boolean | null
          met_value?: number | null
          muscle_group_id?: number | null
          name: string
          name_en?: string | null
          secondary_muscle_group_ids?: number[] | null
          user_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          equipment?: string[] | null
          id?: string
          image_start_url?: string | null
          image_url?: string | null
          instructions?: string | null
          is_bodyweight?: boolean | null
          met_value?: number | null
          muscle_group_id?: number | null
          name?: string
          name_en?: string | null
          secondary_muscle_group_ids?: number[] | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exercises_muscle_group_id_fkey"
            columns: ["muscle_group_id"]
            isOneToOne: false
            referencedRelation: "muscle_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_sessions: {
        Row: {
          block_id: string | null
          created_at: string
          ended_at: string
          id: string
          minutes: number
          started_at: string
          task_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          block_id?: string | null
          created_at?: string
          ended_at: string
          id?: string
          minutes: number
          started_at: string
          task_id?: string | null
          user_id: string
        }
        Update: {
          block_id?: string | null
          created_at?: string
          ended_at?: string
          id?: string
          minutes?: number
          started_at?: string
          task_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_sessions_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "time_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "focus_sessions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      food_aliases: {
        Row: {
          corpus_fdc_id: string | null
          created_at: string | null
          food_item_id: string | null
          id: string
          phrase: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          corpus_fdc_id?: string | null
          created_at?: string | null
          food_item_id?: string | null
          id?: string
          phrase: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          corpus_fdc_id?: string | null
          created_at?: string | null
          food_item_id?: string | null
          id?: string
          phrase?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "food_aliases_corpus_fdc_id_fkey"
            columns: ["corpus_fdc_id"]
            isOneToOne: false
            referencedRelation: "food_corpus"
            referencedColumns: ["fdc_id"]
          },
          {
            foreignKeyName: "food_aliases_food_item_id_fkey"
            columns: ["food_item_id"]
            isOneToOne: false
            referencedRelation: "food_items"
            referencedColumns: ["id"]
          },
        ]
      }
      food_corpus: {
        Row: {
          barcode: string | null
          carbs: number
          created_at: string | null
          dataset: string
          description: string
          embedding: string | null
          embedding_text: string | null
          fat: number
          fdc_id: string
          fiber: number
          kcal: number
          measure_grams: number[]
          protein: number
          search_text: string
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          carbs?: number
          created_at?: string | null
          dataset: string
          description: string
          embedding?: string | null
          embedding_text?: string | null
          fat?: number
          fdc_id: string
          fiber?: number
          kcal: number
          measure_grams?: number[]
          protein?: number
          search_text: string
        }
        Update: {
          barcode?: string | null
          carbs?: number
          created_at?: string | null
          dataset?: string
          description?: string
          embedding?: string | null
          embedding_text?: string | null
          fat?: number
          fdc_id?: string
          fiber?: number
          kcal?: number
          measure_grams?: number[]
          protein?: number
          search_text?: string
        }
        Relationships: []
      }
      food_gaps: {
        Row: {
          hits: number
          id: string
          last_seen: string | null
          phrase: string
          reason: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          hits?: number
          id?: string
          last_seen?: string | null
          phrase: string
          reason: string
          user_id?: string | null
        }
        Update: {
          hits?: number
          id?: string
          last_seen?: string | null
          phrase?: string
          reason?: string
          user_id?: string | null
        }
        Relationships: []
      }
      food_items: {
        Row: {
          aliases: string[] | null
          calories: number
          carbs: number
          category: string | null
          confirmed_at: string | null
          created_at: string | null
          embedding: string | null
          embedding_text: string | null
          estimate_confidence: number | null
          estimate_model: string | null
          estimate_note: string | null
          estimated_at: string | null
          fat: number
          fiber: number
          id: string
          is_countable: boolean
          is_verified: boolean | null
          name: string
          name_en: string | null
          portion_count: number | null
          protein: number
          serving_size: number
          serving_unit: string
          source: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          aliases?: string[] | null
          calories: number
          carbs?: number
          category?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          embedding?: string | null
          embedding_text?: string | null
          estimate_confidence?: number | null
          estimate_model?: string | null
          estimate_note?: string | null
          estimated_at?: string | null
          fat?: number
          fiber?: number
          id?: string
          is_countable?: boolean
          is_verified?: boolean | null
          name: string
          name_en?: string | null
          portion_count?: number | null
          protein?: number
          serving_size?: number
          serving_unit?: string
          source?: string
          user_id?: string | null
        }
        Update: {
          aliases?: string[] | null
          calories?: number
          carbs?: number
          category?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          embedding?: string | null
          embedding_text?: string | null
          estimate_confidence?: number | null
          estimate_model?: string | null
          estimate_note?: string | null
          estimated_at?: string | null
          fat?: number
          fiber?: number
          id?: string
          is_countable?: boolean
          is_verified?: boolean | null
          name?: string
          name_en?: string | null
          portion_count?: number | null
          protein?: number
          serving_size?: number
          serving_unit?: string
          source?: string
          user_id?: string | null
        }
        Relationships: []
      }
      goal_entries: {
        Row: {
          amount: number
          created_at: string
          entry_date: string
          goal_id: string
          id: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          entry_date: string
          goal_id: string
          id?: string
          note?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          entry_date?: string
          goal_id?: string
          id?: string
          note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_entries_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          count_mode: string | null
          created_at: string
          daily_cap: number | null
          horizon: string
          icon: string | null
          id: string
          parent_id: string | null
          period_start: string
          review_note: string | null
          reviewed_at: string | null
          status: string
          tag_filter: string[]
          target: number | null
          title: string
          unit: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count_mode?: string | null
          created_at?: string
          daily_cap?: number | null
          horizon: string
          icon?: string | null
          id?: string
          parent_id?: string | null
          period_start: string
          review_note?: string | null
          reviewed_at?: string | null
          status?: string
          tag_filter?: string[]
          target?: number | null
          title: string
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          count_mode?: string | null
          created_at?: string
          daily_cap?: number | null
          horizon?: string
          icon?: string | null
          id?: string
          parent_id?: string | null
          period_start?: string
          review_note?: string | null
          reviewed_at?: string | null
          status?: string
          tag_filter?: string[]
          target?: number | null
          title?: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      health_daily: {
        Row: {
          active_energy_kcal: number | null
          avg_heart_rate: number | null
          created_at: string
          date: string
          distance_m: number | null
          exercise_minutes: number | null
          resting_heart_rate: number | null
          sleep_end: string | null
          sleep_minutes: number | null
          sleep_start: string | null
          source: string
          steps: number | null
          synced_at: string
          updated_at: string
          user_id: string
          workout_count: number | null
        }
        ComputedFields: never
        Insert: {
          active_energy_kcal?: number | null
          avg_heart_rate?: number | null
          created_at?: string
          date: string
          distance_m?: number | null
          exercise_minutes?: number | null
          resting_heart_rate?: number | null
          sleep_end?: string | null
          sleep_minutes?: number | null
          sleep_start?: string | null
          source: string
          steps?: number | null
          synced_at?: string
          updated_at?: string
          user_id: string
          workout_count?: number | null
        }
        Update: {
          active_energy_kcal?: number | null
          avg_heart_rate?: number | null
          created_at?: string
          date?: string
          distance_m?: number | null
          exercise_minutes?: number | null
          resting_heart_rate?: number | null
          sleep_end?: string | null
          sleep_minutes?: number | null
          sleep_start?: string | null
          source?: string
          steps?: number | null
          synced_at?: string
          updated_at?: string
          user_id?: string
          workout_count?: number | null
        }
        Relationships: []
      }
      health_settings: {
        Row: {
          add_active_energy_to_budget: boolean
          created_at: string
          enabled: boolean
          last_synced_at: string | null
          sleep_goal_minutes: number
          step_goal: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          add_active_energy_to_budget?: boolean
          created_at?: string
          enabled?: boolean
          last_synced_at?: string | null
          sleep_goal_minutes?: number
          step_goal?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          add_active_energy_to_budget?: boolean
          created_at?: string
          enabled?: boolean
          last_synced_at?: string | null
          sleep_goal_minutes?: number
          step_goal?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      integrations: {
        Row: {
          account_label: string
          created_at: string
          id: string
          last_error: string | null
          last_synced_at: string | null
          provider: string
          secret_id: string | null
          settings: NonNullable<Json>
          status: string
          sync_cursor: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_label?: string
          created_at?: string
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          provider: string
          secret_id?: string | null
          settings?: NonNullable<Json>
          status?: string
          sync_cursor?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_label?: string
          created_at?: string
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          provider?: string
          secret_id?: string | null
          settings?: NonNullable<Json>
          status?: string
          sync_cursor?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meals: {
        Row: {
          created_at: string | null
          date: string
          id: string
          items: Json | null
          meal_type: Database["public"]["Enums"]["meal_type"]
          notes: string | null
          parse_trace: Json | null
          parse_version: string | null
          raw_input: string | null
          total_calories: number | null
          total_carbs: number | null
          total_fat: number | null
          total_fiber: number | null
          total_protein: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date?: string
          id?: string
          items?: Json | null
          meal_type: Database["public"]["Enums"]["meal_type"]
          notes?: string | null
          parse_trace?: Json | null
          parse_version?: string | null
          raw_input?: string | null
          total_calories?: number | null
          total_carbs?: number | null
          total_fat?: number | null
          total_fiber?: number | null
          total_protein?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          items?: Json | null
          meal_type?: Database["public"]["Enums"]["meal_type"]
          notes?: string | null
          parse_trace?: Json | null
          parse_version?: string | null
          raw_input?: string | null
          total_calories?: number | null
          total_carbs?: number | null
          total_fat?: number | null
          total_fiber?: number | null
          total_protein?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      muscle_groups: {
        Row: {
          body_region: string
          id: number
          name: string
          name_en: string
        }
        ComputedFields: never
        Insert: {
          body_region: string
          id?: number
          name: string
          name_en: string
        }
        Update: {
          body_region?: string
          id?: number
          name?: string
          name_en?: string
        }
        Relationships: []
      }
      notification_log: {
        Row: {
          kind: string
          local_date: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          kind: string
          local_date: string
          sent_at?: string
          user_id: string
        }
        Update: {
          kind?: string
          local_date?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          block_reminder_enabled: boolean | null
          block_reminder_minutes: number | null
          created_at: string | null
          digest_enabled: boolean | null
          digest_hour: number | null
          evening_enabled: boolean | null
          evening_hour: number | null
          midday_enabled: boolean | null
          midday_hour: number | null
          report_enabled: boolean
          timezone: string
          updated_at: string | null
          user_id: string
          weight_enabled: boolean | null
          weight_hour: number | null
        }
        ComputedFields: never
        Insert: {
          block_reminder_enabled?: boolean | null
          block_reminder_minutes?: number | null
          created_at?: string | null
          digest_enabled?: boolean | null
          digest_hour?: number | null
          evening_enabled?: boolean | null
          evening_hour?: number | null
          midday_enabled?: boolean | null
          midday_hour?: number | null
          report_enabled?: boolean
          timezone?: string
          updated_at?: string | null
          user_id: string
          weight_enabled?: boolean | null
          weight_hour?: number | null
        }
        Update: {
          block_reminder_enabled?: boolean | null
          block_reminder_minutes?: number | null
          created_at?: string | null
          digest_enabled?: boolean | null
          digest_hour?: number | null
          evening_enabled?: boolean | null
          evening_hour?: number | null
          midday_enabled?: boolean | null
          midday_hour?: number | null
          report_enabled?: boolean
          timezone?: string
          updated_at?: string | null
          user_id?: string
          weight_enabled?: boolean | null
          weight_hour?: number | null
        }
        Relationships: []
      }
      nutrition_feedback: {
        Row: {
          created_at: string
          expected_grams: number | null
          expected_kcal: number | null
          id: string
          item_grams: number | null
          item_kcal: number | null
          item_label: string | null
          item_ref_id: string | null
          item_source: string | null
          kind: string
          meal_id: string | null
          note: string | null
          parse_version: string | null
          phrase: string
          raw_input: string | null
          status: string
          trace: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expected_grams?: number | null
          expected_kcal?: number | null
          id?: string
          item_grams?: number | null
          item_kcal?: number | null
          item_label?: string | null
          item_ref_id?: string | null
          item_source?: string | null
          kind: string
          meal_id?: string | null
          note?: string | null
          parse_version?: string | null
          phrase: string
          raw_input?: string | null
          status?: string
          trace?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          expected_grams?: number | null
          expected_kcal?: number | null
          id?: string
          item_grams?: number | null
          item_kcal?: number | null
          item_label?: string | null
          item_ref_id?: string | null
          item_source?: string | null
          kind?: string
          meal_id?: string | null
          note?: string | null
          parse_version?: string | null
          phrase?: string
          raw_input?: string | null
          status?: string
          trace?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "nutrition_feedback_meal_id_fkey"
            columns: ["meal_id"]
            isOneToOne: false
            referencedRelation: "meals"
            referencedColumns: ["id"]
          },
        ]
      }
      nutrition_targets: {
        Row: {
          calories: number
          carbs_g: number
          created_at: string | null
          fat_g: number
          fiber_g: number
          id: string
          is_active: boolean | null
          protein_g: number
          updated_at: string | null
          user_id: string
          workout_day_calories: number | null
          workout_day_protein_g: number | null
        }
        ComputedFields: never
        Insert: {
          calories?: number
          carbs_g?: number
          created_at?: string | null
          fat_g?: number
          fiber_g?: number
          id?: string
          is_active?: boolean | null
          protein_g?: number
          updated_at?: string | null
          user_id: string
          workout_day_calories?: number | null
          workout_day_protein_g?: number | null
        }
        Update: {
          calories?: number
          carbs_g?: number
          created_at?: string | null
          fat_g?: number
          fiber_g?: number
          id?: string
          is_active?: boolean | null
          protein_g?: number
          updated_at?: string | null
          user_id?: string
          workout_day_calories?: number | null
          workout_day_protein_g?: number | null
        }
        Relationships: []
      }
      oauth_states: {
        Row: {
          code_verifier: string
          created_at: string
          provider: string
          redirect_to: string
          state: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_verifier: string
          created_at?: string
          provider: string
          redirect_to: string
          state: string
          user_id: string
        }
        Update: {
          code_verifier?: string
          created_at?: string
          provider?: string
          redirect_to?: string
          state?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_history: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          description: string | null
          error_message: string | null
          id: string
          iyzico_conversation_id: string | null
          iyzico_payment_id: string | null
          iyzico_payment_transaction_id: string | null
          paytr_merchant_oid: string | null
          plan: string | null
          status: string
          subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          description?: string | null
          error_message?: string | null
          id?: string
          iyzico_conversation_id?: string | null
          iyzico_payment_id?: string | null
          iyzico_payment_transaction_id?: string | null
          paytr_merchant_oid?: string | null
          plan?: string | null
          status: string
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          description?: string | null
          error_message?: string | null
          id?: string
          iyzico_conversation_id?: string | null
          iyzico_payment_id?: string | null
          iyzico_payment_transaction_id?: string | null
          paytr_merchant_oid?: string | null
          plan?: string | null
          status?: string
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_history_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      portion_memory: {
        Row: {
          grams: number
          phrase: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          grams: number
          phrase: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          grams?: number
          phrase?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      program_days: {
        Row: {
          created_at: string | null
          day_name: string
          day_number: number
          id: string
          is_rest: boolean | null
          program_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          day_name: string
          day_number: number
          id?: string
          is_rest?: boolean | null
          program_id: string
        }
        Update: {
          created_at?: string | null
          day_name?: string
          day_number?: number
          id?: string
          is_rest?: boolean | null
          program_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_days_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "workout_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      program_exercises: {
        Row: {
          exercise_id: string
          id: string
          notes: string | null
          order_index: number | null
          program_day_id: string
          reps: number | null
          rest_seconds: number | null
          sets: number
        }
        ComputedFields: never
        Insert: {
          exercise_id: string
          id?: string
          notes?: string | null
          order_index?: number | null
          program_day_id: string
          reps?: number | null
          rest_seconds?: number | null
          sets?: number
        }
        Update: {
          exercise_id?: string
          id?: string
          notes?: string | null
          order_index?: number | null
          program_day_id?: string
          reps?: number | null
          rest_seconds?: number | null
          sets?: number
        }
        Relationships: [
          {
            foreignKeyName: "program_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "program_exercises_program_day_id_fkey"
            columns: ["program_day_id"]
            isOneToOne: false
            referencedRelation: "program_days"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          created_at: string | null
          id: string
          platform: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          platform: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      routine_completions: {
        Row: {
          completed_on: string
          count: number
          created_at: string
          routine_id: string
          source_block_ids: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_on: string
          count?: number
          created_at?: string
          routine_id: string
          source_block_ids?: string[]
          user_id: string
        }
        Update: {
          completed_on?: string
          count?: number
          created_at?: string
          routine_id?: string
          source_block_ids?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "routine_completions_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
        ]
      }
      routine_day_overrides: {
        Row: {
          day_of_week: number
          end_time: string | null
          minutes: number | null
          routine_id: string
          start_time: string | null
        }
        ComputedFields: never
        Insert: {
          day_of_week: number
          end_time?: string | null
          minutes?: number | null
          routine_id: string
          start_time?: string | null
        }
        Update: {
          day_of_week?: number
          end_time?: string | null
          minutes?: number | null
          routine_id?: string
          start_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "routine_day_overrides_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
        ]
      }
      routine_exceptions: {
        Row: {
          created_at: string
          occurrence_date: string
          routine_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          occurrence_date: string
          routine_id: string
        }
        Update: {
          created_at?: string
          occurrence_date?: string
          routine_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "routine_exceptions_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
        ]
      }
      routines: {
        Row: {
          area: string | null
          block_type: Database["public"]["Enums"]["block_type"]
          color: string | null
          created_at: string
          day_part: string | null
          days_of_week: number[]
          effort_score: number
          end_time: string | null
          ends_on: string | null
          estimated_minutes: number | null
          every_n_weeks: number
          friction_score: number
          goal_id: string | null
          habit_routine_id: string | null
          id: string
          is_active: boolean
          is_protected: boolean
          is_untracked: boolean
          kind: string
          min_minutes: number | null
          risk_score: number
          start_count: number
          start_time: string | null
          starts_on: string
          target_count: number | null
          times_per_day: number | null
          times_per_week: number | null
          title: string
          updated_at: string
          urgency_score: number
          user_id: string
          value_score: number
          workout_program_id: string | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          block_type?: Database["public"]["Enums"]["block_type"]
          color?: string | null
          created_at?: string
          day_part?: string | null
          days_of_week?: number[]
          effort_score?: number
          end_time?: string | null
          ends_on?: string | null
          estimated_minutes?: number | null
          every_n_weeks?: number
          friction_score?: number
          goal_id?: string | null
          habit_routine_id?: string | null
          id?: string
          is_active?: boolean
          is_protected?: boolean
          is_untracked?: boolean
          kind: string
          min_minutes?: number | null
          risk_score?: number
          start_count?: number
          start_time?: string | null
          starts_on?: string
          target_count?: number | null
          times_per_day?: number | null
          times_per_week?: number | null
          title: string
          updated_at?: string
          urgency_score?: number
          user_id: string
          value_score?: number
          workout_program_id?: string | null
        }
        Update: {
          area?: string | null
          block_type?: Database["public"]["Enums"]["block_type"]
          color?: string | null
          created_at?: string
          day_part?: string | null
          days_of_week?: number[]
          effort_score?: number
          end_time?: string | null
          ends_on?: string | null
          estimated_minutes?: number | null
          every_n_weeks?: number
          friction_score?: number
          goal_id?: string | null
          habit_routine_id?: string | null
          id?: string
          is_active?: boolean
          is_protected?: boolean
          is_untracked?: boolean
          kind?: string
          min_minutes?: number | null
          risk_score?: number
          start_count?: number
          start_time?: string | null
          starts_on?: string
          target_count?: number | null
          times_per_day?: number | null
          times_per_week?: number | null
          title?: string
          updated_at?: string
          urgency_score?: number
          user_id?: string
          value_score?: number
          workout_program_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "routines_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routines_habit_routine_id_fkey"
            columns: ["habit_routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routines_workout_program_id_fkey"
            columns: ["workout_program_id"]
            isOneToOne: false
            referencedRelation: "workout_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          ai_budget_override_usd: number | null
          cancel_at_period_end: boolean | null
          cancelled_at: string | null
          created_at: string | null
          currency: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          is_sandbox: boolean
          iyzico_customer_reference_code: string | null
          iyzico_subscription_reference_code: string | null
          iyzico_token: string | null
          net_monthly_usd: number | null
          paytr_merchant_oid: string | null
          period_type: string | null
          plan: string
          price_usd: number | null
          status: Database["public"]["Enums"]["subscription_status"]
          trial_converted_at: string | null
          trial_ends_at: string | null
          trial_started_at: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_budget_override_usd?: number | null
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          is_sandbox?: boolean
          iyzico_customer_reference_code?: string | null
          iyzico_subscription_reference_code?: string | null
          iyzico_token?: string | null
          net_monthly_usd?: number | null
          paytr_merchant_oid?: string | null
          period_type?: string | null
          plan?: string
          price_usd?: number | null
          status?: Database["public"]["Enums"]["subscription_status"]
          trial_converted_at?: string | null
          trial_ends_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          ai_budget_override_usd?: number | null
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          is_sandbox?: boolean
          iyzico_customer_reference_code?: string | null
          iyzico_subscription_reference_code?: string | null
          iyzico_token?: string | null
          net_monthly_usd?: number | null
          paytr_merchant_oid?: string | null
          period_type?: string | null
          plan?: string
          price_usd?: number | null
          status?: Database["public"]["Enums"]["subscription_status"]
          trial_converted_at?: string | null
          trial_ends_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      task_details: {
        Row: {
          attachments: Json | null
          checklist: Json | null
          created_at: string | null
          id: string
          notes: string | null
          task_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          checklist?: Json | null
          created_at?: string | null
          id?: string
          notes?: string | null
          task_id: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          checklist?: Json | null
          created_at?: string | null
          id?: string
          notes?: string | null
          task_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_details_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          area: string | null
          carry_count: number
          completed_at: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          effort_score: number | null
          estimated_minutes: number | null
          external_id: string | null
          external_updated_at: string | null
          external_url: string | null
          friction_score: number | null
          goal_id: string | null
          id: string
          integration_id: string | null
          is_recurring: boolean | null
          is_time_blocked: boolean | null
          occurrence_date: string | null
          parent_task_id: string | null
          priority_score: number | null
          recurrence_rule: string | null
          risk_score: number | null
          routine_id: string | null
          routine_modified: boolean
          scheduled_date: string | null
          sort_order: number | null
          source: string | null
          status: Database["public"]["Enums"]["task_status"] | null
          tags: string[] | null
          title: string
          updated_at: string | null
          urgency_score: number | null
          user_id: string
          value_score: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          carry_count?: number
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          effort_score?: number | null
          estimated_minutes?: number | null
          external_id?: string | null
          external_updated_at?: string | null
          external_url?: string | null
          friction_score?: number | null
          goal_id?: string | null
          id?: string
          integration_id?: string | null
          is_recurring?: boolean | null
          is_time_blocked?: boolean | null
          occurrence_date?: string | null
          parent_task_id?: string | null
          priority_score?: never
          recurrence_rule?: string | null
          risk_score?: number | null
          routine_id?: string | null
          routine_modified?: boolean
          scheduled_date?: string | null
          sort_order?: number | null
          source?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          urgency_score?: number | null
          user_id: string
          value_score?: number | null
        }
        Update: {
          area?: string | null
          carry_count?: number
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          effort_score?: number | null
          estimated_minutes?: number | null
          external_id?: string | null
          external_updated_at?: string | null
          external_url?: string | null
          friction_score?: number | null
          goal_id?: string | null
          id?: string
          integration_id?: string | null
          is_recurring?: boolean | null
          is_time_blocked?: boolean | null
          occurrence_date?: string | null
          parent_task_id?: string | null
          priority_score?: never
          recurrence_rule?: string | null
          risk_score?: number | null
          routine_id?: string | null
          routine_modified?: boolean
          scheduled_date?: string | null
          sort_order?: number | null
          source?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          urgency_score?: number | null
          user_id?: string
          value_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
        ]
      }
      time_blocks: {
        Row: {
          block_type: Database["public"]["Enums"]["block_type"] | null
          color: string | null
          completed_at: string | null
          created_at: string | null
          date: string
          day_part: string | null
          end_time: string
          google_event_id: string | null
          id: string
          is_recurring: boolean | null
          label: string | null
          notification_sent_at: string | null
          occurrence_date: string | null
          recurrence_days: number[] | null
          recurrence_end: string | null
          recurrence_type: string | null
          routine_id: string | null
          routine_modified: boolean
          start_time: string
          task_id: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          block_type?: Database["public"]["Enums"]["block_type"] | null
          color?: string | null
          completed_at?: string | null
          created_at?: string | null
          date: string
          day_part?: string | null
          end_time: string
          google_event_id?: string | null
          id?: string
          is_recurring?: boolean | null
          label?: string | null
          notification_sent_at?: string | null
          occurrence_date?: string | null
          recurrence_days?: number[] | null
          recurrence_end?: string | null
          recurrence_type?: string | null
          routine_id?: string | null
          routine_modified?: boolean
          start_time: string
          task_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          block_type?: Database["public"]["Enums"]["block_type"] | null
          color?: string | null
          completed_at?: string | null
          created_at?: string | null
          date?: string
          day_part?: string | null
          end_time?: string
          google_event_id?: string | null
          id?: string
          is_recurring?: boolean | null
          label?: string | null
          notification_sent_at?: string | null
          occurrence_date?: string | null
          recurrence_days?: number[] | null
          recurrence_end?: string | null
          recurrence_type?: string | null
          routine_id?: string | null
          routine_modified?: boolean
          start_time?: string
          task_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_blocks_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_blocks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string | null
          display_name: string | null
          id: string
          preferences: Json | null
          timezone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          display_name?: string | null
          id: string
          preferences?: Json | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_name?: string | null
          id?: string
          preferences?: Json | null
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      weight_logs: {
        Row: {
          created_at: string
          date: string
          source: string
          synced_at: string
          updated_at: string
          user_id: string
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          source: string
          synced_at?: string
          updated_at?: string
          user_id: string
          weight_kg: number
        }
        Update: {
          created_at?: string
          date?: string
          source?: string
          synced_at?: string
          updated_at?: string
          user_id?: string
          weight_kg?: number
        }
        Relationships: []
      }
      workout_programs: {
        Row: {
          created_at: string | null
          description: string | null
          frequency_per_week: number | null
          id: string
          name: string
          split_type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          frequency_per_week?: number | null
          id?: string
          name: string
          split_type?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          frequency_per_week?: number | null
          id?: string
          name?: string
          split_type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      workout_sets: {
        Row: {
          completed: boolean | null
          created_at: string | null
          distance_m: number | null
          duration_seconds: number | null
          exercise_id: string
          id: string
          notes: string | null
          reps: number | null
          rest_seconds: number | null
          set_number: number
          weight_kg: number | null
          workout_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          created_at?: string | null
          distance_m?: number | null
          duration_seconds?: number | null
          exercise_id: string
          id?: string
          notes?: string | null
          reps?: number | null
          rest_seconds?: number | null
          set_number?: number
          weight_kg?: number | null
          workout_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string | null
          distance_m?: number | null
          duration_seconds?: number | null
          exercise_id?: string
          id?: string
          notes?: string | null
          reps?: number | null
          rest_seconds?: number | null
          set_number?: number
          weight_kg?: number | null
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sets_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_sets_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          ai_plan: Json | null
          created_at: string | null
          date: string
          duration_minutes: number | null
          id: string
          name: string | null
          notes: string | null
          status: string
          total_calories_burned: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_plan?: Json | null
          created_at?: string | null
          date?: string
          duration_minutes?: number | null
          id?: string
          name?: string | null
          notes?: string | null
          status?: string
          total_calories_burned?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          ai_plan?: Json | null
          created_at?: string | null
          date?: string
          duration_minutes?: number | null
          id?: string
          name?: string | null
          notes?: string | null
          status?: string
          total_calories_burned?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      year_reviews: {
        Row: {
          created_at: string
          narrative: Json | null
          stats: NonNullable<Json>
          updated_at: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          narrative?: Json | null
          stats?: NonNullable<Json>
          updated_at?: string
          user_id: string
          year: number
        }
        Update: {
          created_at?: string
          narrative?: Json | null
          stats?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ai_allowance: {
        Args: Record<PropertyKey, never>
        Returns: {
          free_plans_left: number
          month_cost_usd: number
        }[]
      }
      close_routine_if_complete: {
        Args: { p_routine: string }
        Returns: undefined
      }
      confirm_estimated_food: {
        Args: { p_food_id: string }
        Returns: undefined
      }
      day_part_start: { Args: { p_part: string }; Returns: string }
      delete_future_routine_occurrences: {
        Args: { p_from: string; p_routine: string }
        Returns: number
      }
      delete_routine: { Args: { p_routine: string }; Returns: undefined }
      enqueue_initial_calendar_sync: {
        Args: { p_user: string }
        Returns: number
      }
      guest_is_stale: { Args: { p_user: string }; Returns: boolean }
      integration_get_secret: {
        Args: { p_integration: string }
        Returns: string
      }
      integration_set_secret: {
        Args: { p_integration: string; p_secret: string }
        Returns: string
      }
      is_pro_user: { Args: { check_user_id: string }; Returns: boolean }
      is_valid_timezone: { Args: { tz: string }; Returns: boolean }
      materialize_my_routines: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      materialize_routines: { Args: { p_user?: string }; Returns: number }
      my_routine_progress: {
        Args: Record<PropertyKey, never>
        Returns: {
          done_count: number
          routine_id: string
        }[]
      }
      patch_user_preferences: {
        Args: { p_patch: Json; p_user_id: string }
        Returns: Json
      }
      paytr_settle_payment: {
        Args: {
          p_amount: number
          p_error_message?: string
          p_net_monthly_usd?: number
          p_oid: string
          p_status: string
        }
        Returns: string
      }
      purge_stale_guests: { Args: { p_limit?: number }; Returns: number }
      record_food_gap: {
        Args: { p_phrase: string; p_reason: string; p_user: string }
        Returns: undefined
      }
      regenerate_routine: {
        Args: { p_from?: string; p_routine: string }
        Returns: number
      }
      reserve_ai_use: { Args: { p_kind: string }; Returns: number }
      roll_over_tasks: { Args: Record<PropertyKey, never>; Returns: number }
      routine_done_count: { Args: { p_routine: string }; Returns: number }
      routine_occurrence_days: {
        Args: { p_user: string }
        Returns: {
          occurrence_date: string
          routine_id: string
        }[]
      }
      save_estimated_food: {
        Args: {
          p_aliases: string[]
          p_calories: number
          p_carbs: number
          p_category: string
          p_confidence: number
          p_fat: number
          p_fiber: number
          p_is_countable: boolean
          p_model: string
          p_name: string
          p_name_en: string
          p_note: string
          p_protein: number
          p_serving_size: number
          p_serving_unit: string
          p_user: string
        }
        Returns: string
      }
      search_food_corpus: {
        Args: { lim?: number; q: string }
        Returns: {
          carbs: number
          dataset: string
          description: string
          fat: number
          fdc_id: string
          fiber: number
          kcal: number
          measure_grams: number[]
          protein: number
          score: number
          search_text: string
        }[]
      }
      search_food_semantic: {
        Args: {
          lim?: number
          min_similarity?: number
          p_user?: string
          query_embedding: string
        }
        Returns: {
          aliases: string[]
          calories: number
          carbs: number
          category: string
          dataset: string
          fat: number
          fiber: number
          id: string
          is_countable: boolean
          measure_grams: number[]
          name: string
          name_en: string
          protein: number
          serving_size: number
          serving_unit: string
          similarity: number
          source: string
        }[]
      }
      set_block_google_event: {
        Args: { p_block: string; p_event: string }
        Returns: undefined
      }
      set_food_corpus_embeddings: { Args: { p_rows: Json }; Returns: number }
      set_food_item_embeddings: { Args: { p_rows: Json }; Returns: number }
      set_routine_day_overrides: {
        Args: { p_from?: string; p_overrides: Json; p_routine: string }
        Returns: number
      }
      settle_ai_use: {
        Args: { p_id: number; p_props: Json; p_user_id: string }
        Returns: boolean
      }
      user_timezone: { Args: { p_user: string }; Returns: string }
    }
    Enums: {
      block_type: "task" | "routine" | "break" | "focus" | "meal" | "workout"
      meal_type: "breakfast" | "lunch" | "dinner" | "snack"
      subscription_status:
        | "free"
        | "pro_monthly"
        | "pro_annual"
        | "cancelled"
        | "past_due"
      task_status:
        | "backlog"
        | "planned"
        | "in_progress"
        | "blocked"
        | "done"
        | "deferred"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      block_type: ["task", "routine", "break", "focus", "meal", "workout"],
      meal_type: ["breakfast", "lunch", "dinner", "snack"],
      subscription_status: [
        "free",
        "pro_monthly",
        "pro_annual",
        "cancelled",
        "past_due",
      ],
      task_status: [
        "backlog",
        "planned",
        "in_progress",
        "blocked",
        "done",
        "deferred",
      ],
    },
  },
} as const
