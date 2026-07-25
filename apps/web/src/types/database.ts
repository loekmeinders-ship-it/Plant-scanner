export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      plants: {
        Row: {
          id: string;
          user_id: string;
          common_name: string | null;
          scientific_name: string | null;
          image_url: string | null;
          confidence: number | null;
          location: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          common_name?: string | null;
          scientific_name?: string | null;
          image_url?: string | null;
          confidence?: number | null;
          location?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          common_name?: string | null;
          scientific_name?: string | null;
          image_url?: string | null;
          confidence?: number | null;
          location?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "plants_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      diagnoses: {
        Row: {
          id: string;
          user_id: string;
          plant_id: string | null;
          symptom_description: string | null;
          image_url: string | null;
          advice: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plant_id?: string | null;
          symptom_description?: string | null;
          image_url?: string | null;
          advice?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          plant_id?: string | null;
          symptom_description?: string | null;
          image_url?: string | null;
          advice?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "diagnoses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "diagnoses_plant_id_fkey";
            columns: ["plant_id"];
            isOneToOne: false;
            referencedRelation: "plants";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};
