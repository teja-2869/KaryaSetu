// KaryaSetu Database Types
// These types match the Supabase database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          phone: string
          name: string
          profile_photo: string | null
          streak: number
          last_active_date: string
          created_at: string
          updated_at: string
          daily_reminders: boolean
          morning_reminder: boolean
          evening_summary: boolean
        }
        Insert: {
          id: string
          phone: string
          name: string
          profile_photo?: string | null
          streak?: number
          last_active_date?: string
          created_at?: string
          updated_at?: string
          daily_reminders?: boolean
          morning_reminder?: boolean
          evening_summary?: boolean
        }
        Update: {
          id?: string
          phone?: string
          name?: string
          profile_photo?: string | null
          streak?: number
          last_active_date?: string
          created_at?: string
          updated_at?: string
          daily_reminders?: boolean
          morning_reminder?: boolean
          evening_summary?: boolean
        }
      }
      tasks: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          category: string
          priority: string
          status: string
          due_date: string
          created_at: string
          completed_at: string | null
          carry_count: number
          last_modified_at: string
        }
        Insert: {
          id: string
          user_id: string
          title: string
          description: string
          category: string
          priority: string
          status: string
          due_date: string
          created_at?: string
          completed_at?: string | null
          carry_count?: number
          last_modified_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string
          category?: string
          priority?: string
          status?: string
          due_date?: string
          created_at?: string
          completed_at?: string | null
          carry_count?: number
          last_modified_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          type: string
          read: boolean
          created_at: string
        }
        Insert: {
          id: string
          user_id: string
          title: string
          message: string
          type: string
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          message?: string
          type?: string
          read?: boolean
          created_at?: string
        }
      }
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']