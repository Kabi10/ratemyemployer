export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          average_rating: number | null
          created_at: string
          created_by: string | null
          description: string | null
          id: number
          industry: string | null
          location: string | null
          logo_url: string | null
          name: string
          recommendation_rate: number | null
          total_reviews: number | null
          updated_at: string
          verified: boolean | null
          website: string | null
        }
        Insert: {
          average_rating?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: number
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          name: string
          recommendation_rate?: number | null
          total_reviews?: number | null
          updated_at?: string
          verified?: boolean | null
          website?: string | null
        }
        Update: {
          average_rating?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: number
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          name?: string
          recommendation_rate?: number | null
          total_reviews?: number | null
          updated_at?: string
          verified?: boolean | null
          website?: string | null
        }
        Relationships: []
      }
      company_suggestions: {
        Row: {
          admin_notes: string | null
          created_at: string
          description: string | null
          id: string
          industry: string | null
          location: string | null
          name: string
          size: string | null
          status: string | null
          suggested_by: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          location?: string | null
          name: string
          size?: string | null
          status?: string | null
          suggested_by?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          location?: string | null
          name?: string
          size?: string | null
          status?: string | null
          suggested_by?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      error_logs: {
        Row: {
          details: Json | null
          error_message: string
          error_time: string
          id: number
          operation: string
          table_name: string
        }
        Insert: {
          details?: Json | null
          error_message: string
          error_time?: string
          id?: number
          operation: string
          table_name: string
        }
        Update: {
          details?: Json | null
          error_message?: string
          error_time?: string
          id?: number
          operation?: string
          table_name?: string
        }
        Relationships: []
      }
      moderation_history: {
        Row: {
          action: string
          created_at: string
          id: number
          moderator_id: string | null
          new_status: string
          note: string | null
          previous_status: string | null
          review_id: number | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: number
          moderator_id?: string | null
          new_status: string
          note?: string | null
          previous_status?: string | null
          review_id?: number | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: number
          moderator_id?: string | null
          new_status?: string
          note?: string | null
          previous_status?: string | null
          review_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "moderation_history_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "review_moderation_stats"
            referencedColumns: ["review_id"]
          },
          {
            foreignKeyName: "moderation_history_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      public_records: {
        Row: {
          address: string | null
          decision_date: string | null
          employer_name: string
          id: number
          imported_at: string
          legal_name: string | null
          match_names: string[]
          penalty: string | null
          source: string
          source_key: string
          status: string | null
          violations: string[]
        }
        Insert: {
          address?: string | null
          decision_date?: string | null
          employer_name: string
          id?: never
          imported_at?: string
          legal_name?: string | null
          match_names: string[]
          penalty?: string | null
          source: string
          source_key: string
          status?: string | null
          violations?: string[]
        }
        Update: {
          address?: string | null
          decision_date?: string | null
          employer_name?: string
          id?: never
          imported_at?: string
          legal_name?: string | null
          match_names?: string[]
          penalty?: string | null
          source?: string
          source_key?: string
          status?: string | null
          violations?: string[]
        }
        Relationships: []
      }
      reports: {
        Row: {
          about: string
          contact_email: string | null
          created_at: string
          id: number
          message: string
          status: string
          target_id: number | null
        }
        Insert: {
          about: string
          contact_email?: string | null
          created_at?: string
          id?: never
          message: string
          status?: string
          target_id?: number | null
        }
        Update: {
          about?: string
          contact_email?: string | null
          created_at?: string
          id?: never
          message?: string
          status?: string
          target_id?: number | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          ceo_rating: number | null
          company_id: number
          cons: string | null
          content: string | null
          created_at: string
          employment_status: string | null
          id: number
          is_current_employee: boolean
          location: string | null
          moderated_at: string | null
          moderated_by: string | null
          moderation_note: string | null
          position: string | null
          pros: string | null
          rating: number
          recommend: boolean | null
          salary: string | null
          status: string
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          ceo_rating?: number | null
          company_id: number
          cons?: string | null
          content?: string | null
          created_at?: string
          employment_status?: string | null
          id?: number
          is_current_employee?: boolean
          location?: string | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_note?: string | null
          position?: string | null
          pros?: string | null
          rating: number
          recommend?: boolean | null
          salary?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ceo_rating?: number | null
          company_id?: number
          cons?: string | null
          content?: string | null
          created_at?: string
          employment_status?: string | null
          id?: number
          is_current_employee?: boolean
          location?: string | null
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_note?: string | null
          position?: string | null
          pros?: string | null
          rating?: number
          recommend?: boolean | null
          salary?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "company_rating_stats"
            referencedColumns: ["company_id"]
          },
        ]
      }
      usage_logs: {
        Row: {
          active_users: number
          api_requests: number
          bandwidth_gb: number
          created_at: string
          database_size_mb: number
          id: string
          recorded_at: string
          storage_gb: number
        }
        Insert: {
          active_users?: number
          api_requests?: number
          bandwidth_gb?: number
          created_at?: string
          database_size_mb?: number
          id?: string
          recorded_at?: string
          storage_gb?: number
        }
        Update: {
          active_users?: number
          api_requests?: number
          bandwidth_gb?: number
          created_at?: string
          database_size_mb?: number
          id?: string
          recorded_at?: string
          storage_gb?: number
        }
        Relationships: []
      }
    }
    Views: {
      company_rating_stats: {
        Row: {
          avg_rating: number | null
          company_id: number | null
          industry: string | null
          location: string | null
          name: string | null
          review_count: number | null
        }
        Relationships: []
      }
      recent_usage_metrics: {
        Row: {
          active_users: number | null
          api_requests: number | null
          bandwidth_gb: number | null
          database_size_mb: number | null
          prev_active_users: number | null
          prev_bandwidth: number | null
          prev_database_size: number | null
          recorded_at: string | null
          storage_gb: number | null
        }
        Relationships: []
      }
      review_moderation_stats: {
        Row: {
          actions_taken: string | null
          last_moderation: string | null
          moderated_at: string | null
          moderated_by: string | null
          moderation_count: number | null
          moderator_email: string | null
          review_id: number | null
          status: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      cleanup_old_usage_logs: { Args: never; Returns: number }
      get_comprehensive_analytics: { Args: never; Returns: Json }
      get_database_size: { Args: never; Returns: number }
      get_distress_statistics: { Args: never; Returns: Json }
      get_financial_distress_companies: { Args: never; Returns: Json }
      get_growth_statistics: { Args: never; Returns: Json }
      get_industry_statistics: { Args: never; Returns: Json }
      get_location_statistics: { Args: never; Returns: Json }
      get_rising_startup_companies: { Args: never; Returns: Json }
      get_size_statistics: {
        Args: never
        Returns: {
          average_rating: number
          company_count: number
          review_count: number
          size: string
        }[]
      }
      get_table_sizes: {
        Args: never
        Returns: {
          size_bytes: number
          size_mb: number
          table_name: string
        }[]
      }
      get_wall_companies: {
        Args: { limit_count?: number; wall_type: string }
        Returns: {
          average_rating: number
          description: string
          id: number
          industry: string
          location: string
          logo_url: string
          name: string
          recommend_percentage: number
          recommendation_rate: number
          review_count: number
          total_reviews: number
          website: string
        }[]
      }
      is_moderator: { Args: never; Returns: boolean }
      is_valid_url: { Args: { url: string }; Returns: boolean }
      log_error: {
        Args: {
          details?: Json
          error_message: string
          operation: string
          table_name: string
        }
        Returns: undefined
      }
      my_reviews: {
        Args: never
        Returns: {
          company_id: number
          company_name: string
          cons: string
          created_at: string
          employment_status: string
          id: number
          is_current_employee: boolean
          moderation_note: string
          position: string
          pros: string
          rating: number
          recommend: boolean
          status: string
          title: string
        }[]
      }
      normalize_company_name: { Args: { name: string }; Returns: string }
      normalize_industry: { Args: { industry: string }; Returns: string }
      optimize_database_performance: { Args: never; Returns: string }
      recalculate_company_stats: {
        Args: { company_id_param?: number }
        Returns: undefined
      }
      update_table_statistics: { Args: never; Returns: string }
      validate_schema: {
        Args: never
        Returns: {
          column_name: string
          message: string
          status: string
          table_name: string
        }[]
      }
    }
    Enums: {
      company_verification_status: "pending" | "verified" | "rejected"
      review_status: "pending" | "approved" | "rejected"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      company_verification_status: ["pending", "verified", "rejected"],
      review_status: ["pending", "approved", "rejected"],
    },
  },
} as const

