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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "app_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after: Json | null
          before: Json | null
          cohort_id: string | null
          created_at: string
          id: string
          target_id: string | null
          target_table: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          cohort_id?: string | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          after?: Json | null
          before?: Json | null
          cohort_id?: string | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_log_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          cohort_id: string
          created_at: string
          enrolment_id: string
          id: string
          preferred_mac_id: string | null
          slot_start: string
          status: Database["public"]["Enums"]["booking_status"]
          user_id: string
          withdrawn_at: string | null
        }
        Insert: {
          cohort_id: string
          created_at?: string
          enrolment_id: string
          id?: string
          preferred_mac_id?: string | null
          slot_start: string
          status?: Database["public"]["Enums"]["booking_status"]
          user_id: string
          withdrawn_at?: string | null
        }
        Update: {
          cohort_id?: string
          created_at?: string
          enrolment_id?: string
          id?: string
          preferred_mac_id?: string | null
          slot_start?: string
          status?: Database["public"]["Enums"]["booking_status"]
          user_id?: string
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_enrolment_id_fkey"
            columns: ["enrolment_id"]
            isOneToOne: false
            referencedRelation: "enrolments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_preferred_mac_id_fkey"
            columns: ["preferred_mac_id"]
            isOneToOne: false
            referencedRelation: "macs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      class_session_groups: {
        Row: {
          group_id: string
          session_id: string
          slot_id: string
        }
        Insert: {
          group_id: string
          session_id: string
          slot_id: string
        }
        Update: {
          group_id?: string
          session_id?: string
          slot_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_session_groups_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_session_groups_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_session_groups_slot_fk"
            columns: ["slot_id", "session_id"]
            isOneToOne: false
            referencedRelation: "class_session_slots"
            referencedColumns: ["id", "session_id"]
          },
        ]
      }
      class_session_slots: {
        Row: {
          created_at: string
          end_time: string
          id: string
          label: string | null
          session_id: string
          start_time: string
        }
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          label?: string | null
          session_id: string
          start_time: string
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          label?: string | null
          session_id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_session_slots_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      class_sessions: {
        Row: {
          cohort_id: string
          created_at: string
          created_by: string | null
          date: string
          deliverables: string[]
          end_time: string
          id: string
          lab_block_until: string | null
          start_time: string
          template_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          cohort_id: string
          created_at?: string
          created_by?: string | null
          date: string
          deliverables?: string[]
          end_time: string
          id?: string
          lab_block_until?: string | null
          start_time: string
          template_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cohort_id?: string
          created_at?: string
          created_by?: string | null
          date?: string
          deliverables?: string[]
          end_time?: string
          id?: string
          lab_block_until?: string | null
          start_time?: string
          template_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_sessions_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_sessions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "class_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      class_slot_content: {
        Row: {
          content_id: string
          notified_at: string | null
          notify: string
          notify_at: string | null
          slot_id: string
        }
        Insert: {
          content_id: string
          notified_at?: string | null
          notify?: string
          notify_at?: string | null
          slot_id: string
        }
        Update: {
          content_id?: string
          notified_at?: string | null
          notify?: string
          notify_at?: string | null
          slot_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_slot_content_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_slot_content_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "class_session_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      class_template_slots: {
        Row: {
          end_time: string
          id: string
          label: string
          position: number
          start_time: string
          template_id: string
        }
        Insert: {
          end_time: string
          id?: string
          label: string
          position: number
          start_time: string
          template_id: string
        }
        Update: {
          end_time?: string
          id?: string
          label?: string
          position?: number
          start_time?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_template_slots_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "class_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      class_templates: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cohort_secrets: {
        Row: {
          cohort_id: string
          course_key: string
          created_at: string
          updated_at: string
        }
        Insert: {
          cohort_id: string
          course_key: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          cohort_id?: string
          course_key?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cohort_secrets_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: true
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
        ]
      }
      cohorts: {
        Row: {
          batch: string
          code: string
          created_at: string
          id: string
          lms_course_id: string
          settings: Json
          status: Database["public"]["Enums"]["cohort_status"]
          updated_at: string
        }
        Insert: {
          batch: string
          code: string
          created_at?: string
          id?: string
          lms_course_id: string
          settings?: Json
          status?: Database["public"]["Enums"]["cohort_status"]
          updated_at?: string
        }
        Update: {
          batch?: string
          code?: string
          created_at?: string
          id?: string
          lms_course_id?: string
          settings?: Json
          status?: Database["public"]["Enums"]["cohort_status"]
          updated_at?: string
        }
        Relationships: []
      }
      content_items: {
        Row: {
          body_html: string | null
          cohort_id: string | null
          created_at: string
          created_by: string | null
          id: string
          kind: Database["public"]["Enums"]["content_kind"]
          library_id: string | null
          notify_on_release: boolean
          position: number
          published_at: string | null
          release_notified_at: string | null
          summary: string | null
          title: string
          updated_at: string
          version_id: string | null
        }
        Insert: {
          body_html?: string | null
          cohort_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind: Database["public"]["Enums"]["content_kind"]
          library_id?: string | null
          notify_on_release?: boolean
          position?: number
          published_at?: string | null
          release_notified_at?: string | null
          summary?: string | null
          title: string
          updated_at?: string
          version_id?: string | null
        }
        Update: {
          body_html?: string | null
          cohort_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["content_kind"]
          library_id?: string | null
          notify_on_release?: boolean
          position?: number
          published_at?: string | null
          release_notified_at?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
          version_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_items_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_library_id_fkey"
            columns: ["library_id"]
            isOneToOne: false
            referencedRelation: "content_library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_version_fk"
            columns: ["version_id", "library_id"]
            isOneToOne: false
            referencedRelation: "content_versions"
            referencedColumns: ["id", "library_id"]
          },
        ]
      }
      content_library: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: Database["public"]["Enums"]["content_kind"]
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: Database["public"]["Enums"]["content_kind"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["content_kind"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_library_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_revisions: {
        Row: {
          body_html: string
          content_id: string
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          revision_no: number
        }
        Insert: {
          body_html: string
          content_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          revision_no: number
        }
        Update: {
          body_html?: string
          content_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          revision_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_revisions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_revisions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_versions: {
        Row: {
          body_html: string
          created_at: string
          created_by: string | null
          id: string
          library_id: string
          note: string | null
          version_no: number
        }
        Insert: {
          body_html: string
          created_at?: string
          created_by?: string | null
          id?: string
          library_id: string
          note?: string | null
          version_no: number
        }
        Update: {
          body_html?: string
          created_at?: string
          created_by?: string | null
          id?: string
          library_id?: string
          note?: string | null
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_versions_library_id_fkey"
            columns: ["library_id"]
            isOneToOne: false
            referencedRelation: "content_library"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_adjustments: {
        Row: {
          amount: number
          cohort_id: string
          created_at: string
          created_by: string | null
          cycle_no: number
          enrolment_id: string
          id: string
          kind: Database["public"]["Enums"]["credit_adjustment_kind"]
          reason: string
        }
        Insert: {
          amount: number
          cohort_id: string
          created_at?: string
          created_by?: string | null
          cycle_no: number
          enrolment_id: string
          id?: string
          kind?: Database["public"]["Enums"]["credit_adjustment_kind"]
          reason: string
        }
        Update: {
          amount?: number
          cohort_id?: string
          created_at?: string
          created_by?: string | null
          cycle_no?: number
          enrolment_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["credit_adjustment_kind"]
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_adjustments_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_adjustments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_adjustments_enrolment_id_fkey"
            columns: ["enrolment_id"]
            isOneToOne: false
            referencedRelation: "enrolments"
            referencedColumns: ["id"]
          },
        ]
      }
      email_outbox: {
        Row: {
          attempts: number
          cohort_id: string | null
          created_at: string
          id: string
          kind: string
          last_error: string | null
          payload: Json
          ref_id: string
          ref_table: string
          sent_at: string | null
          status: Database["public"]["Enums"]["outbox_status"]
          to_email: string
          to_name: string
        }
        Insert: {
          attempts?: number
          cohort_id?: string | null
          created_at?: string
          id?: string
          kind: string
          last_error?: string | null
          payload: Json
          ref_id: string
          ref_table: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["outbox_status"]
          to_email: string
          to_name?: string
        }
        Update: {
          attempts?: number
          cohort_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          payload?: Json
          ref_id?: string
          ref_table?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["outbox_status"]
          to_email?: string
          to_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_outbox_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
        ]
      }
      enrolments: {
        Row: {
          cohort_id: string
          created_at: string
          group_id: string | null
          id: string
          preferred_mac_id: string | null
          role: Database["public"]["Enums"]["enrolment_role"]
          status: Database["public"]["Enums"]["enrolment_status"]
          suspension_cleared_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cohort_id: string
          created_at?: string
          group_id?: string | null
          id?: string
          preferred_mac_id?: string | null
          role: Database["public"]["Enums"]["enrolment_role"]
          status?: Database["public"]["Enums"]["enrolment_status"]
          suspension_cleared_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cohort_id?: string
          created_at?: string
          group_id?: string | null
          id?: string
          preferred_mac_id?: string | null
          role?: Database["public"]["Enums"]["enrolment_role"]
          status?: Database["public"]["Enums"]["enrolment_status"]
          suspension_cleared_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrolments_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrolments_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrolments_preferred_mac_id_fkey"
            columns: ["preferred_mac_id"]
            isOneToOne: false
            referencedRelation: "macs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrolments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          cohort_id: string
          created_at: string
          id: string
          name: string
          no: number
        }
        Insert: {
          cohort_id: string
          created_at?: string
          id?: string
          name: string
          no: number
        }
        Update: {
          cohort_id?: string
          created_at?: string
          id?: string
          name?: string
          no?: number
        }
        Relationships: [
          {
            foreignKeyName: "groups_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
        ]
      }
      kiosk_challenges: {
        Row: {
          created_at: string
          device_id: string
          expires_at: string
          nonce: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          device_id: string
          expires_at?: string
          nonce: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          device_id?: string
          expires_at?: string
          nonce?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kiosk_challenges_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "kiosk_devices"
            referencedColumns: ["id"]
          },
        ]
      }
      kiosk_control_sessions: {
        Row: {
          controller_id: string
          device_id: string
          end_reason: string | null
          ended_at: string | null
          id: string
          last_heartbeat_at: string
          started_at: string
          taken_over_by: string | null
        }
        Insert: {
          controller_id: string
          device_id: string
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          last_heartbeat_at?: string
          started_at?: string
          taken_over_by?: string | null
        }
        Update: {
          controller_id?: string
          device_id?: string
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          last_heartbeat_at?: string
          started_at?: string
          taken_over_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kiosk_control_sessions_controller_id_fkey"
            columns: ["controller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kiosk_control_sessions_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "kiosk_devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kiosk_control_sessions_taken_over_by_fkey"
            columns: ["taken_over_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kiosk_devices: {
        Row: {
          cohort_id: string | null
          created_at: string
          id: string
          ip_changed: boolean
          last_ip: string | null
          last_seen_at: string | null
          last_user_agent: string | null
          name: string
          paired_by: string | null
          public_key: Json
          revoked_at: string | null
          revoked_by: string | null
          user_id: string | null
        }
        Insert: {
          cohort_id?: string | null
          created_at?: string
          id?: string
          ip_changed?: boolean
          last_ip?: string | null
          last_seen_at?: string | null
          last_user_agent?: string | null
          name: string
          paired_by?: string | null
          public_key: Json
          revoked_at?: string | null
          revoked_by?: string | null
          user_id?: string | null
        }
        Update: {
          cohort_id?: string | null
          created_at?: string
          id?: string
          ip_changed?: boolean
          last_ip?: string | null
          last_seen_at?: string | null
          last_user_agent?: string | null
          name?: string
          paired_by?: string | null
          public_key?: Json
          revoked_at?: string | null
          revoked_by?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kiosk_devices_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kiosk_devices_paired_by_fkey"
            columns: ["paired_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kiosk_devices_revoked_by_fkey"
            columns: ["revoked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kiosk_pairings: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          code_hash: string
          created_at: string
          created_ip: string
          device_id: string | null
          expires_at: string
          id: string
          public_key: Json
          status: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          code_hash: string
          created_at?: string
          created_ip: string
          device_id?: string | null
          expires_at?: string
          id?: string
          public_key: Json
          status?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          code_hash?: string
          created_at?: string
          created_ip?: string
          device_id?: string | null
          expires_at?: string
          id?: string
          public_key?: Json
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "kiosk_pairings_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kiosk_pairings_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "kiosk_devices"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_closures: {
        Row: {
          created_at: string
          created_by: string | null
          date: string
          id: string
          kind: Database["public"]["Enums"]["closure_kind"]
          range_id: string | null
          reason: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          date: string
          id?: string
          kind: Database["public"]["Enums"]["closure_kind"]
          range_id?: string | null
          reason?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          kind?: Database["public"]["Enums"]["closure_kind"]
          range_id?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_closures_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_hours: {
        Row: {
          close_time: string
          open_time: string
          weekday: number
        }
        Insert: {
          close_time: string
          open_time: string
          weekday: number
        }
        Update: {
          close_time?: string
          open_time?: string
          weekday?: number
        }
        Relationships: []
      }
      lms_landing_attempts: {
        Row: {
          created_at: string
          email: string
          id: number
          scope: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: never
          scope: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: never
          scope?: string
        }
        Relationships: []
      }
      macs: {
        Row: {
          created_at: string
          id: string
          label: string | null
          no: number
          notes: string | null
          status: Database["public"]["Enums"]["mac_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          label?: string | null
          no: number
          notes?: string | null
          status?: Database["public"]["Enums"]["mac_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string | null
          no?: number
          notes?: string | null
          status?: Database["public"]["Enums"]["mac_status"]
          updated_at?: string
        }
        Relationships: []
      }
      pending_registrations: {
        Row: {
          cohort_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          email: string
          first_name: string
          id: string
          idnumber: string | null
          last_name: string
          lms_username: string | null
          status: Database["public"]["Enums"]["pending_status"]
        }
        Insert: {
          cohort_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          email: string
          first_name?: string
          id?: string
          idnumber?: string | null
          last_name?: string
          lms_username?: string | null
          status?: Database["public"]["Enums"]["pending_status"]
        }
        Update: {
          cohort_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          email?: string
          first_name?: string
          id?: string
          idnumber?: string | null
          last_name?: string
          lms_username?: string | null
          status?: Database["public"]["Enums"]["pending_status"]
        }
        Relationships: [
          {
            foreignKeyName: "pending_registrations_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_registrations_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_previous_emails: {
        Row: {
          email: string
          id: string
          replaced_at: string
          replaced_by: string | null
          user_id: string
        }
        Insert: {
          email: string
          id?: string
          replaced_at?: string
          replaced_by?: string | null
          user_id: string
        }
        Update: {
          email?: string
          id?: string
          replaced_at?: string
          replaced_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_previous_emails_replaced_by_fkey"
            columns: ["replaced_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_previous_emails_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          index_no: string | null
          is_admin: boolean
          last_name: string
          lms_username: string | null
          phone: string | null
          updated_at: string
          whatsapp_opt_in: boolean
        }
        Insert: {
          created_at?: string
          email: string
          first_name?: string
          id: string
          index_no?: string | null
          is_admin?: boolean
          last_name?: string
          lms_username?: string | null
          phone?: string | null
          updated_at?: string
          whatsapp_opt_in?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          index_no?: string | null
          is_admin?: boolean
          last_name?: string
          lms_username?: string | null
          phone?: string | null
          updated_at?: string
          whatsapp_opt_in?: boolean
        }
        Relationships: []
      }
      push_kind_settings: {
        Row: {
          enabled: boolean
          kind: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          enabled?: boolean
          kind: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          kind?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "push_kind_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_outbox: {
        Row: {
          attempts: number
          body: string
          created_at: string
          dedupe_key: string | null
          id: string
          kind: string
          last_error: string | null
          read_at: string | null
          ref_id: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["outbox_status"]
          title: string
          url: string | null
          user_id: string
        }
        Insert: {
          attempts?: number
          body: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          kind: string
          last_error?: string | null
          read_at?: string | null
          ref_id?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["outbox_status"]
          title: string
          url?: string | null
          user_id: string
        }
        Update: {
          attempts?: number
          body?: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          kind?: string
          last_error?: string | null
          read_at?: string | null
          ref_id?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["outbox_status"]
          title?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          failures: number
          id: string
          last_seen_at: string
          last_success_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          failures?: number
          id?: string
          last_seen_at?: string
          last_success_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          failures?: number
          id?: string
          last_seen_at?: string
          last_success_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      survey_responses: {
        Row: {
          cohort_id: string
          enrolment_id: string
          has_mac: boolean
          submitted_at: string
          user_id: string
        }
        Insert: {
          cohort_id: string
          enrolment_id: string
          has_mac: boolean
          submitted_at?: string
          user_id: string
        }
        Update: {
          cohort_id?: string
          enrolment_id?: string
          has_mac?: boolean
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_responses_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_responses_enrolment_id_fkey"
            columns: ["enrolment_id"]
            isOneToOne: true
            referencedRelation: "enrolments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "survey_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      totp_attempts: {
        Row: {
          created_at: string
          email: string
          id: string
          ok: boolean
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          ok: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ok?: boolean
        }
        Relationships: []
      }
      totp_factors: {
        Row: {
          created_at: string
          id: string
          key_version: number
          last_step: number
          secret_ciphertext: string
          status: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          key_version?: number
          last_step?: number
          secret_ciphertext: string
          status: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key_version?: number
          last_step?: number
          secret_ciphertext?: string
          status?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "totp_factors_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transfer_requests: {
        Row: {
          admin_note: string | null
          closed_by: string | null
          cohort_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decided_group_id: string | null
          enrolment_id: string
          from_group_id: string
          id: string
          pref1_group_id: string
          pref2_group_id: string
          reason: string
          status: Database["public"]["Enums"]["transfer_status"]
          user_id: string
        }
        Insert: {
          admin_note?: string | null
          closed_by?: string | null
          cohort_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_group_id?: string | null
          enrolment_id: string
          from_group_id: string
          id?: string
          pref1_group_id: string
          pref2_group_id: string
          reason: string
          status?: Database["public"]["Enums"]["transfer_status"]
          user_id: string
        }
        Update: {
          admin_note?: string | null
          closed_by?: string | null
          cohort_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_group_id?: string | null
          enrolment_id?: string
          from_group_id?: string
          id?: string
          pref1_group_id?: string
          pref2_group_id?: string
          reason?: string
          status?: Database["public"]["Enums"]["transfer_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transfer_requests_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_decided_group_id_fkey"
            columns: ["decided_group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_enrolment_id_fkey"
            columns: ["enrolment_id"]
            isOneToOne: false
            referencedRelation: "enrolments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_from_group_id_fkey"
            columns: ["from_group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_pref1_group_id_fkey"
            columns: ["pref1_group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_pref2_group_id_fkey"
            columns: ["pref2_group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_add_closure_range: {
        Args: {
          p_from: string
          p_kind: Database["public"]["Enums"]["closure_kind"]
          p_reason?: string
          p_to: string
        }
        Returns: Json
      }
      admin_add_closures: { Args: { p_items: Json }; Returns: Json }
      admin_add_library_version: {
        Args: { p_body_html: string; p_id: string; p_note?: string }
        Returns: Json
      }
      admin_adjust_credits: {
        Args: { p_amount: number; p_enrolment_id: string; p_reason: string }
        Returns: Json
      }
      admin_approve_swap: {
        Args: { p_note?: string; p_request_a: string; p_request_b: string }
        Returns: Json
      }
      admin_clear_suspension: {
        Args: { p_enrolment_id: string }
        Returns: Json
      }
      admin_closure_impact: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      admin_copy_tutorials: {
        Args: { p_from_cohort_id: string; p_to_cohort_id: string }
        Returns: Json
      }
      admin_decide_transfer: {
        Args: {
          p_approve: boolean
          p_group_no?: number
          p_note?: string
          p_request_id: string
        }
        Returns: Json
      }
      admin_delete_class_session: { Args: { p_id: string }; Returns: Json }
      admin_delete_class_template: { Args: { p_id: string }; Returns: Json }
      admin_delete_closure: {
        Args: { p_id: string; p_whole_range?: boolean }
        Returns: Json
      }
      admin_delete_content: { Args: { p_id: string }; Returns: Json }
      admin_delete_kiosk: { Args: { p_id: string }; Returns: Json }
      admin_delete_library: { Args: { p_id: string }; Returns: Json }
      admin_get_content: { Args: { p_id: string }; Returns: Json }
      admin_get_content_revision: {
        Args: { p_id: string; p_revision_id: string }
        Returns: Json
      }
      admin_get_library: { Args: { p_id: string }; Returns: Json }
      admin_lab_credits: { Args: { p_cohort_id: string }; Returns: Json[] }
      admin_link_library: {
        Args: {
          p_cohort_id: string
          p_id: string
          p_position?: number
          p_version_id?: string
        }
        Returns: Json
      }
      admin_list_class_sessions: {
        Args: { p_cohort_id: string }
        Returns: Json
      }
      admin_list_class_templates: { Args: never; Returns: Json }
      admin_list_cohorts: { Args: never; Returns: Json[] }
      admin_list_content: {
        Args: {
          p_cohort_id?: string
          p_kind: Database["public"]["Enums"]["content_kind"]
        }
        Returns: Json
      }
      admin_list_content_revisions: { Args: { p_id: string }; Returns: Json }
      admin_list_kiosks: { Args: never; Returns: Json }
      admin_list_lab_bookings: {
        Args: { p_from: string; p_to: string }
        Returns: Json[]
      }
      admin_list_library: {
        Args: { p_kind: Database["public"]["Enums"]["content_kind"] }
        Returns: Json
      }
      admin_list_members: {
        Args: {
          p_cohort_id: string
          p_role?: Database["public"]["Enums"]["enrolment_role"]
        }
        Returns: Json[]
      }
      admin_list_survey: { Args: { p_cohort_id: string }; Returns: Json }
      admin_list_transfers: { Args: { p_cohort_id: string }; Returns: Json }
      admin_move_student: {
        Args: { p_enrolment_id: string; p_group_no: number; p_note?: string }
        Returns: Json
      }
      admin_push_audience: {
        Args: {
          p_cohort_id: string
          p_group_nos?: number[]
          p_user_id?: string
        }
        Returns: Json
      }
      admin_push_custom: {
        Args: {
          p_body: string
          p_cohort_id: string
          p_group_nos: number[]
          p_title: string
          p_url?: string
          p_user_id?: string
        }
        Returns: Json
      }
      admin_push_log: { Args: never; Returns: Json }
      admin_push_recipients: { Args: { p_cohort_id: string }; Returns: Json }
      admin_push_stats: { Args: never; Returns: Json }
      admin_push_test: { Args: never; Returns: Json }
      admin_reject_pending: { Args: { p_pending_id: string }; Returns: Json }
      admin_reset_survey: {
        Args: { p_cohort_id: string; p_enrolment_ids: string[] }
        Returns: Json
      }
      admin_restore_content_revision: {
        Args: { p_id: string; p_revision_id: string }
        Returns: Json
      }
      admin_revoke_kiosk: { Args: { p_id: string }; Returns: Json }
      admin_save_content_body: {
        Args: { p_body_html: string; p_id: string; p_note?: string }
        Returns: Json
      }
      admin_set_content_publish: {
        Args: { p_id: string; p_notify?: boolean; p_published_at?: string }
        Returns: Json
      }
      admin_set_enrolment_status: {
        Args: {
          p_enrolment_id: string
          p_status: Database["public"]["Enums"]["enrolment_status"]
        }
        Returns: Json
      }
      admin_set_kiosk_cohort: { Args: { p_cohort_id: string }; Returns: Json }
      admin_set_lab_hours: { Args: { p_hours: Json }; Returns: Json[] }
      admin_set_link_versions: {
        Args: { p_content_ids: string[]; p_version_id: string }
        Returns: Json
      }
      admin_set_pending_status: {
        Args: {
          p_pending_id: string
          p_status: Database["public"]["Enums"]["pending_status"]
        }
        Returns: Json
      }
      admin_set_push_kind: {
        Args: { p_enabled: boolean; p_kind: string }
        Returns: Json
      }
      admin_transfer_row_json: {
        Args: { t: Database["public"]["Tables"]["transfer_requests"]["Row"] }
        Returns: Json
      }
      admin_update_cohort_settings: {
        Args: { p_cohort_id: string; p_patch: Json }
        Returns: Json
      }
      admin_update_kiosk: {
        Args: { p_cohort_id: string; p_id: string; p_name: string }
        Returns: Json
      }
      admin_update_profile: {
        Args: {
          p_first_name: string
          p_index_no: string
          p_last_name: string
          p_lms_username: string
          p_phone: string
          p_user_id: string
        }
        Returns: Json
      }
      admin_upsert_class_session: {
        Args: {
          p_cohort_id: string
          p_date: string
          p_deliverables: string[]
          p_id: string
          p_lab_block_until: string
          p_slots: Json
          p_template_id?: string
          p_title: string
        }
        Returns: Json
      }
      admin_upsert_class_template: {
        Args: { p_id: string; p_name: string; p_slots: Json }
        Returns: Json
      }
      admin_upsert_cohort: {
        Args: {
          p_batch: string
          p_code: string
          p_course_key: string
          p_id: string
          p_lms_course_id: string
          p_status: Database["public"]["Enums"]["cohort_status"]
        }
        Returns: Json
      }
      admin_upsert_content: {
        Args: {
          p_body_html: string
          p_cohort_id: string
          p_id: string
          p_kind: Database["public"]["Enums"]["content_kind"]
          p_position: number
          p_summary: string
          p_title: string
        }
        Returns: Json
      }
      admin_upsert_library: {
        Args: { p_id: string; p_summary: string; p_title: string }
        Returns: Json
      }
      admin_upsert_mac: {
        Args: {
          p_id: string
          p_label: string
          p_no: number
          p_notes: string
          p_status: Database["public"]["Enums"]["mac_status"]
        }
        Returns: Json
      }
      app_error: {
        Args: { p_code: string; p_detail?: string; p_hint?: string }
        Returns: undefined
      }
      audit: {
        Args: {
          p_action: string
          p_after: Json
          p_before: Json
          p_cohort_id: string
          p_table: string
          p_target: string
        }
        Returns: undefined
      }
      audit_as: {
        Args: {
          p_action: string
          p_actor: string
          p_after: Json
          p_before: Json
          p_cohort_id: string
          p_table: string
          p_target: string
        }
        Returns: undefined
      }
      book_slots: {
        Args: { p_cohort_id: string; p_slot_starts: string[] }
        Returns: Json
      }
      can_control_kiosk: { Args: never; Returns: boolean }
      cancel_transfer: { Args: { p_request_id: string }; Returns: Json }
      class_hhmm: { Args: { p_t: string }; Returns: string }
      class_parse_time: {
        Args: { p_allow_24?: boolean; p_text: string }
        Returns: string
      }
      class_session_admin_json: {
        Args: { p_s: Database["public"]["Tables"]["class_sessions"]["Row"] }
        Returns: Json
      }
      class_session_audit_json: {
        Args: { p_s: Database["public"]["Tables"]["class_sessions"]["Row"] }
        Returns: Json
      }
      class_session_audit_slots: {
        Args: { p_s: Database["public"]["Tables"]["class_sessions"]["Row"] }
        Returns: Json
      }
      class_session_end: {
        Args: { p_s: Database["public"]["Tables"]["class_sessions"]["Row"] }
        Returns: string
      }
      class_session_group_nos: {
        Args: { p_s: Database["public"]["Tables"]["class_sessions"]["Row"] }
        Returns: Json
      }
      class_session_my_json: {
        Args: {
          p_s: Database["public"]["Tables"]["class_sessions"]["Row"]
          p_slot_id: string
        }
        Returns: Json
      }
      class_session_slots_json: {
        Args: {
          p_admin: boolean
          p_s: Database["public"]["Tables"]["class_sessions"]["Row"]
        }
        Returns: Json
      }
      class_session_start: {
        Args: { p_s: Database["public"]["Tables"]["class_sessions"]["Row"] }
        Returns: string
      }
      class_sessions_for: {
        Args: { p_all: boolean; p_cohort_id: string; p_group_id: string }
        Returns: {
          cohort_id: string
          created_at: string
          created_by: string | null
          date: string
          deliverables: string[]
          end_time: string
          id: string
          lab_block_until: string | null
          start_time: string
          template_id: string | null
          title: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "class_sessions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      class_slot_end: {
        Args: {
          p_s: Database["public"]["Tables"]["class_sessions"]["Row"]
          p_sl: Database["public"]["Tables"]["class_session_slots"]["Row"]
        }
        Returns: string
      }
      class_slot_start: {
        Args: {
          p_s: Database["public"]["Tables"]["class_sessions"]["Row"]
          p_sl: Database["public"]["Tables"]["class_session_slots"]["Row"]
        }
        Returns: string
      }
      class_template_json: {
        Args: { p_t: Database["public"]["Tables"]["class_templates"]["Row"] }
        Returns: Json
      }
      cohort_json: {
        Args: { c: Database["public"]["Tables"]["cohorts"]["Row"] }
        Returns: Json
      }
      content_admin_json: {
        Args: { p_item: Database["public"]["Tables"]["content_items"]["Row"] }
        Returns: Json
      }
      content_audit_json: {
        Args: { p_item: Database["public"]["Tables"]["content_items"]["Row"] }
        Returns: Json
      }
      content_body: {
        Args: { p_item: Database["public"]["Tables"]["content_items"]["Row"] }
        Returns: string
      }
      content_status: {
        Args: { p_item: Database["public"]["Tables"]["content_items"]["Row"] }
        Returns: string
      }
      content_visible: {
        Args: { p_item: Database["public"]["Tables"]["content_items"]["Row"] }
        Returns: boolean
      }
      content_visible_from: {
        Args: { p_item: Database["public"]["Tables"]["content_items"]["Row"] }
        Returns: string
      }
      content_visible_from_user: {
        Args: {
          p_item: Database["public"]["Tables"]["content_items"]["Row"]
          p_user: string
        }
        Returns: string
      }
      current_kiosk_device: {
        Args: never
        Returns: {
          cohort_id: string | null
          created_at: string
          id: string
          ip_changed: boolean
          last_ip: string | null
          last_seen_at: string | null
          last_user_agent: string | null
          name: string
          paired_by: string | null
          public_key: Json
          revoked_at: string | null
          revoked_by: string | null
          user_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "kiosk_devices"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      delete_push_subscription: { Args: { p_endpoint: string }; Returns: Json }
      deliverables_ok: { Args: { p_items: string[] }; Returns: boolean }
      email_change_check: {
        Args: { p_email: string; p_user_id: string }
        Returns: Json
      }
      email_change_finish: {
        Args: { p_actor: string; p_email: string; p_user_id: string }
        Returns: Json
      }
      enrolment_json: {
        Args: { e: Database["public"]["Tables"]["enrolments"]["Row"] }
        Returns: Json
      }
      get_content: { Args: { p_id: string }; Returns: Json }
      get_lab_calendar: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      get_me: { Args: never; Returns: Json }
      get_my_lab: { Args: { p_cohort_id: string }; Returns: Json }
      get_my_push: { Args: never; Returns: Json }
      get_my_sessions: { Args: { p_cohort_id: string }; Returns: Json }
      get_my_transfers: { Args: { p_cohort_id: string }; Returns: Json }
      has_active_enrolment: { Args: never; Returns: boolean }
      has_role: {
        Args: {
          p_cohort_id: string
          p_role: Database["public"]["Enums"]["enrolment_role"]
        }
        Returns: boolean
      }
      instructs_user: { Args: { p_user_id: string }; Returns: boolean }
      is_admin: { Args: never; Returns: boolean }
      is_kiosk: { Args: never; Returns: boolean }
      is_member: { Args: { p_cohort_id: string }; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
      iso_colombo: { Args: { p_ts: string }; Returns: string }
      kiosk_code_hash: { Args: { p_code: string }; Returns: string }
      kiosk_code_normalise: { Args: { p_code: string }; Returns: string }
      kiosk_cohort: { Args: { p_device_id: string }; Returns: string }
      kiosk_content_visible: {
        Args: {
          p_cohort_id: string
          p_item: Database["public"]["Tables"]["content_items"]["Row"]
        }
        Returns: boolean
      }
      kiosk_control_end: { Args: { p_id: string }; Returns: Json }
      kiosk_control_expire: {
        Args: { p_device_id: string }
        Returns: undefined
      }
      kiosk_control_heartbeat: { Args: { p_id: string }; Returns: Json }
      kiosk_control_json: {
        Args: {
          l: Database["public"]["Tables"]["kiosk_control_sessions"]["Row"]
        }
        Returns: Json
      }
      kiosk_control_start: {
        Args: { p_device_id: string; p_take_over?: boolean }
        Returns: Json
      }
      kiosk_control_state: { Args: { p_device_id: string }; Returns: Json }
      kiosk_controller_name: { Args: { p_id: string }; Returns: string }
      kiosk_device_json: {
        Args: { d: Database["public"]["Tables"]["kiosk_devices"]["Row"] }
        Returns: Json
      }
      kiosk_feed: { Args: never; Returns: Json }
      kiosk_get_content: { Args: { p_id: string }; Returns: Json }
      kiosk_heartbeat: { Args: never; Returns: Json }
      kiosk_label: {
        Args: { p_first: string; p_index_no: string; p_last: string }
        Returns: string
      }
      kiosk_lease_ttl: { Args: never; Returns: string }
      kiosk_pair_approve: {
        Args: { p_code: string; p_cohort_id?: string; p_name: string }
        Returns: Json
      }
      kiosk_pair_lookup: { Args: { p_code: string }; Returns: Json }
      kiosk_prune: { Args: never; Returns: undefined }
      kiosk_remote_can_receive: {
        Args: { p_extension: string; p_topic: string }
        Returns: boolean
      }
      kiosk_remote_can_send: {
        Args: { p_event: string; p_extension: string; p_topic: string }
        Returns: boolean
      }
      kiosk_session_json: {
        Args: {
          p_now: string
          p_s: Database["public"]["Tables"]["class_sessions"]["Row"]
        }
        Returns: Json
      }
      kiosk_topic_device: { Args: { p_topic: string }; Returns: string }
      lab_block_until: { Args: { p_date: string }; Returns: string }
      lab_booked: { Args: { p_slot: string }; Returns: number }
      lab_booking_json: {
        Args: { b: Database["public"]["Tables"]["bookings"]["Row"] }
        Returns: Json
      }
      lab_can_edit_closure_kind: {
        Args: { p_kind: Database["public"]["Enums"]["closure_kind"] }
        Returns: boolean
      }
      lab_can_edit_closures: { Args: never; Returns: boolean }
      lab_capacity: { Args: never; Returns: number }
      lab_cfg: {
        Args: { p_cohort_id: string }
        Returns: Database["public"]["CompositeTypes"]["lab_cfg_t"]
        SetofOptions: {
          from: "*"
          to: "lab_cfg_t"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      lab_credit_state: {
        Args: { p_cycle: number; p_enrolment_id: string }
        Returns: Database["public"]["CompositeTypes"]["lab_credit_t"]
        SetofOptions: {
          from: "*"
          to: "lab_credit_t"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      lab_cycle_no: {
        Args: {
          c: Database["public"]["CompositeTypes"]["lab_cfg_t"]
          p_date: string
        }
        Returns: number
      }
      lab_cycle_start: {
        Args: {
          c: Database["public"]["CompositeTypes"]["lab_cfg_t"]
          p_cycle: number
        }
        Returns: string
      }
      lab_day_ts: { Args: { p_date: string }; Returns: string }
      lab_is_suspended: { Args: { p_enrolment_id: string }; Returns: boolean }
      lab_level: { Args: { booked: number; capacity: number }; Returns: string }
      lab_no_show_streak: {
        Args: { p_enrolment_id: string; p_since?: string }
        Returns: number
      }
      lab_reason: { Args: { p_enrolment_id: string }; Returns: string }
      lab_slot_blocked: { Args: { p_slot: string }; Returns: boolean }
      lab_slot_date: { Args: { p_ts: string }; Returns: string }
      lab_slot_open: { Args: { p_slot: string }; Returns: boolean }
      lab_suggestions: {
        Args: { p_enrolment_id: string; p_mac_id: string; p_slot: string }
        Returns: string[]
      }
      lab_today: { Args: never; Returns: string }
      lab_week_hours: {
        Args: { p_enrolment_id: string; p_week_start: string }
        Returns: number
      }
      lab_week_start: {
        Args: {
          c: Database["public"]["CompositeTypes"]["lab_cfg_t"]
          p_date: string
        }
        Returns: string
      }
      lab_withdraw_for_closure: {
        Args: { p_date: string; p_reason: string }
        Returns: number
      }
      library_detail_json: {
        Args: { p_lib: Database["public"]["Tables"]["content_library"]["Row"] }
        Returns: Json
      }
      library_item_json: {
        Args: { p_lib: Database["public"]["Tables"]["content_library"]["Row"] }
        Returns: Json
      }
      library_link_json: {
        Args: { p_item: Database["public"]["Tables"]["content_items"]["Row"] }
        Returns: Json
      }
      list_content: {
        Args: { p_kind: Database["public"]["Enums"]["content_kind"] }
        Returns: Json
      }
      list_my_notifications: {
        Args: { p_before?: string; p_limit?: number }
        Returns: Json
      }
      lms_landing: {
        Args: {
          p_course_id: string
          p_email: string
          p_first: string
          p_idnumber: string
          p_key: string
          p_last: string
          p_username: string
        }
        Returns: Json
      }
      mac_json: {
        Args: { m: Database["public"]["Tables"]["macs"]["Row"] }
        Returns: Json
      }
      mark_notifications_read: { Args: { p_ids?: string[] }; Returns: Json }
      member_json: {
        Args: { e: Database["public"]["Tables"]["enrolments"]["Row"] }
        Returns: Json
      }
      normalize_phone: { Args: { p: string }; Returns: string }
      outbox_claim: {
        Args: { p_limit: number }
        Returns: {
          attempts: number
          cohort_id: string | null
          created_at: string
          id: string
          kind: string
          last_error: string | null
          payload: Json
          ref_id: string
          ref_table: string
          sent_at: string | null
          status: Database["public"]["Enums"]["outbox_status"]
          to_email: string
          to_name: string
        }[]
        SetofOptions: {
          from: "*"
          to: "email_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      outbox_enqueue: {
        Args: {
          p_cohort_id: string
          p_from_no: number
          p_kind: string
          p_note: string
          p_ref_id: string
          p_ref_table: string
          p_to_no: number
          p_user_id: string
        }
        Returns: undefined
      }
      outbox_mark: {
        Args: {
          p_error?: string
          p_id: string
          p_status: Database["public"]["Enums"]["outbox_status"]
        }
        Returns: Json
      }
      outbox_pending_count: { Args: never; Returns: number }
      outbox_reset_failed: { Args: never; Returns: number }
      pending_approve_finish: {
        Args: { p_actor: string; p_pending_id: string; p_user_id: string }
        Returns: Json
      }
      pending_approve_prepare: { Args: { p_pending_id: string }; Returns: Json }
      pending_json: {
        Args: {
          r: Database["public"]["Tables"]["pending_registrations"]["Row"]
        }
        Returns: Json
      }
      profile_display_name: { Args: { p_id: string }; Returns: string }
      profile_json: {
        Args: { p: Database["public"]["Tables"]["profiles"]["Row"] }
        Returns: Json
      }
      push_audience_ids: {
        Args: { p_cohort_id: string; p_group_nos: number[] }
        Returns: string[]
      }
      push_claim: {
        Args: { p_limit: number }
        Returns: {
          attempts: number
          body: string
          id: string
          kind: string
          subscriptions: Json
          title: string
          url: string
          user_id: string
        }[]
      }
      push_custom_check: {
        Args: { p_cohort_id: string; p_group_nos: number[]; p_user_id: string }
        Returns: undefined
      }
      push_enqueue: {
        Args: {
          p_body: string
          p_dedupe_key?: string
          p_kind: string
          p_ref_id?: string
          p_title: string
          p_url: string
          p_user_id: string
        }
        Returns: string
      }
      push_mark: {
        Args: {
          p_error?: string
          p_id: string
          p_status: Database["public"]["Enums"]["outbox_status"]
        }
        Returns: Json
      }
      push_pending_count: { Args: never; Returns: number }
      push_runs: {
        Args: { p_slots: string[] }
        Returns: {
          re: string
          rs: string
        }[]
      }
      push_subscription_result: {
        Args: { p_gone: boolean; p_id: string; p_ok: boolean }
        Returns: Json
      }
      push_tick: { Args: { p_now?: string }; Returns: Json }
      push_trunc: { Args: { p_max: number; p_text: string }; Returns: string }
      request_transfer: {
        Args: {
          p_cohort_id: string
          p_pref1_no: number
          p_pref2_no: number
          p_reason: string
        }
        Returns: Json
      }
      roster_apply_row: {
        Args: {
          p_action?: string
          p_actor: string
          p_cohort_id: string
          p_role: Database["public"]["Enums"]["enrolment_role"]
          p_row: Json
          p_user_id: string
        }
        Returns: Json
      }
      roster_diff: {
        Args: {
          p_cohort_id: string
          p_role: Database["public"]["Enums"]["enrolment_role"]
          p_rows: Json
        }
        Returns: Json
      }
      roster_lookup_user: { Args: { p_email: string }; Returns: string }
      roster_match_user: {
        Args: { p_email: string; p_index_no: string }
        Returns: string
      }
      save_push_subscription: {
        Args: {
          p_auth: string
          p_endpoint: string
          p_p256dh: string
          p_user_agent?: string
        }
        Returns: Json
      }
      security_summary: { Args: { p_user_id: string }; Returns: Json }
      set_preferred_mac: {
        Args: { p_cohort_id: string; p_mac_id: string }
        Returns: Json
      }
      submit_survey: {
        Args: { p_cohort_id: string; p_has_mac: boolean }
        Returns: Json
      }
      totp_activate: {
        Args: { p_factor_id: string; p_step: number }
        Returns: boolean
      }
      totp_admin_reset: {
        Args: { p_actor: string; p_user_id: string; p_what: string }
        Returns: Json
      }
      totp_consume_step: {
        Args: { p_factor_id: string; p_step: number }
        Returns: boolean
      }
      totp_enrol_upsert: {
        Args: { p_ciphertext: string; p_key_version: number; p_user_id: string }
        Returns: Json
      }
      totp_log_attempt: {
        Args: { p_email: string; p_ok: boolean }
        Returns: undefined
      }
      totp_login_lookup: { Args: { p_email: string }; Returns: Json }
      totp_pending_get: { Args: { p_user_id: string }; Returns: Json }
      totp_recent_failures: { Args: { p_email: string }; Returns: number }
      totp_user_email: { Args: { p_user_id: string }; Returns: string }
      transfer_approve_one: {
        Args: {
          p_note: string
          p_req_id: string
          p_to: Database["public"]["Tables"]["groups"]["Row"]
        }
        Returns: undefined
      }
      transfer_group_stats: { Args: { p_cohort_id: string }; Returns: Json }
      transfer_json: {
        Args: { t: Database["public"]["Tables"]["transfer_requests"]["Row"] }
        Returns: Json
      }
      transfer_row_by_id: { Args: { p_id: string }; Returns: Json }
      withdraw_booking: { Args: { p_booking_id: string }; Returns: Json }
    }
    Enums: {
      booking_status:
        | "booked"
        | "withdrawn"
        | "checked_in"
        | "completed"
        | "no_show"
      closure_kind: "holiday" | "closed" | "class_day"
      cohort_status: "active" | "archived"
      content_kind: "resource" | "tutorial" | "material"
      credit_adjustment_kind: "admin"
      enrolment_role: "student" | "instructor"
      enrolment_status: "active" | "removed" | "discarded"
      mac_status: "in_service" | "out_of_service"
      outbox_status: "queued" | "sent" | "failed" | "skipped"
      pending_status: "pending" | "approved" | "rejected" | "discarded"
      transfer_status: "open" | "approved" | "rejected" | "cancelled"
    }
    CompositeTypes: {
      lab_cfg_t: {
        credits: number | null
        cap: number | null
        cstart: string | null
        cdays: number | null
        penalty: number | null
        suspend: number | null
        horizon: number | null
        pcap: number | null
      }
      lab_credit_t: {
        allowance: number | null
        used: number | null
        no_shows: number | null
        penalty: number | null
      }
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
    Enums: {
      booking_status: [
        "booked",
        "withdrawn",
        "checked_in",
        "completed",
        "no_show",
      ],
      closure_kind: ["holiday", "closed", "class_day"],
      cohort_status: ["active", "archived"],
      content_kind: ["resource", "tutorial", "material"],
      credit_adjustment_kind: ["admin"],
      enrolment_role: ["student", "instructor"],
      enrolment_status: ["active", "removed", "discarded"],
      mac_status: ["in_service", "out_of_service"],
      outbox_status: ["queued", "sent", "failed", "skipped"],
      pending_status: ["pending", "approved", "rejected", "discarded"],
      transfer_status: ["open", "approved", "rejected", "cancelled"],
    },
  },
} as const
