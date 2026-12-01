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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      anthropic_usage: {
        Row: {
          cache_creation_input_tokens: number
          cache_read_input_tokens: number
          cost_usd: number
          created_at: string
          feature: string
          id: string
          input_tokens: number
          metadata: Json | null
          model: string
          output_tokens: number
          success: boolean
          web_search_requests: number
        }
        Insert: {
          cache_creation_input_tokens?: number
          cache_read_input_tokens?: number
          cost_usd?: number
          created_at?: string
          feature: string
          id?: string
          input_tokens?: number
          metadata?: Json | null
          model: string
          output_tokens?: number
          success?: boolean
          web_search_requests?: number
        }
        Update: {
          cache_creation_input_tokens?: number
          cache_read_input_tokens?: number
          cost_usd?: number
          created_at?: string
          feature?: string
          id?: string
          input_tokens?: number
          metadata?: Json | null
          model?: string
          output_tokens?: number
          success?: boolean
          web_search_requests?: number
        }
        Relationships: []
      }
      black_friday_snapshots: {
        Row: {
          computed_at: string
          data: Json
          day: string
        }
        Insert: {
          computed_at?: string
          data: Json
          day: string
        }
        Update: {
          computed_at?: string
          data?: Json
          day?: string
        }
        Relationships: []
      }
      brand_auth_status: {
        Row: {
          auth_domain: string | null
          auth_tier: string
          bimi_logo_url: string | null
          bimi_present: boolean
          checked_at: string
          company_id: string
          dmarc_enforced: boolean
          dmarc_pct: number | null
          dmarc_policy: string | null
          error: string | null
          logo_ok: boolean | null
          sender_domain: string | null
          vmc_ca: string | null
          vmc_invalid_reason: string | null
          vmc_issuer: string | null
          vmc_mark_type: string | null
          vmc_org: string | null
          vmc_present: boolean
          vmc_valid: boolean
        }
        Insert: {
          auth_domain?: string | null
          auth_tier?: string
          bimi_logo_url?: string | null
          bimi_present?: boolean
          checked_at?: string
          company_id: string
          dmarc_enforced?: boolean
          dmarc_pct?: number | null
          dmarc_policy?: string | null
          error?: string | null
          logo_ok?: boolean | null
          sender_domain?: string | null
          vmc_ca?: string | null
          vmc_invalid_reason?: string | null
          vmc_issuer?: string | null
          vmc_mark_type?: string | null
          vmc_org?: string | null
          vmc_present?: boolean
          vmc_valid?: boolean
        }
        Update: {
          auth_domain?: string | null
          auth_tier?: string
          bimi_logo_url?: string | null
          bimi_present?: boolean
          checked_at?: string
          company_id?: string
          dmarc_enforced?: boolean
          dmarc_pct?: number | null
          dmarc_policy?: string | null
          error?: string | null
          logo_ok?: boolean | null
          sender_domain?: string | null
          vmc_ca?: string | null
          vmc_invalid_reason?: string | null
          vmc_issuer?: string | null
          vmc_mark_type?: string | null
          vmc_org?: string | null
          vmc_present?: boolean
          vmc_valid?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "brand_auth_status_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_follows: {
        Row: {
          company_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          company_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_follows_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_requests: {
        Row: {
          company_name: string
          created_at: string
          domain: string | null
          handled_at: string | null
          id: string
          requested_by: string | null
          source: string
          status: string
          website: string
        }
        Insert: {
          company_name: string
          created_at?: string
          domain?: string | null
          handled_at?: string | null
          id?: string
          requested_by?: string | null
          source?: string
          status?: string
          website: string
        }
        Update: {
          company_name?: string
          created_at?: string
          domain?: string | null
          handled_at?: string | null
          id?: string
          requested_by?: string | null
          source?: string
          status?: string
          website?: string
        }
        Relationships: []
      }
      captured_emails: {
        Row: {
          auth_results: Json | null
          category: string
          classification_confidence: number
          classification_source: string
          color_buckets: string[] | null
          company_id: string | null
          content_hash: string | null
          country_confidence: number | null
          country_signals: Json | null
          created_at: string
          currency: string | null
          detected_country: string | null
          discount_amount: number | null
          discount_percent: number | null
          duplicate_of: string | null
          esp_confidence: number | null
          esp_provider: string | null
          esp_signals: Json | null
          group_segment_categories: string[] | null
          has_dark_mode: boolean
          has_gif: boolean
          html_content: string
          html_storage_path: string | null
          id: string
          image_urls: string[]
          inbox_id: string | null
          list_headers: Json | null
          llm_model: string | null
          llm_reasoning: string | null
          metadata: Json
          offer_ends_on: string | null
          offer_is_extension: boolean | null
          plain_text: string | null
          preheader: string | null
          preheader_padded: boolean | null
          primary_cta_text: string | null
          primary_cta_url: string | null
          processed_at: string | null
          promo_code: string | null
          raw_payload: Json
          received_at: string
          recipient_email: string
          remote_image_urls: string[]
          resend_message_id: string | null
          search_text: string | null
          segment_category: string | null
          segment_country: string | null
          sender_email: string
          sent_at: string | null
          subcategory: string | null
          subject: string
        }
        Insert: {
          auth_results?: Json | null
          category?: string
          classification_confidence?: number
          classification_source?: string
          color_buckets?: string[] | null
          company_id?: string | null
          content_hash?: string | null
          country_confidence?: number | null
          country_signals?: Json | null
          created_at?: string
          currency?: string | null
          detected_country?: string | null
          discount_amount?: number | null
          discount_percent?: number | null
          duplicate_of?: string | null
          esp_confidence?: number | null
          esp_provider?: string | null
          esp_signals?: Json | null
          group_segment_categories?: string[] | null
          has_dark_mode?: boolean
          has_gif?: boolean
          html_content: string
          html_storage_path?: string | null
          id?: string
          image_urls?: string[]
          inbox_id?: string | null
          list_headers?: Json | null
          llm_model?: string | null
          llm_reasoning?: string | null
          metadata?: Json
          offer_ends_on?: string | null
          offer_is_extension?: boolean | null
          plain_text?: string | null
          preheader?: string | null
          preheader_padded?: boolean | null
          primary_cta_text?: string | null
          primary_cta_url?: string | null
          processed_at?: string | null
          promo_code?: string | null
          raw_payload?: Json
          received_at?: string
          recipient_email: string
          remote_image_urls?: string[]
          resend_message_id?: string | null
          search_text?: string | null
          segment_category?: string | null
          segment_country?: string | null
          sender_email: string
          sent_at?: string | null
          subcategory?: string | null
          subject: string
        }
        Update: {
          auth_results?: Json | null
          category?: string
          classification_confidence?: number
          classification_source?: string
          color_buckets?: string[] | null
          company_id?: string | null
          content_hash?: string | null
          country_confidence?: number | null
          country_signals?: Json | null
          created_at?: string
          currency?: string | null
          detected_country?: string | null
          discount_amount?: number | null
          discount_percent?: number | null
          duplicate_of?: string | null
          esp_confidence?: number | null
          esp_provider?: string | null
          esp_signals?: Json | null
          group_segment_categories?: string[] | null
          has_dark_mode?: boolean
          has_gif?: boolean
          html_content?: string
          html_storage_path?: string | null
          id?: string
          image_urls?: string[]
          inbox_id?: string | null
          list_headers?: Json | null
          llm_model?: string | null
          llm_reasoning?: string | null
          metadata?: Json
          offer_ends_on?: string | null
          offer_is_extension?: boolean | null
          plain_text?: string | null
          preheader?: string | null
          preheader_padded?: boolean | null
          primary_cta_text?: string | null
          primary_cta_url?: string | null
          processed_at?: string | null
          promo_code?: string | null
          raw_payload?: Json
          received_at?: string
          recipient_email?: string
          remote_image_urls?: string[]
          resend_message_id?: string | null
          search_text?: string | null
          segment_category?: string | null
          segment_country?: string | null
          sender_email?: string
          sent_at?: string | null
          subcategory?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "captured_emails_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "captured_emails_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "captured_emails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "captured_emails_inbox_id_fkey"
            columns: ["inbox_id"]
            isOneToOne: false
            referencedRelation: "company_inboxes"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_emails: {
        Row: {
          added_at: string
          collection_id: string
          email_id: string
        }
        Insert: {
          added_at?: string
          collection_id: string
          email_id: string
        }
        Update: {
          added_at?: string
          collection_id?: string
          email_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_emails_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_emails_email_id_fkey"
            columns: ["email_id"]
            isOneToOne: false
            referencedRelation: "captured_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_match_builds: {
        Row: {
          collection_id: string
          cursor_at: string
          cursor_id: string
          last_opened_at: string
          match_key: string
          ready_at: string | null
          recheck_through: number
          scanned: number
          started_at: string
          status: string
          total: number
          updated_at: string
        }
        Insert: {
          collection_id: string
          cursor_at?: string
          cursor_id?: string
          last_opened_at?: string
          match_key: string
          ready_at?: string | null
          recheck_through?: number
          scanned?: number
          started_at?: string
          status: string
          total?: number
          updated_at?: string
        }
        Update: {
          collection_id?: string
          cursor_at?: string
          cursor_id?: string
          last_opened_at?: string
          match_key?: string
          ready_at?: string | null
          recheck_through?: number
          scanned?: number
          started_at?: string
          status?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_match_builds_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: true
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_match_rechecks: {
        Row: {
          company_id: string | null
          email_id: string | null
          id: number
          queued_at: string
        }
        Insert: {
          company_id?: string | null
          email_id?: string | null
          id?: number
          queued_at?: string
        }
        Update: {
          company_id?: string | null
          email_id?: string | null
          id?: number
          queued_at?: string
        }
        Relationships: []
      }
      collection_matches: {
        Row: {
          canonical_id: string
          collection_id: string
          company_id: string | null
          email_created_at: string
          email_id: string
          received_at: string
        }
        Insert: {
          // Filled by the collection_matches_fill_email_facts trigger.
          canonical_id?: string
          collection_id: string
          company_id?: string | null
          email_created_at: string
          email_id: string
          received_at: string
        }
        Update: {
          canonical_id?: string
          collection_id?: string
          company_id?: string | null
          email_created_at?: string
          email_id?: string
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_matches_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_matches_email_id_fkey"
            columns: ["email_id"]
            isOneToOne: false
            referencedRelation: "captured_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          created_at: string
          event_detection: Json | null
          has_new_matches: boolean
          icon: string | null
          id: string
          last_viewed_at: string | null
          name: string
          notify_new_matches: boolean
          rules: Json | null
          share_slug: string
          shared_with_team: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_detection?: Json | null
          has_new_matches?: boolean
          icon?: string | null
          id?: string
          last_viewed_at?: string | null
          name: string
          notify_new_matches?: boolean
          rules?: Json | null
          share_slug: string
          shared_with_team?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_detection?: Json | null
          has_new_matches?: boolean
          icon?: string | null
          id?: string
          last_viewed_at?: string | null
          name?: string
          notify_new_matches?: boolean
          rules?: Json | null
          share_slug?: string
          shared_with_team?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          created_at: string
          deleted_at: string | null
          domain: string
          hq_country: string | null
          id: string
          is_curated: boolean
          is_global: boolean
          logo_confidence: number | null
          logo_origin_path: string | null
          logo_source: string | null
          logo_stale: boolean
          logo_storage_path: string | null
          logo_updated_at: string | null
          market_citation: Json | null
          market_confidence: number | null
          market_resolved_at: string | null
          market_source: string | null
          markets: string[]
          name: string
          primary_market_country: string | null
          slug: string
          subscribed_since: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          domain: string
          hq_country?: string | null
          id?: string
          is_curated?: boolean
          is_global?: boolean
          logo_confidence?: number | null
          logo_origin_path?: string | null
          logo_source?: string | null
          logo_stale?: boolean
          logo_storage_path?: string | null
          logo_updated_at?: string | null
          market_citation?: Json | null
          market_confidence?: number | null
          market_resolved_at?: string | null
          market_source?: string | null
          markets?: string[]
          name: string
          primary_market_country?: string | null
          slug: string
          subscribed_since?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          domain?: string
          hq_country?: string | null
          id?: string
          is_curated?: boolean
          is_global?: boolean
          logo_confidence?: number | null
          logo_origin_path?: string | null
          logo_source?: string | null
          logo_stale?: boolean
          logo_storage_path?: string | null
          logo_updated_at?: string | null
          market_citation?: Json | null
          market_confidence?: number | null
          market_resolved_at?: string | null
          market_source?: string | null
          markets?: string[]
          name?: string
          primary_market_country?: string | null
          slug?: string
          subscribed_since?: string
          updated_at?: string
        }
        Relationships: []
      }
      company_inboxes: {
        Row: {
          company_id: string
          created_at: string
          email_address: string
          id: string
          is_primary: boolean
          segment_category: string | null
          segment_country: string | null
          segment_label: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          email_address: string
          id?: string
          is_primary?: boolean
          segment_category?: string | null
          segment_country?: string | null
          segment_label?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          email_address?: string
          id?: string
          is_primary?: boolean
          segment_category?: string | null
          segment_country?: string | null
          segment_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_inboxes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_set_members: {
        Row: {
          added_at: string
          company_id: string
          inbox_ids: string[] | null
          set_id: string
        }
        Insert: {
          added_at?: string
          company_id: string
          inbox_ids?: string[] | null
          set_id: string
        }
        Update: {
          added_at?: string
          company_id?: string
          inbox_ids?: string[] | null
          set_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_set_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competitor_set_members_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "competitor_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_sets: {
        Row: {
          created_at: string
          id: string
          name: string
          shared_with_team: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          shared_with_team?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          shared_with_team?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      digest_sends: {
        Row: {
          brand_count: number
          cadence: string
          email_count: number
          id: string
          notification_type: string
          resend_id: string | null
          sent_at: string
          user_id: string
          window_end: string | null
          window_start: string | null
        }
        Insert: {
          brand_count?: number
          cadence: string
          email_count?: number
          id?: string
          notification_type?: string
          resend_id?: string | null
          sent_at?: string
          user_id: string
          window_end?: string | null
          window_start?: string | null
        }
        Update: {
          brand_count?: number
          cadence?: string
          email_count?: number
          id?: string
          notification_type?: string
          resend_id?: string | null
          sent_at?: string
          user_id?: string
          window_end?: string | null
          window_start?: string | null
        }
        Relationships: []
      }
      email_products: {
        Row: {
          bbox: Json | null
          currency: string | null
          discount_percent: number | null
          email_id: string
          extracted_at: string
          id: string
          image_storage_path: string | null
          name: string | null
          price: number | null
          source_url: string | null
        }
        Insert: {
          bbox?: Json | null
          currency?: string | null
          discount_percent?: number | null
          email_id: string
          extracted_at?: string
          id?: string
          image_storage_path?: string | null
          name?: string | null
          price?: number | null
          source_url?: string | null
        }
        Update: {
          bbox?: Json | null
          currency?: string | null
          discount_percent?: number | null
          email_id?: string
          extracted_at?: string
          id?: string
          image_storage_path?: string | null
          name?: string | null
          price?: number | null
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_products_email_id_fkey"
            columns: ["email_id"]
            isOneToOne: false
            referencedRelation: "captured_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_requests: {
        Row: {
          created_at: string
          handled_at: string | null
          id: string
          message: string
          requested_by: string | null
          requester_email: string | null
          status: string
        }
        Insert: {
          created_at?: string
          handled_at?: string | null
          id?: string
          message: string
          requested_by?: string | null
          requester_email?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          handled_at?: string | null
          id?: string
          message?: string
          requested_by?: string | null
          requester_email?: string | null
          status?: string
        }
        Relationships: []
      }
      nav_clicks: {
        Row: {
          created_at: string
          id: string
          nav_id: string
          path: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          nav_id: string
          path?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nav_id?: string
          path?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      notification_alerts: {
        Row: {
          alerted_at: string
          company_id: string
          id: string
          kind: string
          user_id: string
        }
        Insert: {
          alerted_at?: string
          company_id: string
          id?: string
          kind: string
          user_id: string
        }
        Update: {
          alerted_at?: string
          company_id?: string
          id?: string
          kind?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_alerts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limit_counters: {
        Row: {
          bucket: string
          count: number
          expires_at: string
        }
        Insert: {
          bucket: string
          count?: number
          expires_at: string
        }
        Update: {
          bucket?: string
          count?: number
          expires_at?: string
        }
        Relationships: []
      }
      saved_emails: {
        Row: {
          email_id: string
          id: string
          saved_at: string
          user_id: string
        }
        Insert: {
          email_id: string
          id?: string
          saved_at?: string
          user_id: string
        }
        Update: {
          email_id?: string
          id?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_emails_email_id_fkey"
            columns: ["email_id"]
            isOneToOne: false
            referencedRelation: "captured_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      signup_probes: {
        Row: {
          address: string
          company_id: string | null
          created_at: string
          id: string
          note: string
          surface_type: string
        }
        Insert: {
          address: string
          company_id?: string | null
          created_at?: string
          id?: string
          note?: string
          surface_type?: string
        }
        Update: {
          address?: string
          company_id?: string | null
          created_at?: string
          id?: string
          note?: string
          surface_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "signup_probes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          grace_until: string | null
          plan: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          trial_reminder_sent_at: string | null
          trial_started_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_period_end?: string | null
          grace_until?: string | null
          plan?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_reminder_sent_at?: string | null
          trial_started_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          grace_until?: string | null
          plan?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_reminder_sent_at?: string | null
          trial_started_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      suggestion_skips: {
        Row: {
          created_at: string
          domain: string
          id: string
          market: string | null
          reason: string | null
        }
        Insert: {
          created_at?: string
          domain: string
          id?: string
          market?: string | null
          reason?: string | null
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          market?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      support_chat_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender: string
          sent_by: string | null
          sent_by_email: string | null
          thread_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender: string
          sent_by?: string | null
          sent_by_email?: string | null
          thread_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender?: string
          sent_by?: string | null
          sent_by_email?: string | null
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_chat_threads: {
        Row: {
          admin_unread_count: number
          created_at: string
          id: string
          last_message_at: string
          last_message_sender: string | null
          status: string
          user_email: string | null
          user_id: string
          user_unread_count: number
        }
        Insert: {
          admin_unread_count?: number
          created_at?: string
          id?: string
          last_message_at?: string
          last_message_sender?: string | null
          status?: string
          user_email?: string | null
          user_id: string
          user_unread_count?: number
        }
        Update: {
          admin_unread_count?: number
          created_at?: string
          id?: string
          last_message_at?: string
          last_message_sender?: string | null
          status?: string
          user_email?: string | null
          user_id?: string
          user_unread_count?: number
        }
        Relationships: []
      }
      support_email_attachments: {
        Row: {
          content_id: string | null
          content_type: string
          created_at: string
          filename: string | null
          id: string
          is_inline: boolean
          resend_attachment_id: string
          size_bytes: number
          storage_path: string
          support_email_id: string
        }
        Insert: {
          content_id?: string | null
          content_type?: string
          created_at?: string
          filename?: string | null
          id?: string
          is_inline?: boolean
          resend_attachment_id: string
          size_bytes?: number
          storage_path: string
          support_email_id: string
        }
        Update: {
          content_id?: string | null
          content_type?: string
          created_at?: string
          filename?: string | null
          id?: string
          is_inline?: boolean
          resend_attachment_id?: string
          size_bytes?: number
          storage_path?: string
          support_email_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_email_attachments_support_email_id_fkey"
            columns: ["support_email_id"]
            isOneToOne: false
            referencedRelation: "support_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      support_email_replies: {
        Row: {
          body: string
          created_at: string
          id: string
          resend_message_id: string | null
          sent_by: string | null
          sent_by_email: string | null
          support_email_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          resend_message_id?: string | null
          sent_by?: string | null
          sent_by_email?: string | null
          support_email_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          resend_message_id?: string | null
          sent_by?: string | null
          sent_by_email?: string | null
          support_email_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_email_replies_support_email_id_fkey"
            columns: ["support_email_id"]
            isOneToOne: false
            referencedRelation: "support_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      support_emails: {
        Row: {
          created_at: string
          from_address: string
          from_name: string | null
          html: string | null
          id: string
          plain_text: string | null
          raw_payload: Json | null
          received_at: string
          replied_at: string | null
          resend_message_id: string
          status: string
          subject: string
          to_address: string
        }
        Insert: {
          created_at?: string
          from_address: string
          from_name?: string | null
          html?: string | null
          id?: string
          plain_text?: string | null
          raw_payload?: Json | null
          received_at?: string
          replied_at?: string | null
          resend_message_id: string
          status?: string
          subject?: string
          to_address: string
        }
        Update: {
          created_at?: string
          from_address?: string
          from_name?: string | null
          html?: string | null
          id?: string
          plain_text?: string | null
          raw_payload?: Json | null
          received_at?: string
          replied_at?: string | null
          resend_message_id?: string
          status?: string
          subject?: string
          to_address?: string
        }
        Relationships: []
      }
      team_invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          id: string
          invited_by: string | null
          last_sent_at: string | null
          resend_count: number
          status: string
          team_id: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
          last_sent_at?: string | null
          resend_count?: number
          status?: string
          team_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
          last_sent_at?: string | null
          resend_count?: number
          status?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_invites_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string
          role: string
          team_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          role?: string
          team_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_notices: {
        Row: {
          created_at: string
          id: string
          seen_at: string | null
          team_name: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          seen_at?: string | null
          team_name: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          seen_at?: string | null
          team_name?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      upgrade_clicks: {
        Row: {
          created_at: string
          id: string
          path: string | null
          source: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          path?: string | null
          source: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          path?: string | null
          source?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_prefs: {
        Row: {
          key: string
          updated_at: string
          user_id: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          user_id: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          user_id?: string
          value?: Json
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          last_active_at: string | null
          last_visit_at: string | null
          onboarding_categories: string[] | null
          onboarding_completed_at: string | null
          onboarding_role: string | null
          onboarding_skipped_step: number | null
          own_brand_domain: string | null
          password_set_at: string | null
          plan_selected_at: string | null
          signup_source: string | null
          tour_completed_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          last_active_at?: string | null
          last_visit_at?: string | null
          onboarding_categories?: string[] | null
          onboarding_completed_at?: string | null
          onboarding_role?: string | null
          onboarding_skipped_step?: number | null
          own_brand_domain?: string | null
          password_set_at?: string | null
          plan_selected_at?: string | null
          signup_source?: string | null
          tour_completed_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          last_active_at?: string | null
          last_visit_at?: string | null
          onboarding_categories?: string[] | null
          onboarding_completed_at?: string | null
          onboarding_role?: string | null
          onboarding_skipped_step?: number | null
          own_brand_domain?: string | null
          password_set_at?: string | null
          plan_selected_at?: string | null
          signup_source?: string | null
          tour_completed_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          attempt_count: number
          event_type: string
          id: string
          last_error: string | null
          payload: Json
          processed_at: string | null
          received_at: string
          source: string
          status: string
          svix_id: string | null
        }
        Insert: {
          attempt_count?: number
          event_type: string
          id?: string
          last_error?: string | null
          payload: Json
          processed_at?: string | null
          received_at?: string
          source?: string
          status?: string
          svix_id?: string | null
        }
        Update: {
          attempt_count?: number
          event_type?: string
          id?: string
          last_error?: string | null
          payload?: Json
          processed_at?: string | null
          received_at?: string
          source?: string
          status?: string
          svix_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      brand_send_stats: {
        Row: {
          avg_days_between: number | null
          company_id: string | null
          email_count: number | null
          primary_esp: string | null
        }
        Relationships: [
          {
            foreignKeyName: "captured_emails_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_send_stats_snapshot: {
        Row: {
          avg_days_between: number | null
          company_id: string | null
          email_count: number | null
          primary_esp: string | null
        }
        Relationships: []
      }
      company_email_stats: {
        Row: {
          company_id: string | null
          email_count: number | null
          last_received_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "captured_emails_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      advance_collection_matches: {
        Args: {
          p_collection_id: string
          p_combinator: string
          p_filters: Json
          p_flag_new?: boolean
          p_limit?: number
          p_match_key: string
        }
        Returns: {
          matched: number
          outcome: string
          scanned: number
          status: string
        }[]
      }
      collection_match_backlog: {
        Args: { p_cap?: number; p_collection_id: string }
        Returns: {
          emails: number
          rechecks: number
        }[]
      }
      collection_card_stats: {
        Args: { p_collections: Json; p_preview?: number }
        Returns: {
          brands: number
          collection_id: string
          emails: number
          preview_ids: string[]
        }[]
      }
      collection_match_maintenance: { Args: never; Returns: undefined }
      collection_match_totals: {
        Args: {
          p_collection_id: string
          p_gte?: string
          p_lt?: string
          p_lte?: string
        }
        Returns: {
          brands: number
          emails: number
        }[]
      }
      start_collection_match_catch_up: {
        Args: { p_collection_id: string; p_match_key: string }
        Returns: undefined
      }
      collection_match_builds_due: {
        Args: { p_limit?: number }
        Returns: {
          collection_id: string
        }[]
      }
      collection_match_dormant_before: {
        Args: never
        Returns: string
      }
      collections_missing_match_build: {
        Args: { p_limit?: number }
        Returns: {
          id: string
          rules: Json
        }[]
      }
      reset_collection_matches: {
        Args: { p_collection_id: string; p_match_key: string | null }
        Returns: undefined
      }
      brand_cohort_benchmark: {
        Args: { p_markets?: string[] }
        Returns: Json
      }
      brand_max_discounts: {
        Args: { p_company_ids: string[]; p_since: string }
        Returns: {
          company_id: string
          company_name: string
          max_discount: number
        }[]
      }
      bump_invite_resend: { Args: { p_invite_id: string }; Returns: undefined }
      bump_rate_limit: {
        Args: { p_bucket: string; p_limit: number; p_window: string }
        Returns: boolean
      }
      captured_email_content_hash: {
        Args: { p_plain_text: string; p_subject: string }
        Returns: string
      }
      captured_email_group_segments: {
        Args: { p_canonical: string }
        Returns: string[]
      }
      claim_webhook_events: {
        Args: { batch_limit?: number }
        Returns: {
          attempt_count: number
          event_type: string
          id: string
          last_error: string | null
          payload: Json
          processed_at: string | null
          received_at: string
          source: string
          status: string
          svix_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "webhook_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      docs_archive_insights: { Args: never; Returns: Json }
      email_asset_sizes: {
        Args: { p_paths: string[] }
        Returns: {
          name: string
          size: number
        }[]
      }
      email_has_account: { Args: { check_email: string }; Returns: boolean }
      email_search_text: {
        Args: {
          plain_text: string
          preheader: string
          primary_cta_text: string
          subject: string
        }
        Returns: string
      }
      esp_cohort_shares: {
        Args: { p_country?: string; p_markets?: string[] }
        Returns: Json
      }
      explore_facets: { Args: { restrict_ids?: string[] }; Returns: Json }
      get_team_context: {
        Args: never
        Returns: {
          owner_active: boolean
          owner_name: string
          owner_user_id: string
          role: string
          team_id: string
          team_name: string
        }[]
      }
      get_user_id_by_email: { Args: { p_email: string }; Returns: string }
      has_archive_access: { Args: never; Returns: boolean }
      marketing_archive_stats: { Args: never; Returns: Json }
      nav_click_stats: {
        Args: { p_recent_since: string; p_user_id?: string }
        Returns: {
          last_click_at: string
          nav_id: string
          recent: number
          total: number
          unique_users: number
        }[]
      }
      pirol_admin_category_country_frequency: { Args: never; Returns: Json }
      pirol_admin_category_frequency: { Args: never; Returns: Json }
      pirol_admin_dashboard_stats: { Args: never; Returns: Json }
      pirol_admin_growth_series: { Args: never; Returns: Json }
      pirol_admin_user_metrics: { Args: never; Returns: Json }
      record_brand_request: {
        Args: {
          p_client_key?: string
          p_company_name: string
          p_domain?: string
          p_website: string
        }
        Returns: string
      }
      record_feature_request: {
        Args: { p_client_key?: string; p_message: string }
        Returns: string
      }
      record_nav_click: {
        Args: { p_nav_id: string; p_path?: string }
        Returns: undefined
      }
      record_upgrade_click: {
        Args: { p_path?: string; p_source: string }
        Returns: undefined
      }
      same_team_as: { Args: { p_other: string }; Returns: boolean }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      slugify: { Args: { value: string }; Returns: string }
      touch_user_visit: {
        Args: { p_gap?: string; p_user_id: string }
        Returns: string
      }
      upgrade_click_stats: {
        Args: { p_daily_since: string; p_recent_since: string }
        Returns: Json
      }
      user_has_password: { Args: never; Returns: boolean }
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
    Enums: {},
  },
} as const
