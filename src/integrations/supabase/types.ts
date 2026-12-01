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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      Battery: {
        Row: {
          battery_id: string
          capacity: number
          charge_started_at: string
          current_charge: number
          cycle_life: number
          disposal_confirmed_at: string | null
          model_name: string
          station_id: string
          status: string
          used_count: number
        }
        Insert: {
          battery_id: string
          capacity: number
          charge_started_at: string
          current_charge: number
          cycle_life: number
          disposal_confirmed_at?: string | null
          model_name: string
          station_id: string
          status: string
          used_count?: number
        }
        Update: {
          battery_id?: string
          capacity?: number
          charge_started_at?: string
          current_charge?: number
          cycle_life?: number
          disposal_confirmed_at?: string | null
          model_name?: string
          station_id?: string
          status?: string
          used_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "Battery_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["station_id"]
          },
        ]
      }
      BatteryStatusHistory: {
        Row: {
          battery_id: string
          changed_at: string
          changed_by: string | null
          from_status: string | null
          history_id: number
          reason: string | null
          rental_id: string | null
          station_id: string
          to_status: string
        }
        Insert: {
          battery_id: string
          changed_at: string
          changed_by?: string | null
          from_status?: string | null
          history_id?: never
          reason?: string | null
          rental_id?: string | null
          station_id: string
          to_status: string
        }
        Update: {
          battery_id?: string
          changed_at?: string
          changed_by?: string | null
          from_status?: string | null
          history_id?: never
          reason?: string | null
          rental_id?: string | null
          station_id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "BatteryStatusHistory_battery_id_fkey"
            columns: ["battery_id"]
            isOneToOne: false
            referencedRelation: "Battery"
            referencedColumns: ["battery_id"]
          },
          {
            foreignKeyName: "BatteryStatusHistory_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "User"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "BatteryStatusHistory_rental_id_fkey"
            columns: ["rental_id"]
            isOneToOne: false
            referencedRelation: "Rental"
            referencedColumns: ["rental_id"]
          },
          {
            foreignKeyName: "BatteryStatusHistory_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["station_id"]
          },
        ]
      }
      Rental: {
        Row: {
          battery_id: string
          compensation_confirmed_at: string | null
          compensation_multiplier: number
          penalty_type: string | null
          rental_id: string
          rental_station_id: string
          rental_time: string
          return_station_id: string | null
          return_time: string | null
          user_id: string
        }
        Insert: {
          battery_id: string
          compensation_confirmed_at?: string | null
          compensation_multiplier?: number
          penalty_type?: string | null
          rental_id?: string
          rental_station_id: string
          rental_time: string
          return_station_id?: string | null
          return_time?: string | null
          user_id: string
        }
        Update: {
          battery_id?: string
          compensation_confirmed_at?: string | null
          compensation_multiplier?: number
          penalty_type?: string | null
          rental_id?: string
          rental_station_id?: string
          rental_time?: string
          return_station_id?: string | null
          return_time?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "Rental_battery_id_fkey"
            columns: ["battery_id"]
            isOneToOne: false
            referencedRelation: "Battery"
            referencedColumns: ["battery_id"]
          },
          {
            foreignKeyName: "Rental_rental_station_id_fkey"
            columns: ["rental_station_id"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["station_id"]
          },
          {
            foreignKeyName: "Rental_return_station_id_fkey"
            columns: ["return_station_id"]
            isOneToOne: false
            referencedRelation: "Station"
            referencedColumns: ["station_id"]
          },
          {
            foreignKeyName: "Rental_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "User"
            referencedColumns: ["user_id"]
          },
        ]
      }
      Station: {
        Row: {
          location: string
          slot_capacity: number
          station_id: string
          station_name: string
        }
        Insert: {
          location: string
          slot_capacity: number
          station_id: string
          station_name: string
        }
        Update: {
          location?: string
          slot_capacity?: number
          station_id?: string
          station_name?: string
        }
        Relationships: []
      }
      SystemSetting: {
        Row: {
          battery_unit_price: number
          charging_fault_probability: number
          charging_speed: number
          in_use_failure_probability: number
          long_term_days: number
          rental_period_days: number
          repair_success_probability: number
          time_scale: number
        }
        Insert: {
          battery_unit_price?: number
          charging_fault_probability?: number
          charging_speed?: number
          in_use_failure_probability?: number
          long_term_days?: number
          rental_period_days?: number
          repair_success_probability?: number
          time_scale?: number
        }
        Update: {
          battery_unit_price?: number
          charging_fault_probability?: number
          charging_speed?: number
          in_use_failure_probability?: number
          long_term_days?: number
          rental_period_days?: number
          repair_success_probability?: number
          time_scale?: number
        }
        Relationships: []
      }
      User: {
        Row: {
          approval_status: string
          certificate_file: string | null
          eligibility_status: boolean
          graduation_year: number | null
          rejection_reason: string | null
          role: string
          suspended_until: string | null
          user_id: string
          user_name: string
          user_status: string | null
        }
        Insert: {
          approval_status: string
          certificate_file?: string | null
          eligibility_status?: boolean
          graduation_year?: number | null
          rejection_reason?: string | null
          role: string
          suspended_until?: string | null
          user_id: string
          user_name: string
          user_status?: string | null
        }
        Update: {
          approval_status?: string
          certificate_file?: string | null
          eligibility_status?: boolean
          graduation_year?: number | null
          rejection_reason?: string | null
          role?: string
          suspended_until?: string | null
          user_id?: string
          user_name?: string
          user_status?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          auth_user_id: string
          role: string
          user_id: string
        }
        Insert: {
          auth_user_id: string
          role: string
          user_id: string
        }
        Update: {
          auth_user_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "User"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      app_actor: {
        Args: never
        Returns: {
          approval_status: string
          certificate_file: string | null
          eligibility_status: boolean
          graduation_year: number | null
          rejection_reason: string | null
          role: string
          suspended_until: string | null
          user_id: string
          user_name: string
          user_status: string | null
        }
        SetofOptions: {
          from: "*"
          to: "User"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      app_admin: { Args: never; Returns: boolean }
      app_application_commit: {
        Args: {
          auth_id: string
          file_path: string
          name: string
          uid: string
          year: number
        }
        Returns: undefined
      }
      app_approval: {
        Args: { approve: boolean; reason?: string; uid: string }
        Returns: Json
      }
      app_certificate: { Args: { uid: string }; Returns: string }
      app_confirm_compensation: { Args: { rid: string }; Returns: Json }
      app_eligibility_refresh: { Args: never; Returns: undefined }
      app_foundation: { Args: { action: string; p?: Json }; Returns: Json }
      app_lock: { Args: { reset?: boolean }; Returns: undefined }
      app_maintenance: { Args: { action: string; bid: string }; Returns: Json }
      app_rent: { Args: { bid: string; sid: string }; Returns: Json }
      app_report_lost: { Args: never; Returns: Json }
      app_reset: { Args: never; Returns: Json }
      app_return: { Args: { sid: string }; Returns: Json }
      app_screen: { Args: { screen: string }; Returns: undefined }
      app_seed_if_empty: { Args: never; Returns: undefined }
      app_snapshot: { Args: never; Returns: Json }
      app_time_refresh: { Args: never; Returns: undefined }
      occupancy: { Args: { s: string }; Returns: number }
      rental_days: {
        Args: {
          r: Database["public"]["Tables"]["Rental"]["Row"]
          scale: number
          t: string
        }
        Returns: number
      }
      seed_data: { Args: { t: string }; Returns: undefined }
      tr_charge: { Args: { bid: string; upto: string }; Returns: undefined }
      transition: {
        Args: {
          actor: string
          at_time?: string
          bid: string
          dest: string
          rid?: string
          station?: string
          why: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  public: {
    Enums: {},
  },
} as const
