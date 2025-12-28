import { z } from "zod";

export const createDocumentSchema = z.object({
	title: z.string().min(1, "O título é obrigatório"),
});

export const getDocumentByIdSchema = z.object({
	id: z.string().min(1),
});

export const updateDocumentSchema = z.object({
	id: z.string().min(1),
	content: z.string(),
});

export const renameDocumentSchema = z.object({
	id: z.string().min(1),
	title: z.string().min(1, "O título é obrigatório"),
});

export const deleteDocumentSchema = z.object({
	id: z.string().min(1),
});
