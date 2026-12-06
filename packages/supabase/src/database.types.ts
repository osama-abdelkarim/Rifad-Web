export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      store_users: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          password_hash: string;
          created_at: string;
          role: string;
          avatar_url: string | null;
        };
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          password_hash: string;
          created_at?: string;
          role?: string;
          avatar_url?: string | null;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          password_hash?: string;
          created_at?: string;
          role?: string;
          avatar_url?: string | null;
        };
        Relationships: [];
      };
      store_orders: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          customer_name: string;
          email: string;
          phone: string;
          city: string;
          address: string;
          payment: string;
          subtotal: number;
          shipping: number;
          total: number;
        };
        Insert: {
          id: string;
          created_at: string;
          user_id: string;
          customer_name: string;
          email: string;
          phone: string;
          city: string;
          address: string;
          payment: string;
          subtotal: number;
          shipping: number;
          total: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string;
          customer_name?: string;
          email?: string;
          phone?: string;
          city?: string;
          address?: string;
          payment?: string;
          subtotal?: number;
          shipping?: number;
          total?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'store_orders_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'store_users';
            referencedColumns: ['id'];
          },
        ];
      };
      store_order_items: {
        Row: {
          order_id: string;
          slug: string;
          name_ar: string;
          name_en: string;
          unit_price: number;
          quantity: number;
          line_total: number;
        };
        Insert: {
          order_id: string;
          slug: string;
          name_ar: string;
          name_en: string;
          unit_price: number;
          quantity: number;
          line_total: number;
        };
        Update: {
          order_id?: string;
          slug?: string;
          name_ar?: string;
          name_en?: string;
          unit_price?: number;
          quantity?: number;
          line_total?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'store_order_items_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'store_orders';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      save_store_order: {
        Args: {
          p_id: string;
          p_created_at: string;
          p_user_id: string;
          p_customer_name: string;
          p_email: string;
          p_phone: string;
          p_city: string;
          p_address: string;
          p_payment: string;
          p_subtotal: number;
          p_shipping: number;
          p_total: number;
          p_items: Json;
        };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
