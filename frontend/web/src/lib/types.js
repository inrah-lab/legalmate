// import { useSelector } from "react-redux";
import { z } from "zod";
export const LegalDataSchema = (types) =>
  z.object({
    id: z.string(),
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    type: z.enum([...types]),
  });

export const SettingsSchema = z.object({
  apiKey: z.string().optional(),
  useLocalAI: z.boolean(),
  useRAG: z.boolean(),
});
